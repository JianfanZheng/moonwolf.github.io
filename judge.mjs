const boards=['经典局','狼王守卫','狼美人骑士','白狼王守卫','基础局']
const special=['','狼王','狼美人','白狼王']
function wolf(r){return r==='狼人'||!!r&&special.includes(r)}
function deck(n,b=0,guard=false){
let w=b===4?(n<9?2:n<12?3:4):n<=7?2:n<=11?3:n<=14?4:5
let gods=['预言家']
if(b===4)gods.push('女巫')
else if(b)gods.push('女巫','猎人',b===2?'骑士':'守卫')
else if(n===6)gods.push('守卫')
else if(n===7)gods.push('猎人','白痴')
else{
gods.push('女巫')
if(n>=14)gods.push('猎人','守卫')
else if(n>=9)gods.push(guard?'守卫':'猎人')
if(n===8||n>=11)gods.push('白痴')
}
let pack=Array(w).fill('狼人')
if(special[b])pack[0]=special[b]
return [...pack,...gods,...Array(n-w-gods.length).fill('村民')]
}
const W='狼人',A='女巫',S='预言家',V='村民',num=i=>(i+1)+'号',names=a=>a.map(num).join('、'),rand=n=>crypto.getRandomValues(new Uint32Array(1))[0]%n
function check(ok,msg='操作无效，请刷新'){if(!ok)throw Error(msg)}
function phase(g,p,sec=0){g.p=p;g.turn++;g.until=sec?Date.now()+sec*1000:0;g.actions={}}
function deal(g){
let n=g.ids.length
g.roles=deck(n,g.board??4,g.useGuard)
for(let i=n-1;i;i--){let j=rand(i+1);[g.roles[j],g.roles[i]]=[g.roles[i],g.roles[j]]}
Object.assign(g,{live:g.ids.map((_,i)=>i),day:0,heal:true,poison:true,log:[],checks:[],news:'',win:''});phase(g,'deal',45)
}
function night(g){g.day++;g.dead=[];phase(g,'night',50)}
function leadingVotes(g){let a=Object.values(g.actions).filter(x=>x>=0),count=i=>a.filter(x=>x===i).length;return [...new Set(a)].filter(i=>count(i)==Math.max(...a.map(count)))}
function eligible(g){if(g.p==='shot')return [g.shooter];return g.live.filter(i=>!['vote','tie'].includes(g.p)||i!==g.fool&&(g.p!='tie'||!g.tie.includes(i)))}
function choices(g,i){
let r=g.roles[i],others=g.live.filter(x=>x!==i)
if(!eligible(g).includes(i))return []
switch(g.p){
case 'deal':return [-3]
case 'night':return wolf(r)?others.filter(x=>!wolf(g.roles[x])):r===S?others:r==='守卫'?[...g.live.filter(x=>x!==g.guard),-1]:[-3]
case 'charm':return r==='狼美人'?[...others.filter(x=>!wolf(g.roles[x])),-1]:[-3]
case 'shot':return [...others,-1]
case 'witch':return r===A?[...(g.heal&&g.target!=null&&(g.target!=i||g.day==1)?[-2]:[]),...(g.poison?others:[]),-1]:[-3]
case 'vote':case 'tie':return [...(g.p=='tie'?g.tie:others),-1]
default:return []
}}
function finish(g){
let w=g.live.filter(i=>wolf(g.roles[i])).length
g.win=!w?'好人阵营获胜':w*2>=g.live.length?'狼人阵营获胜':''
g.log.push('第 '+g.day+(g.after==='talk'?' 夜 · ':' 天 · ')+g.news)
if(g.shooters.length){
g.shooter=g.shooters.shift();g.win=''
phase(g,'shot',30);return
}
phase(g,g.win?'end':g.after,g.win?0:g.after==='talk'?180:12)
}
function removeSeats(g,dead,why){
for(let i of new Set(dead)){
if(!g.live.includes(i))continue
g.live=g.live.filter(j=>j!==i)
let r=g.roles[i]
if((r==='猎人'||r==='狼王')&&['night','vote','shot'].includes(why)&&!(why==='night'&&i===g.poisoned))g.shooters.push(i)
}}
function settle(g,dawn){
g.after=dawn?'talk':'result';g.shooters=[]
let x=g.dead[0]
g.news=g.dead.length?names([...g.dead].sort((a,b)=>a-b))+(dawn?' 昨夜出局':' 被放逐'):dawn?'昨夜是平安夜':'本轮无人出局'
if(!dawn&&g.roles[x]==='白痴'&&g.fool==null){
g.fool=x;g.news=num(x)+' 翻牌为白痴，免于此次放逐，失去投票权'
}else{
removeSeats(g,g.dead,dawn?'night':'vote')
if(!dawn&&g.roles[x]==='狼美人'&&g.live.includes(g.charm)){
removeSeats(g,[g.charm],'charm');g.news+='，'+num(g.charm)+' 殉情出局'
}}
finish(g)
}
function daylight(g,i,x){
check(g.p==='talk'&&g.live.includes(i)&&g.live.includes(x)&&x!==i)
let r=g.roles[i]
g.shooters=[];g.after='result'
if(r==='骑士'&&!g.duel){
g.duel=true
let hit=wolf(g.roles[x]),dead=hit?x:i
g.news=num(i)+' 骑士决斗 '+num(x)+'，'+num(dead)+' 出局'
removeSeats(g,[dead],'duel')
if(!hit)g.after='talk'
}else{
check(r==='白狼王')
g.news=num(i)+' 白狼王自爆，带走 '+num(x)
removeSeats(g,[i,x],'blast')
}
finish(g)
}
function resolveNight(g){
let x=g.actions[g.roles.indexOf(A)]
g.dead=[];g.poisoned=null
if(x===-2)g.heal=false
if(g.target!=null&&((g.guard===g.target)===(x===-2)))g.dead.push(g.target)
if(x>=0){g.poison=false;g.poisoned=x;if(!g.dead.includes(x))g.dead.push(x)}
settle(g,true)
}
function advance(g){
switch(g.p){
case 'deal':case 'result':night(g);break
case 'night':{
let x=g.actions[g.roles.indexOf(S)]
if(x>=0)g.checks.push('第 '+g.day+' 夜 · '+num(x)+(wolf(g.roles[x])?' 是狼人':' 是好人'))
g.guard=g.actions[g.roles.indexOf('守卫')]??-1
g.charm=-1
for(let i of g.live)if(!wolf(g.roles[i]))delete g.actions[i]
let a=leadingVotes(g);g.target=a.length?a[rand(a.length)]:null
if(g.roles.includes('狼美人'))phase(g,'charm',30)
else if(g.roles.includes(A))phase(g,'witch',40)
else{g.actions={};resolveNight(g)}
break}
case 'charm':g.charm=g.actions[g.roles.indexOf('狼美人')]??-1;phase(g,'witch',40);break
case 'witch':resolveNight(g);break
case 'shot':{
let x=g.actions[g.shooter]
g.news=num(g.shooter)+' '+g.roles[g.shooter]+(x>=0?' 开枪带走 '+num(x):' 放弃开枪')
if(x>=0)removeSeats(g,[x],'shot')
finish(g);break}
case 'talk':phase(g,'vote',45);break
case 'debate':phase(g,'tie',35);break
case 'tie':case 'vote':{
let a=leadingVotes(g)
if(g.p=='vote'&&a.length>1&&g.live.some(i=>i!==g.fool&&!a.includes(i))){g.tie=a;g.news=names(a)+' 平票，请再次发言';phase(g,'debate',60);break}
g.dead=a.length===1?a:[];settle(g,false);break}
}}
function view(g,i){
let {p,turn,day,live,news,win,log,until,n}=g,r=g.roles?.[i]
let v={nicknames:g.nicknames??g.ids.map(()=>''),board:g.board??4,useGuard:!!g.useGuard,p,turn,day,live,news,win,log,n,i,count:g.ids.length,seconds:Math.max(0,Math.ceil((until-Date.now())/1000))}
if(p==='lobby')return v
v.role=r;v.done=i in g.actions;v.options=v.done?[]:choices(g,i)
if(wolf(r))v.pack=g.roles.flatMap((x,j)=>wolf(x)?[j]:[])
if(p==='talk'&&live.includes(i)&&(r==='白狼王'||r==='骑士'&&!g.duel))v.skill=r==='骑士'?'翻牌决斗':'自爆带人'
if(p==='shot')v.shooter=g.shooter
v.fool=g.fool
if(r===S)v.checks=g.checks
if(r===A&&p==='witch'&&live.includes(i))v.hint=(g.heal?(g.target==null?'无人遭袭':num(g.target)+' 遭袭'+(g.target===i&&day>1?'，不可自救':'')):'解药已用')+(g.poison?' · 毒药可用':' · 毒药已用')
if(p==='end')v.roles=g.roles
return v
}
function nickname(value=''){
check(typeof value==='string','昵称格式无效')
let name=value.normalize('NFC').trim()
check([...name].length<=12&&!/[\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(name),'昵称最多 12 个字符，不能含控制符')
return name
}
function update(g,b){
g.nicknames??=g.ids.map(()=>'')
let i=g.ids.indexOf(b.id),changed=false
if(i<0){
check(b.op==='join'&&g.p==='lobby','无法加入，房间已开局或设备凭证不匹配')
check(g.ids.length<g.n,'房间已满');i=g.ids.push(b.id)-1;g.nicknames.push(nickname(b.name));changed=true
}
if(b.op==='rename'){
check(g.p!=='end'&&typeof b.name==='string','本局已结束')
g.nicknames[i]=nickname(b.name);changed=true
}
if(g.until&&Date.now()>=g.until){advance(g);changed=true}
else if(b.op==='start'&&g.p==='lobby'&&i===0){check(g.ids.length===g.n,'请等待所有玩家入座');deal(g);changed=true}
else if(b.op==='leave'&&g.p==='lobby'&&i>0){g.ids.splice(i,1);g.nicknames.splice(i,1);return {changed:true,v:{left:true}}}
else if(b.turn===g.turn&&b.op==='skill'){daylight(g,i,b.x);changed=true}
else if(b.turn===g.turn&&b.op==='next'&&i===0&&['talk','debate','result'].includes(g.p)){advance(g);changed=true}
else if(b.turn===g.turn&&b.op==='act'&&!(i in g.actions)){
check(choices(g,i).includes(b.x));g.actions[i]=b.x;changed=true
if(eligible(g).every(j=>j in g.actions))advance(g)
}
return {changed,v:view(g,i)}
}
const json=o=>Response.json(o,{headers:{'Cache-Control':'no-store'}})
export default {async fetch(req,env){
if(req.method==='GET')return new Response(html,{headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer'}})
try{
check(req.method==='POST'&&req.headers.get('Content-Type')==='application/json')
let b=await req.json(),db=env.DB,expiry=Date.now()+86400000
check(typeof b.id==='string'&&/^[a-f0-9]{32}$/.test(b.id))
if(b.op==='create'){
check(Number.isInteger(b.n)&&b.n>=6&&b.n<=15)
let code=crypto.randomUUID().replaceAll('-','').slice(0,10).toUpperCase()
let board=b.board??4
check(Number.isInteger(board)&&board>=0&&board<=4&&(board===0||board===4&&b.n<=12||b.n===12),'板子与人数不符')
let g={board,useGuard:b.useGuard===true,ids:[b.id],nicknames:[nickname(b.name)],n:b.n,p:'lobby',turn:0}
await db.prepare('DELETE FROM rooms WHERE expires < ?').bind(Date.now()).run()
await db.prepare('INSERT INTO rooms VALUES (?,0,?,?)').bind(code,JSON.stringify(g),expiry).run()
return json({...view(g,0),code})
}
check(typeof b.code==='string'&&/^[A-F0-9]{10}$/.test(b.code),'请输入 10 位房间码')
for(let j=0;j<18;j++){
let row=await db.prepare('SELECT rev,data FROM rooms WHERE code=? AND expires>?').bind(b.code,Date.now()).first()
check(row,'房间不存在或已过期')
let g=JSON.parse(row.data),{changed,v}=update(g,b)
if(changed){
let res=await db.prepare('UPDATE rooms SET data=?,rev=rev+1,expires=? WHERE code=? AND rev=?').bind(JSON.stringify(g),expiry,b.code,row.rev).run()
if(!res.meta.changes)continue
}
return json(v)
}
return json({error:'房间忙，请重试'})
}catch(e){return json({error:/^[\u4e00-\u9fff]/.test(e.message)?e.message:'服务暂时不可用，请重试'})}
}}
