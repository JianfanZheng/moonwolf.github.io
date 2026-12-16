import judge from './judge.mjs'
const origin='https://jianfanzheng.github.io'
export default {
 async fetch(req,env){
  const url=new URL(req.url)
  const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'86400','Cache-Control':'no-store','Vary':'Origin'}
  if(req.headers.has('Origin')&&req.headers.get('Origin')!==origin)return new Response(null,{status:403})
  if(url.pathname==='/health'&&req.method==='GET'){
    await env.DB.prepare('SELECT 1 FROM rooms LIMIT 1').first()
    return Response.json({ok:true},{headers})
  }
  if(url.pathname!=='/api/room')return new Response(null,{status:404})
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers})
  if(req.method!=='POST')return new Response(null,{status:405,headers})
  if(Number(req.headers.get('Content-Length'))>4096)return new Response(null,{status:413,headers})
  const result=await judge.fetch(req,env)
  return new Response(result.body,{status:result.status,headers:{...headers,'Content-Type':'application/json; charset=utf-8'}})
 }
}
