// Cloudflare Pages Function: /api/*  (needs KV binding ALMASI_KV + vars ADMIN_PASSWORD, SESSION_SECRET)
const enc=new TextEncoder(),J=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json','cache-control':'no-store'}});
async function sign(env,m){const k=await crypto.subtle.importKey('raw',enc.encode(env.SESSION_SECRET||env.ADMIN_PASSWORD),{name:'HMAC',hash:'SHA-256'},false,['sign']);return[...new Uint8Array(await crypto.subtle.sign('HMAC',k,enc.encode(m)))].map(b=>b.toString(16).padStart(2,'0')).join('')}
async function authed(r,env){const[x,s]=(r.headers.get('authorization')||'').slice(7).split('.');return!!(x&&s&&+x>Date.now()&&s===await sign(env,x))}
export async function onRequest({request:r,env}){
const u=new URL(r.url),p=u.pathname.replace(/^\/api\//,'').split('/'),m=r.method,kv=env.ALMASI_KV;
if(p[0]=='content'&&m=='GET'){const c=kv&&await kv.get('content');return c?new Response(c,{headers:{'content-type':'application/json','cache-control':'no-cache'}}):env.ASSETS.fetch(new URL('/default.json',u))}
if(p[0]=='img'&&m=='GET'){if(!kv)return new Response('',{status:404});const{value,metadata}=await kv.getWithMetadata('img:'+p[1],'arrayBuffer');return value?new Response(value,{headers:{'content-type':metadata?.t||'image/jpeg','cache-control':'public,max-age=31536000,immutable'}}):new Response('',{status:404})}
if(!kv||!env.ADMIN_PASSWORD)return J({error:'Missing KV binding ALMASI_KV or ADMIN_PASSWORD'},500);
if(p[0]=='login'&&m=='POST'){const{password}=await r.json().catch(()=>({}));if(!password||password!==env.ADMIN_PASSWORD){await new Promise(f=>setTimeout(f,800));return J({error:'bad'},401)}const x=Date.now()+12*36e5;return J({token:x+'.'+await sign(env,String(x))})}
if(!await authed(r,env))return J({error:'unauthorized'},401);
if(p[0]=='content'&&m=='PUT'){const b=await r.text();if(b.length>2e6)return J({error:'too big'},413);JSON.parse(b);await kv.put('content',b);return J({ok:1})}
if(p[0]=='upload'&&m=='POST'){const t=r.headers.get('content-type')||'';const b=await r.arrayBuffer();if(!t.startsWith('image/')||b.byteLength>6e6)return J({error:'bad image'},400);const id=crypto.randomUUID().replace(/-/g,'');await kv.put('img:'+id,b,{metadata:{t}});return J({url:'/api/img/'+id})}
if(p[0]=='img'&&m=='DELETE'){await kv.delete('img:'+p[1]);return J({ok:1})}
return J({error:'not found'},404)}
