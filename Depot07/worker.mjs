const html="<!doctype html><html lang=ru><meta charset=utf-8><meta name=viewport content=\"width=device-width,initial-scale=1,user-scalable=no\"><title>DEPOT / 07</title>\n<style>\n*{box-sizing:border-box;touch-action:none;user-select:none}body{margin:0;background:#132028;color:white;font:15px Arial;overflow:hidden}canvas,main,#pad{position:fixed;inset:0;width:100%;height:100%}main{display:grid;align-content:center;padding:6vw;background:linear-gradient(90deg,#081821f7,transparent)}h1{font:italic 1000 min(14vw,17vh) Arial;letter-spacing:-.08em;margin:0 0 2vh}b,small{color:#ffc054}small{font-weight:bold;letter-spacing:3px}button{background:#142632ee;color:white;border:1px solid #ffffff42;border-radius:6px;padding:14px;text-align:left;font:bold 16px Arial;cursor:pointer;margin:3px 0;width:min(360px,90vw)}button:hover,button:first-of-type{background:#ffbb44;color:#18232b}p{margin:1vh 0;max-width:370px;line-height:1.4}#pad{display:none}i{position:absolute;border:2px solid #ffffff88;border-radius:50%;background:#13212a66;display:grid;place-items:center;font:bold 14px Arial;width:62px;height:62px}#stick{left:6%;bottom:10%;width:108px;height:108px}#dot{background:#fff9;width:42px;height:42px}#fire{right:5%;bottom:9%;width:86px;height:86px;background:#e88b2866}#reload{right:20%;bottom:6%}#out{right:2%;top:3%;height:37px;width:37px}\nmain{overflow:auto;touch-action:pan-y} \n</style><canvas id=c></canvas><div id=pad><i id=stick><i id=dot></i></i><i id=fire>ОГОНЬ</i><i id=reload>R</i><i id=out>×</i></div>\n<main id=menu><small>07　 /　ГРУЗОВОЙ ТЕРМИНАЛ</small><h1>DEPOT<b>07</b></h1>\n<button onclick=\"start(0)\">01　Тренировка · против бота</button>\n<button onclick=\"start(1)\">02　Дуэль · друг против друга</button>\n<button onclick=\"start(2)\">03　Вдвоём против двух ботов</button>\n<p id=info></p><p id=hint></p></main>\n<script id=\"engine\">\nconst map=[\n'11111111111111111',\n'1.....1...1.....1',\n'1..22...3...22..1',\n'1.....1...1.....1',\n'111.111...111.111',\n'1.......2.......1',\n'1..33.1...1.33..1',\n'1.....11111.....1',\n'1..2.........2..1',\n'1....33...33....1',\n'111.1...2...1.111',\n'1.....1...1.....1',\n'11111111111111111']\nconst {cos,sin,hypot,atan2,abs,min,max}=Math\nfunction wall(x,y){return +map[y|0][x|0]}\nfunction clear(p,q){\n let n=Math.ceil(hypot(q.x-p.x,q.y-p.y)*18)\n for(let i=1;i<n;i++)if(wall(p.x+(q.x-p.x)*i/n,p.y+(q.y-p.y)*i/n))return false\n return true\n}\nfunction path(p,q){\n let start=(p.y|0)*17+(p.x|0),end=(q.y|0)*17+(q.x|0),queue=[end],prev={[end]:end}\n for(let a of queue){\n if(a===start){let k=prev[a];return {x:k%17+.5,y:(k/17|0)+.5}}\n for(let b of [a+1,a-1,a+17,a-17])if(!prev[b]&&!wall(b%17,b/17)){prev[b]=a;queue.push(b)}\n }return q\n}\nfunction round(g){\n g.p=Array.from({length:g.mode===2?4:2},(_,i)=>{\n let t=g.mode===2?Number(i>1):i\n return {x:t?15.5:1.5,y:i%2===1&&g.mode===2?8.5:5.5,t,a:t?Math.PI:0,h:100,m:24,r:0,f:0,hit:0,aim:0,bot:g.mode===0?i===1:i>=2}})\n g.pause=0;g.time=90\n}\nfunction game(mode){let g={mode,s:[0,0],wait:mode!==0};round(g);return g}\nfunction tick(g,inputs){\n if(g.wait)return\n let dt=.025\n if(g.pause>0){\n if((g.pause-=dt)<=0){if(max(...g.s)>=5)g.s=[0,0];round(g)}\n return}\n g.time-=dt\n for(let [i,p] of g.p.entries()){\n if(p.h<=0)continue\n let u=inputs[i]||{},x=u.x||0,y=u.y||0,fire=u.fire\n let enemies=g.p.filter(q=>q.t!==p.t&&q.h>0)\n let dist=q=>hypot(q.x-p.x,q.y-p.y)\n if(!enemies.length)break\n if(p.bot){\n enemies.sort((a,b)=>dist(a)-dist(b))\n let target=enemies.find(q=>clear(p,q)),q=target||path(p,enemies[0])\n p.a=atan2(q.y-p.y,q.x-p.x)\n p.aim=target?p.aim+dt:0\n y=target?0:.65;fire=p.aim>.55&&Math.random()<.12\n }else if(Number.isFinite(u.a))p.a=u.a\n let speed=.081/max(1,hypot(x,y)),dx=(y*cos(p.a)-x*sin(p.a))*speed,dy=(x*cos(p.a)+y*sin(p.a))*speed\n function free(x,y){return [-.19,.19].every(a=>[-.19,.19].every(b=>!wall(x+a,y+b)))}\n if(free(p.x+dx,p.y))p.x+=dx\n if(free(p.x,p.y+dy))p.y+=dy\n p.f-=dt;p.hit-=dt\n if(p.r>0){if((p.r-=dt)<=0)p.m=24;continue}\n if((u.r&&p.m<24)||!p.m){p.r=1.45;continue}\n if(fire&&p.f<=0){\n p.m--;p.f=p.bot?.31:.115\n let a=p.a+(Math.random()-.5)*(p.bot?.15:.014)\n for(let q of enemies.sort((a,b)=>dist(a)-dist(b))){\n let X=q.x-p.x,Y=q.y-p.y\n if(X*cos(a)+Y*sin(a)>0&&abs(X*sin(a)-Y*cos(a))<.255&&clear(p,q)){\n q.h=max(0,q.h-(p.bot?17:26));p.hit=.14;break}\n }\n }\n }\n let alive=[0,1].map(t=>g.p.some(p=>p.t===t&&p.h>0))\n if(!alive[0]||!alive[1]||g.time<=0){g.win=!alive[0]?1:!alive[1]?0:-1;if(g.win>=0)g.s[g.win]++;g.pause=max(...g.s)>=5?5:2.5}\n}\n</script>\n<script>\nconst $=s=>document.getElementById(s),ctx=$('c').getContext('2d'),mobile=matchMedia('(pointer:coarse)').matches\nlet g=game(0),me=0,active=false,id='',angle=.34,keys={},joy=[0,0],shoot=false,tap=false,re=false,gen=0,audio,lastF=0,lastH=100,dmg=0,W,H,F\nlet online=location.protocol.startsWith('http')\n$('hint').textContent=mobile?'Поверни телефон боком. Слева ходьба, справа обзор. Кнопка R перезаряжает оружие.':'WASD — ходьба · мышь — обзор · ЛКМ — огонь · R — перезарядка · Esc — меню'\nif(!/^#[a-z0-9-]{5,48}$/i.test(location.hash))location.hash=crypto.randomUUID().slice(0,8)\n$('info').textContent='Комната '+location.hash.slice(1)+' · нажми, чтобы скопировать ссылку'\n$('info').style='cursor:pointer;color:#ffc054'\n$('info').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);$('info').textContent='Ссылка скопирована · '+location.hash.slice(1)}catch{$('info').textContent=location.href}}\nfunction input(){let u={x:joy[0]||(+!!keys.KeyD-!!keys.KeyA),y:joy[1]||(+!!keys.KeyW-!!keys.KeyS),a:angle,fire:shoot||tap,r:re};tap=re=false;return u}\nlet ws,timer\nfunction sync(n){\n let sock=ws=new WebSocket('wss://'+location.host+'/match/'+g.mode+'/'+location.hash.slice(1))\n sock.onopen=()=>{if(n!==gen)return sock.close();timer=setInterval(()=>{if(sock.readyState===1&&sock.bufferedAmount<1024)sock.send(JSON.stringify(input()))},40)}\n sock.onmessage=e=>{\n if(n!==gen)return\n let d=JSON.parse(e.data)\n if(d.error)return quit(d.error)\n if(!id||g.pause>0&&!d.g.pause||g.wait&&!d.g.wait)angle=d.g.p[d.i].a\n id='joined';me=d.i;g=d.g\n }\n sock.onclose=()=>{if(n===gen)quit('Связь потеряна. Нажми режим ещё раз.')}\n}\nfunction start(m){\n if(m&&!online){$('info').textContent='Открой сайт игры';return}\n audio??=new AudioContext();audio.resume()\n g=game(m);active=true;angle=0;me=0;id='';gen++\n $('menu').style.display='none'\n if(mobile){$('pad').style.display='block';document.documentElement.requestFullscreen?.().catch(()=>{})}\n else $('c').requestPointerLock?.()\n if(m)sync(gen)\n}\nfunction reset(){keys={};joy=[0,0];shoot=tap=re=false;$('dot').style.transform=''}\nfunction quit(err){\n clearInterval(timer);ws?.close()\n id='';gen++;active=false;reset();document.exitPointerLock?.();$('menu').style.display='grid';$('pad').style.display='none'\n if(typeof err==='string')$('info').textContent=err\n}\nonpagehide=()=>quit();onblur=reset\nonkeydown=e=>{keys[e.code]=1;if(e.code==='KeyR')re=true;if(e.code==='Escape')quit()}\nonkeyup=e=>keys[e.code]=0\ndocument.onpointerlockchange=()=>{if(!document.pointerLockElement&&active&&!mobile)quit()}\nonmousemove=e=>{if(active&&!mobile&&(document.pointerLockElement||e.buttons))angle+=e.movementX*.003}\n$('c').onmousedown=e=>{if(active&&!mobile&&e.button===0)shoot=tap=true}\nonmouseup=()=>shoot=false\nlet fingers={}\n$('pad').onpointerdown=e=>{\n let k=e.target.id\n if(k==='out')return quit()\n if(k==='reload'){re=true;return}\n let move=k==='stick'||k==='dot'||k==='pad'&&e.clientX<innerWidth*.4\n if(k==='fire')shoot=tap=true\n fingers[e.pointerId]={move,k,x:e.clientX}\n $('pad').setPointerCapture(e.pointerId)\n drag(e)\n}\nfunction drag(e){\n let f=fingers[e.pointerId];if(!f)return\n if(f.move){let b=$('stick').getBoundingClientRect(),x=e.clientX-b.left-54,y=e.clientY-b.top-54,s=max(1,hypot(x,y)/36)\n joy=[abs(x)<9?0:x/36/s,abs(y)<9?0:-y/36/s];$('dot').style.transform='translate('+x/s+'px,'+y/s+'px)'}\n else {angle+=(e.clientX-f.x)*.006;f.x=e.clientX}\n}\n$('pad').onpointermove=drag\n$('pad').onpointerup=$('pad').onpointercancel=e=>{let f=fingers[e.pointerId];if(!f)return;if(f.move){joy=[0,0];$('dot').style.transform=''}if(f.k==='fire')shoot=false;delete fingers[e.pointerId]}\nsetInterval(()=>{if(active&&!g.mode){let r=g.pause;tick(g,[input()]);if(r>0&&!g.pause)angle=0}},25)\nfunction bang(){\n let b=audio.createBuffer(1,5400,44100),d=b.getChannelData(0)\n for(let i=0;i<d.length;i++)d[i]=(Math.random()-.5)*Math.exp(-i/1300)*.65\n let s=audio.createBufferSource();s.buffer=b;s.connect(audio.destination);s.start()\n}\nfunction box(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}\nfunction label(str,x,y,size,color='#fff',align='center'){ctx.fillStyle=color;ctx.font='bold '+size+'px Arial';ctx.textAlign=align;ctx.fillText(str,x,y)}\nfunction texture(k){\n let a=document.createElement('canvas');a.width=a.height=256\n let t=a.getContext('2d')\n function rect(x,y,w,h,c){t.fillStyle=c;t.fillRect(x,y,w,h)}\n rect(0,0,256,256,['','#cfc2a9','#be5329','#397089'][k])\n if(k===1){\n for(let y=0;y<256;y+=32){rect(0,y,256,2,'#0002');for(let x=y%64;x<256;x+=64)rect(x,y,2,32,'#0002')}\n rect(0,185,256,71,'#395261');rect(0,172,256,8,'#bc5d2a');rect(0,0,256,9,'#5a5b54')\n }else{\n for(let x=0;x<256;x+=24){rect(x,0,8,256,'#0003');rect(x+8,0,3,256,'#fff3')}\n for(let y of [0,240])rect(0,y,256,16,'#20293099')\n rect(15,43,90,49,'#162933');t.font='bold 36px Arial';t.fillStyle='#ffe5b1';t.fillText(k===2?'B–2':'A–7',24,80)\n for(let i=0;i<5;i++)rect(21+i*13,100,7,13,'#ffbd43')\n }\n for(let i=0;i<9000;i++)rect(Math.random()*256,Math.random()*256,2,2,Math.random()<.5?'#0001':'#fff1')\n return a\n}\nconst tex=[null,texture(1),texture(2),texture(3)]\nfunction soldier(friend){\n let a=document.createElement('canvas');a.width=120;a.height=240\n let t=a.getContext('2d'),color=friend?'#42cbff':'#ff623c'\n function r(x,y,w,h,c){t.fillStyle=c;t.beginPath();t.roundRect(x,y,w,h,Math.min(7,w/2,h/2));t.fill()}\n for(let x of [24,69]){r(x,128,28,100,'#253445');r(x,168,27,26,'#101d28');r(x-4,217,35,22,'#11171d')}\n r(23,54,74,90,color);r(29,62,62,82,'#18252d');r(33,75,53,28,'#43525a')\n for(let i=0;i<3;i++)r(33+i*19,110,16,26,'#526068')\n r(34,4,52,57,'#152632');r(31,3,58,24,color);r(39,28,42,13,'#8caab7')\n for(let x of [5,89]){r(x,59,26,63,'#273944');r(x,60,26,23,color)}\n r(12,93,94,21,'#101921');r(50,80,20,31,'#414f55');r(54,85,12,12,'#050908')\n return a\n}\nlet sprites=[soldier(false),soldier(true)]\nfunction draw(){\n requestAnimationFrame(draw)\n let w=min(1280,innerWidth*1.25)|0,h=w*innerHeight/innerWidth|0\n if(W!==w||H!==h){$('c').width=W=w;$('c').height=H=h;F=W*.63}\n let p=g.p[me],a=active?angle:.45+.15*sin(performance.now()/3000),C=cos(a),S=sin(a),L=W/2,M=H/2,U=min(H/540,W/820)\n if(!active)p={x:4.5,y:5.5}\n let grad=ctx.createLinearGradient(0,0,0,H)\n for(let [t,c] of [[0,'#4e9bbe'],[.49,'#ffebbe'],[.5,'#b5a997'],[1,'#505861']])grad.addColorStop(t,c)\n box(0,0,W,H,grad)\n for(let d=1;d<22;d++)box(0,M+F*.65/d,W,1,'#2223')\n let z=[]\n for(let i=0;i<W;i+=2){\n let j=(i-L)/F,dx=C-j*S,dy=S+j*C,x=p.x|0,y=p.y|0,sx=dx>0?1:-1,sy=dy>0?1:-1,tx=(x+(dx>0?1:0)-p.x)/dx,ty=(y+(dy>0?1:0)-p.y)/dy,d,side,k\n do{side=tx>ty;if(side){d=ty;ty+=abs(1/dy);y+=sy}else{d=tx;tx+=abs(1/dx);x+=sx}}while(!(k=+map[y][x]))\n z.push(d)\n let u=(side?p.x+d*dx:p.y+d*dy)%1,b=F/d*1.3\n ctx.drawImage(tex[k],u*256|0,0,1,256,i,M-b/2,2,b)\n box(i,M-b/2,2,b,'rgba(12,25,38,'+min(.65,(side?.23:.04)+d*.025)+')')\n }\n if(!active)return\n let players=g.p.filter(q=>q!==p&&q.h>0).map(q=>{let x=q.x-p.x,y=q.y-p.y;return {q,d:x*C+y*S,v:y*C-x*S}}).sort((a,b)=>b.d-a.d)\n for(let {q,d,v} of players){\n if(d<.09)continue\n let b=F/d*1.26,l=L+v*F/d-b/4\n for(let i=max(0,Math.ceil(l/2)*2);i<min(W,l+b/2);i+=2)if(z[i/2]>d)ctx.drawImage(sprites[+(q.t===p.t)],(i-l)*240/b|0,0,1,240,i,M-b*.49,2,b)\n }\n if(p.f>lastF)bang();lastF=p.f\n if(p.h<lastH)dmg=.3;lastH=p.h\n if(p.h>0){\n ctx.save();ctx.translate(L+10*U,H+(p.r>0?95:0)*U);ctx.scale(U,U)\n function poly(c,...points){ctx.beginPath();ctx.fillStyle=c;for(let j=0;j<points.length;j+=2)ctx.lineTo(points[j],points[j+1]);ctx.closePath();ctx.fill()}\n if(p.f>.065)poly('#ffca51',56,-146,12,-203,53,-183,77,-222,78,-163,118,-170)\n poly('#374e5a',-34,0,79,-114,130,-82,101,0)\n poly('#111c25',43,-167,78,-174,259,-58,277,0,118,0)\n poly('#52616a',43,-167,78,-174,259,-58,163,-73)\n poly('#293843',163,-73,259,-58,277,0,186,0)\n poly('#e89a34',92,-110,143,-69,150,-53,99,-94)\n for(let j=0;j<6;j++)box(70+j*10,-156+j*7,11,6,'#18222d')\n box(122,-152,66,54,'#0c151d');box(132,-144,46,33,'#496572');box(152,-130,6,6,'#ff542d')\n ctx.restore()\n for(let s of [-1,1]){box(L+s*7*U,M-U,s*10*U,2*U,'white');box(L-U,M+s*7*U,2*U,s*10*U,'white')}\n if(p.hit>0)label('×',L,M+10*U,32*U,'#ffb441')\n }\n if(dmg>0){box(0,0,W,H,'rgba(255,40,0,'+dmg+')');dmg-=.02}\n ctx.save();ctx.scale(U,U);let l=L/U,m=M/U\n box(l-110,12,220,48,'#0d192aea')\n label(g.s[0],l-77,47,30,'#50d5ff');label(g.s[1],l+77,47,30,'#ff7040')\n label(Math.ceil(g.time),l,45,25);label('ДО 5 ПОБЕД',l,79,13)\n box(15,15,136,104,'#101926bb')\n map.forEach((row,y)=>[...row].forEach((k,x)=>{if(+k)box(15+x*8,15+y*8,8,8,'#9faeb987')}))\n for(let q of g.p)if(q.t===p.t&&q.h>0)box(12+q.x*8,12+q.y*8,6,6,q===p?'#ffce45':'#5cf')\n box(l-139,2*m-53,278,45,'#0d192ade')\n label('+ '+p.h,l-75,2*m-21,26,p.t?'#ff7549':'#54d5ff')\n label(p.r>0?'ЗАРЯДКА':p.m+' / 24',l+65,2*m-21,22,'#ffce54')\n let msg=g.wait?'Ждём друга · '+location.hash.slice(1)+'':g.pause>0?g.win<0?'Время вышло':(max(...g.s)>=5?'Матч':'Раунд')+(g.win===p.t?' выигран':' проигран'):!p.h?'Ты выбыл до конца раунда':''\n if(msg){box(l-233,m-65,466,64,'#0b1828ed');label(msg,l,m-24,25)}\n ctx.restore()\n}\ndraw()\n</script></html>\n"

