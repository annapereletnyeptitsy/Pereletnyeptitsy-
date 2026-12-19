export default {async fetch(req,env){
const path=new URL(req.url).pathname
if(path==='/event'&&req.method==='POST'){
 if(req.headers.get('origin')!==new URL(req.url).origin)return new Response(null,{status:403})
 const {event,country,utm}=await req.json()
 if(!['visit','result','manager','wa','poster','download','share'].includes(event)||!/^[a-z]{0,32}$/.test(country))return new Response(null,{status:400})
 const source=String(utm).split('|').slice(0,5).map(x=>/^[а-яёa-z0-9_-]{1,48}$/i.test(x)&&!/[0-9]{8}/.test(x)?x:'').join('|')
 await env.DB.prepare("INSERT INTO counts VALUES(date('now'),?,?,?,1) ON CONFLICT(day,event,country,utm) DO UPDATE SET total=total+1").bind(event,country,source).run()
 return new Response(null,{status:204})
}
const key=path==='/'?'index.html':path.slice(1)
if(!Object.hasOwn(files,key))return new Response('404',{status:404})
const type={png:'image/png',webp:'image/webp',ttf:'font/ttf',js:'text/javascript',json:'application/json',css:'text/css',html:'text/html; charset=utf-8'}[key.split('.').pop()]||'text/plain'
return new Response(Uint8Array.from(atob(files[key]),c=>c.charCodeAt(0)),{headers:{'Content-Type':type,'Cache-Control':key.startsWith('assets/')?'public,max-age=86400':'no-cache'}})
}}
