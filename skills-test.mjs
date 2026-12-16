import fs from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import app from './dist/server/index.js'
let lib=fs.readFileSync('judge.mjs','utf8').split('export default')[0]
const {deck,view,settle,advance,daylight,resolveNight,choices}=new Function(lib+';return {deck,view,settle,advance,daylight,resolveNight,choices}')()
function room(b){let roles=deck(12,b),ids=roles.map((_,i)=>i);return {board:b,roles,ids,live:[...ids],day:1,turn:1,p:'talk',actions:{},log:[],heal:true,poison:true,checks:[]}}
for(let n=6;n<=15;n++){
let d=deck(n)
assert.equal(d.length,n)
assert.equal(d.filter(r=>r==='村民').length,[2,2,2,3,4,4,4,5,5,5][n-6])
assert.equal(d.filter(r=>r==='狼人').length,[2,2,3,3,3,3,4,4,4,5][n-6])
if(n>=9&&n<=13)assert.ok(deck(n,0,true).includes('守卫')&&!deck(n,0,true).includes('猎人'))
}
let g=room(1)
g.dead=[0];settle(g,false);assert.equal(g.shooter,0);g.actions[0]=6;advance(g);assert.equal(g.shooter,6);g.actions[6]=1;advance(g);assert.equal(g.live.length,9)
g=room(1);g.guard=6;g.target=6;g.actions[5]=-2;resolveNight(g);assert.equal(g.shooter,6)
g=room(1);g.guard=6;g.target=6;g.actions[5]=0;resolveNight(g);assert.equal(g.p,'talk');assert.ok(g.live.includes(6)&&!g.live.includes(0));g.p='night';assert.ok(!choices(g,7).includes(6))
g=room(2);g.charm=6;g.dead=[0];settle(g,false);assert.equal(g.p,'result');assert.equal(g.live.length,10)
g=room(2);daylight(g,7,0);assert.equal(g.p,'result');assert.ok(!g.live.includes(0))
g=room(2);daylight(g,7,8);assert.equal(g.p,'talk');assert.ok(!g.live.includes(7))
g=room(3);g.live=[0,4,5];daylight(g,0,4);assert.equal(g.win,'好人阵营获胜')
g=room(0);g.dead=[7];settle(g,false);assert.equal(g.fool,7);g.p='vote';assert.deepEqual(choices(g,7),[])
let html=await (await app.fetch(new Request('https://local/'))).text()
let el={},context={document:{querySelector:()=>el,addEventListener(){}},window:{},location:{origin:'https://local',pathname:'/',hash:''},localStorage:{getItem(){}},setInterval(){}}
for(let a of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInNewContext(a[1],context)
for(let b of [0,1,2,3,4]){
vm.runInNewContext('s=null;setup('+b+')',context)
assert.ok(el.innerHTML.includes('创建房间'))
g=room(b);context.v=view(g,b===2?7:0)
vm.runInNewContext('s=v;openCard=true;draw()',context)
if(b===2||b===3)assert.ok(el.innerHTML.includes('确认'+context.v.skill))
}
console.log('cards, skills and UI passed')