const map=[
'11111111111111111',
'1.....1...1.....1',
'1..22...3...22..1',
'1.....1...1.....1',
'111.111...111.111',
'1.......2.......1',
'1..33.1...1.33..1',
'1.....11111.....1',
'1..2.........2..1',
'1....33...33....1',
'111.1...2...1.111',
'1.....1...1.....1',
'11111111111111111']
const {cos,sin,hypot,atan2,abs,min,max}=Math
function wall(x,y){return +map[y|0][x|0]}
function clear(p,q){
 let n=Math.ceil(hypot(q.x-p.x,q.y-p.y)*18)
 for(let i=1;i<n;i++)if(wall(p.x+(q.x-p.x)*i/n,p.y+(q.y-p.y)*i/n))return false
 return true
}
function path(p,q){
 let start=(p.y|0)*17+(p.x|0),end=(q.y|0)*17+(q.x|0),queue=[end],prev={[end]:end}
 for(let a of queue){
 if(a===start){let k=prev[a];return {x:k%17+.5,y:(k/17|0)+.5}}
 for(let b of [a+1,a-1,a+17,a-17])if(!prev[b]&&!wall(b%17,b/17)){prev[b]=a;queue.push(b)}
 }return q
}
function round(g){
 g.p=Array.from({length:g.mode===2?4:2},(_,i)=>{
 let t=g.mode===2?Number(i>1):i
 return {x:t?15.5:1.5,y:i%2===1&&g.mode===2?8.5:5.5,t,a:t?Math.PI:0,h:100,m:24,r:0,f:0,hit:0,aim:0,bot:g.mode===0?i===1:i>=2}})
 g.pause=0;g.time=90
}
function game(mode){let g={mode,s:[0,0],wait:mode!==0};round(g);return g}
function tick(g,inputs){
 if(g.wait)return
 let dt=.025
 if(g.pause>0){
 if((g.pause-=dt)<=0){if(max(...g.s)>=5)g.s=[0,0];round(g)}
 return}
 g.time-=dt
 for(let [i,p] of g.p.entries()){
 if(p.h<=0)continue
 let u=inputs[i]||{},x=u.x||0,y=u.y||0,fire=u.fire
 let enemies=g.p.filter(q=>q.t!==p.t&&q.h>0)
 let dist=q=>hypot(q.x-p.x,q.y-p.y)
 if(!enemies.length)break
 if(p.bot){
 enemies.sort((a,b)=>dist(a)-dist(b))
 let target=enemies.find(q=>clear(p,q)),q=target||path(p,enemies[0])
 p.a=atan2(q.y-p.y,q.x-p.x)
 p.aim=target?p.aim+dt:0
 y=target?0:.65;fire=p.aim>.55&&Math.random()<.12
 }else if(Number.isFinite(u.a))p.a=u.a
 let speed=.081/max(1,hypot(x,y)),dx=(y*cos(p.a)-x*sin(p.a))*speed,dy=(x*cos(p.a)+y*sin(p.a))*speed
 function free(x,y){return [-.19,.19].every(a=>[-.19,.19].every(b=>!wall(x+a,y+b)))}
 if(free(p.x+dx,p.y))p.x+=dx
 if(free(p.x,p.y+dy))p.y+=dy
 p.f-=dt;p.hit-=dt
 if(p.r>0){if((p.r-=dt)<=0)p.m=24;continue}
 if((u.r&&p.m<24)||!p.m){p.r=1.45;continue}
 if(fire&&p.f<=0){
 p.m--;p.f=p.bot?.31:.115
 let a=p.a+(Math.random()-.5)*(p.bot?.15:.014)
 for(let q of enemies.sort((a,b)=>dist(a)-dist(b))){
 let X=q.x-p.x,Y=q.y-p.y
 if(X*cos(a)+Y*sin(a)>0&&abs(X*sin(a)-Y*cos(a))<.255&&clear(p,q)){
 q.h=max(0,q.h-(p.bot?17:26));p.hit=.14;break}
 }
 }
 }
 let alive=[0,1].map(t=>g.p.some(p=>p.t===t&&p.h>0))
 if(!alive[0]||!alive[1]||g.time<=0){g.win=!alive[0]?1:!alive[1]?0:-1;if(g.win>=0)g.s[g.win]++;g.pause=max(...g.s)>=5?5:2.5}
}
export default {fetch(r,env){
 const url=new URL(r.url)
 if(url.pathname==='/')return new Response(html,{headers:{'content-type':'text/html;charset=utf-8','cache-control':'no-store'}})
 if(/^\/match\/[12]\/[a-z0-9-]{5,48}$/i.test(url.pathname)&&r.headers.get('Upgrade')?.toLowerCase()==='websocket'&&r.headers.get('Origin')===url.origin){
 return env.ROOM.get(env.ROOM.idFromName(url.pathname)).fetch(r)}
 return new Response('404',{status:404})
}}
export class Arena{
 constructor(){this.players=[null,null]}
 fetch(r){
 const [client,s]=Object.values(new WebSocketPair())
 s.accept()
 let i=this.players.indexOf(null),mode=Number(new URL(r.url).pathname.split('/')[2])
 if(i<0){s.send(JSON.stringify({error:'Комната занята. Открой главную страницу для новой комнаты.'}));s.close(1000)}
 else{
 const p=this.players[i]={s,u:{},last:Date.now()}
 const drop=()=>{if(this.players[i]!==p)return;this.players[i]=null;clearInterval(this.timer);this.g=game(mode);try{s.close(1000)}catch{};this.send()}
 s.addEventListener('close',drop);s.addEventListener('error',drop)
 s.addEventListener('message',e=>{
 try{
 if(typeof e.data!=='string'||e.data.length>512)return drop()
 let u=JSON.parse(e.data)
 p.last=Date.now()
 p.u={x:Math.sign(Number(u.x)||0),y:Math.sign(Number(u.y)||0),a:Number(u.a)||0,fire:!!u.fire,r:!!u.r}
 }catch{drop()}
 })
 this.g=game(mode)
 if(this.players.every(Boolean)){
 this.g.wait=false
 let frame=0
 this.timer=setInterval(()=>{
 for(let q of this.players)if(q&&Date.now()-q.last>15000){q.s.close(1000);return}
 tick(this.g,this.players.map(q=>q&&Date.now()-q.last<450?q.u:{}))
 if(++frame%2===0)this.send()
 },25)
 }
 this.send()
 }
 return new Response(null,{status:101,webSocket:client})
 }
 send(){this.players.forEach((p,i)=>{if(p)try{p.s.send(JSON.stringify({i,g:this.g}))}catch{}})}
}
