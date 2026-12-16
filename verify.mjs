import {DatabaseSync} from 'node:sqlite'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import app from './worker.mjs'
const origin='https://jianfanzheng.github.io'
const endpoint='https://local/api/room'
const pre=await app.fetch(new Request(endpoint,{method:'OPTIONS',headers:{Origin:origin}}))
assert.equal(pre.status,204)
assert.equal(pre.headers.get('access-control-allow-origin'),origin)
assert.equal((await app.fetch(new Request(endpoint,{method:'OPTIONS',headers:{Origin:'https://example.org'}}))).status,403)
const db=new DatabaseSync(':memory:')
db.exec(fs.readFileSync('drizzle/0000_rooms.sql','utf8'))
const env={DB:{prepare(sql){return {bind(...args){let q=db.prepare(sql);return {first:()=>q.get(...args),run:()=>({meta:q.run(...args)})}}}}}}
let code
async function call(i,op='poll',extra={}){let b={id:String(i).padStart(32,'0'),code,op,...extra}
return (await app.fetch(new Request('https://local/api/room',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(b)}),env)).json()}
for(let board of [0,1,2,3,4])for(let n of board===4?[6,7,8,9,10,11,12]:board?[12]:[6,7,8,9,10,11,12,13,14,15]){
code=(await call(0,'create',{n,board})).code
let ids=Array.from({length:n},(_,i)=>i)
await Promise.all(ids.slice(1).map(i=>call(i,'join')))
assert.equal((await call(0)).count,n)
await call(0,'start')
assert.ok((await call(21,'join')).error)
for(let k=0;k<150;k++){
let all=await Promise.all(ids.map(i=>call(i))),v=all[0]
assert.ok(v.p,JSON.stringify(v))
if(v.p==='end'){assert.equal(v.roles.length,n);break}
assert.ok(k<149)
for(let [i,a] of all.entries()){
assert.equal(a.i,i);assert.equal(a.roles,undefined);assert.equal(a.ids,undefined);assert.equal(a.actions,undefined)
if(!['狼人','狼王','狼美人','白狼王'].includes(a.role))assert.equal(a.pack,undefined)
if(a.role!=='女巫')assert.equal(a.hint,undefined)
if(a.role!=='预言家')assert.equal(a.checks,undefined)
}
if(['talk','debate','result'].includes(v.p)){await call(0,'next',v);continue}
await Promise.all(all.map((a,i)=>a.options.length?call(i,'act',{x:a.options[Math.floor(Math.random()*a.options.length)],turn:a.turn}):null))
}
console.log(board,n,'passed')
}
code=(await call(0,'create',{n:6,board:0,name:'房主'})).code
await call(1,'join',{name:'小明'})
await call(2,'join',{name:'测试'})
await call(1,'leave')
assert.deepEqual((await call(0)).nicknames,['房主','测试'])
for(let i=3;i<=6;i++)await call(i,'join')
let me=await call(2,'rename',{name:' 月亮🌙 ',i:0})
assert.deepEqual(me.nicknames.slice(0,2),['房主','月亮🌙'])
assert.ok((await call(2,'rename',{name:'a'.repeat(13)})).error)
await call(0,'start')
let before=await call(2)
await call(2,'act',{x:-3,turn:before.turn})
let after=await call(2,'rename',{name:'新昵称'})
assert.equal(after.role,before.role)
assert.ok(after.done)
assert.equal(after.turn,before.turn)
assert.equal((await call(2,'join',{name:'旧昵称'})).nicknames[1],'新昵称')
assert.equal((await call(0)).nicknames[1],'新昵称')
assert.equal((await call(2,'rename',{name:''})).nicknames[1],'')
console.log('rename passed')
