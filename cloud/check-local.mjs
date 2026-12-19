// This test deliberately refuses non-loopback addresses. Only use a disposable local booth.
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {once} from 'node:events';
const require=createRequire(import.meta.url);
const WebSocket=require(require.resolve('ws',{paths:[process.env.HB_TOOLS||process.cwd()]}));
const base='http://127.0.0.1:8791';
const get=path=>fetch(base+path);
const post=(path,headers={})=>fetch(base+path,{method:'POST',headers:{Origin:base,...headers}});
const cookie=res=>res.headers.get('set-cookie').split(';')[0];
const phone=await get('/');
assert.equal(phone.status,200);
const playerCookie=cookie(phone);
const phoneHtml=await phone.text();
assert.ok(phoneHtml.includes('data-mode="phone"')&&!phoneHtml.includes('id="map"'));
assert.ok(phoneHtml.includes('Treasure · 5 coins'));
for(const path of ['/right','/watch','/practice']){
  const doc=await (await get(path)).text();
  assert.ok(doc.includes('id="map"')&&!doc.includes('id="operator"'));
}
assert.equal((await get('/host')).status,403);
assert.equal((await post('/issue')).status,403);
assert.equal((await post('/claim',{'X-Ticket':'fake'})).status,403);
const issue=await post('/issue',{Authorization:'Bearer '+'a'.repeat(64)});
assert.equal(issue.status,200);
const pass=await issue.text();
const claimed=await post('/claim',{'X-Ticket':pass});
assert.equal(claimed.status,200);
const adminCookie=cookie(claimed);
assert.match(claimed.headers.get('set-cookie'),/SameSite=Lax/);
const visit=await fetch(base+'/',{headers:{cookie:adminCookie},redirect:'manual'});
assert.equal(visit.status,302);
assert.equal(new URL(visit.headers.get('location'),base).pathname,'/host');
const guest=await fetch(base+'/',{headers:{cookie:'__Host-master=invalid'}});
assert.ok((await guest.text()).includes('data-mode="phone"'));
const join=await fetch(base+'/join',{headers:{cookie:adminCookie}});
assert.ok((await join.text()).includes('data-mode="phone"'));
assert.equal((await post('/claim',{'X-Ticket':pass})).status,403);
const host=await fetch(base+'/host',{headers:{cookie:adminCookie}});
assert.equal(host.status,200);
const dashboard=await host.text();
assert.ok(dashboard.includes('id="operator"')&&dashboard.includes('href="'+base+'/join"'));
console.log('Verified Visit for authorized hosts, guests, forged cookies and the dedicated phone link.');
const sockets=[];
async function connect(role,auth){
 const ws=new WebSocket(base.replace('http:','ws:')+'/live/'+role,{origin:base,headers:{cookie:auth}});
 sockets.push(ws);
 await once(ws,'open');
 let seq=0;
 return async cmd=>{
   const result=once(ws,'message');ws.send(JSON.stringify([++seq,cmd]));
   const [id,obj]=JSON.parse((await result)[0]);assert.equal(id,seq);return obj
 }
}
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const timeout=setTimeout(()=>process.exit(1),40000);
try{
 const desk=await connect('host',adminCookie),east=await connect('right','');
 const pads=[],ids=[];
 for(let i=0;i<4;i++){
  const seat=i?cookie(await get('/join')):playerCookie;
  const pad=await connect('phone',seat);pads.push(pad);
  const q=await pad('join/'+i+'/Tester'+i);
  const cmd='approve/'+q.code+'/'+q.ticket;
  assert.equal(await pad(cmd),null);
  const state=await desk(cmd);assert.equal(state.party[i].prize,5);ids.push(state.party[i].id)
 }
 const table=await desk('table');
 assert.equal(table.slots,0);
 assert.ok(await desk('start/'+table.round+'/'+ids.join(',')));
 await delay(3200);assert.equal((await east('view')).phase,'play');
 await delay(660);
 await Promise.all(pads.map((pad,i)=>pad(ids[i]+'/0/move/109/135/right')));
 const again=await connect('phone',playerCookie);
 assert.equal((await again('state')).id,ids[0]);
 await pads[0](ids[0]+'/0/move/109/135/right/cross2');
 const hidden=await east('view');assert.equal(hidden.party[0].status,'locked');assert.equal(hidden.party[0].pick,-1);
 assert.equal((await again('state')).pick,2);
 await Promise.all(pads.slice(1).map((pad,i)=>pad(ids[i+1]+'/0/cross'+i)));
 const revealed=await east('view');
 assert.equal(revealed.phase,'reveal');assert.deepEqual(revealed.party.map(p=>p.pick),[2,0,1,2]);
 assert.equal((await desk('screen')).right,true);
 console.log('Four concurrent phone sessions, reconnect, east display, movement, private lock and simultaneous reveal passed.')
}finally{for(const ws of sockets)ws.close();clearTimeout(timeout)}
