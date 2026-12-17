const fs=require('fs'),read=p=>fs.readFileSync(p,'utf8')
const base=read('dist/index.html')
const html=base.slice(0,base.indexOf('</style>'))+read('online.html').replace('/*CONFIG*/',()=>read('judge.mjs').split('const W=')[0]).replace('/*QR*/',()=>read('qrcode.js')).replace('/*ART*/',()=>base.slice(base.indexOf('function art()'),base.indexOf('const icons')))
for(let d of ['dist/server','dist/drizzle'])fs.mkdirSync(d,{recursive:true})

fs.cpSync('drizzle','dist/drizzle',{recursive:true})
fs.writeFileSync('dist/server/index.js','const html='+JSON.stringify(html)+';\n'+read('judge.mjs'))
new Function(html.split('<script>').pop().split('</script>')[0])
// Share the board controls, player view and rule engine, without network or storage code.
const client=html.split('<script>').pop()
function part(a,b){
 const start=client.indexOf(a),end=client.indexOf(b,start+1)
 if(start<0||end<0)throw Error('Missing debug template marker '+a)
 return client.slice(start,end)
}
const local=part('function art()', 'function myName()').replace('location.hash.slice(1).toUpperCase()', "''")+part('const seat=', 'function speak(')+
 part('function selectSeat(', 'function draw()').replace('房间 '+ "'"+'+code+'+"'"+' · 倒计时结束后自动推进','本地调试 · 手动推进')+
 'const W='+read('judge.mjs').split('const W=')[1].split('const json=')[0]+'\n'+read('debug.js')
new Function(local)
const debug=html.split('<script>')[0].replace('</style>','a{color:#a6dcdb}.grid .option{font-size:14px}.red{color:#ffa7a0}.play>small{margin:8px 0 14px}.play h2{font-size:22px}</style>').replace('月隐 · 狼人杀','月隐 · 单机调试')
fs.writeFileSync('debug.html',debug+'<script>'+local+'</script></html>')
if(process.argv.includes('--pages')){
 const api=read('api-origin.txt').trim()
 if(!/^https:\/\/[a-z0-9-]+\.[a-z0-9-]+\.workers\.dev$/.test(api))throw Error('Invalid Worker origin')
 const page=html.replace("fetch('/api/room'", "fetch('"+api+"/api/room'")
 if(page===html)throw Error('Missing API endpoint')
 fs.writeFileSync('index.html',page)
}
