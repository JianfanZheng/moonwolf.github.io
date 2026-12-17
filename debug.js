let sim=null,undoStack=[]
function home(){sim=null;s=null;undoStack=[];draw()}
function startTest(){
 sim={n,board,useGuard,ids:Array.from({length:n},(_,i)=>'test'+i),nicknames:Array(n).fill(''),turn:0}
 deal(sim);undoStack=[];showSeat(0)
}
function showSeat(i){
 sim.until=0
 s=view(sim,i);choice=null;openCard=true;draw()
}
function remember(){
 undoStack.push({g:structuredClone(sim),i:s.i})
 if(undoStack.length>100)undoStack.shift()
}
function undo(){let prev=undoStack.pop();sim=prev.g;showSeat(prev.i)}
function actAs(i,op,x){
 update(sim,{id:sim.ids[i],op,x,turn:sim.turn})
 sim.until=0
}
function send(op,x){
 remember()
 try{actAs(s.i,op,x);showSeat(sim.p==='shot'?sim.shooter:s.i)}
 catch(e){undo();notify(e.message)}
}
function step(auto){
 remember()
 const turn=sim.turn
 if(auto){
  for(let i of eligible(sim)){
   if(turn!==sim.turn)break
   let v=view(sim,i)
   if(v.options.length)actAs(i,'act',v.options[rand(v.options.length)])
  }
 }
 if(turn===sim.turn)advance(sim)
 showSeat(sim.p==='shot'?sim.shooter:s.i)
}
function draw(){
 let bar='<div class="row"><b style="color:#ffdc99">☾ 单机调试</b><a href="./">返回联网版</a></div>'
 if(!sim){
 main.innerHTML='<article style="padding-top:28px">'+bar+'<h2 style="margin:22px 0 8px">模拟一桌游戏</h2><p class="muted">仅在本机运行，自动补齐玩家。可查看全部身份、切换座位和撤销操作。刷新后清空。</p>'+panel()+button('开始模拟','startTest()')+'</article>';return
 }
 let grid=sim.roles.map((r,i)=>{
 const dead=!sim.live.includes(i),done=i in sim.actions
 return button((i+1)+' · '+r+'<small>'+(done?'已提交':sim.p==='shot'&&i===sim.shooter?'待开枪':dead?'出局':choices(sim,i).length?'待行动':'存活')+'</small>','showSeat('+i+')','option '+(s.i===i?'selected ':dead?'dim ':'')+(wolf(r)?'red':''))}).join('')
 let end=sim.p==='end'
 main.innerHTML='<div class="play" style="padding-top:20px">'+bar+'<div class="row">'+button('重新选板','home()','muted')+button('重新发牌','startTest()','muted')+button('撤销上步','undo()','muted',!undoStack.length)+'</div><small>点击座位切换视角 · 计时暂停</small><div class="grid">'+grid+'</div>'+(end?'':'<div class="row">'+button('模拟剩余行动','step(true)','option')+button('直接结算','step(false)','option')+'</div><small>模拟会随机代选，直接结算会跳过未提交者。</small>')+game()+'</div>'
}
draw()
