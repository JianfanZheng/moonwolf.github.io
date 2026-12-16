const fs=require('fs'),read=p=>fs.readFileSync(p,'utf8')
const base=read('dist/index.html')
const html=base.slice(0,base.indexOf('</style>'))+read('online.html').replace('/*CONFIG*/',()=>read('judge.mjs').split('const W=')[0]).replace('/*QR*/',()=>read('qrcode.js')).replace('/*ART*/',()=>base.slice(base.indexOf('function art()'),base.indexOf('const icons')))
for(let d of ['dist/server','dist/drizzle'])fs.mkdirSync(d,{recursive:true})

fs.cpSync('drizzle','dist/drizzle',{recursive:true})
fs.writeFileSync('dist/server/index.js','const html='+JSON.stringify(html)+';\n'+read('judge.mjs'))
new Function(html.split('<script>').pop().split('</script>')[0])
if(process.argv.includes('--pages')){
 const api=read('api-origin.txt').trim()
 if(!/^https:\/\/[a-z0-9-]+\.[a-z0-9-]+\.workers\.dev$/.test(api))throw Error('Invalid Worker origin')
 const page=html.replace("fetch('/api/room'", "fetch('"+api+"/api/room'")
 if(page===html)throw Error('Missing API endpoint')
 fs.writeFileSync('index.html',page)
}
