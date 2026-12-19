const $=id=>document.getElementById(id);
let mood='any',current=null,flying=false,lastId=null;
const NS='http://www.w3.org/2000/svg';
function svg(tag,attrs={},parent){const e=document.createElementNS(NS,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));parent?.append(e);return e}
const [db,contacts]=await Promise.all(['countries','contacts'].map(n=>fetch(n+'.json').then(r=>r.json())))
const countries=db.filter(c=>c.enabled)
document.querySelectorAll('a[href="https://pereletnye.ru/"]').forEach(a=>a.href=contacts.site)
const homeURL=location.origin+location.pathname
function track(event,country=current?.id||''){
 const params=new URLSearchParams(location.search)
 const utm=['source','medium','campaign','content','term'].map(k=>params.get('utm_'+k)||'').join('|')
 if(location.hostname.endsWith('.github.io'))return; fetch('/event',{method:'POST',body:JSON.stringify({event,country,utm}),keepalive:true}).catch(()=>{})
}
try{if(!sessionStorage.visit27){track('visit');sessionStorage.visit27=1}}catch{track('visit')}
function flag(c){let img=new Image();img.src='assets/'+c.code+'.png';img.alt=c.flag;return img}
const project=(lon,lat)=>[450+lon*2.5,250-lat*2.5]
function zoom(t,x,y){const w=900/(1+2*t),h=w/1.8;$('map').setAttribute('viewBox',[Math.max(0,Math.min(900-w,x-w/2)),Math.max(0,Math.min(500-h,y-h/2)),w,h].join(' '))}
for(let i=0;i<900;i+=50)svg('path',{d:'M'+i+' 0v500 M0 '+i+'h900',stroke:'#c8ddd9'},$('map-grid'))
$('start-marker').setAttribute('transform','translate(774 95)')
resetRoute()
function celebrate(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 for(let i=0;i<42;i++){
 const s=document.createElement('b');s.textContent='✦';s.style.cssText='position:absolute;left:50%;top:50%;color:'+['#ff6713','#fff','#ffd33f'][i%3]
 $('mapArea').append(s)
 s.animate([{transform:'scale(0)'},{transform:'rotate('+i*137+'deg) translateX('+(60+Math.random()*245)+'px) scale(2)',opacity:0}],1040).onfinish=()=>s.remove()
 }}

