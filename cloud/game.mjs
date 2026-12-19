const rows=[[55,135,215],[82,188],[55,135,215]],gates=[109,367,636],left=[38,321,593];
function draw(n){
 const b=new Uint8Array(1);
 do{crypto.getRandomValues(b)}while(b[0]>=256-256%n);
 return b[0]%n
}
const fresh=code=>({code,id:0,ticket:0,status:'new',stage:0,seat:-1,name:'',hero:0,seen:0,x:64,y:135,face:'right',pick:-1,start:0,span:0,fail:false,coins:0,end:0,moved:0});
const done=p=>['new','removed','won','lost'].includes(p.status);
export class Game{
 constructor(data){
  this.s=data||{seats:{pc:fresh(0)},nextCode:1000,nextRun:1,nextTicket:1,party:[],round:1,stage:0,phase:'lobby',deadline:0,until:0,results:[],finished:0,clear:0};
  this.right=0;this.dirty=false
 }
 snapshot(){return this.s}
 online(p){return !p.code||this.t-p.seen<35000}
 find(code){return Object.values(this.s.seats).find(p=>p.code===code)}
 get team(){return this.s.party.map(code=>this.find(code))}
 get slots(){return this.s.phase==='lobby'?4-this.s.party.length:0}
 view(p,self=false){
  const {routes,seen,moved,...v}=p;
  if(p.status==='locked'&&!self)v.pick=-1;
  if(self){v.now=this.t;v.deadline=this.s.deadline;v.phase=this.s.phase;v.count=this.s.party.length}
  v.online=this.online(p);
  return v
 }
 join(p,hero,raw){
  if(!done(p)||this.s.party.includes(p.code))return false;
  let name;
  try{name=decodeURIComponent(raw).trim()}catch{return false}
  if(name.length>16||!/^[\p{L}\p{N}][\p{L}\p{N}\p{M} ._'-]{0,15}$/u.test(name))return false;
  Object.assign(p,fresh(p.code),{seen:this.t,name,hero:+hero,status:'waiting',ticket:this.s.nextTicket++});
  this.dirty=true;return true
 }
 admit(p){
  if(!this.slots||!p||p.status!=='waiting'||!this.online(p))return false;
  p.seat=[0,1,2,3].find(i=>!this.team.some(v=>v.seat===i));
  // Lock in the advertised prize when the host collects the entry.
  Object.assign(p,{id:this.s.nextRun++,status:'ready',y:63+p.seat*48,prize:5});
  this.s.party.push(p.code);this.dirty=true;return true
 }
 phase(name,ms){
  this.s.phase=name;this.s.deadline=ms?this.t+ms:0;this.dirty=true
 }
 stage(i){
  this.s.stage=i;
  this.phase('play',45000);
  for(const p of this.team){
   // Let survivors keep walking from the end of their lane instead of
   // teleporting vertically to their seat at every new chapter.
   const landed=i>0&&p.status==='crossing';
   const spread=landed?(p.offset||0):0;
   const y=landed?rows[i-1][p.pick]+Math.round(spread*6):63+p.seat*48;
   const x=landed?(i===1?333:605)+Math.round(spread*8):left[i]+10+p.seat*3;
   Object.assign(p,{status:p.status==='ghost'?'ghost':'playing',stage:i,x,
    y,face:'right',pick:-1,start:0,span:0,moved:this.t,fail:false,auto:false})
  }
 }
 reveal(){
  const s=this.s,i=s.stage;
  // Only decide after the last lock. Every player has an independent secret draw.
  const live=this.team.filter(p=>p.status!=='ghost');
  if(!live.length)return this.finish();
  for(const p of live){
   if(p.status==='playing'){p.pick=draw(rows[i].length);p.auto=true}
   p.fail=i===0?p.pick===p.routes[i]:p.pick!==p.routes[i]
  }
  let duration=0;
  for(const p of live){
   const group=live.filter(v=>v.pick===p.pick);
   const same=group.filter(v=>v.fail===p.fail);
   // On a mixed lane the survivors clear the hazard before it strikes.
   const gap=p.fail&&group.length!==same.length?[980,1100,1920][i]:0;
   const span=[2850,3220,p.fail?2200:4800][i];
   Object.assign(p,{status:'crossing',x:gates[i],y:rows[i][p.pick],start:this.t+gap,span,offset:same.indexOf(p)-(same.length-1)/2});
   duration=Math.max(duration,gap+span)
  }
  this.phase('reveal',duration)
 }
 record(p,status){
  const s=this.s;
  // Players already admitted before this update were promised ten coins.
  Object.assign(p,{status,coins:status==='won'?(p.prize??10):0,end:this.t});
  delete p.routes;
  s.results.unshift({...this.view(p),order:++s.finished,given:false,time:new Date(this.t).toISOString().slice(11,19)+' UTC'});
  s.results=s.results.filter((r,i)=>i<40||(r.coins&&!r.given));
  this.dirty=true
 }
 finish(){
  const s=this.s;
  for(const p of this.team)this.record(p,p.status==='ghost'?'lost':'won');
  this.phase('results',7200);s.until=s.deadline
 }
 update(){
  const s=this.s;
  if(s.phase==='lobby')return;
  if(s.phase==='play'){
   if(this.t>=s.deadline||!this.team.some(p=>p.status==='playing'))this.reveal();
   return
  }
  if(this.t<s.deadline)return;
  if(s.phase==='countdown')return this.stage(0);
  if(s.phase==='reveal'){
   for(const p of this.team)if(p.status==='crossing'&&p.fail){
    p.status='ghost';p.fell=s.stage;p.fallenPath=p.pick
   }
   if(s.stage===2||this.team.every(p=>p.status==='ghost'))this.finish();
   else this.stage(s.stage+1)
  }else if(s.phase==='results'){
   s.party=[];s.round++;s.stage=0;s.until=0;this.phase('lobby',0)
  }
 }
 desk(cmd){
  const s=this.s;let m;
  if(cmd==='table')return true;
  if((m=/^start\/(\d+)\/([\d,]+)$/.exec(cmd))){
   if(s.phase!=='lobby'||+m[1]!==s.round||m[2]!==this.team.map(p=>p.id).join(',')||this.team.some(p=>!this.online(p)))return false;
   for(const p of this.team){p.routes=[draw(3),draw(2),draw(3)];p.status='countdown'}
   this.phase('countdown',3000)
  }else if((m=/^approve\/(\d+)\/(\d+)$/.exec(cmd))){
   const p=this.find(+m[1]);return p?.ticket===+m[2]&&this.admit(p)
  }else if((m=/^local\/(\d+)\/([0-3])\/([^/]+)$/.exec(cmd))){
   const p=s.seats.pc;return this.slots&&p.ticket===+m[1]&&this.join(p,m[2],m[3])&&this.admit(p)
  }else if((m=/^kick\/(\d+)\/(\d+)\/([a-z]+)\/([0-2])\/(\d+)$/.exec(cmd))){
   const p=this.find(+m[1]);
   if(!p||p.id!==+m[2]||p.status!==m[3]||p.stage!==+m[4]||p.ticket!==+m[5]||done(p)||p.status==='crossing')return false;
   if(p.status==='waiting')p.status='removed';
   else{
    s.party=s.party.filter(n=>n!==p.code);this.record(p,'removed');
    if(!s.party.length){s.round++;s.stage=0;this.phase('lobby',0)}
    else if(s.phase==='play'&&this.team.every(v=>v.status==='ghost'))this.finish();
    else this.update()
   }
  }else if((m=/^clear\/(\d+)$/.exec(cmd))){
   if(+m[1]<=s.clear||+m[1]>s.finished)return false;
   s.clear=+m[1]
  }else if((m=/^given\/(\d+)$/.exec(cmd))){
   const prize=s.results.find(r=>r.id===+m[1]&&r.coins&&!r.given);
   if(!prize)return false;prize.given=true
  }else return false;
  this.dirty=true;return true
 }
 move(p,cmd){
  const m=/^(\d+)\/([012])\/(.+)$/.exec(cmd),s=this.s,i=p.stage;
  if(!m||s.phase!=='play'||!s.party.includes(p.code)||!['playing','ghost'].includes(p.status)||p.id!==+m[1]||i!==+m[2])return false;
  // Accept a final position and a private lock in the same round trip.
  // Older clients can still send a separate cross command.
  const walk=/^move\/(\d{1,3})\/(\d{1,3})\/(left|right|up|down)(?:\/cross([012]))?$/.exec(m[3]);
  const choice=walk?walk[4]:/^cross([012])$/.exec(m[3])?.[1];
  if(choice!==undefined&&(p.status!=='playing'||rows[i][+choice]===undefined||(walk?+walk[1]:p.x)<gates[i]-26))return false;
  if(walk){
   const x=+walk[1],y=+walk[2];
   if(x<left[i]||x>gates[i]||y<42||y>228||Math.hypot(x-p.x,y-p.y)>Math.max(0,this.t-p.moved)*.15+19)return false;
   Object.assign(p,{x,y,face:walk[3],moved:this.t});
   if(choice===undefined)return true
  }
  if(choice===undefined)return false;
  p.status='locked';p.pick=+choice;this.dirty=true;
  this.update();return true
 }
 request(session,a,now){
  this.t=now;const s=this.s;
  if(typeof a!=='string'||a.length>250)return null;
  const admin=session==='@host',viewer=session==='@view',pc=admin&&a.startsWith('pc/');
  if(!admin&&!viewer&&!/^[a-f0-9]{32}$/.test(session))return null;
  let p=pc?s.seats.pc:s.seats[session];
  if(!admin&&!viewer&&p)p.seen=now;
  this.update();
  const state={now,phase:s.phase,round:s.round,stage:s.stage,deadline:s.deadline,until:s.until,party:this.team.map(v=>this.view(v))};
  if(viewer||(admin&&a==='screen')){
   if(a!=='view'&&a!=='screen')return null;
   if(a==='view')this.right=now;
   return {...state,right:this.right>0&&now-this.right<5000}
  }
  if(admin&&!pc){
   if(!this.desk(a))return null;
   return {now,phase:s.phase,round:s.round,finished:s.finished,slots:this.slots,pc:this.view(s.seats.pc),party:this.team.map(v=>this.view(v)),
    waiting:Object.values(s.seats).filter(v=>v.status==='waiting'&&this.online(v)).map(v=>this.view(v)),
    history:s.results.filter(v=>v.order>s.clear).slice(0,40),due:s.results.filter(v=>v.coins&&!v.given)}
  }
  if(pc)a=a.slice(3);
  const join=/^join\/([0-3])\/([^/]+)$/.exec(a);
  if(!pc&&join){
   for(const [key,v] of Object.entries(s.seats)){
    if(v!==p&&v.code&&now-v.seen>1800000&&!s.party.includes(v.code)&&(done(v)||v.status==='waiting'))delete s.seats[key]
   }
   if(!p&&Object.keys(s.seats).length>160)return null;
   const candidate=p||fresh(s.nextCode);
   if(!this.join(candidate,join[1],join[2]))return null;
   if(!p){s.nextCode++;p=s.seats[session]=candidate}
  }else if(a!=='state'&&(!p||!this.move(p,a)))return null;
  return this.view(p||fresh(0),true)
 }
}
