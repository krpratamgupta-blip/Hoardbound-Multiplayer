import assert from 'node:assert/strict';
import {Game} from './game.mjs';
const ids=Array.from({length:5},(_,i)=>(i+1).toString().repeat(32));
let g,now=500000;
const req=(user,cmd)=>g.request(user,cmd,now);
const desk=cmd=>req('@host',cmd),screen=()=>req('@view','screen'),phone=(i,cmd='state')=>req(ids[i],cmd);
function team(n){
 g=new Game();
 for(let i=0;i<n;i++){
  const p=phone(i,'join/'+i+'/Hero'+i);
  const cmd='approve/'+p.code+'/'+p.ticket;
  assert.equal(phone(i,cmd),null);
  assert.ok(desk(cmd));assert.equal(desk(cmd),null)
 }
 const cmd='start/1/'+g.team.map(p=>p.id).join(',');
 assert.equal(req('@view',cmd),null);assert.ok(desk(cmd));assert.equal(desk(cmd),null);
 now+=3001;assert.equal(screen().phase,'play');now+=700;
 assert.ok(!JSON.stringify(screen()).includes('routes'));
}
function lock(i,j){
 const p=phone(i),base=p.id+'/'+p.stage+'/';
 assert.equal(p.status,'playing');
 assert.ok(phone(i,base+'move/'+[109,367,636][p.stage]+'/'+p.y+'/right'));
 assert.ok(phone(i,base+'cross'+j));
 assert.equal(phone(i,base+'cross'+j),null);
}
function advance(){
 const w=screen();assert.equal(w.phase,'reveal');
 now=w.deadline+1;
 const next=screen();now+=800;return next
}
let wins=0,cases=0;
const routes=[];
for(let a=0;a<3;a++)for(let b=0;b<2;b++)for(let c=0;c<3;c++)routes.push([a,b,c]);
for(const rolls of routes)for(const picks of routes){
 team(1);g.team[0].routes=rolls;
 for(const choice of picks){lock(0,choice);if(advance().phase==='results')break}
 const win=rolls[0]!==picks[0]&&rolls[1]===picks[1]&&rolls[2]===picks[2];
 assert.equal(phone(0).coins,win?5:0);assert.equal(desk('table').due.length,win?1:0);
 wins+=Number(win);cases++
}
assert.equal(wins,36);
team(2);
g.team.forEach(p=>p.routes=[1,0,0]);
const original=phone(0);
assert.equal(phone(0,'1/0/move/74/70/right/cross1'),null);
assert.equal(phone(0).x,original.x);
assert.equal(phone(0,'1/0/move/109/70/right/cross0').status,'locked');
assert.equal(screen().party[0].pick,-1);
assert.equal(phone(0,'1/0/move/109/70/right/cross1'),null);
lock(1,0);advance();
assert.deepEqual(g.team.map(p=>[p.x,p.y]),[[329,52],[337,58]]);
assert.equal(phone(0,'1/1/move/367/82/right/cross2'),null);
assert.equal(phone(0).x,329);
assert.equal(phone(0,'1/1/move/367/82/right/cross1').status,'locked');
team(4);
const extra=phone(4,'join/2/Extra');assert.equal(desk('approve/'+extra.code+'/'+extra.ticket),null);
g.team.forEach((p,i)=>p.routes=[[0,0,0],[1,1,0],[1,0,0],[2,0,0]][i]);
lock(0,0);assert.equal(phone(0).pick,0);assert.equal(screen().party[0].pick,-1);
assert.equal(desk('table').party[0].pick,-1);
assert.equal(phone(1).pick,-1);
g=new Game(structuredClone(g.snapshot()));
assert.equal(phone(0).status,'locked');
for(let i=1;i<4;i++)lock(i,0);
assert.ok(screen().party[0].start>screen().party[1].start);
advance();
assert.equal(phone(0).status,'ghost');
assert.ok(phone(0,'1/1/move/343/80/down'));assert.equal(phone(0,'1/1/cross0'),null);
for(let i=1;i<4;i++)lock(i,0);
assert.equal(screen().party[1].fail,true);assert.equal(screen().party[2].fail,false);
advance();lock(2,0);lock(3,0);advance();
assert.deepEqual(screen().party.map(p=>p.coins),[0,0,5,5]);
assert.equal(desk('table').due.length,2);assert.equal(desk('clear/4').due.length,2);
assert.equal(desk('given/3').due.length,1);assert.equal(desk('given/3'),null);
now+=7400;assert.equal(screen().phase,'lobby');assert.equal(desk('table').slots,4);
assert.equal(phone(2,'join/1/Return').status,'waiting');
team(4);g.team.forEach(p=>p.routes=[1,0,0]);
for(let i=0;i<3;i++){for(let j=0;j<4;j++)lock(j,0);advance()}
assert.equal(desk('table').due.length,4);
assert.equal(desk('table').due.reduce((total,p)=>total+p.coins,0),20);
team(2);
g.team.forEach(p=>p.routes=[1,0,0]);
delete g.team[0].prize;
g=new Game(structuredClone(g.snapshot()));
for(let i=0;i<3;i++){lock(0,0);lock(1,0);advance()}
assert.deepEqual(screen().party.map(p=>p.coins),[10,5]);
assert.deepEqual(desk('clear/2').due.map(p=>p.coins),[5,10]);
assert.deepEqual(desk('given/1').due.map(p=>p.coins),[5]);
team(2);lock(0,1);const p=phone(1);
assert.ok(desk('kick/'+p.code+'/'+p.id+'/playing/0/'+p.ticket));assert.equal(screen().phase,'reveal');
team(4);now+=46000;assert.equal(screen().phase,'reveal');assert.ok(screen().party.every(p=>p.auto));
team(3);assert.equal(phone(0,'1/0/move/500/100/right'),null);
g=new Game();assert.ok(desk('local/0/2/Tester'));assert.ok(desk('start/1/1'));now+=3001;screen();now+=800;
assert.ok(desk('pc/1/0/move/109/135/right'));assert.ok(desk('pc/1/0/cross1'));advance();
console.log(cases+' combinations, '+wins+' wins. Private locks, parallel parties, timeout, awards, ghosts, replay, PC, kick and resume passed.');
