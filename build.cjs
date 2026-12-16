const fs=require('fs'),read=p=>fs.readFileSync(p,'utf8')
const base=read('dist/index.html')
const html=base.slice(0,base.indexOf('</style>'))+read('online.html').replace('/*CONFIG*/',()=>read('judge.mjs').split('const W=')[0]).replace('/*QR*/',()=>read('qrcode.js')).replace('/*ART*/',()=>base.slice(base.indexOf('function art()'),base.indexOf('const icons')))
for(let d of ['dist/server','dist/drizzle'])fs.mkdirSync(d,{recursive:true})

fs.cpSync('drizzle','dist/drizzle',{recursive:true})
fs.writeFileSync('dist/server/index.js','const html='+JSON.stringify(html)+';\n'+read('judge.mjs'))
new Function(html.split('<script>').pop().split('</script>')[0])
