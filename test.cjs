global.window={scrollTo(){}}
global.document={querySelector(){return this},addEventListener(){}}
eval(require('fs').readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0]+`
let count={}
for(let n=6;n<=12;n++)for(let j=0;j<40;j++){
g={n};start()
for(let k=0;k<500;k++){
let p=g.phase;count[p]=(count[p]||0)+1
if(g.win){go('end');break}
if(p=='dawn'){go('talk');continue}
if(p=='talk'){round('vote');continue}
if(p=='debate'){round('tie');continue}
if(p=='result'){night();continue}
let i=g.queue[0];if(!g.live.includes(i))throw Error('invalid player')
let html=action(i),opts=[...html.matchAll(/choose\\((-?\\d+)\\)/g)].map(x=>Number(x[1]))
if(!opts.length)next()
else{pick=opts[Math.floor(Math.random()*opts.length)];submit();if(g.checked!=null){if(!action(i).includes('隐藏并传递'))throw Error('check');next()}}
}
if(!g.win)throw Error('timeout')
}
console.log(count)
`)
