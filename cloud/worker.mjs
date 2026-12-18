import {DurableObject} from 'cloudflare:workers';
import pages from './pages.mjs';
import {Game} from './game.mjs';
const headers={'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY',
 'Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self' wss:; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"};
const response=(body,status=200,extras={})=>new Response(body,{status,headers:{...headers,...extras}});
const html=(page,extras)=>response(page,200,{'Content-Type':'text/html; charset=utf-8',...extras});
const forbidden=()=>response('Private booth. Use Open Online Booth.cmd on the host PC.',403);
const token=()=>crypto.randomUUID().replaceAll('-','');
async function hash(s){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));
 return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('')
}
function cookie(req,name){return (req.headers.get('Cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(name+'='))?.slice(name.length+1)||''}
const setCookie=(name,val,age,site='Strict')=>name+'='+val+'; Secure; HttpOnly; SameSite='+site+'; Path=/; Max-Age='+age;
function controller(req){
 const seat=cookie(req,'__Host-runner');
 return html(pages['/'],/^[a-f0-9]{32}$/.test(seat)?{}:{'Set-Cookie':setCookie('__Host-runner',token(),86400)})
}
export default {
 async fetch(req,env){
   const u=new URL(req.url),p=u.pathname;
   if(req.method==='GET'){
     // Only the Durable Object may recognize a returning host. The QR always opens a controller.
     if(p==='/join')return controller(req);
     if(p==='/'){
       if(!cookie(req,'__Host-master'))return controller(req);
       return env.BOOTH.get(env.BOOTH.idFromName('hoardbound-multiplayer')).fetch(req)
     }
     if(['/practice','/right','/watch'].includes(p))return html(pages[p])
   }
   if(p==='/issue'&&req.method==='POST'){
     const h=req.headers.get('Authorization')||'';
     if(!env.HOST_HASH||!/^Bearer [0-9a-f]{64}$/.test(h)||await hash(h.slice(7))!==env.HOST_HASH)return forbidden()
   }else if(p==='/open'&&req.method==='GET'){
     return html(`<!doctype html><title>Hoardbound</title><body style="background:#18142b;color:#ffdc83"><script>
       const proof=location.hash.slice(1);history.replaceState(null,'','/open');
       fetch('/claim',{method:'POST',headers:{'X-Ticket':proof}}).then(r=>{if(r.ok)location.replace('/host');else document.body.textContent='Expired link. Run Open Online Booth.cmd again.'});
     </script></body>`)
   }else if(p==='/host'&&req.method==='GET'){
     if(!cookie(req,'__Host-master'))return forbidden()
   }else if(p==='/claim'&&req.method==='POST'){
     if(req.headers.get('Origin')!==u.origin)return forbidden()
   }else if(/^\/live\/(phone|host|screen|right)$/.test(p)&&req.headers.get('Upgrade')?.toLowerCase()==='websocket'){
     if(req.headers.get('Origin')!==u.origin)return forbidden()
   }else return response('Not found',404);
   return env.BOOTH.get(env.BOOTH.idFromName('hoardbound-multiplayer')).fetch(req)
 }
};
export class Booth extends DurableObject {
 constructor(ctx,env){
   super(ctx,env);
   this.ctx=ctx;
   ctx.blockConcurrencyWhile(async()=>{
     this.game=new Game(await ctx.storage.get('game'));
     this.masters=await ctx.storage.get('masters')||[];
     this.ticket=await ctx.storage.get('ticket');
   })
 }
 async fetch(req){
   const u=new URL(req.url),p=u.pathname,now=Date.now(),store=this.ctx.storage;
   if(p==='/issue'){
     const key=token();
     this.ticket={key,until:now+90000};
     await store.put('ticket',this.ticket);
     return response(key)
   }
   if(p==='/claim'){
     if(!this.ticket||this.ticket.until<=now||this.ticket.key!==req.headers.get('X-Ticket'))return forbidden();
     this.ticket=null;
     const key=token()+token();
     this.masters=this.masters.filter(m=>m.until>now).slice(-3);
     this.masters.push({key,until:now+86400000*7});
     await Promise.all([store.delete('ticket'),store.put('masters',this.masters)]);
     // Visit is a top-level GET from dash.cloudflare.com. Writes and sockets still require the game origin.
     return response('OK',200,{'Set-Cookie':setCookie('__Host-master',key,604800,'Lax')})
   }
   const admin=p==='/host'||p==='/live/host';
   const signedIn=(admin||p==='/')&&this.masters.some(m=>m.until>now&&m.key===cookie(req,'__Host-master'));
   if(p==='/')return signedIn?response(null,302,{Location:'/host'}):controller(req);
   if(admin&&!signedIn)return forbidden();
   if(p==='/host')return html(pages[p].replaceAll('PLAYER_URL',u.origin));
   const session=admin?'@host':p==='/live/phone'?cookie(req,'__Host-runner'):'@view';
   if(p==='/live/phone'&&!/^[a-f0-9]{32}$/.test(session))return forbidden();
   if(this.ctx.getWebSockets().length>=200)return response('Full',503);
   const [client,server]=Object.values(new WebSocketPair());
   const master=admin?cookie(req,'__Host-master'):null;
   server.serializeAttachment({session,role:p.slice(6),since:now,count:0,master});
   this.ctx.acceptWebSocket(server);
   return new Response(null,{status:101,webSocket:client})
 }
 async webSocketMessage(ws,message){
   if(typeof message!=='string'||message.length>360)return ws.close(1008,'Invalid request');
   let data;try{data=JSON.parse(message)}catch{return ws.close(1008,'Invalid request')}
   if(!Array.isArray(data)||data.length!==2||!Number.isSafeInteger(data[0])||typeof data[1]!=='string')return ws.close(1008,'Invalid request');
   const [id,cmd]=data,who=ws.deserializeAttachment(),t=Date.now();
   if(who.session==='@host'&&!this.masters.some(m=>m.key===who.master&&m.until>t))return ws.close(1008,'Session expired');
   if(t-who.since>1000){who.since=t;who.count=0}
   if(++who.count>65)return ws.close(1008,'Slow down');
   ws.serializeAttachment(who);
   if((who.role==='right'&&cmd!=='view')||(who.role==='screen'&&cmd!=='screen'))return ws.send(JSON.stringify([id,null]));
   const result=this.game.request(who.session,cmd,t);
   if(this.game.dirty){
     this.game.dirty=false;
     await this.ctx.storage.put('game',this.game.snapshot())
   }
   ws.send(JSON.stringify([id,result]))
 }
 webSocketClose(ws,code){ws.close(code===1000?1000:1001,'Bye')}
}
