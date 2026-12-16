'use strict';
// Local companion server, Node.js 20+. Keep the listening address private.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const port=Number(process.env.PORT)||8173;
const root=path.resolve(process.env.MANKIZ_DATA||path.join(__dirname,'private-data'));
const mime={html:'text/html',js:'application/javascript',css:'text/css',svg:'image/svg+xml',json:'application/json',png:'image/png'};
const sessions=new Map(),limits=new Map();
const derive=require('node:util').promisify(crypto.scrypt);
const random=()=>crypto.randomBytes(32).toString('hex');
async function main(req,res){
 const url=new URL(req.url,'http://localhost');
 const send=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data))};
 if(!['127.0.0.1:'+port,'localhost:'+port].includes(req.headers.host))return send(403,{});
 if(!url.pathname.startsWith('/api/')){
  const name=url.pathname==='/'?'index.html':url.pathname.slice(1);
  if(!/^[a-z0-9_-]+\.(html|js|css|svg|json|png)$/i.test(name)||name==='server.js')return send(404,{});
  return fs.readFile(path.join(__dirname,name),(err,b)=>{
   if(err)return send(404,{});
   res.writeHead(200,{'Content-Type':mime[name.split('.').pop()]+'; charset=utf-8','Cache-Control':'no-cache'});res.end(b)
  })
 }
 if(req.method!=='POST'||req.headers.origin!=='http://'+req.headers.host||req.headers['content-type']!=='application/json')return send(403,{});
 let bytes=0,chunks=[];
 for await(const part of req){bytes+=part.length;if(bytes>8*1024*1024)return send(413,{});chunks.push(part)}
 let body;try{body=JSON.parse(Buffer.concat(chunks).toString())}catch{return send(400,{})}
 const op=url.pathname.slice(5),sid=req.headers.cookie?.match(/(?:^|; )manki=([a-f0-9]{64})/)?.[1];
 const logged=sessions.get(sid);
 if(op==='logout'){sessions.delete(sid);res.setHeader('Set-Cookie','manki=; Max-Age=0; HttpOnly; SameSite=Strict; Path=/');return send(200,{})}
 if(op==='tutor'){
  if(!process.env.TUTOR_URL||!process.env.TUTOR_MODEL||typeof body.prompt!=='string'||body.prompt.length>4200)return send(503,{});
  const ai=await fetch(process.env.TUTOR_URL,{method:'POST',signal:AbortSignal.timeout(45000),headers:{'Content-Type':'application/json',...(process.env.TUTOR_KEY?{Authorization:'Bearer '+process.env.TUTOR_KEY}:{})},body:JSON.stringify({model:process.env.TUTOR_MODEL,messages:[{role:'user',content:body.prompt}],max_tokens:850})});
  if(!ai.ok)return send(502,{});
  const reply=(await ai.json()).choices?.[0]?.message?.content;
  return reply?send(200,{reply}):send(502,{})
 }
 const auth=['login','register'].includes(op);
 if(!auth&&(!logged||logged.exp<Date.now()))return send(401,{});
 const name=auth?String(body.name||'').trim().toLowerCase():logged.name;
 if(!/^[\p{L}\p{N}_-]{3,32}$/u.test(name))return send(400,{});
 const file=path.join(root,crypto.createHash('sha256').update(name).digest('hex')+'.json');
 fs.mkdirSync(root,{recursive:true,mode:0o700});
 const get=()=>JSON.parse(fs.readFileSync(file,'utf8'));
 if(auth){
  const attempts=(limits.get(name)||[]).filter(t=>Date.now()-t<60000);if(attempts.length>=10)return send(429,{});limits.set(name,[...attempts,Date.now()]);
  if(typeof body.password!=='string'||body.password.length<10||body.password.length>256)return send(400,{});
  const user=fs.existsSync(file)?get():null;
  const salt=user?.salt||random(),hash=await derive(body.password,salt,64);
  if(op==='register'){
    if(user||fs.existsSync(file))return send(409,{});
    fs.writeFileSync(file,JSON.stringify({name,salt,hash:hash.toString('hex'),version:0,data:null}),{flag:'wx',mode:0o600});
  }else if(!user||!crypto.timingSafeEqual(hash,Buffer.from(user.hash,'hex')))return send(401,{});
  const token=random();sessions.delete(sid);sessions.set(token,{name,exp:Date.now()+86400000});
  res.setHeader('Set-Cookie','manki='+token+'; HttpOnly; SameSite=Strict; Path=/');
  return send(200,{name,version:get().version})
 }
 const user=get();
 if(op==='save'){
   if(body.name!==user.name||user.version!==body.version)return send(409,{});
   if(!Array.isArray(body.data?.cards)||!Array.isArray(body.data?.decks))return send(400,{});
   if(user.data)fs.copyFileSync(file,file+'.previous');
   user.data=body.data;user.version++;
   fs.writeFileSync(file+'.tmp',JSON.stringify(user),{mode:0o600});fs.renameSync(file+'.tmp',file)
 }
 if(op==='previous'&&!fs.existsSync(file+'.previous'))return send(404,{});
 return send(200,{name,version:user.version,data:op==='previous'?JSON.parse(fs.readFileSync(file+'.previous','utf8')).data:op==='load'?user.data:undefined})
}
http.createServer((req,res)=>main(req,res).catch(()=>{if(!res.headersSent)res.writeHead(500);res.end()})).listen(port,'127.0.0.1',()=>console.log('MankiZ http://127.0.0.1:'+port));
