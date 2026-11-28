'use strict';
(()=>{
const $=id=>document.getElementById(id),glass=$('glass'),layers=['mist','frost','snow'].map(id=>$(id)),fx=$('particles'),coverage=new FrostEngine.Coverage(),reduced=matchMedia('(prefers-reduced-motion: reduce)'),selection=new FrostScenes.Selection(),imageCache=new Map();
let playing=false,complete=false,pointer=null,previous=null,w=1,h=1,dpr=1,radius=40,stamps=[],dust=[],frame=0,lastTime=0,lastDust=0,lastPercent=-1,keyPoint={x:.5,y:.5};
let sceneReady=false,failedScene=null;
function loadImage(file){
 if(imageCache.has(file))return imageCache.get(file);
 const promise=new Promise((resolve,reject)=>{
  const image=new Image(),timer=setTimeout(()=>{image.onload=image.onerror=null;reject(new Error('image-timeout'));},12000);
  image.decoding='async';
  image.onload=()=>{clearTimeout(timer);image.onload=image.onerror=null;resolve(image);};
  image.onerror=()=>{clearTimeout(timer);image.onload=image.onerror=null;reject(new Error('image-unavailable'));};
  image.src=file;
 });
 imageCache.set(file,promise);promise.catch(()=>imageCache.delete(file));return promise;
}
function updateChoices(requested){
 for(const button of $('scene-picker').children){
  button.setAttribute('aria-pressed',String(button.dataset.scene===selection.current.id));
  button.classList.toggle('is-loading',button.dataset.scene===requested);
 }
}
async function chooseScene(id){
 if(playing)return;
 const request=selection.request(id);if(!request)return;
 sceneReady=false;failedScene=null;$('start-button').disabled=true;$('scene-retry-button').hidden=true;
 $('scene-picker').setAttribute('aria-busy','true');$('scene-status').textContent='Открываем картинку…';updateChoices(id);
 try{
  await loadImage(request.scene.file);if(!selection.commit(request))return;
  FrostScenes.render($('preview-scene'),selection.current);FrostScenes.render($('forest-scene'),selection.current);
  $('preview-scene').setAttribute('aria-label',selection.current.name+' за замёрзшим окном');
  sceneReady=true;$('scene-status').textContent=selection.current.name;$('start-button').disabled=false;
 }catch(error){
  if(!selection.isLatest(request))return;
  failedScene=id;$('scene-status').textContent='Не удалось открыть картинку. Попробуй ещё раз или выбери другую.';$('scene-retry-button').hidden=false;
 }finally{
  if(selection.isLatest(request)){$('scene-picker').removeAttribute('aria-busy');updateChoices(null);}
 }
}
for(const scene of FrostScenes.scenes){
 const button=document.createElement('button');button.type='button';button.className='scene-choice';button.dataset.scene=scene.id;button.setAttribute('aria-label',scene.name);button.setAttribute('aria-pressed',String(scene.id===selection.current.id));
 const image=document.createElement('img');image.src=scene.thumb;image.alt='';image.decoding='async';image.width=300;image.height=200;
 const label=document.createElement('span');label.textContent=scene.name;button.append(image,label);button.onclick=()=>chooseScene(scene.id);$('scene-picker').append(button);
}
$('scene-retry-button').onclick=()=>{if(failedScene)chooseScene(failedScene);};
chooseScene(selection.current.id);
function rng(seed){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};}
function crystal(ctx,x,y,size,angle,fern=false){ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.beginPath();const rays=fern?2:6;for(let a=0;a<rays;a++){ctx.save();ctx.rotate(a*Math.PI*2/rays);ctx.moveTo(0,0);ctx.lineTo(0,-size);for(let t=.25;t<.95;t+=.17){const len=size*(1-t)*.42;ctx.moveTo(0,-size*t);ctx.lineTo(-len,-size*t-len);ctx.moveTo(0,-size*t);ctx.lineTo(len,-size*t-len);}ctx.restore();}ctx.stroke();ctx.restore();}
function texture(){const random=rng(27621),mist=layers[0].getContext('2d'),frost=layers[1].getContext('2d'),snow=layers[2].getContext('2d');
 const fog=mist.createLinearGradient(0,0,w,h);fog.addColorStop(0,'rgba(215,235,232,.94)');fog.addColorStop(.5,'rgba(184,212,213,.84)');fog.addColorStop(1,'rgba(235,240,227,.96)');mist.fillStyle=fog;mist.fillRect(0,0,w,h);
 for(let i=0;i<35;i++){const x=random()*w,y=random()*h,r=35+random()*100,g=mist.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,255,241,.16)');g.addColorStop(1,'rgba(255,255,241,0)');mist.fillStyle=g;mist.fillRect(x-r,y-r,r*2,r*2);}
 // Tiny condensation beads, faintly lit along the lower edge.
 for(let i=0;i<Math.min(2400,w*h/260);i++){const x=random()*w,y=random()*h,r=.4+random()*1.5;mist.strokeStyle='rgba(248,255,247,.3)';mist.lineWidth=.65;mist.beginPath();mist.ellipse(x,y,r,r*1.35,0,0,Math.PI*2);mist.stroke();}
 for(let i=0;i<145;i++){const edge=i%4,x=edge===0?random()*w:edge===1?w-random()*w*.22:edge===2?random()*w:random()*w*.22,y=edge===0?random()*h*.22:edge===2?h-random()*h*.26:random()*h;frost.strokeStyle=`rgba(246,255,245,${.2+random()*.55})`;frost.lineWidth=.5+random()*.8;crystal(frost,x,y,12+random()*65,random()*Math.PI,true);}
 for(let i=0;i<80;i++){frost.strokeStyle=`rgba(246,254,246,${.16+random()*.4})`;frost.lineWidth=.7;crystal(frost,random()*w,random()*h,4+random()*14,random()*6);}
 const bank=snow.createLinearGradient(0,h*.64,0,h);bank.addColorStop(0,'rgba(239,245,233,0)');bank.addColorStop(.75,'rgba(239,245,233,.35)');bank.addColorStop(1,'rgba(248,246,231,.94)');snow.fillStyle=bank;snow.fillRect(0,0,w,h);
 for(let i=0;i<Math.min(5200,w*h/85);i++){const x=random()*w,y=random()<.48?h*(.75+random()*.25):random()*h,r=.4+random()*2.3;snow.fillStyle=`rgba(251,251,239,${.25+random()*.65})`;snow.beginPath();snow.arc(x,y,r,0,Math.PI*2);snow.fill();}
}
function brushes(){stamps=[1.55,1.15,1].map((scale,i)=>{const size=Math.ceil(radius*scale*2*dpr),c=document.createElement('canvas');c.width=c.height=size;const ctx=c.getContext('2d'),r=size/2,g=ctx.createRadialGradient(r,r,r*[.43,.7,.8][i],r,r,r);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.5,'rgba(0,0,0,.9)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,size,size);return {canvas:c,size:radius*scale*2};});}
function resize(){if(!playing||!glass.clientWidth)return;const nw=glass.clientWidth,nh=glass.clientHeight,ratio=Math.min(devicePixelRatio||1,2);if(nw===w&&nh===h&&ratio===dpr)return;const first=layers[0].width<=1;
 const copies=first?null:layers.map(c=>{const copy=document.createElement('canvas');copy.width=c.width;copy.height=c.height;copy.getContext('2d').drawImage(c,0,0);return copy;});
 w=nw;h=nh;dpr=ratio;radius=Math.max(30,Math.min(56,Math.min(w,h)*.095));for(const [i,c]of [...layers,fx].entries()){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);const ctx=c.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);if(i<3&&copies)ctx.drawImage(copies[i],0,0,w,h);}if(first)texture();brushes();dust=[];pointer=null;previous=null;$('brush').style.width=$('brush').style.height=radius*2+'px';}
function showBrush(p){$('brush').hidden=complete;$('brush').style.left=p.x+'px';$('brush').style.top=p.y+'px';}
function dab(p){for(let i=0;i<3;i++){const ctx=layers[i].getContext('2d'),stamp=stamps[i];ctx.globalCompositeOperation='destination-out';ctx.drawImage(stamp.canvas,p.x-stamp.size/2,p.y-stamp.size/2,stamp.size,stamp.size);ctx.globalCompositeOperation='source-over';}coverage.dab(p.x/w,p.y/h,radius*.8/w,radius*.8/h);}
function scrub(p){if(!playing||complete)return;showBrush(p);if(previous){for(const q of FrostEngine.interpolate(previous,p,radius*.17))dab(q);}else dab(p);previous=p;spawn(p);const percent=Math.min(100,Math.round(coverage.progress*100));if(percent!==lastPercent){lastPercent=percent;$('progress-label').textContent=`Открыто ${percent}%`;$('progress-fill').style.width=percent+'%';document.querySelector('.progress-track').setAttribute('aria-valuenow',percent);}if(coverage.progress>=.8)finish();}
function spawn(p){if(reduced.matches||performance.now()-lastDust<22)return;lastDust=performance.now();for(let i=0;i<5;i++){if(dust.length>=100)dust.shift();dust.push({x:p.x+(Math.random()-.5)*radius,y:p.y+(Math.random()-.5)*radius,vx:(Math.random()-.5)*85,vy:15+Math.random()*75,life:.4+Math.random()*.5,size:1.3+Math.random()*3,spin:Math.random()*6,ice:i%3===0});}if(!frame){lastTime=performance.now();frame=requestAnimationFrame(animate);}}
function animate(now){frame=0;const dt=Math.min(.04,(now-lastTime)/1000);lastTime=now;const ctx=fx.getContext('2d');ctx.clearRect(0,0,w,h);for(const p of dust){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=130*dt;p.spin+=dt;ctx.globalAlpha=Math.min(1,p.life*2);ctx.fillStyle='#f5f5e5';ctx.strokeStyle='#edffff';ctx.lineWidth=.7;if(p.ice)crystal(ctx,p.x,p.y,p.size*1.8,p.spin);else{ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill();}}ctx.globalAlpha=1;dust=dust.filter(p=>p.life>0);if(dust.length)frame=requestAnimationFrame(animate);else ctx.clearRect(0,0,w,h);}
function cancelGesture(){const id=pointer;pointer=null;previous=null;if(id!==null)try{glass.releasePointerCapture(id);}catch{}$('brush').hidden=true;}
function finish(){complete=true;cancelGesture();document.body.classList.add('complete');$('window-title').textContent='Зимняя сказка открыта!';$('instruction').textContent=selection.current.name;$('progress-label').textContent='Окно чистое';$('progress-fill').style.width='100%';document.querySelector('.progress-track').setAttribute('aria-valuenow','100');$('again-button').hidden=false;$('choose-scene-button').hidden=false;$('reset-button').hidden=true;$('announcer').textContent='Ты очистил окно! Зимняя сказка открыта. '+selection.current.name;}
function start(){if(!sceneReady)return;playing=true;complete=false;cancelGesture();coverage.reset();lastPercent=-1;keyPoint={x:.5,y:.5};dust=[];if(frame){cancelAnimationFrame(frame);frame=0;}document.body.classList.remove('complete');$('welcome').hidden=true;$('workshop').hidden=false;$('again-button').hidden=true;$('choose-scene-button').hidden=true;$('reset-button').hidden=false;$('window-title').textContent='Что спряталось за окном?';$('instruction').textContent='Проведи пальцем по стеклу';$('announcer').textContent='';$('progress-label').textContent='Открыто 0%';$('progress-fill').style.width='0%';document.querySelector('.progress-track').setAttribute('aria-valuenow','0');layers.forEach(c=>{c.width=1;});w=h=1;resize();glass.focus({preventScroll:true});}
function returnToScenes(){if(!complete)return;cancelGesture();playing=false;complete=false;dust=[];if(frame){cancelAnimationFrame(frame);frame=0;}document.body.classList.remove('complete');$('workshop').hidden=true;$('welcome').hidden=false;$('scene-picker').querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});}
function point(e){const r=glass.getBoundingClientRect();return {x:e.clientX-r.left-glass.clientLeft,y:e.clientY-r.top-glass.clientTop};}
glass.addEventListener('pointerdown',e=>{if(e.button!==0||complete)return;if(pointer!==null&&e.pointerType!=='mouse')return;e.preventDefault();pointer=e.pointerId;previous=null;try{glass.setPointerCapture(e.pointerId);}catch{}scrub(point(e));});
window.addEventListener('pointermove',e=>{if(pointer!==e.pointerId)return;if(e.pointerType==='mouse'&&e.buttons===0){pointer=null;previous=null;return;}e.preventDefault();const samples=e.getCoalescedEvents?.()||[];for(const sample of samples.length?samples:[e])scrub(point(sample));},{capture:true,passive:false});
window.addEventListener('pointerup',e=>{if(pointer!==e.pointerId)return;scrub(point(e));pointer=null;previous=null;try{glass.releasePointerCapture(e.pointerId);}catch{}},true);
window.addEventListener('pointercancel',e=>{if(pointer===e.pointerId){pointer=null;previous=null;$('brush').hidden=true;}},true);window.addEventListener('blur',()=>{pointer=null;previous=null;$('brush').hidden=true;});
glass.addEventListener('pointermove',e=>{if(pointer===null&&!complete&&e.pointerType==='mouse')showBrush(point(e));});glass.addEventListener('pointerleave',()=>{if(pointer===null)$('brush').hidden=true;});
glass.addEventListener('keydown',e=>{const delta={ArrowLeft:[-20,0],ArrowRight:[20,0],ArrowUp:[0,-20],ArrowDown:[0,20]}[e.key];if(!delta&&e.code!=='Space')return;e.preventDefault();const p={x:keyPoint.x*w,y:keyPoint.y*h};if(delta){p.x=Math.max(0,Math.min(w,p.x+delta[0]));p.y=Math.max(0,Math.min(h,p.y+delta[1]));}keyPoint={x:p.x/w,y:p.y/h};showBrush(p);if(e.code==='Space'||e.shiftKey)scrub(p);else previous=null;});
$('start-button').onclick=start;$('reset-button').onclick=start;$('again-button').onclick=start;$('choose-scene-button').onclick=returnToScenes;new ResizeObserver(resize).observe(glass);layers.forEach(c=>c.width=1);
})();