document.querySelectorAll('.chip').forEach(button=>button.addEventListener('click',()=>{if(flying)return;mood=button.dataset.mood;document.querySelectorAll('.chip').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button))})}));
function pick(){let list=countries.filter(c=>mood==='any'||c.moods.includes(mood));if(!list.length)list=countries;if(list.length>1)list=list.filter(c=>c.id!==lastId);const n=new Uint32Array(1);crypto.getRandomValues(n);return list[n[0]%list.length]}
function resetRoute(){zoom(0,0,0);const [x,y]=project(129.73,62.03);$('route').removeAttribute('d');$('route-mask-path').removeAttribute('d');$('land-marker').setAttribute('opacity','0');$('map-bird').setAttribute('transform',`translate(${x-4} ${y})`);$('mapStatus').textContent='Птичка готова к полёту';$('ticketDest').textContent='Секрет до взлёта';$('visual').classList.remove('flying')}
function choose(){if(flying||!countries.length)return;flying=true;current=pick();lastId=current.id;$('go').disabled=true;$('go').querySelector('span').textContent='Птичка в пути…';document.querySelectorAll('.chip').forEach(b=>b.disabled=true);$('visual').classList.add('flying');$('mapStatus').textContent='Отправляемся в путешествие…';$('ticketDest').textContent='В полёте…';$('land-marker').setAttribute('opacity','0');
if(matchMedia('(max-width: 760px)').matches)$('visual').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'center'});
const [sx,sy]=project(129.73,62.03),[ex,ey]=project(current.lon,current.lat);
const route="M774.325 94.925 C640 35 550 415 320 230 S100 260 192 245 S170 87 111 160 C70 250 420 410 "+ex+" "+ey;
const p=$('route'),mp=$('route-mask-path');p.setAttribute('d',route);mp.setAttribute('d',route);const length=p.getTotalLength();mp.setAttribute('stroke-dasharray',length+' '+length);mp.setAttribute('stroke-dashoffset',length);const dur=matchMedia('(prefers-reduced-motion: reduce)').matches?200:4400;const start=performance.now();let updated=false;const frame=now=>{const progress=Math.min(1,(now-start)/dur),dist=length*progress;mp.setAttribute('stroke-dashoffset',length-dist);const a=p.getPointAtLength(dist),b=p.getPointAtLength(Math.min(length,dist+6));let flip=b.x>=a.x?-1:1;const bob=progress===1?0:Math.sin(progress*36)*5;$('map-bird').setAttribute('transform',`translate(${a.x} ${a.y+bob}) scale(${flip} 1)`);zoom(Math.max(0,(progress-.78)/.22)**2,ex,ey);if(progress>.29&&!updated) $("mapStatus").textContent="Ищем твоё направление…";if(progress>.62&&!updated){$('mapStatus').textContent='Кажется, мы нашли кое-что особенное…';updated=true}if(progress<1)requestAnimationFrame(frame);else{const land=$('land-marker');land.setAttribute('transform',`translate(${ex} ${ey})`);$('land-label').textContent=current.name;land.setAttribute('opacity','1');$('mapStatus').textContent='Твоё путешествие ждёт тебя!';$('ticketDest').textContent=current.name;celebrate();setTimeout(()=>{flying=false;showResult(current);$('go').disabled=false;$('go').querySelector('span').textContent='Узнать мою страну';document.querySelectorAll('.chip').forEach(b=>b.disabled=false)},1100)}};requestAnimationFrame(frame)}
$('go').addEventListener('click',choose);
function showResult(c,update=true){current=c;lastId=c.id;$('destTitle').textContent=c.name;$('destTitle').append(flag(c));$('fact').textContent='Знаешь ли ты? '+c.fact;$('travel').textContent=(c.travel||'Проверь правила въезда для граждан России, пересадки и сезонность рейсов.')+' Уточни условия на даты поездки.'
$('entry').href=c.entry||document.querySelector('.fineprint a').href
$('risk').href='https://www.gov.uk/foreign-travel-advice/'+(c.id==='srilanka'?'sri-lanka':c.id)
const credits=$('credits');credits.replaceChildren()
if(c.author){
 const a=document.createElement('a');a.href=c.source;a.target='_blank';a.rel='noopener';a.textContent=c.author+' · Wikimedia Commons'
 const l=document.createElement('a');l.href={'CC BY 4.0':'https://creativecommons.org/licenses/by/4.0/','CC BY-SA 4.0':'https://creativecommons.org/licenses/by-sa/4.0/','CC BY 2.0':'https://creativecommons.org/licenses/by/2.0/','Free Art License':'https://artlibre.org/licence/lal/en/','KOGL 1':'https://www.kogl.or.kr/info/licenseTypeEn.do'}[c.license];l.textContent=c.license;l.target='_blank';l.rel='noopener'
 credits.append('Фото © ',a,' · ',l,' · Кадрирование, WebP')
}
track('result',c.id);$('destImg').src='assets/'+c.id+'.webp';$('destImg').alt=c.photo;$('imageCaption').textContent=c.photo;$('fortune').textContent=c.fortune;$('season').textContent=c.season;$('sightsGrid').replaceChildren();c.sights.forEach(([icon,name,desc])=>{const a=document.createElement('article');a.className='sight';const i=document.createElement('span');i.className='sight-icon';i.textContent=icon;const h=document.createElement('h4');h.textContent=name;const p=document.createElement('p');p.textContent=desc;a.append(i,h,p);$('sightsGrid').append(a)});for(const [id,url] of [['wa',contacts.whatsapp],['manager',contacts.telegram]])$(id).href=url+'?text='+encodeURIComponent('Здравствуйте! Мне выпало туристическое предсказание на 2027 год — '+c.name+'. Хочу узнать о возможностях путешествия.');$('feedback').textContent='';$('home').hidden=true;$('result').hidden=false;if(update){const url=new URL(location.href);url.searchParams.set('country',c.id);history.replaceState(null,'',url)}window.scrollTo({top:0,behavior:'instant'});$('back').focus({preventScroll:true})}
function goHome(){$('result').hidden=true;$('home').hidden=false;resetRoute();const url=new URL(location.href);url.searchParams.delete('country');history.replaceState(null,'',url);window.scrollTo({top:0,behavior:'instant'});$('go').focus({preventScroll:true})}
$('back').addEventListener('click',goHome);
const linked=countries.find(c=>c.id===new URLSearchParams(location.search).get('country'));if(linked)showResult(linked,false);
const loadImg=src=>new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=rej;im.src=src});
function wrapLines(ctx,text,max){let line='',lines=[];for(const word of text.split(' ')){const test=line?line+' '+word:word;if(ctx.measureText(test).width>max&&line){lines.push(line);line=word}else line=test}if(line)lines.push(line);return lines}
function printLines(ctx,text,x,y,max,lineHeight){for(const line of wrapLines(ctx,text,max)){ctx.fillText(line,x,y);y+=lineHeight}return y}
async function createCard(c){await document.fonts.ready;const [pic,logo]=await Promise.all([loadImg('assets/'+c.id+'.webp'),loadImg('assets/logo.png')]);const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1920;const ctx=canvas.getContext('2d');ctx.fillStyle='#FBF6E8';ctx.fillRect(0,0,1080,1920);ctx.drawImage(logo,52,30,430,100);ctx.textAlign='right';ctx.fillStyle='#FF6713';ctx.font='700 51px Inter, Arial';ctx.fillText('2027 ✦',1028,94);ctx.textAlign='left';const x=52,y=151,w=976,h=570;ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,34);ctx.clip();const sc=Math.max(w/pic.width,h/pic.height),dw=pic.width*sc,dh=pic.height*sc;ctx.drawImage(pic,x+(w-dw)/2,y+(h-dh)/2,dw,dh);const grad=ctx.createLinearGradient(0,y+h-180,0,y+h);grad.addColorStop(0,'#0000');grad.addColorStop(1,'#0009');ctx.fillStyle=grad;ctx.fillRect(x,y+h-180,w,180);ctx.fillStyle='#fff';ctx.font='700 27px Inter, Arial';ctx.fillText(c.photo,x+26,y+h-(c.author?57:28));if(c.author){ctx.font='400 21px Inter, Arial';ctx.fillText('© '+c.author+' · Wikimedia Commons · '+c.license+' · Кадрирование',x+26,y+h-23,w-52)}ctx.restore();ctx.fillStyle='#FF6713';ctx.font='700 26px Inter, Arial';ctx.fillText('МОЁ ТУРИСТИЧЕСКОЕ ПРЕДСКАЗАНИЕ НА 2027 ГОД',52,773);ctx.fillStyle='#191a15';let titleSize=88;ctx.font='700 '+titleSize+'px Inter, Arial';while(ctx.measureText(c.name).width>814&&titleSize>38){titleSize--;ctx.font='700 '+titleSize+'px Inter, Arial'}ctx.fillText(c.name,52,870);const f=await loadImg(flag(c).src);ctx.drawImage(f,900,803,122,122*f.height/f.width);ctx.font='400 34px Inter, Arial';let pos=printLines(ctx,c.fortune,52,928,976,45)+10;ctx.font='700 26px Inter, Arial';ctx.fillStyle='#FF6713';pos=printLines(ctx,'Когда особенно красиво: '+c.season,52,pos+9,976,35)+21;ctx.fillStyle='#191a15';ctx.font='700 38px Inter, Arial';ctx.fillText('Что тебя ждёт',52,pos);pos+=54;for(let i=0;i<c.sights.length;i++){const [,name,desc]=c.sights[i];ctx.fillStyle='#FFD33F';ctx.beginPath();ctx.arc(67,pos-9,15,0,2*Math.PI);ctx.fill();ctx.font='700 28px Inter, Arial';ctx.fillStyle='#191a15';ctx.fillText(name,94,pos);ctx.font='400 23px Inter, Arial';ctx.fillStyle='#514e43';pos=printLines(ctx,desc,94,pos+31,930,29)+26;}ctx.fillStyle='#FFD33F';ctx.fillRect(0,1670,1080,250)
ctx.fillStyle='#191a15';ctx.font='700 36px Inter'
ctx.fillText('Куда тебя зовёт 2027?',185,1780)
ctx.font='400 28px Inter';ctx.fillText('Узнай по QR-коду',185,1830)
const bird=await loadImg('assets/flying-bird.png')
ctx.drawImage(bird,36,1710,130,130*bird.height/bird.width)
let qr=qrcode(0,'M');qr.addData(homeURL);qr.make()
const n=qr.getModuleCount(),size=Math.floor(220/(n+8))
ctx.fillStyle='white';ctx.fillRect(808,1685,220,220);ctx.fillStyle='black'
for(let i=0;i<n;i++)for(let k=0;k<n;k++)if(qr.isDark(i,k))ctx.fillRect(918+(k-n/2)*size,1795+(i-n/2)*size,size,size)
return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject()))
}
$('save').onclick=async()=>{
 $('save').disabled=true
 try{
 const blob=await createCard(current)
 const file=new File([blob],'travel-2027.png',{type:'image/png'})
 const url=URL.createObjectURL(blob)
 $('download').href=$('preview').src=url
 $('native').hidden=!navigator.canShare?.({files:[file]})
 $('native').onclick=()=>navigator.share({files:[file]}).catch(()=>{})
 $('poster').onclose=()=>URL.revokeObjectURL(url)
 $('poster').showModal();track('poster')
 }catch{$('feedback').textContent='Не удалось создать открытку. Попробуй ещё раз.'}
 finally{$('save').disabled=false}
}
$('download').onclick=()=>track('download')
for(const id of ['wa','manager'])$(id).onclick=()=>track(id)
$('share').onclick=()=>{
 track('share')
 const msg='Мне выпала страна — '+current.name+'! А куда тебя зовёт 2027?'
 $('tg').href='https://t.me/share/url?url='+encodeURIComponent(homeURL)+'&text='+encodeURIComponent(msg)
 $('wh').href='https://wa.me/?text='+encodeURIComponent(msg+' '+homeURL)
 $('copy').textContent='Скопировать ссылку';$('link').hidden=true;$('social').showModal()
}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(homeURL);$('copy').textContent='Ссылка скопирована'}catch{$('link').hidden=false;$('link').value=homeURL;$('link').select()}}

