import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
const html=fs.readFileSync('debug.html','utf8')
assert.doesNotMatch(html,/fetch\(|localStorage|workers\.dev/)
assert.match(fs.readFileSync('index.html','utf8'),/href=".\/debug.html"/)
let el={},ctx=vm.createContext({crypto,structuredClone,document:{querySelector:()=>el},assert})
Object.defineProperty(ctx,'top',{value:ctx,writable:false,configurable:false})
assert.doesNotMatch(html,/function top\(/)
vm.runInContext(html.split('<script>')[1].split('</script>')[0],ctx)
vm.runInContext(`
for(let b of [0,1,2,3,4]){
 setup(b);startTest();showSeat(3);send('act',-3);assert.ok(s.done);undo();assert.equal(s.i,3);assert.ok(!s.done)
 step(false);assert.equal(s.p,'night')
 for(let k=0;k<200&&s.p!=='end';k++){
 for(let i=0;i<n;i++)showSeat(i)
 step(true)
 }
 assert.equal(s.p,'end');home()
}
`,ctx)
console.log('Debug simulations passed')
