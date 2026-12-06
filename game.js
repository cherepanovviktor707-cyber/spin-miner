import * as T from 'three';
import {GLTFLoader} from 'https://cdn.jsdelivr.net/npm/three@0.160.1/examples/jsm/loaders/GLTFLoader.js';
const $=id=>document.getElementById(id), key='spin-miner-empire-v1';
const defaults={cash:0,level:1,power:1,speed:1,capacity:1,cargo:0,value:0,broken:0,bonusUntil:0,workers:0,vehicle:0,daily:0,questDay:0,questCount:0,questClaim:0,tutorial:0,quiet:0,quality:1,plant70:0,fleet70:0,rail70:0,land70:0,stock70:0,product70:0,earned70:0,units70:0,vehicle70:0,owned70:1,clock70:0};let s={...defaults};try{const old=JSON.parse(localStorage.getItem(key));if(old)for(const k in defaults)if(Number.isFinite(old[k])&&old[k]>=0)s[k]=old[k];}catch{};
try{const raw=localStorage.getItem(key);if(raw&&!localStorage.getItem(key+'-pre90'))localStorage.setItem(key+'-pre90',raw)}catch{};
const save=()=>{try{localStorage.setItem(key,JSON.stringify(s))}catch{}};const cap=()=>20+15*(s.capacity-1),cost=k=>Math.floor(35*Math.pow(1.65,s[k]-1)),goal=()=>25+s.level*15;let held=false, manual=null, target=null, last=0, msgUntil=0;
const scene=new T.Scene();scene.background=new T.Color(0x263e43);scene.fog=new T.Fog(0x263e43,48,100);const camera=new T.OrthographicCamera(-10,10,10,-10,.1,100);const renderer=new T.WebGLRenderer({canvas:$('scene'),antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;scene.add(new T.HemisphereLight(0xfff7e8,0xa7c8e8,2.0));const sun=new T.DirectionalLight(0xffedce,2.8);sun.position.set(-5,12,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.035;sun.shadow.radius=5;Object.assign(sun.shadow.camera,{left:-19,right:19,top:19,bottom:-19});scene.add(sun);scene.add(sun.target);
const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.8});function mesh(g,m,x,y,z,parent=scene){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}const ground=mesh(new T.BoxGeometry(64,1,800),mat(0x82715b),0,-.7,-385);const rim=mat(0x635749);
const rig=new T.Group();scene.add(rig);mesh(new T.BoxGeometry(1.8,.5,1.6),mat(0xe9a52d),0,.55,0,rig);mesh(new T.BoxGeometry(.8,.65,.8),mat(0x364b59),0,1.05,0,rig);for(const x of [-.85,.85])mesh(new T.BoxGeometry(.4,.45,1.8),mat(0x242b31),x,.25,0,rig);const rotor=new T.Group();rotor.position.set(0,.35,-1.25);rig.add(rotor);mesh(new T.CylinderGeometry(.65,.65,.35,16),mat(0x738a99),0,0,0,rotor);for(let i=0;i<8;i++){const a=i*Math.PI/4;const tooth=mesh(new T.BoxGeometry(.26,.35,.65),mat(0xc9d5d9),Math.sin(a)*.65,0,Math.cos(a)*.65,rotor);tooth.rotation.y=a;}
const steel=new T.MeshStandardMaterial({color:0x9daeb8,metalness:.32,roughness:.43});
const dark=mat(0x26313a), yellow=mat(0xf5b52e);
for(const x of [-.85,.85]){for(let z=-.72;z<=.73;z+=.24)mesh(new T.BoxGeometry(.48,.12,.13),steel,x,.46,z,rig);for(const z of [-.55,.55]){const wheel=mesh(new T.CylinderGeometry(.22,.22,.12,12),steel,x*1.25,.25,z,rig);wheel.rotation.z=Math.PI/2;}}
mesh(new T.BoxGeometry(.73,.38,.06),mat(0x477f99),0,1.12,-.43,rig);mesh(new T.BoxGeometry(1.05,.12,.95),yellow,0,1.45,0,rig);
for(const x of [-.65,.65])mesh(new T.BoxGeometry(.23,.18,.12),new T.MeshStandardMaterial({color:0xfff1a0,emissive:0xffc64a,emissiveIntensity:1}),x,.72,-.82,rig);
rotor.scale.set(1,1,1);for(let i=0;i<12;i++){const a=i*Math.PI/6;const tooth=mesh(new T.BoxGeometry(.18,.28,.38),steel,Math.sin(a)*.88,.03,Math.cos(a)*.88,rotor);tooth.rotation.y=a;}
rig.scale.setScalar(1.55);
const bolts= new T.CylinderGeometry(.065,.065,.06,6);for(let i=0;i<16;i++){const a=i*Math.PI/8;mesh(bolts,dark,Math.sin(a)*.48,.21,Math.cos(a)*.48,rotor);}
for(const x of [-.65,.65]){mesh(new T.BoxGeometry(.23,.18,.9),dark,x,.85,.25,rig);mesh(new T.CylinderGeometry(.09,.09,.55,10),steel,x,1.1,.55,rig);}
const dust=[],dustGeo=new T.IcosahedronGeometry(.12,0);function burst(p,m){sparkBurst(p);for(let i=0;i<9&&dust.length<90;i++){const o=mesh(dustGeo,m,p.x,.5,p.z);o.castShadow=false;dust.push({o,v:new T.Vector3((Math.random()-.5)*4,1+Math.random()*3,(Math.random()-.5)*4),life:.55+Math.random()*.3});}}
const pickups=[];function loot(p,m){const o=mesh(new T.OctahedronGeometry(.22),m,p.x,.7,p.z);pickups.push({o,life:1});}let audio;function unlock(){try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume()}catch{}}document.addEventListener("pointerdown",unlock);function sound(){if(s.quiet||!audio||audio.state!=="running")return;const o=audio.createOscillator(),g=audio.createGain();o.type="triangle";o.frequency.setValueAtTime(110,audio.currentTime);o.frequency.exponentialRampToValueAtTime(45,audio.currentTime+.12);g.gain.setValueAtTime(.08,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.14);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+.15)}function particles(dt){for(let i=pickups.length-1;i>=0;i--){const a=pickups[i];a.life-=dt;a.o.position.lerp(new T.Vector3(rig.position.x,1,rig.position.z),Math.min(1,dt*7));if(a.life<=0){scene.remove(a.o);a.o.geometry.dispose();pickups.splice(i,1)}}for(let i=dust.length-1;i>=0;i--){const a=dust[i];a.life-=dt;a.v.y-=dt*8;a.o.position.addScaledVector(a.v,dt);if(a.o.position.y<.12){a.o.position.y=.12;a.v.y=Math.abs(a.v.y)*.35;a.v.x*=.7;a.v.z*=.7;}a.o.scale.setScalar(Math.max(.01,a.life));if(a.life<=0){scene.remove(a.o);dust.splice(i,1)}}}
const tracks=[];for(const x of [-.85,.85]){for(let i=0;i<14;i++){const o=mesh(new T.BoxGeometry(.47,.09,.16),dark,x,.48,0,rig);tracks.push({o,i});}for(let i=0;i<5;i++){const o=mesh(new T.CylinderGeometry(.19,.19,.12,12),steel,x*1.22,.25,-.68+i*.34,rig);o.rotation.z=Math.PI/2;}}const armor=mesh(new T.BoxGeometry(1.65,.18,.65),yellow,0,.91,.53,rig);for(let i=0;i<6;i++)mesh(new T.BoxGeometry(.08,.07,.45),dark,-.45+i*.18,1.02,.53,rig);const beacon=mesh(new T.CylinderGeometry(.11,.14,.18,12),new T.MeshStandardMaterial({color:0xff9a22,emissive:0xff7700,emissiveIntensity:1}),.35,1.6,.2,rig);let trackPhase=0;function animateRig(dt){if(held||manual||jid!==null)trackPhase+=dt*(2+s.speed*.4);for(const {o,i} of tracks){const a=(i/14+trackPhase)%1*2*Math.PI;o.position.z=Math.cos(a)*.78;o.position.y=.26+Math.sin(a)*.22;o.rotation.x=a;}armor.material= s.power>=5?steel:yellow;beacon.visible=s.speed>=3;rig.scale.setScalar(1.45+Math.min(.25,(s.power-1)*.025));rotor.scale.set(1.35+Math.min(.8,(s.power-1)*.06),1,1.35+Math.min(.8,(s.power-1)*.06));}
const rocks=[],palette=[0xb29b79,0xc3ac8a,0x8c8173,0x26c7bc,0xffc33e,0x9b64e8];const rockGeo=new T.IcosahedronGeometry(.75,1);const pos=rockGeo.attributes.position;for(let i=0;i<pos.count;i++){const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),f=1+.17*Math.sin(x*19+y*13+z*7);pos.setXYZ(i,x*f,y*f,z*f)}rockGeo.computeVertexNormals();const crystalGeo=new T.OctahedronGeometry(.75,0);const variants=Array.from({length:15},(_,i)=>{const g=i<6?new T.IcosahedronGeometry(.75,i%2):new T.OctahedronGeometry(.75,i%2);const p=g.attributes.position;for(let j=0;j<p.count;j++){const x=p.getX(j),y=p.getY(j),z=p.getZ(j),f=1+.14*Math.sin(x*13+y*17+z*11+i);p.setXYZ(j,x*f,y*f*(.8+i%4*.18),z*f)}g.computeVertexNormals();return g;});const rockMats=palette.map((c,i)=>new T.MeshStandardMaterial({color:c,roughness:i>2?.32:.95,metalness:i>2?.25:0,emissive:i>2?c:0,emissiveIntensity:i>2?.18:0}));let frontier=0; function spawn(){frontier=0;for(const r of rocks){scene.remove(r.o);r.crack.geometry.dispose();r.crack.material.dispose();}rocks.length=0;addRows(-24,-4);frontier=-24;} function addRows(from,to){for(let z=from;z<=to;z+=1.65)for(let x=-22;x<=22;x+=1.85){if(z> -4 || Math.abs(x)<4 || (Math.abs(x)>14 && Math.sin(z*.28+x*.2)>.15))continue;if(Math.random()<.18+.20*Math.sin(x*.45+z*.31))continue;const roll=Math.random(),type=roll<.08?5:roll<.19?4:roll<.36?3:Math.floor(Math.random()*3);const variant=type<3?type*2+Math.floor(Math.random()*2):6+(type-3)*3+Math.floor(Math.random()*3);const geometry=variants[variant];const o=mesh(geometry,rockMats[type],x+(Math.random()-.5)*1.05,.35,z+(Math.random()-.5)*.85);o.rotation.set(Math.random(),Math.random(),Math.random());o.scale.set(.78+Math.random()*.20,.85+Math.random()*.65,.78+Math.random()*.20);if(type>2){const shell=new T.Mesh(rockGeo,rockMats[1]);shell.scale.set(1.05,.48,1.05);shell.position.y=-.28;o.add(shell);shell.castShadow=true;shell.receiveShadow=true;}const crack=new T.LineSegments(new T.EdgesGeometry(geometry,35),new T.LineBasicMaterial({color:0x241e1a,transparent:true,opacity:.65}));crack.visible=false;o.add(crack);if(type<3&&Math.random()<.12){o.scale.multiplyScalar(1.45);}rocks.push({o,hp:3+s.level, type,crack});}}spawn();rig.position.set(0,0,5.5);
function notify(t){$('notice').textContent=t;msgUntil=performance.now()+2200}function ui(){ biome(); $('cash').textContent=Math.floor(s.cash);$('level').textContent=s.level;$('depth').textContent=`Глубина ${s.level*10} м · ${Math.min(s.broken,goal())}/${goal()}`;$('cargo').textContent=`Склад ${s.cargo}/${cap()}`;$('fill').style.width=100*Math.min(1,s.broken/goal())+'%';$('sell').disabled=!s.cargo;$('next').disabled=s.broken<goal();$('next').textContent=s.broken>=goal()?'⬇ Глубже':'⬇ Глубина';document.querySelectorAll('[data-up]').forEach(b=>{const k=b.dataset.up;b.querySelector('b').textContent=`Ур. ${s[k]} · ${cost(k)} 🪙`;b.disabled=s.cash<cost(k)});$('bonus').disabled=Date.now()<s.bonusUntil;$('bonus').textContent=Date.now()<s.bonusUntil?'⚡ Доход ×2 активен':'🎁 Бонус ×2 · демо';}
function nearest(){return rocks.reduce((best,r)=>!best||Math.hypot(r.o.position.x-rig.position.x,r.o.position.z-rig.position.z)<Math.hypot(best.o.position.x-rig.position.x,best.o.position.z-rig.position.z)?r:best,null)}
function dig(dt,auto=true){if(s.cargo>=cap()){held=false;notify('Склад заполнен — продай руду');return}if(!target||!rocks.includes(target))target=nearest();if(!target){extend();return}const p=target.o.position;const dx=p.x-rig.position.x,dz=p.z-rig.position.z,d=Math.hypot(dx,dz);rig.rotation.y=Math.atan2(-dx,-dz);if(d>2.0){if(!auto)return;const step=Math.min(d-2.0,dt*(2.5+s.speed*.5));rig.position.x+=dx/d*step;rig.position.z+=dz/d*step;return}target.hp-=dt*(2+s.power*1.6);target.crack.visible=target.hp<(3+s.level)*.65;target.o.rotation.y+=dt*3;target.o.scale.multiplyScalar(Math.pow(.86,dt));if(target.hp<=0){s.cargo++;s.value+=Math.round(([3,4,5,10,20,35][target.type]+s.level)*(Date.now()<s.bonusUntil?2:1));s.broken=Math.min(goal(),s.broken+1);dailyReset();s.questCount++;sound();if(navigator.vibrate)navigator.vibrate(15);loot(target.o.position,target.o.material);burst(target.o.position,target.o.material);scene.remove(target.o);target.crack.geometry.dispose();target.crack.material.dispose();rocks.splice(rocks.indexOf(target),1);target=null;save();ui();}}
$('mine').addEventListener('pointerdown',e=>{e.preventDefault();held=true;e.currentTarget.setPointerCapture(e.pointerId)});for(const ev of ['pointerup','pointercancel','lostpointercapture'])$('mine').addEventListener(ev,()=>held=false);window.addEventListener('blur',()=>held=false);document.addEventListener('visibilitychange',()=>{held=false;save()});$('sell').onclick=()=>{if(!s.cargo)return;const amount=s.value;queueOre(s.cargo);const el=$('moneyfx');el.textContent='+'+amount+' 🪙';el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');for(let i=0;i<Math.min(18,s.cargo);i++)unload();s.cash+=s.value;notify('Продано за '+s.value+' монет');s.cargo=0;s.value=0;save();ui()};document.querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>{const k=b.dataset.up,c=cost(k);if(s.cash>=c){s.cash-=c;s[k]++;save();ui()}});$('next').onclick=()=>{if(s.broken<goal())return;s.level++;s.broken=0;target=null;spawn();rig.position.set(0,0,5.5);save();ui();notify('Открыта новая глубина!')};$('bonus').onclick=()=>{if(Date.now()<s.bonusUntil)return;s.bonusUntil=Date.now()+60000;save();ui();notify('Демо-бонус: двойная стоимость новой руды на 60 секунд')};
const depot=new T.Group();scene.add(depot);depot.position.set(6.7,0,6.7);mesh(new T.BoxGeometry(2.2,.25,2.2),steel,0,.13,0,depot);for(const x of [-1,1])mesh(new T.BoxGeometry(.16,.7,2.2),yellow,x,.45,0,depot);const unloads=[];function unload(){const o=mesh(dustGeo,rockMats[4],rig.position.x,.9,rig.position.z);unloads.push({o,start:o.position.clone(),t:-Math.random()*.4});}function unloadFrame(dt){for(let i=unloads.length-1;i>=0;i--){const a=unloads[i];a.t+=dt*1.5;const t=Math.max(0,Math.min(1,a.t));a.o.position.copy(a.start).lerp(new T.Vector3(depot.position.x,.45,depot.position.z),t);a.o.position.y+=Math.sin(t*Math.PI)*2;if(t===1){scene.remove(a.o);unloads.splice(i,1)}}}
const ray=new T.Raycaster(), plane=new T.Plane(new T.Vector3(0,1,0),0);let pointer=null;function aim(e){const r=$('scene').getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera);const p=new T.Vector3();if(ray.ray.intersectPlane(plane,p)){p.x=T.MathUtils.clamp(p.x,-27,27);p.z=T.MathUtils.clamp(p.z,frontier-2,124);manual=p;}}
function steer(dt){if(!manual)return;const dx=manual.x-rig.position.x,dz=manual.z-rig.position.z,d=Math.hypot(dx,dz);if(d>.12){rig.rotation.y=Math.atan2(-dx,-dz);const step=Math.min(d,dt*(3+s.speed*.5));rig.position.x+=dx/d*step;rig.position.z+=dz/d*step;}}
window.addEventListener('blur',()=>{manual=null;pointer=null});document.addEventListener('visibilitychange',()=>{manual=null;pointer=null});document.addEventListener('contextmenu',e=>e.preventDefault());
const walls=[];for(let i=0;i<40;i++){for(const x of [-9,9]){const o=mesh(rockGeo,rockMats[i%3],x,.3,-i*3+6);o.scale.set(1.4,1.6,1.6);walls.push(o)}}
function extend(){if(frontier<=-600){ // recycle the corridor without resetting economic progress
 for(const r of rocks){scene.remove(r.o);r.crack.geometry.dispose();r.crack.material.dispose()}rocks.length=0;target=null;rig.position.z=5.5;spawn();return;}
 const old=frontier;frontier-=18;addRows(frontier,old-1.35);for(let i=rocks.length-1;i>=0;i--){const r=rocks[i];if(r.o.position.z>rig.position.z+32){scene.remove(r.o);r.crack.geometry.dispose();r.crack.material.dispose();rocks.splice(i,1)}}}
const biomes=[0xc3a77c,0xb77b57,0x8ab4c1,0x8b7ba5];function biome(){ground.material.color.setHex([0xb3a47e,0xc49b70,0xa5c3c4,0xb2a0c4][(s.level-1)%4]);$('biome').textContent=['Песчаник','Красный каньон','Ледяная жила','Аметистовые глубины'][(s.level-1)%4]}
const joy=$('joy'),knob=$('knob');let jid=null,jx=0,jz=0;function joyMove(e){const r=joy.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,d=Math.max(1,Math.hypot(x,y)/32);jx=x/d/32;jz=y/d/32;knob.style.transform=`translate(${jx*32}px,${jz*32}px)`}joy.onpointerdown=e=>{jid=e.pointerId;joy.setPointerCapture(jid);joyMove(e)};joy.onpointermove=e=>{if(e.pointerId===jid)joyMove(e)};function joyStop(){jid=null;jx=jz=0;knob.style.transform=''}joy.onpointerup=joy.onpointercancel=joy.onlostpointercapture=joyStop;window.addEventListener('blur',joyStop);document.addEventListener('visibilitychange',joyStop);
function joystick(dt){if(jid===null)return;const dx=jx*.753+jz*.659,dz=-jx*.659+jz*.753;manual=new T.Vector3(T.MathUtils.clamp(rig.position.x+dx*3,-27,27),0,T.MathUtils.clamp(rig.position.z+dz*3,frontier-2,124));steer(dt);manual=null;}

renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
function resize(){const c=$('scene'),r=c.getBoundingClientRect(),w=Math.max(1,r.width),h=Math.max(1,r.height);renderer.setSize(w,h,false);camera.position.set(rig.position.x+14,22,16+rig.position.z);camera.lookAt(rig.position.x,0,rig.position.z);const aspect=w/h, half=Math.max(8,11.5/aspect);camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();camera.updateMatrixWorld();}window.addEventListener('resize',resize);new ResizeObserver(resize).observe($('scene'));resize();ui();let tick=0;function frame(t){requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000||0);last=t;particles(dt);animateRig(dt);if(jid!==null)joystick(dt);if(rig.position.z<frontier+8)extend();const cz=rig.position.z-2;camera.position.z+=(cz+15-camera.position.z)*Math.min(1,dt*3.5);camera.position.x+=(rig.position.x+11-camera.position.x)*Math.min(1,dt*3.5);camera.position.y+=(19-camera.position.y)*Math.min(1,dt*3.5);camera.lookAt(camera.position.x-11,rig.position.y,camera.position.z-15);sun.position.x=rig.position.x-5;sun.position.z=rig.position.z+8;sun.target.position.set(rig.position.x,0,rig.position.z);sun.target.updateMatrixWorld();depot.position.z=6.7;depot.position.x=6.7;unloadFrame(dt);if(jid!==null&&Math.hypot(jx,jz)>.08)contact(dt);if(manual){rotor.rotation.y+=dt*(8+s.speed);steer(dt);contact(dt)}else if(held){rotor.rotation.y+=dt*(8+s.speed);dig(dt)}else {rotor.rotation.y+=dt*(5+s.speed);if(jid===null&&s.cargo<cap()){const r=nearest();if(r&&Math.hypot(r.o.position.x-rig.position.x,r.o.position.z-rig.position.z)<2){target=r;dig(dt,false)}}};if(t>msgUntil)$('notice').textContent=s.cargo>=cap()?'Склад полон — вернись на базу':'Добывай руду при движении';if(t-tick>500){ui();tick=t}professional(dt,t);ultimate(dt,t);realistic(dt,t);redesign(dt,t);render105(t)}requestAnimationFrame(frame);

function contact(dt){if(s.cargo>=cap())return;const r=nearest();if(r&&Math.hypot(r.o.position.x-rig.position.x,r.o.position.z-rig.position.z)<=2){target=r;dig(dt,false)}}
// Procedural surface texture, shared by the terrain and stone materials.
const texCanvas=document.createElement('canvas');texCanvas.width=texCanvas.height=128;const ctx=texCanvas.getContext('2d');ctx.fillStyle='#b8ad99';ctx.fillRect(0,0,128,128);for(let i=0;i<3500;i++){const v=100+Math.floor(Math.random()*130);ctx.fillStyle=`rgb(${v},${v},${v})`;ctx.fillRect(Math.random()*128,Math.random()*128,1+Math.random()*3,1+Math.random()*2)}const texture=new T.CanvasTexture(texCanvas);texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.repeat.set(27,337);ground.material.map=texture;ground.material.needsUpdate=true;const stoneTex=texture.clone();stoneTex.repeat.set(1,1);stoneTex.needsUpdate=true;rockMats.slice(0,3).forEach(m=>{m.map=stoneTex;m.needsUpdate=true});
const bed=new T.Group();rig.add(bed);bed.position.set(0,.82,.62);mesh(new T.BoxGeometry(1.25,.12,.65),steel,0,0,0,bed);for(const x of [-.65,.65])mesh(new T.BoxGeometry(.09,.4,.7),yellow,x,.2,0,bed);mesh(new T.BoxGeometry(1.3,.4,.09),yellow,0,.2,.35,bed);const load=Array.from({length:12},(_,i)=>mesh(dustGeo,rockMats[3+i%3],(i%4-1.5)*.25,.14+Math.floor(i/8)*.2,(Math.floor(i/4)%2-.5)*.3,bed));load.forEach(o=>o.scale.setScalar(1.4));
const pad=mesh(new T.BoxGeometry(3,.08,3),new T.MeshStandardMaterial({color:0x36b88b,emissive:0x126644,emissiveIntensity:.5}),6.7,.02,6.7);const base=mesh(new T.BoxGeometry(2,1.4,1.4),yellow,-5,.7,6.7);mesh(new T.BoxGeometry(2.2,.15,1.6),steel,-5,1.45,6.7);const lamp=new T.PointLight(0xffcc66,8,7);rig.add(lamp);lamp.position.set(0,1.5,-1);const extra=mesh(new T.BoxGeometry(1.9,.25,.7),steel,0,.65,.6,rig);const workerModels=[];for(let i=0;i<3;i++){const g=new T.Group();scene.add(g);mesh(new T.BoxGeometry(.65,.4,.8),yellow,0,.3,0,g);mesh(new T.CylinderGeometry(.3,.3,.2,10),steel,0,.25,-.55,g);workerModels.push(g)}
const map=$('map'),mc=map.getContext('2d');let workerClock=0, mapClock=0;function professional(dt,t){load.forEach((o,i)=>o.visible=i<Math.ceil(12*s.cargo/cap()));extra.visible=s.vehicle===1;rig.scale.multiplyScalar(s.vehicle===1?1.12:1);if(Math.hypot(rig.position.x-6.7,rig.position.z-6.7)<1.6&&s.cargo)$('sell').click();workerClock+=dt;workerModels.forEach((g,i)=>{g.visible=i<s.workers;g.position.set(-5+i*1.1,0,5+Math.sin(t*.001+i)*1.5)});if(workerClock>=8){workerClock=0;if(s.workers&&s.cargo<cap()){const n=Math.min(s.workers,cap()-s.cargo);s.cargo+=n;s.value+=n*(3+s.level)*(Date.now()<s.bonusUntil?2:1);s.broken=Math.min(goal(),s.broken+n);save();ui()}}mapClock+=dt;if(mapClock>.2){mapClock=0;mc.fillStyle='#12232d';mc.fillRect(0,0,100,100);mc.fillStyle='#53616a';mc.fillRect(50-rig.position.x*1.6-5,0,10,100);for(const r of rocks){mc.fillStyle=["#9c8970","#bba58b","#776e62","#39c9bd","#eac04d","#aa79ef"][r.type];const y=50+(r.o.position.z-rig.position.z)*3;if(y>=0&&y<100)mc.fillRect(50+(r.o.position.x-rig.position.x)*1.6,y,3,3)}mc.fillStyle='#48e5a5';mc.fillRect(Math.max(2,Math.min(92,50+(6.7-rig.position.x)*1.6)),Math.max(2,Math.min(94,50+(6.7-rig.position.z)*3)),7,5);mc.fillStyle='#ffd05a';mc.fillRect(48,48,5,5);$('worker').textContent=`Рабочие ${s.workers}/3 · ${150*(s.workers+1)} 🪙`;$('vehicle').textContent=s.vehicle?'Техника: усиленная':'Техника: усиленная · 500 🪙';$('worker').disabled=s.workers>=3||s.cash<150*(s.workers+1);$('vehicle').disabled=!!s.vehicle||s.cash<500}}
$('worker').onclick=()=>{const c=150*(s.workers+1);if(s.workers<3&&s.cash>=c){s.cash-=c;s.workers++;save();ui()}};$('vehicle').onclick=()=>{if(!s.vehicle&&s.cash>=500){s.cash-=500;s.vehicle=1;save();ui()}};$('base').onclick=()=>{$('shop').hidden=!$('shop').hidden};$('close').onclick=()=>{$('shop').hidden=true};$('home').onclick=()=>{manual=null;held=false;target=null;rig.position.set(6.7,0,6.7);if(s.cargo)$('sell').click()};

// Ultimate Mining: floating control, industrial structures and optional progression.
const canvas=$('scene');let origin=null;joy.style.display='none';
canvas.addEventListener('pointerdown',e=>{if(jid!==null)return;e.preventDefault();jid=e.pointerId;canvas.setPointerCapture(jid);origin={x:e.clientX,y:e.clientY};const r=canvas.getBoundingClientRect();joy.style.left=(e.clientX-r.left-46)+'px';joy.style.top=(e.clientY-r.top-46)+'px';joy.style.display='grid';jx=jz=0;});
canvas.addEventListener('pointermove',e=>{if(e.pointerId!==jid||!origin)return;const x=e.clientX-origin.x,y=e.clientY-origin.y,d=Math.max(32,Math.hypot(x,y));jx=x/d;jz=y/d;knob.style.transform=`translate(${jx*32}px,${jz*32}px)`;});
function stopFloating(){origin=null;joyStop();joy.style.display='none';target=null;}for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>{if(e.pointerId===jid)stopFloating()});window.addEventListener('blur',stopFloating);document.addEventListener('visibilitychange',stopFloating);
const industrial=new T.Group();scene.add(industrial);const concrete=mat(0x68777c), orange=mat(0xd67a24);const belt=mat(0x253139);mesh(new T.BoxGeometry(5,.18,2.4),concrete,-3,.02,6.6,industrial);mesh(new T.BoxGeometry(2.4,2.2,1.8),steel,-5,1.1,7,industrial);mesh(new T.CylinderGeometry(.8,1.15,1.3,12),orange,-5,2.8,7,industrial);for(const x of [-6,-4])mesh(new T.BoxGeometry(.14,3,.14),dark,x,1.5,7,industrial);mesh(new T.BoxGeometry(6,.22,.85),belt,1,.65,7,industrial);const rollers=[];for(let i=0;i<16;i++){const o=mesh(new T.CylinderGeometry(.12,.12,.8,10),steel,-2+i*.38,.82,7,industrial);o.rotation.x=Math.PI/2;rollers.push(o)}const beltOre=Array.from({length:8},(_,i)=>mesh(dustGeo,rockMats[3+i%3],0,1,7,industrial));for(const x of [-8,8])for(let i=0;i<20;i++){const o=mesh(rockGeo,rockMats[i%3],x,.2,-i*6);o.scale.set(1.2,1.6+Math.sin(i)*.5,2.5)}
for(const x of [-.7,.7]){mesh(new T.CylinderGeometry(.1,.1,.9,12),steel,x,1.1,-.4,rig).rotation.x=Math.PI/2;mesh(new T.BoxGeometry(.22,.15,.65),orange,x,1.1,.2,rig)}
const day=()=>Math.floor(Date.now()/86400000);function dailyReset(){if(s.questDay!==day()){s.questDay=day();s.questCount=0;s.questClaim=0;}}dailyReset();
function panel(title,body){stopFloating();$('panelTitle').textContent=title;$('panelBody').replaceChildren();body($('panelBody'));$('panel').hidden=false;}function action(parent,label,fn,disabled=false){const b=document.createElement('button');b.textContent=label;b.disabled=disabled;b.onclick=fn;parent.append(b);return b;}
$('panelClose').onclick=()=>{$('panel').hidden=true};function tasks(){dailyReset();panel('Ежедневные задания',p=>{action(p,s.daily===day()?'Награда получена':'Ежедневная награда · 50 монет',()=>{s.daily=day();s.cash+=50;save();ui();tasks()},s.daily===day());action(p,`Добыть 30 пород: ${Math.min(30,s.questCount)}/30 · 100 монет`,()=>{s.questClaim=1;s.cash+=100;save();ui();tasks()},s.questCount<30||!!s.questClaim);});}$('tasks').onclick=tasks;
function quality(){renderer.setPixelRatio(Math.min(devicePixelRatio,s.quality?1.5:1));renderer.shadowMap.enabled=!!s.quality;resize();}function settings(){panel('Настройки',p=>{action(p,'Полный экран',()=>{if(document.fullscreenElement)document.exitFullscreen();else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>notify('Полный экран недоступен'));else notify('На iPhone добавь игру на экран Домой через Safari')});action(p,'Экспорт сохранения',exportSave);action(p,'Восстановить сохранение',importSave);action(p,'Камера: приблизить / отдалить',()=>{zoomTarget=zoomTarget===1?1.18:1});action(p,s.quiet?'Звук: выключен':'Звук: включён',()=>{s.quiet=1-s.quiet;save();settings()});action(p,s.quality?'Графика: высокая':'Графика: экономная',()=>{s.quality=1-s.quality;quality();save();settings()});action(p,'Обучение',tutorial);});}$('settings').onclick=settings;
function tutorial(){panel('Как играть',p=>{const t=document.createElement('p');t.textContent='Коснись карты и веди палец в нужную сторону. Диск добывает руду рядом с машиной. При заполнении кузова возвращайся на зелёную площадку: продажа автоматическая. Улучшай технику и открывай глубины.';p.append(t);action(p,'Начать добычу',()=>{s.tutorial=1;save();$('panel').hidden=true});});}if(!s.tutorial)tutorial();quality();
function ultimate(dt,t){for(const o of rollers)o.rotation.y+=dt*3;workerModels.forEach((g,i)=>{if(g.visible){g.position.x=-5+i*2+Math.sin(t*.0007+i)*.6;g.position.z=3-Math.abs(Math.sin(t*.0004+i))*5;g.rotation.y=Math.cos(t*.0004+i)>0?Math.PI:0;g.children[1].rotation.y+=dt*8;}});}

// 1.7: industrial detail and sale-driven visual ore batches.
let zoomTarget=1, oreQueue=0, oreClock=0;const batches=[];
function queueOre(n){s.stock70+=n;oreQueue=Math.min(195,oreQueue+n)}
const hopper=new T.Group();industrial.add(hopper);hopper.position.set(-5,0,7);
const painted=new T.MeshStandardMaterial({color:0xc38a39,metalness:.45,roughness:.48});
const rubber=mat(0x171f24);const warning=mat(0xf7ca43);
for(const x of [-1.25,1.25])for(const z of [-.9,.9])mesh(new T.BoxGeometry(.19,2.7,.19),dark,x,1.35,z,hopper);
mesh(new T.CylinderGeometry(1.05,.48,.85,8),painted,0,3.55,0,hopper);
mesh(new T.CylinderGeometry(.95,.95,.1,8),rubber,0,4,0,hopper);
for(let i=0;i<8;i++){mesh(new T.BoxGeometry(.14,.16,1.7),i%2?dark:warning,-.7+i*.2,.2,-1.05,hopper);}
for(let i=0;i<8;i++){const x=-2+i*.8;for(const z of [6.45,7.55])mesh(new T.BoxGeometry(.08,.8,.08),steel,x,.4,z,industrial);}
for(const z of [6.45,7.55])mesh(new T.BoxGeometry(6.4,.09,.09),warning,1,.95,z,industrial);
for(let i=0;i<4;i++){mesh(new T.BoxGeometry(.7,.1,.36),steel,-6.7,.25+i*.23,6.1+i*.3,industrial);}
for(const x of [-.95,.95]){mesh(new T.BoxGeometry(.12,.25,1.4),painted,x,.78,0,rig);for(let i=0;i<5;i++)mesh(new T.BoxGeometry(.12,.07,.07),steel,x,.94,-.55+i*.26,rig);}
for(let i=0;i<16;i++){const a=i*Math.PI/8;const o=mesh(new T.BoxGeometry(.13,.16,.28),painted,Math.sin(a)*.95,.18,Math.cos(a)*.95,rotor);o.rotation.y=a;}
const sparkMat=new T.MeshBasicMaterial({color:0xffcb65});const sparkGeo=new T.BoxGeometry(.035,.035,.16);const sparks=[];
function sparkBurst(p){for(let i=0;i<7&&sparks.length<56;i++){const o=mesh(sparkGeo,sparkMat,p.x,.65,p.z);o.castShadow=false;sparks.push({o,v:new T.Vector3((Math.random()-.5)*5,Math.random()*3+1,(Math.random()-.5)*5),life:.25+Math.random()*.25});}}
const terrainDetails=[];for(let i=0;i<36;i++){const x=i%2?8.2:-8.2,z=-Math.floor(i/2)*7;const o=mesh(rockGeo,rockMats[i%3],x,.35,z);o.scale.set(.7,1.1+(i%4)*.35,2.3);terrainDetails.push(o);}
let lastBiome=-1;const sky=[0x35444a,0x493b39,0x34545f,0x423a59];
function realistic(dt,t){camera.zoom+=(zoomTarget-camera.zoom)*Math.min(1,dt*4);camera.updateProjectionMatrix();const b=(s.level-1)%4;if(b!==lastBiome){lastBiome=b;scene.background.setHex(sky[b]);scene.fog.color.setHex(sky[b]);sun.color.setHex([0xffe4b7,0xffc49b,0xc8eaff,0xe2c8ff][b]);terrainDetails.forEach((o,i)=>{o.material=rockMats[b===2?3:b===3?5:i%3]});}oreClock+=dt;if(oreQueue&&oreClock>.14&&batches.length<24){oreClock=0;oreQueue--;const o=mesh(dustGeo,rockMats[3+oreQueue%3],4,1,7,industrial);o.scale.setScalar(1.6);batches.push(o);}for(let i=batches.length-1;i>=0;i--){const o=batches[i];o.position.x-=dt*2.7;o.rotation.z+=dt*2;if(o.position.x< -2){industrial.remove(o);batches.splice(i,1)}}beltOre.forEach(o=>o.visible=false);for(let i=sparks.length-1;i>=0;i--){const a=sparks[i];a.life-=dt;a.v.y-=dt*9;a.o.position.addScaledVector(a.v,dt);if(a.life<=0){scene.remove(a.o);sparks.splice(i,1)}}}
function exportSave(){save();const data=JSON.stringify(s);const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download='spin-miner-save.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);}
function importSave(){const input=document.createElement('input');input.type='file';input.accept='.json,application/json';input.onchange=async()=>{try{const file=input.files[0];if(!file)return;const v=JSON.parse(await file.text());if(!v||!Object.keys(defaults).every(k=>(k.endsWith("70")&&v[k]===undefined)||(Number.isFinite(v[k])&&v[k]>=0))||v.level<1||v.power<1||v.speed<1||v.capacity<1||v.workers>3||v.vehicle>1)throw Error();if(!confirm('Заменить текущий прогресс резервной копией?'))return;localStorage.setItem(key+'-backup',JSON.stringify(s));localStorage.setItem(key,JSON.stringify(v));location.reload()}catch{notify('Не удалось восстановить сохранение')}};input.click();}

// 2.0: independent GLB assets with fallback to the original geometry.
const loader=new GLTFLoader();
const modelStatus={};
const assetMap={};
for(let i=0;i<10;i++)assetMap['facility-'+(i+1)+'.glb']=['world5-building-'+['k','l','m','n','o','p'][i%6]+'.glb',4.5,4.6];
Object.assign(assetMap,{'haul.glb':['kenney-car-truck.glb',2.5,2.1],'loader.glb':['kenney-car-truck-flat.glb',2.5,2.1],'processor.glb':['kenney-factory-machine-fortified.glb',2.6,2.2],'tank.glb':['kenney-city-detail-tank-large.glb',2.5,3]});
function fitAsset(model,width,height){model.updateMatrixWorld(true);const b=new T.Box3().setFromObject(model),sz=b.getSize(new T.Vector3());const scale=Math.min(width/Math.max(sz.x,sz.z,.001),height/Math.max(sz.y,.001));model.scale.multiplyScalar(scale);model.updateMatrixWorld(true);b.setFromObject(model);const c=b.getCenter(new T.Vector3());model.position.set(-c.x,-b.min.y,-c.z);}

function installModel(file,parent,hide,position){const original=file;const spec=assetMap[file];if(spec)file=spec[0];loader.load('./'+file+'?v=810',g=>{const model=g.scene;if(spec)fitAsset(model,spec[1],spec[2]);model.position.add(position);model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});hide.forEach(o=>o.visible=false);parent.add(model);modelStatus[file]=true;},undefined,e=>{modelStatus[file]=false;console.warn('GLB fallback',file,e);if(spec){delete assetMap[original];installModel(original,parent,hide,position);}});}
const retained=new Set([rotor,bed,beacon,lamp,extra,armor,...tracks.map(t=>t.o)]);
const vehicleModels=[];const fallbackRig=rig.children.filter(o=>!retained.has(o));
for(const [i,file] of ['miner.glb','miner-heavy.glb','miner-pro.glb'].entries())loader.load('./'+file+'?v=810',g=>{g.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});g.scene.visible=false;rig.add(g.scene);vehicleModels[i]=g.scene;},undefined,()=>{});
installModel('cutter.glb',rotor,[...rotor.children],new T.Vector3());
installModel('processor.glb',industrial,industrial.children.filter(o=>o!==hopper&&o.position.x<-3.5&&o.position.z>5),new T.Vector3(-5,0,7));
hopper.visible=false;base.visible=false;
const terrain=new T.Group();scene.add(terrain);
const strataMat=new T.MeshStandardMaterial({color:0x8c6550,roughness:.96});
for(let i=0;i<42;i++){for(const x of [-9.5,9.5]){const o=mesh(rockGeo,strataMat,x,.1,8-i*3.2,terrain);o.scale.set(1.7,1.5+(i%3)*.35,2.4);o.rotation.y=i*.72;}}
const laneMat=new T.MeshStandardMaterial({color:0x46525a,roughness:.85,metalness:.1});
mesh(new T.BoxGeometry(15,.08,4.2),laneMat,0,-.08,6.6);
for(let x=-7;x<8;x+=1.2)mesh(new T.BoxGeometry(.65,.025,.09),warning,x,-.025,4.5);
let visualBiome=-1;const trailGeo=new T.PlaneGeometry(.24,.55),trailMat=new T.MeshBasicMaterial({color:0x382a20,transparent:true,opacity:.25,depthWrite:false});const trails=Array.from({length:100},()=>{const o=mesh(trailGeo,trailMat,0,-.18,0);o.rotation.x=-Math.PI/2;o.visible=false;o.castShadow=false;return o});let trailIndex=0,trailLast=new T.Vector3(999,0,999);
const terrace=new T.Group();scene.add(terrace);for(const x of [-10.5,10.5])for(let i=0;i<60;i++){const o=mesh(rockGeo,strataMat,x,.7,8-i*10,terrace);o.scale.set(2.5,2.5+(i%4)*.7,6);}
const depotRoad=mesh(new T.BoxGeometry(15,.12,3),laneMat,0,-.04,9.5);const truck=new T.Group();scene.add(truck);mesh(new T.BoxGeometry(1.3,.5,2.4),yellow,0,.65,0,truck);mesh(new T.BoxGeometry(1.2,.7,.8),dark,0,1,-.7,truck);mesh(new T.BoxGeometry(1.25,.4,1.2),steel,0,1,.5,truck);for(const x of [-.7,.7])for(const z of [-.75,.75]){const w=mesh(new T.CylinderGeometry(.3,.3,.2,12),dark,x,.3,z,truck);w.rotation.z=Math.PI/2;}
function redesign(dt,t){const idx=s.vehicle?(s.power>=8?2:1):0;const chosen=vehicleModels[idx]||vehicleModels[0];vehicleModels.forEach(o=>o.visible=o===chosen);fallbackRig.forEach(o=>o.visible=!chosen);truck.position.set(Math.sin(t*.0004)*5,0,9.5);truck.rotation.y=Math.cos(t*.0004)>0?-Math.PI/2:Math.PI/2;if(rig.position.distanceTo(trailLast)>.45){trailLast.copy(rig.position);for(const x of [-.9,.9]){const o=trails[trailIndex++%trails.length];o.position.set(rig.position.x+x*Math.cos(rig.rotation.y),rig.position.y-.16,rig.position.z-x*Math.sin(rig.rotation.y));o.rotation.set(-Math.PI/2,0,-rig.rotation.y);o.visible=true;}}if(visualBiome!==s.level){visualBiome=s.level;strataMat.color.setHex([0x9b8060,0xa35d40,0x709aa9,0x76618f][(s.level-1)%4]);} }

// 2.2: shared worker asset, stepped quarry benches and processing indicator.
for(const g of workerModels) installModel('worker.glb',g,[...g.children],new T.Vector3());
const benches=new T.Group();scene.add(benches);
const benchMat=mat(0xb78d65);
for(const side of [-1,1]) for(let i=0;i<60;i++){const z=8-i*10;for(let j=0;j<2;j++){const o=mesh(new T.BoxGeometry(1.8, .65+j*.65,10),benchMat,side*(10.3+j*1.5),.05+j*.55,z,benches);o.castShadow=false;}}
const oldRedesign=redesign;redesign=function(dt,t){oldRedesign(dt,t);rotor.scale.setScalar(Math.min(1.12,.85+s.power*.025));benchMat.color.copy(strataMat.color);$('processing').textContent=oreQueue+batches.length?'Переработка: '+(oreQueue+batches.length):'Завод готов';};

// New World: open quarry, industrial campus and reusable scenery.
for(const group of [terrain,terrace,benches])group.visible=false;for(const o of [...walls,...terrainDetails])o.visible=false;
for(const o of scene.children)if(o.isMesh&&Math.abs(o.position.x)===8&&o.geometry===rockGeo)o.visible=false;
const world=new T.Group();scene.add(world);const grass=mat(0x79a957),road=mat(0x414d57),sand=mat(0xc9a979);
mesh(new T.BoxGeometry(60,.12,18),grass,0,-.12,12,world);mesh(new T.BoxGeometry(58,.08,4),road,0,-.03,12,world);mesh(new T.BoxGeometry(5,.08,800),road,0,-.04,-385,world);
const treeGeo=new T.ConeGeometry(1.15,3,7),trunkGeo=new T.CylinderGeometry(.15,.23,1.2,7),trunkMat=mat(0x795338);
const scenery=new T.Group();world.add(scenery);for(let i=0;i<34;i++){for(const side of [-1,1]){const x=side*(29+(i%3)*1.2),z=18-i*5;mesh(trunkGeo,trunkMat,x,.5,z,scenery);mesh(treeGeo,grass,x,2.1,z,scenery);const hill=mesh(rockGeo,sand,side*34,0,z,scenery);hill.scale.set(5,3+i%4,5);}}
const campus=new T.Group();world.add(campus);const names=['Гараж','Склад','Мастерская','Электростанция','Диспетчерская','Силос','Сортировка','Лаборатория','Заправка','Администрация'];
for(let i=0;i<10;i++){const x=[-23,-15,-8,12,23][i%5],z=i<5?18:-3;const g=new T.Group();g.position.set(x,0,z);campus.add(g);installModel('facility-'+(i+1)+'.glb',g,[],new T.Vector3());}
const fleet=new T.Group();world.add(fleet);for(let i=0;i<2;i++){const g=new T.Group();g.position.set(-20+i*6,0,11);fleet.add(g);installModel(i?'loader.glb':'haul.glb',g,[],new T.Vector3());}
const prevWorld=redesign;redesign=function(dt,t){prevWorld(dt,t);fleet.children[0].position.x=-18+Math.sin(t*.00022)*8;fleet.children[0].rotation.y=Math.cos(t*.00022)>0?-Math.PI/2:Math.PI/2;fleet.children[1].position.z=11+Math.sin(t*.0004)*2;scenery.position.z=Math.min(0,Math.floor(rig.position.z/100)*100);$('processing').textContent=oreQueue+batches.length?'Переработка: '+(oreQueue+batches.length):'Промышленный парк · готов';};
$('garage').onclick=()=>panel('Гараж',p=>{for(const n of ['Miner Standard','Miner Heavy','Miner Pro','Карьерный самосвал','Погрузчик']){const el=document.createElement('p');el.textContent=n;p.append(el)}action(p,'Улучшения техники',()=>{$('panel').hidden=true;$('shop').hidden=false})});

// Visual Revolution: instanced roadside markings, varied vegetation and hills.
const marks=new T.InstancedMesh(new T.BoxGeometry(.13,.035,1.8),mat(0xf5dfaa),200);const dummy=new T.Object3D();for(let i=0;i<200;i++){dummy.position.set(0,.035,15-i*3.9);dummy.updateMatrix();marks.setMatrixAt(i,dummy.matrix);}world.add(marks);
for(let i=0;i<15;i++)mesh(new T.BoxGeometry(1.7,.035,.13),warning,-28+i*4,.04,12,world);
const foliage=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),mat(0x508f4b),120);const trunks=new T.InstancedMesh(trunkGeo,trunkMat,40);for(let i=0;i<40;i++){const side=i%2?1:-1;const x=side*(26+Math.sin(i*12)*2),z=18-i*4;dummy.position.set(x,.5,z);dummy.scale.set(1,1,1);dummy.updateMatrix();trunks.setMatrixAt(i,dummy.matrix);for(let j=0;j<3;j++){dummy.position.set(x+Math.sin(j*2)*.5,1.5+j*.5,z+Math.cos(j*2)*.4);dummy.scale.set(1.05-j*.15,1.2-j*.15,1.05-j*.15);dummy.updateMatrix();foliage.setMatrixAt(i*3+j,dummy.matrix);}}scenery.add(trunks,foliage);foliage.castShadow=true;trunks.castShadow=true;
const hillMat=mat(0x819d61);for(let i=0;i<20;i++){const o=mesh(rockGeo,hillMat,(i%2?1:-1)*36,0,15-i*8,scenery);o.scale.set(7,4+Math.sin(i)*2,9);}

// 3.2: industrial plots, service equipment and quarry perimeter.
const obstacles=[];
for(const g of campus.children){const {x,z}=g.position;obstacles.push({x,z,hx:2.55,hz:2.35});mesh(new T.BoxGeometry(4.8,.12,4.2),laneMat,x,-.1,z,world);}
for(const [file,x,z] of [['tank',-10,6],['transformer',-14,6]]){const g=new T.Group();g.position.set(x,0,z);world.add(g);installModel(file+'.glb',g,[],new T.Vector3());obstacles.push({x,z,hx:1.55,hz:1.55});}
const oldSteer32=steer;
const quarryEdges=new T.Group();world.add(quarryEdges);for(const side of [-1,1])for(let i=0;i<18;i++){for(let j=0;j<3;j++){const o=mesh(rockGeo,strataMat,side*(30+j*2),.5+j*1.1,-i*9,quarryEdges);o.scale.set(2.4,1.5+j*.7,6);o.rotation.y=i*.4;}}
const fans=[];for(const x of [-5.7,-4.3]){const g=new T.Group();g.position.set(x,1.05,8.35);industrial.add(g);mesh(new T.CylinderGeometry(.32,.32,.1,16),dark,0,0,0,g).rotation.x=Math.PI/2;for(let i=0;i<4;i++){const a=i*Math.PI/2;const o=mesh(new T.BoxGeometry(.09,.27,.07),steel,Math.sin(a)*.15,Math.cos(a)*.15,.08,g);o.rotation.z=-a;}fans.push(g);}
const premiumFrame=redesign;redesign=function(dt,t){premiumFrame(dt,t);fans.forEach(g=>g.rotation.z+=dt*(oreQueue||batches.length?9:1));quarryEdges.position.z=Math.min(0,Math.floor(rig.position.z/140)*140);};
$('zoomIn').onclick=()=>{zoomTarget=Math.min(1.55,zoomTarget+.15)};$('zoomOut').onclick=()=>{zoomTarget=Math.max(.7,zoomTarget-.15)};

// 4.0: visual industrial yard, shared materials, animated equipment.
const ngMetal=new T.MeshStandardMaterial({color:0x708896,metalness:.65,roughness:.36});
const ngPaint=new T.MeshStandardMaterial({color:0xe9a52d,metalness:.22,roughness:.48});
const ngConcrete=mat(0x9ca6a2);
const ngPlant=new T.Group();industrial.add(ngPlant);
const ngBox=(w,h,d,x,y,z,m=ngMetal)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z,ngPlant);
const ngCylinder=(r,h,x,y,z,m=ngMetal)=>mesh(new T.CylinderGeometry(r,r,h,20),m,x,y,z,ngPlant);
for(const x of [-7.2,-3.3]){ngCylinder(.65,2.6,x,1.3,9);ngCylinder(.72,.18,x,2.6,9,ngPaint);ngCylinder(.72,.12,x,.25,9);ngBox(.12,2.5,.12,x+.75,1.25,9,ngPaint);}
ngBox(4.4,.22,1.3,-5.2,.1,9,ngConcrete);
const pipe=new T.CatmullRomCurve3([new T.Vector3(-7.2,2.6,9),new T.Vector3(-7.2,3.2,9),new T.Vector3(-5.2,3.2,9),new T.Vector3(-3.3,3.2,9),new T.Vector3(-3.3,2.6,9)]);mesh(new T.TubeGeometry(pipe,24,.13,8,false),ngPaint,0,0,0,ngPlant);
const stack=ngCylinder(.22,3.4,-5.2,1.7,9.5);ngCylinder(.3,.18,-5.2,3.4,9.5,ngPaint);
const ngWheel=ngCylinder(.46,.22,-5.2,1.5,8.5,ngPaint);ngWheel.rotation.x=Math.PI/2;
for(let i=0;i<8;i++){const a=i*Math.PI/4;const o=ngBox(.11,.35,.08,0,0,0,ngMetal);ngWheel.add(o);o.position.set(Math.sin(a)*.25,0,Math.cos(a)*.25);o.rotation.y=a;}
// Raised terrain outside the drivable boundary.
const ngCliff=new T.Group();world.add(ngCliff);const cliffGeo=new T.CylinderGeometry(1,1.35,1,7);
for(const side of [-1,1])for(let i=0;i<24;i++)for(let j=0;j<3;j++){const o=mesh(cliffGeo,[sand,strataMat,hillMat][j],side*(30+j*2.7),.4+j*.8,15-i*7,ngCliff);o.scale.set(3.2,1.1+j*.65,4.1);o.rotation.y=i*.72;}
const ngFrame=redesign;redesign=function(dt,t){ngFrame(dt,t);ngCliff.position.z=Math.min(0,Math.floor(rig.position.z/140)*140);ngWheel.rotation.y+=dt*(oreQueue||batches.length?4:.3);sun.intensity=2.65+.15*Math.sin(t*.00008);};
// Optional rewarded-ad provider: no real ads or rewards on failed playback.
const demoBonus=$('bonus').onclick; $('bonus').onclick=async()=>{if(!window.spinMinerAds?.showRewarded){demoBonus?.();return;}if($('bonus').disabled)return;$('bonus').disabled=true;try{const earned=await window.spinMinerAds.showRewarded();if(earned===true)demoBonus?.();else notify('Реклама не завершена');}catch{notify('Реклама недоступна');}finally{ui();}};

// 4.1: shared Kenney scenery, original simulation unchanged.
function repeatAsset(file,group,placements,width,height,hide=[]){loader.load('./'+file+'?v=810',g=>{fitAsset(g.scene,width,height);g.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});for(const [x,z,a] of placements){const holder=new T.Group();holder.position.set(x,file==='world5-catwalk-straight.glb'?4.32:0,z);holder.rotation.y=a;holder.add(g.scene.clone(true));group.add(holder);}hide.forEach(o=>o.visible=false);},undefined,e=>console.warn(file,e));}
const newNature=new T.Group();scenery.add(newNature);
const oldTrees=scenery.children.filter(o=>o.geometry===treeGeo||o.geometry===trunkGeo||o===foliage||o===trunks);
for(let k=0;k<3;k++){const points=[];for(let i=k;i<24;i+=3)for(const side of [-1,1])points.push([side*(27+i%3),17-i*7,i*.8]);repeatAsset('kenney-nature-'+['tree_default','tree_detailed','tree_cone'][k]+'.glb',newNature,points,3.2,5,k===0?oldTrees:[]);}
for(let k=0;k<3;k++){const points=[];for(let i=k;i<24;i+=3)for(const side of [-1,1])points.push([side*33,15-i*7,i*.9]);repeatAsset('kenney-nature-rock_large'+['A','B','C'][k]+'.glb',newNature,points,6,4);}
repeatAsset('kenney-factory-machine-window.glb',ngPlant,[[-8,10,0]],2,2.5);
repeatAsset('kenney-factory-box-large.glb',world,[[-11,15,0],[-13,15,0]],1.2,1.2);
repeatAsset('kenney-factory-conveyor-long-sides.glb',industrial,[[1,7,Math.PI/2]],5.5,.65);
repeatAsset('kenney-car-delivery.glb',truck,[[0,0,0]],2.5,2,[...truck.children]);

// 4.2 World Transformation: independent visual layer, original economy intact.
const transformation=new T.Group();world.add(transformation);
const asphalt=mat(0x39464d), concrete42=mat(0xb9b8a9), orange42=mat(0xf19b24), glass42=new T.MeshStandardMaterial({color:0x397b91,metalness:.45,roughness:.19});
const box42=(w,h,d,x,y,z,m,p=transformation)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z,p);
// Raised shoulders and service yard, outside the existing collision footprint.
for(const side of [-1,1]){box42(.45,.12,800,side*2.8,-.10,-385,concrete42);box42(58,.10,1.0,0,-.09,12+side*2.5,concrete42);}
box42(22,.12,8,-10,-.12,12,asphalt);
for(let i=0;i<8;i++){box42(.07,.025,2.4,-22+i*2.4,.015,14.4,warning);}
// Connected processing campus: additional equipment on the existing factory footprint.
const plant42=new T.Group();industrial.add(plant42);
for(const x of [-7,-3.6]){box42(.17,3.8,.17,x,1.9,9.7,steel,plant42);box42(.17,3.8,.17,x,1.9,8.3,steel,plant42);}
box42(4.1,.19,2.0,-5.3,3.85,9,orange42,plant42);
repeatAsset('kenney-factory-machine-window.glb',plant42,[[-7.4,10.6,0]],1.8,2.2);
repeatAsset('kenney-factory-box-large.glb',plant42,[[-8.2,11.3,0],[-9.5,11.3,0]],1.1,1.1);
// Terrace faces, retaining walls and layered exposed strata beyond the playable area.
const cliff42=new T.Group();world.add(cliff42);ngCliff.visible=false;quarryEdges.visible=false;
const strata42=[mat(0x91634c),mat(0xb67e58),mat(0xd0a47b)];
for(const side of [-1,1])for(let i=0;i<20;i++)for(let j=0;j<3;j++){const o=mesh(rockGeo,strata42[j],side*(30+j*3.1),.7+j*1.65,15-i*8,cliff42);o.scale.set(3.1,2.3+j*.6,5.4);o.rotation.y=i*1.7+j;}
// Shared roadside fixtures.
const poleGeo42=new T.CylinderGeometry(.065,.1,3.4,8), lightGeo42=new T.BoxGeometry(.52,.12,.28), lightMat42=new T.MeshStandardMaterial({color:0xffe6a3,emissive:0xffd184,emissiveIntensity:.6});
for(let i=0;i<16;i++){const x=i%2?3.5:-3.5,z=16-Math.floor(i/2)*10;mesh(poleGeo42,steel,x,1.7,z,transformation);box42(.7,.08,.08,x-Math.sign(x)*.25,3.35,z,steel);mesh(lightGeo42,lightMat42,x-Math.sign(x)*.55,3.3,z,transformation);}
// New cab and chassis, with original functional rotor, cargo bed and moving tracks.
const cab42=new T.Group();rig.add(cab42);
box42(1.62,.36,1.68,0,.57,0,orange42,cab42);box42(1.06,.68,.82,0,1.06,-.22,glass42,cab42);box42(1.22,.13,.98,0,1.46,-.22,orange42,cab42);
for(const x of [-.54,.54]){for(const z of [-.61,.17])box42(.08,.72,.08,x,1.07,z,dark,cab42);box42(.12,.25,1.55,x*1.55,.65,0,steel,cab42);box42(.19,.12,.14,x,.82,-.84,lightMat42,cab42);}
for(let i=0;i<7;i++)box42(.09,.07,.35,-.42+i*.14,.83,.36,dark,cab42);
for(const x of [-.72,.72]){const exhaust=mesh(new T.CylinderGeometry(.075,.075,.65,10),steel,x,1.1,.36,cab42);box42(.13,.08,.13,x,1.46,.36,dark,cab42);}
// Mineral clusters retain original hit points, type, value and collision position.
const gem42=new T.CylinderGeometry(0,.27,.85,5), gemBase42=new T.CylinderGeometry(.27,.20,.38,5);
const decorated42=new WeakSet();function decorate42(){for(const r of rocks){if(decorated42.has(r.o))continue;decorated42.add(r.o);if(r.type>2){for(let i=0;i<3;i++){const g=new T.Group();g.position.set(Math.sin(i*2.4)*.38,.26,Math.cos(i*2.4)*.38);g.rotation.z=(i-1)*.35;mesh(gemBase42,rockMats[r.type],0,.12,0,g);mesh(gem42,rockMats[r.type],0,.72,0,g);r.o.add(g);}}}}
rockMats.slice(3).forEach(m=>{m.roughness=.22;m.metalness=.38;m.emissiveIntensity=.08;});
// Workers gain visible safety equipment and walking motion without changing production.
const legs42=[];for(const g of workerModels){const pair=[];for(const x of [-.12,.12])pair.push(box42(.13,.28,.14,x,.16,0,dark,g));legs42.push(pair);mesh(new T.SphereGeometry(.22,12,8),orange42,0,.91,0,g);box42(.39,.13,.3,0,.77,0,warning,g);}
const worldFrame42=redesign;let decorClock42=0;redesign=function(dt,t){worldFrame42(dt,t);vehicleModels.forEach(o=>o.visible=false);fallbackRig.forEach(o=>o.visible=false);cab42.scale.set(s.vehicle?1.08:1,1,1);cliff42.position.z=Math.min(0,Math.floor(rig.position.z/140)*140);sun.intensity=2.15;sun.color.setHex(0xffefd7);legs42.forEach((pair,i)=>pair.forEach((o,j)=>o.rotation.x=Math.sin(t*.009+i+j*Math.PI)*.45));decorClock42+=dt;if(decorClock42>.5){decorClock42=0;decorate42();}};
scene.children.filter(o=>o.isHemisphereLight).forEach(o=>{o.intensity=1.65;o.groundColor.setHex(0xa6b7c8)});renderer.toneMappingExposure=1.06;
// Compact HUD: secondary actions stay accessible in one menu.
const more42=document.createElement('button');more42.id='more42';more42.textContent='☰ Меню';$('bonus').after(more42);for(const id of ['garage','tasks','settings','bonus'])$(id).classList.add('secondary42');more42.onclick=()=>panel('Меню шахты',p=>{for(const [id,label] of [['garage','Гараж'],['tasks','Задания'],['settings','Настройки'],['bonus','Бонус ×2']])action(p,label,()=>{$('panel').hidden=true;$(id).click()},$(id).disabled);});
decorate42();

// 5.0: rebuilt visual campus and streamed terraced quarry. Simulation unchanged.
cliff42.visible=false; scenery.visible=false; plant42.visible=false; cab42.visible=false;
const world5=new T.Group();scene.add(world5);
const stone5=[mat(0xc38d61),mat(0xa96343),mat(0xe4b080)], concrete5=mat(0x87989c), paint5=mat(0xf6b52c);
const b5=(w,h,d,x,y,z,m,p=world5)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z,p);
// Reusable quarry terraces outside the traversable mining floor.
const quarry5=new T.Group();world5.add(quarry5);
for(let side of [-1,1])for(let j=0;j<3;j++){
 const g=new T.InstancedMesh(new T.CylinderGeometry(1,1.22,1,7),stone5[j],24);const d=new T.Object3D();
 for(let i=0;i<24;i++){d.position.set(side*(25.8+j*3.7),.7+j*2.0,18-i*7);d.scale.set(3.2,2.4+j*.65,4.6);d.rotation.y=i*1.7;d.updateMatrix();g.setMatrixAt(i,d.matrix);}g.receiveShadow=true;g.castShadow=true;quarry5.add(g);
}
// Replace campus buildings with larger, distinct licensed industrial assets.
// Connected factory yard, loading bays, overhead service walkway.
b5(17,.12,7,0,-.08,7.8,concrete5);for(const x of [-7.8,3.8]){b5(.22,4,.22,x,2,10.8,steel);b5(.22,4,.22,x,2,8.9,steel);}b5(12,.22,2,-2,4.1,9.8,paint5);
repeatAsset('world5-catwalk-straight.glb',world5,[[-5,10,0],[-1,10,0],[3,10,0]],4,1.2);
repeatAsset('world5-catwalk-stairs.glb',world5,[[-8,10,0]],2,3.5);
repeatAsset('world5-water-tower.glb',world5,[[-19,17,0]],3,6);
repeatAsset('world5-chimney-large.glb',world5,[[-9,9,0]],2,6);
repeatAsset('world5-shipping-container-a.glb',world5,[[15,17,0],[19,17,0]],3.5,2.2);
repeatAsset('world5-shipping-container-b.glb',world5,[[15,0,0],[19,0,0]],3.5,2.2);
// New functional vehicle shell, retain cutter, cargo and tracks.
const miner5=new T.Group();rig.add(miner5);
b5(1.7,.32,1.75,0,.58,0,paint5,miner5);b5(1.18,.72,.95,0,1.06,-.18,glass42,miner5);b5(1.32,.16,1.08,0,1.49,-.18,paint5,miner5);
for(const x of [-.61,.61]){b5(.11,.76,.11,x,1.06,-.65,dark,miner5);b5(.11,.76,.11,x,1.06,.28,dark,miner5);b5(.18,.18,1.7,x*1.3,.73,0,steel,miner5);b5(.24,.15,.13,x,.9,-.85,lightMat42,miner5);for(let i=0;i<5;i++)b5(.11,.09,.38,x,.85,.35+i*.08,dark,miner5);}
// Surface texture generated locally, no extra network dependencies.
const tex5=document.createElement('canvas');tex5.width=tex5.height=256;const ctx5=tex5.getContext('2d');ctx5.fillStyle='#ded1bb';ctx5.fillRect(0,0,256,256);for(let i=0;i<8500;i++){const v=150+Math.floor(Math.random()*80);ctx5.fillStyle=`rgba(${v},${v},${v},.18)`;ctx5.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*3,1+Math.random()*2);}const map5=new T.CanvasTexture(tex5);map5.colorSpace=T.SRGBColorSpace;map5.wrapS=map5.wrapT=T.RepeatWrapping;map5.repeat.set(16,200);ground.material.map=map5;ground.material.needsUpdate=true;
const frame5=redesign;redesign=function(dt,t){frame5(dt,t);quarry5.position.z=Math.min(0,Math.floor(rig.position.z/140)*140);miner5.scale.x=s.vehicle?1.12:1;sun.intensity=1.65;sun.color.setHex(0xfff0dc);};
scene.children.filter(o=>o.isHemisphereLight).forEach(o=>{o.intensity=1.25;o.groundColor.setHex(0x9caab5)});renderer.toneMappingExposure=.98;

// 5.1: visual-only additions, no changes to save or economy.
miner5.visible=false;cab42.visible=false;
const shell51=new T.Group();rig.add(shell51);
const amber51=new T.MeshStandardMaterial({color:0xe9a323,roughness:.42,metalness:.28});
const glass51=new T.MeshStandardMaterial({color:0x23576a,roughness:.30,metalness:.10});
const box51=(p,w,h,d,x,y,z,m)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z,p);
box51(shell51,1.7,.35,1.85,0,.62,0,amber51);box51(shell51,1.12,.68,.85,0,1.12,-.25,glass51);box51(shell51,1.3,.14,1.04,0,1.53,-.25,amber51);
for(const x of [-.58,.58]){for(const z of [-.7,.16])box51(shell51,.1,.76,.1,x,1.13,z,amber51);box51(shell51,.24,.18,1.85,x*1.35,.72,0,dark);for(let i=0;i<5;i++)box51(shell51,.13,.06,.12,x,.84,.27+i*.12,steel);box51(shell51,.22,.13,.12,x,.9,-.85,lightMat42);}
const yard51=new T.Group();scene.add(yard51);
for(const x of [-8,8]){box51(yard51,.16,.9,5,x,.45,10.5,steel);for(let z=8;z<=13;z++)box51(yard51,.22,1.15,.22,x,.58,z,amber51);}
const grass51=new T.InstancedMesh(new T.ConeGeometry(.13,.38,4),mat(0x668747),180);const dummy51=new T.Object3D();for(let i=0;i<180;i++){dummy51.position.set((i%2?1:-1)*(12+(i%17)*.65),.08,14+(i%5)*.8);dummy51.rotation.y=i*2.4;dummy51.updateMatrix();grass51.setMatrixAt(i,dummy51.matrix);}grass51.receiveShadow=true;scene.add(grass51);
const excav51=new T.Group();scene.add(excav51);excav51.position.set(-20,0,-2);box51(excav51,2.4,.45,2.8,0,.3,0,dark);const turret51=new T.Group();excav51.add(turret51);box51(turret51,1.8,.65,1.8,0,.85,0,amber51);box51(turret51,.8,.8,.85,-.45,1.5,0,glass51);const arm51=new T.Group();turret51.add(arm51);arm51.position.set(.5,1.15,-.5);box51(arm51,.32,2.4,.35,0,1.1,0,amber51);const tip51=new T.Group();arm51.add(tip51);tip51.position.y=2.2;box51(tip51,.25,1.6,.3,0,-.7,0,amber51);box51(tip51,.85,.55,.7,0,-1.55,0,steel);
const previous51=redesign;redesign=function(dt,t){previous51(dt,t);shell51.scale.x=s.vehicle?1.12:1;turret51.rotation.y=Math.sin(t*.00045)*.7;arm51.rotation.x=-.8+Math.sin(t*.001)*.22;tip51.rotation.x=-1.1+Math.cos(t*.001)*.3;};

// 5.3 World Detail — visual layer, existing simulation and save schema retained.
const detail53=new T.Group();scene.add(detail53);quarry5.visible=false;
const earth53=[mat(0x9b6240),mat(0xc18a58),mat(0xd7ac79)];
const d53=new T.Object3D();
// Continuous stepped relief outside the drivable boundary (x = +/-27).
for(let j=0;j<3;j++){
 const geo=new T.BoxGeometry(3.8,1.8+j*.9,8.2,3,2,5);const p=geo.attributes.position;
 for(let k=0;k<p.count;k++){const x=p.getX(k),y=p.getY(k),z=p.getZ(k);p.setXYZ(k,x+.32*Math.sin(z*1.7+y),y+.24*Math.cos(x*3+z),z); }geo.computeVertexNormals();
 const m=new T.InstancedMesh(geo,earth53[j],156);for(let i=0;i<156;i++){d53.position.set((i%2?1:-1)*(29.5+j*3.8),.5+j*1.7,18-Math.floor(i/2)*8);d53.rotation.set(0,0,0);d53.scale.set(1,1,1);d53.updateMatrix();m.setMatrixAt(i,d53.matrix);}m.receiveShadow=true;m.castShadow=true;detail53.add(m);
}
const box53=(p,w,h,d,x,y,z,m)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z,p);
// Asphalt aggregate and subtle ground relief through normal perturbation.
const surface53=document.createElement('canvas');surface53.width=surface53.height=128;const c53=surface53.getContext('2d');c53.fillStyle='#888888';c53.fillRect(0,0,128,128);for(let i=0;i<2200;i++){const v=90+(i*73%100);c53.fillStyle=`rgb(${v},${v},${v})`;c53.fillRect(i*37%128,i*53%128,2,2);}const bump53=new T.CanvasTexture(surface53);bump53.wrapS=bump53.wrapT=T.RepeatWrapping;bump53.repeat.set(18,180);ground.material.bumpMap=bump53;ground.material.bumpScale=.16;ground.material.needsUpdate=true;const roadBump53=bump53.clone();roadBump53.repeat.set(3,80);roadBump53.needsUpdate=true;road.bumpMap=roadBump53;road.bumpScale=.035;road.needsUpdate=true;
// Factory utilities above existing footprints, keeping unloading lane clear.
const pipe53=new T.CatmullRomCurve3([new T.Vector3(-8,1,9.8),new T.Vector3(-8,4.6,9.8),new T.Vector3(-5,4.6,9.8),new T.Vector3(-2,4.6,9.8),new T.Vector3(-2,2,9.8)]);mesh(new T.TubeGeometry(pipe53,24,.13,8,false),steel,0,0,0,detail53);
const crane53=new T.Group();detail53.add(crane53);crane53.position.set(-11,0,10);box53(crane53,.65,4.8,.65,0,2.4,0,steel);const boom53=new T.Group();crane53.add(boom53);boom53.position.y=4.8;box53(boom53,5,.3,.45,1.2,0,0,amber51);box53(boom53,1,.65,.7,-1.2,.3,0,dark);const hook53=new T.Group();boom53.add(hook53);hook53.position.x=3;box53(hook53,.045,2,.045,0,-1,0,steel);box53(hook53,.4,.24,.4,0,-2,0,yellow);
// Vehicle detail and visible moving track links.
for(const x of [-.69,.69]){box53(shell51,.08,.28,.8,x,1.0,.2,steel);box53(shell51,.16,.12,.28,x,.88,-.82,lightMat42);for(let i=0;i<4;i++)box53(shell51,.08,.055,.22,x,1.27,.1+i*.12,dark);}
const tread53=[];for(const x of [-.99,.99])for(let i=0;i<18;i++){const o=box53(rig,.36,.075,.15,x,.25,0,steel);tread53.push({o,i});}
// Vegetation uses existing corrected Kenney assets, away from traffic.
repeatAsset('kenney-nature-tree_default.glb',detail53,[[-24,16,0],[24,16,1],[-25,12,2],[25,19,0]],2.5,3.8);
repeatAsset('kenney-nature-tree_cone.glb',detail53,[[-26,18,0],[26,13,0]],2,3.4);
// Road edge reflectors and pedestrian crossing on existing road network.
const reflect53=new T.InstancedMesh(new T.BoxGeometry(.13,.12,.48),warning,160);for(let i=0;i<160;i++){d53.position.set(i%2?2.45:-2.45,.045,15-Math.floor(i/2)*7);d53.rotation.set(0,0,0);d53.scale.set(1,1,1);d53.updateMatrix();reflect53.setMatrixAt(i,d53.matrix);}detail53.add(reflect53);for(let i=0;i<6;i++)box53(detail53,.42,.025,1.4,-1.75+i*.7,.055,4.1,warning);
// Ore seams are visual only: no change to resource odds or payout.
const seam53=new WeakSet();const seamGeo53=new T.IcosahedronGeometry(.17,0);function seams53(){for(const r of rocks){if(seam53.has(r.o))continue;seam53.add(r.o);if(r.type>2){for(let i=0;i<3;i++){const o=mesh(seamGeo53,rockMats[r.type],Math.cos(i*2.1)*.52,.23,Math.sin(i*2.1)*.52,r.o);o.castShadow=false;}}}}
const debris53=[];const debrisGeo53=new T.IcosahedronGeometry(.09,0);const burstBefore53=burst;burst=function(p,m){burstBefore53(p,m);for(let i=0;i<5&&debris53.length<40;i++){const o=mesh(debrisGeo53,m,p.x,.5,p.z);o.castShadow=false;debris53.push({o,v:new T.Vector3(Math.cos(i*2.4)*2,2+i*.3,Math.sin(i*2.4)*2),life:.8});}};
for(const g of workerModels){box53(g,.32,.38,.16,0,.49,.18,orange42);box53(g,.32,.06,.17,0,.49,.19,warning);}
const previous53=redesign;let clock53=0;redesign=function(dt,t){previous53(dt,t);boom53.rotation.y=Math.sin(t*.00035)*.8;hook53.position.y=.35*Math.sin(t*.001);sun.intensity=1.85+.22*Math.sin(t*.000025);sun.shadow.radius=4;for(const {o,i} of tread53){const a=(i/18+trackPhase)%1*2*Math.PI;o.position.z=Math.cos(a)*.83;o.position.y=.27+Math.sin(a)*.22;o.rotation.x=a;}for(let i=debris53.length-1;i>=0;i--){const a=debris53[i];a.life-=dt;a.v.y-=dt*8;a.o.position.addScaledVector(a.v,dt);a.o.rotation.x+=dt*6;if(a.life<=0||a.o.position.y<0){scene.remove(a.o);debris53.splice(i,1);}}clock53+=dt;if(clock53>.5){clock53=0;seams53();}};

// 6.0 Living World: terrain envelope, separate logistics district and day cycle.
const living6=new T.Group();scene.add(living6);
for(const g of [detail53,cliff42,scenery,quarryEdges,quarry5])g.visible=false;
// Keep the tested mining floor and collision coordinates; build continuous terrain around it.
const terrain6=new T.PlaneGeometry(240,1100,120,220);terrain6.rotateX(-Math.PI/2);
const tp6=terrain6.attributes.position, colors6=[];const col6=new T.Color();
for(let i=0;i<tp6.count;i++){const x=tp6.getX(i),z=tp6.getZ(i)-330;const edge=Math.max(0,Math.abs(x)-40, z-45, -z-700);const h=edge<1?-.23:Math.min(18,Math.floor(edge/5)*1.8)+Math.sin(z*.09+x*.13)*Math.min(edge*.13,3)+Math.cos(z*.035-x*.2)*Math.min(edge*.08,2);tp6.setXYZ(i,x,h,z);col6.setHex(edge<6?0xb58a60:edge<19?0x98704e:0x777e56);col6.multiplyScalar(.9+.1*Math.sin(z*.4+x));colors6.push(col6.r,col6.g,col6.b);}
terrain6.setAttribute('color',new T.Float32BufferAttribute(colors6,3));terrain6.computeVertexNormals();const land6=mesh(terrain6,new T.MeshStandardMaterial({vertexColors:true,roughness:1}),0,0,0,living6);land6.castShadow=false;
scene.background.setHex(0x9eafba);scene.fog.color.setHex(0x9eafba);scene.fog.near=55;scene.fog.far=105;camera.far=150;camera.updateProjectionMatrix();
const B6=(p,w,h,d,x,y,z,m)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z,p);
const dummy6=new T.Object3D();function instances6(geo,material,points){const o=new T.InstancedMesh(geo,material,points.length);points.forEach(([x,y,z,sx,sy,sz,a],i)=>{dummy6.position.set(x,y,z);dummy6.scale.set(sx,sy,sz);dummy6.rotation.set(0,a||0,0);dummy6.updateMatrix();o.setMatrixAt(i,dummy6.matrix)});o.receiveShadow=true;living6.add(o);return o;}
const cliffs6=[],trees6=[],trunks6=[];for(let i=0;i<160;i++){const z=18-i*4;for(const side of [-1,1]){const x=side*(32+Math.sin(i*1.7)*1.3);cliffs6.push([x,1.3,z,3.8,2.7,3.1,i]);if(i%3===0){const tx=side*40;trees6.push([tx,7,z,1.4,2.5,1.4,i]);trunks6.push([tx,5,z,.24,1.7,.24,0]);}}}const oldCliffs63=instances6(rockGeo,mat(0x987052),cliffs6);oldCliffs63.visible=false;instances6(new T.ConeGeometry(1,2,7),mat(0x496e46),trees6);instances6(new T.CylinderGeometry(1,1,1,6),trunkMat,trunks6);
// Scenic winding haul road outside the mining lanes, on the lower bench.
const curve6=new T.CatmullRomCurve3(Array.from({length:65},(_,i)=>new T.Vector3(30+Math.sin(i*.65)*1.1,1.9,18-i*10)));const road6=mesh(new T.TubeGeometry(curve6,256,.75,4,false),asphalt,0,0,0,living6);road6.castShadow=false;
// Rear logistics extension: no obstruction to the existing unloading trigger at (6.7,6.7).
const yard6=new T.Group();living6.add(yard6);B6(yard6,48,.15,9,0,-.06,23,concrete5);
repeatAsset('world5-building-p.glb',yard6,[[-16,24,0]],6,4.5);repeatAsset('world5-building-n.glb',yard6,[[15,24,0]],6,4.5);repeatAsset('world5-water-tower.glb',yard6,[[-23,23,0]],3,7);
repeatAsset('kenney-nature-tree_detailed.glb',living6,[[-24,20,0],[24,20,1],[-20,28,2],[20,28,0]],3,4);
for(const x of [-10,10]){B6(yard6,5,.06,5,x,.04,23,asphalt);for(let i=0;i<5;i++)B6(yard6,.12,.025,4,x-2+i,.09,23,warning);}
// Railway and animated freight consist on a separate rear corridor.
for(const z of [29.3,30.7])B6(yard6,116,.12,.1,0,.13,z,steel);
instances6(new T.BoxGeometry(.24,.1,2),trunkMat,Array.from({length:182},(_,i)=>[-58+i*.64,.06,30,1,1,1,0]));
const train6=new T.Group();living6.add(train6);for(let i=0;i<4;i++){const x=i*4;B6(train6,3.6,.3,1.7,x,.45,0,dark);B6(train6,3.3,1.35,1.6,x,1.25,0,i===0?amber51:mat(0x526d7c));if(i===0)B6(train6,1.1,.65,1.65,x-.8,2.1,0,glass51);for(const dx of [-1.1,1.1])for(const z of [-.8,.8]){const w=mesh(new T.CylinderGeometry(.34,.34,.15,10),dark,x+dx,.34,z,train6);w.rotation.x=Math.PI/2;}}
const hauler6=new T.Group();living6.add(hauler6);installModel('kenney-car-truck.glb',hauler6,[],new T.Vector3());
// Retain the proven cutter and cargo; add hydraulic arms and protective details.
for(const x of [-.74,.74]){const arm=B6(shell51,.17,.19,1.3,x,.7,-.85,steel);arm.rotation.x=.15;B6(shell51,.22,.28,.5,x,.65,-1.15,amber51);B6(shell51,.08,.42,.55,x,1.15,-.25,dark);}
const head6=new T.SpotLight(0xffe6b5,0,12,.48,.65,1.5);head6.position.set(0,1.05,-.85);head6.target.position.set(0,0,-8);rig.add(head6,head6.target);
// Move decorative overhead equipment off the drive-through lane, keeping processing logic intact.
crane53.visible=true;living6.add(crane53);crane53.position.set(-11,0,22);plant42.position.z+=2.5;plant42.visible=true;
const hemi6=scene.children.find(o=>o.isHemisphereLight);const prior6=redesign;let day6=0;let hud6=0;const dayLabel6=document.createElement('span');dayLabel6.id='day6';document.querySelector('header').append(dayLabel6);
redesign=function(dt,t){prior6(dt,t);day6=(day6+dt/240)%1;const daylight=.5+.5*Math.cos(day6*Math.PI*2);sun.intensity=.22+1.85*daylight;hemi6.intensity=.48+.85*daylight;sun.color.setHex(daylight>.45?0xffefd7:0xb5c9ff);head6.intensity=s.quality?(1-daylight)*35:0;lamp.intensity=(1-daylight)*5;scene.background.setRGB(.12+.40*daylight,.10+.29*daylight,.09+.20*daylight);scene.fog.color.copy(scene.background);train6.position.set(-32+(t*.003%64),0,30);hauler6.position.set(-22+(t*.002%44),0,23);hauler6.rotation.y=Math.PI/2;hud6+=dt;if(hud6>.5){hud6=0;dayLabel6.textContent=daylight>.55?'☀ День':'☾ Ночь';}};
// Restore useful factory details without the old boundary blocks.
for(const o of [...detail53.children])if(o.geometry?.type==='TubeGeometry') {living6.add(o);o.position.z+=3;}
// Low shrubs on the rear landscaped strip, outside vehicle paths.
instances6(new T.IcosahedronGeometry(.5,0),mat(0x63814b),Array.from({length:48},(_,i)=>[(i%2?1:-1)*(12+i%12),.3,27+Math.sin(i)*.7,1,.65,1,i]));
for(const g of workerModels){for(const x of [-.21,.21])B6(g,.09,.28,.09,x,.62,0,amber51);}
// Limit resolution on mobile while retaining the existing quality toggle.
const qualityBefore6=quality;quality=function(){qualityBefore6();renderer.setPixelRatio(Math.min(devicePixelRatio,s.quality?1.35:1));resize();};quality();

// 6.1 Terrain & Industry
const district61=new T.Group();scene.add(district61);
const soil61=new T.MeshStandardMaterial({color:0xb38b60,roughness:1,map:map5});
const base61=mesh(new T.PlaneGeometry(1500,1800),soil61,0,-10,-350,district61);base61.rotation.x=-Math.PI/2;base61.castShadow=false;
land6.material.bumpMap=bump53;land6.material.bumpScale=.14;
// Railway ballast and embankment beneath the existing rails.
B6(district61,82,.35,3.8,0,-.22,30,mat(0x756d62));
B6(district61,82,.12,2.7,0,-.035,30,mat(0x999083));
repeatAsset('world5-building-p.glb',district61,[[-24,36,0],[24,36,Math.PI]],9,6);
repeatAsset('world5-building-n.glb',district61,[[-12,36,0],[12,36,0]],8,5);
repeatAsset('world5-shipping-container-a.glb',district61,[[-8,33,0],[8,33,0]],3,2);
B6(district61,18,.2,5,0,-.02,36,concrete5);
for(const x of [-8,8]){B6(district61,.3,4,.3,x,2,36,steel);B6(district61,3,.18,4,x,4,36,amber51);}
// Factory annexes outside the proven unloading lane.
repeatAsset('world5-building-o.glb',district61,[[-24,8,0]],8,6);
repeatAsset('world5-building-m.glb',district61,[[24,8,0]],8,6);
for(const x of [-24,24]){obstacles.push({x,z:8,hx:4.7,hz:4.2});B6(district61,9,.12,9,x,-.1,8,concrete5);}
// Accessible shallow quarry terraces, with continuous ramps and matching ore elevation.
function height61(x,z){if(z>-5||Math.abs(x)<4)return 0;const side=T.MathUtils.smoothstep(Math.abs(x),4,9);const entry=T.MathUtils.smoothstep(-z,5,15);const wave=.5+.5*Math.sin((-z-15)*.055);return -entry*(2.2*T.MathUtils.smoothstep(Math.abs(x),4,9)+2.5*T.MathUtils.smoothstep(Math.abs(x),12,17)+1.4*T.MathUtils.smoothstep(Math.abs(x),21,26))*(.8+.2*wave);}
const floor61=new T.PlaneGeometry(64,800,96,400);floor61.rotateX(-Math.PI/2);const fp61=floor61.attributes.position;const fc61=[];const c61=new T.Color();for(let i=0;i<fp61.count;i++){const x=fp61.getX(i),z=fp61.getZ(i)-385;fp61.setXYZ(i,x,height61(x,z)-.2,z);c61.setHex(0xffffff);c61.multiplyScalar(.86+.14*Math.sin(x*.31+z*.13)**2);fc61.push(c61.r,c61.g,c61.b);}floor61.setAttribute('color',new T.Float32BufferAttribute(fc61,3));floor61.computeVertexNormals();const fm61=ground.material.clone();fm61.vertexColors=true;const floorMesh61=mesh(floor61,fm61,0,0,0,district61);floorMesh61.castShadow=false;ground.visible=false;
// Keep the envelope below the playable quarry so it cannot hide the ramps.
for(let i=0;i<tp6.count;i++){if(Math.abs(tp6.getX(i))<33&&tp6.getZ(i)<20)tp6.setY(i,-8);}tp6.needsUpdate=true;terrain6.computeVertexNormals();
const seen61=new WeakSet();function ores61(){for(const r of rocks){if(seen61.has(r.o))continue;seen61.add(r.o);r.o.position.y=.35+height61(r.o.position.x,r.o.position.z);}}
ores61();
// New cutter wear plates and hydraulic details.
for(let i=0;i<16;i++){const a=i*Math.PI/8;const tooth=B6(rotor,.13,.12,.27,Math.sin(a)*.95,.19,Math.cos(a)*.95,steel);tooth.rotation.y=a;}
for(const x of [-.78,.78]){B6(shell51,.12,.15,1.35,x,.91,0,steel);for(let i=0;i<4;i++)B6(shell51,.09,.11,.08,x,1.02,-.5+i*.3,dark);}
const before61=redesign;let clock61=0;redesign=function(dt,t){before61(dt,t);rig.position.y=height61(rig.position.x,rig.position.z);fm61.color.copy(ground.material.color);clock61+=dt;if(clock61>.25){clock61=0;ores61();}head6.intensity*=1.25;};
// Camera and mining distances follow the terrain, not the old flat plane.

// 6.2 Industrial Evolution — independent visual and collision layer.
const district62=new T.Group();scene.add(district62);
const biomeColors62=[0xbba078,0xb96c48,0xb7d9e5,0x8976a8];
const snow62=mat(0xe4f1f5), ice62=new T.MeshStandardMaterial({color:0x72b8d5,roughness:.28,metalness:.12});
const snowGroup62=new T.Group();district62.add(snowGroup62);
for(let i=0;i<100;i++){const z=10-i*6,x=(i%2?1:-1)*(29+i%4);const o=mesh(rockGeo,i%3? snow62:ice62,x,1,z,snowGroup62);o.scale.set(3,1.6,3);}
// Wide, graded scenic switchback ribbon, outside playable lane.
road6.visible=false;const vertices62=[],indices62=[];for(let i=0;i<=320;i++){const z=18-i*2,x=43+5*Math.sin(i*.065),y=8+2*Math.sin(i*.065);vertices62.push(x-1.6,y,z,x+1.6,y,z);if(i){const a=i*2;indices62.push(a-2,a-1,a,a-1,a+1,a);}}const ribbon62=new T.BufferGeometry();ribbon62.setAttribute('position',new T.Float32BufferAttribute(vertices62,3));ribbon62.setIndex(indices62);ribbon62.computeVertexNormals();const ribbonMat62=asphalt.clone();ribbonMat62.side=T.DoubleSide;mesh(ribbon62,ribbonMat62,0,0,0,district62).castShadow=false;
// Loading station and separate industrial annexes, clear of the sell pad.
repeatAsset('world5-building-p.glb',district62,[[-23,42,0]],10,7);repeatAsset('world5-building-o.glb',district62,[[23,42,0]],10,7);
B6(district62,22,.2,6,0,.05,34,concrete5);for(const x of [-9,9]){B6(district62,.35,5,.35,x,2.5,34,steel);B6(district62,.35,5,.35,x,2.5,27,steel);}B6(district62,19,.35,.65,0,5,30,amber51);const hoist62=B6(district62,1.2,.7,1.2,0,4.5,30,steel);
repeatAsset('world5-shipping-container-b.glb',district62,[[-12,39,0],[12,39,0]],4,2.4);
const traffic62=new T.Group();district62.add(traffic62);for(let i=0;i<3;i++){const g=new T.Group();traffic62.add(g);repeatAsset(i===1?'kenney-car-truck-flat.glb':'kenney-car-truck.glb',g,[[0,0,0]],3,2.5);}
const excav62=excav51.clone(true);district62.add(excav62);excav62.position.set(22,0,-12);excav62.rotation.y=Math.PI;
const smoke62=[];const smokeGeo62=new T.SphereGeometry(.35,6,5);for(let i=0;i<18;i++){const m=new T.MeshBasicMaterial({color:0xb8b8b8,transparent:true,opacity:.2,depthWrite:false});const o=mesh(smokeGeo62,m,0,0,0,district62);o.castShadow=false;smoke62.push(o);}
function sign62(text,x,z){const c=document.createElement('canvas');c.width=256;c.height=64;const q=c.getContext('2d');q.fillStyle='#193c49';q.fillRect(0,0,256,64);q.fillStyle='#ffffff';q.font='bold 27px sans-serif';q.textAlign='center';q.fillText(text,128,42);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const sp=new T.Sprite(new T.SpriteMaterial({map:tex}));sp.position.set(x,3,z);sp.scale.set(4,1,1);district62.add(sp);}
sign62('ЗАВОД',-6,9);sign62('РАЗГРУЗКА',6.7,6.7);sign62('Ж/Д СТАНЦИЯ',0,34);
// Footprint collision includes the forward cutter and permits escape from existing overlap.
function overlap62(x,z,a,b){const k=rig.scale.x;const cx=x-Math.sin(a)*1.25*k,cz=z-Math.cos(a)*1.25*k;const dist=(px,pz,r)=>Math.max(0,r-Math.hypot(Math.max(0,Math.abs(px-b.x)-b.hx),Math.max(0,Math.abs(pz-b.z)-b.hz)));return Math.max(dist(x,z,1.05*k),dist(cx,cz,1.05*k));}
for(const x of [15,19])for(const z of [0,17])obstacles.push({x,z,hx:1.9,hz:1.9});
function guard62(fn,dt,auto){const x=rig.position.x,z=rig.position.z,a=rig.rotation.y;fn(dt,auto);if(obstacles.some(b=>overlap62(rig.position.x,rig.position.z,rig.rotation.y,b)>overlap62(x,z,a,b)+.001)){rig.position.x=x;rig.position.z=z;rig.rotation.y=a;}}
const steer62=steer;steer=function(dt){guard62(steer62,dt)};const dig62=dig;dig=function(dt,auto=true){guard62(dig62,dt,auto)};
const previous62=redesign;let level62=-1;redesign=function(dt,t){previous62(dt,t);if(level62!==s.level){level62=s.level;const b=(s.level-1)%4;fm61.color.setHex(biomeColors62[b]);land6.material.color.setHex([0xffffff,0xe6b09b,0xc0e2ff,0xb6a1e4][b]);snowGroup62.visible=b===2;grass.color.setHex(b===2?0xc1d4d8:0x79a957);soil61.color.setHex(biomeColors62[b]);}fm61.color.setHex(biomeColors62[(s.level-1)%4]);hoist62.position.x=Math.sin(t*.0005)*7;train6.position.x=-48+(t*.0025%96);traffic62.children.forEach((g,i)=>{g.position.set(-1.3+i%2*2.6,0,10-((t*.003+i*35)%110));g.rotation.y=Math.PI;});excav62.position.y=height61(22,-12);excav62.children[1].rotation.y=Math.sin(t*.0005);smoke62.forEach((o,i)=>{const f=(t*.00025+i/18)%1;o.position.set(-9+f*2,6+f*5,9+Math.sin(i)*.2);o.scale.setScalar(.6+f*2);o.material.opacity=(1-f)*.22;});lightMat42.emissiveIntensity=head6.intensity>10?2.5:.25;};

// 6.3 Advanced World: bounded visual additions, no changes to save or prices.
const world63=new T.Group();scene.add(world63);
const mountainMat63=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:1});
const mg63=new T.PlaneGeometry(240,800,120,400);mg63.rotateX(-Math.PI/2);const mp63=mg63.attributes.position,colors63=[];const cc63=new T.Color();
for(let i=0;i<mp63.count;i++){const x=mp63.getX(i),z=mp63.getZ(i)-385,e=Math.max(0,Math.abs(x)-28);const h=-8+Math.min(28,e*.85)*( .72+.18*Math.sin(z*.06+x*.12)+.1*Math.cos(z*.13));mp63.setXYZ(i,x,h,z);cc63.setHex(0x9b8068).multiplyScalar(.78+.22*Math.sin(x*.2+z*.09)**2);colors63.push(cc63.r,cc63.g,cc63.b);}mg63.setAttribute('color',new T.Float32BufferAttribute(colors63,3));mg63.computeVertexNormals();mesh(mg63,mountainMat63,0,0,0,world63).castShadow=false;
const winter63=new T.Group();world63.add(winter63);const treeSnow63=mat(0xe4eff5),treeGreen63=mat(0x41665b);const treePoints63=[];for(let i=0;i<100;i++){const x=(i%2?1:-1)*(38+i%4),z=12-i*6;const e=Math.abs(x)-28;const h=-8+Math.min(28,e*.85)*(.72+.18*Math.sin(z*.06+x*.12)+.1*Math.cos(z*.13));treePoints63.push([x,h+1.6,z,1.2,1.8,1.2,i]);}const fir63=instances6(new T.ConeGeometry(1,2,7),treeGreen63,treePoints63);winter63.add(fir63);const caps63=instances6(new T.ConeGeometry(.8,1.4,7),treeSnow63,treePoints63.map(p=>[p[0],p[1]+.55,p[2],p[3],p[4],p[5],p[6]]));winter63.add(caps63);
for(const x of [-36,36]){const lake=mesh(new T.CircleGeometry(5,32),ice62,x,-1,12,winter63);lake.rotation.x=-Math.PI/2;lake.scale.set(1,1.7,1);lake.castShadow=false;}
const snowPos63=new Float32Array(180*3);const snowGeo63=new T.BufferGeometry();snowGeo63.setAttribute('position',new T.BufferAttribute(snowPos63,3));const flakes63=new T.Points(snowGeo63,new T.PointsMaterial({color:0xffffff,size:.11,transparent:true,opacity:.8,depthWrite:false}));flakes63.frustumCulled=false;winter63.add(flakes63);
for(const x of [-.88,.88]){B6(shell51,.12,.32,1.65,x,.82,0,dark);B6(shell51,.08,.08,1.4,x,1.02,0,steel);for(let i=0;i<6;i++)B6(shell51,.12,.05,.08,x,1.08,-.5+i*.2,amber51);}
const track63=[];for(const x of [-1.03,1.03])for(let i=0;i<12;i++){const o=B6(rig,.16,.09,.15,x,.3,0,steel);track63.push({o,i});}
repeatAsset('world5-building-l.glb',world63,[[-24,49,0]],8,5);repeatAsset('world5-water-tower.glb',world63,[[24,49,0]],3,6);sign62('СКЛАД РУДЫ',-24,49);
const freight63=new T.Group();world63.add(freight63);repeatAsset('kenney-car-truck-flat.glb',freight63,[[0,0,0]],3,2);const freightOre63=[];for(let i=0;i<6;i++)freightOre63.push(mesh(rockGeo,rockMats[3+i%3],(i%3-1)*.35,1.15,.35+Math.floor(i/3)*.35,freight63));
for(const b of [{x:-20,z:-2,hx:1.6,hz:1.6},{x:22,z:-12,hx:1.6,hz:1.6}])obstacles.push(b);
const prior63=redesign;let prevX63=0,prevZ63=0,phase63=0;redesign=function(dt,t){prior63(dt,t);const winter=(s.level-1)%4===2;winter63.visible=winter;flakes63.visible=winter&&!!s.quality;mountainMat63.color.setHex(winter?0xc6e3f2:0xffffff);fm61.bumpMap=bump53;fm61.bumpScale=winter?.12:.22;const moved=Math.hypot(rig.position.x-prevX63,rig.position.z-prevZ63);phase63+=moved*.7;prevX63=rig.position.x;prevZ63=rig.position.z;for(const {o,i} of track63){const a=(i/12+phase63)*Math.PI*2;o.position.z=Math.cos(a)*.78;o.position.y=.26+Math.sin(a)*.22;o.rotation.x=a;}if(flakes63.visible){for(let i=0;i<180;i++){snowPos63[i*3]=rig.position.x+Math.sin(i*12.7)*18;snowPos63[i*3+1]=((i*1.37-t*.0015)%12+12)%12;snowPos63[i*3+2]=rig.position.z+Math.cos(i*8.9)*18;}snowGeo63.attributes.position.needsUpdate=true;}const f=(t*.00009)%1;freight63.position.set(-20+40*f,0,23);freight63.rotation.y=Math.PI/2;freightOre63.forEach(o=>o.visible=f<.8);const turret=excav62.children[1];const arm=turret?.children.find(o=>o.isGroup);if(arm){arm.rotation.x=-.8+Math.sin(t*.001)*.3;const tip=arm.children.find(o=>o.isGroup);if(tip)tip.rotation.x=-1+Math.cos(t*.001)*.3;}};

// 7.0: independent industrial economy; legacy mining prices unchanged.
const names70=['Miner Standard','Miner Heavy','Miner Pro','Карьерный самосвал','Погрузчик'];
const prices70=[0,450,1100,1800,2500];
const rates70=()=>({haul:1+s.fleet70*2,process:s.plant70*2,rail:s.rail70*3});
function cycle70(seconds){const r=rates70();const n=Math.min(s.stock70,r.haul*seconds,r.process*seconds);s.stock70-=n;s.product70+=n;s.units70+=n;const sold=Math.min(s.product70,r.rail*seconds);s.product70-=sold;const income=sold*4+s.plant70*seconds*.08;s.cash+=income;s.earned70+=income;return income;}
const cashBeforeOffline90=s.cash;const offline70=Math.min(28800,Math.max(0,Math.floor((Date.now()-s.clock70)/1000)));if(s.clock70>0&&offline70>30){const gain=cycle70(offline70);if(gain>=1)notify('Офлайн-доход: '+Math.floor(gain)+' монет');}const initialOfflineGain90=s.cash-cashBeforeOffline90;s.clock70=Date.now();save();
const sites70=[];for(const [i,file] of ['world5-building-m.glb','world5-building-n.glb','world5-building-p.glb'].entries()){const g=new T.Group();scene.add(g);g.position.set(-23+i*23,0,55);repeatAsset(file,g,[[0,0,0]],8,5);sites70.push(g);}
const fleetGroup70=new T.Group();scene.add(fleetGroup70);for(let i=0;i<5;i++){const g=new T.Group();fleetGroup70.add(g);repeatAsset('kenney-car-truck.glb',g,[[0,0,0]],3,2);}
const details70=new T.Group();rig.add(details70);for(const x of [-.65,.65]){B6(details70,.13,.12,1.3,x,1.6,0,dark);B6(details70,.12,.4,.12,x,1.55,.65,steel);B6(details70,.24,.14,.2,x,1.5,-.55,lightMat42);}for(let i=0;i<8;i++)B6(details70,.08,.08,.35,-.35+i*.1,1.0,.48,dark);
const colors70=[0xe9a526,0xf08b32,0xd4c24b,0x459eae,0x7ab16a];const paint70=mat(colors70[0]);const plate70=B6(details70,1.2,.12,.8,0,1.64,-.25,paint70);
function buy70(k,price,limit=5){if(s[k]>=limit||s.cash<price)return;s.cash-=price;s[k]++;save();ui();empire70();}
function empire70(){panel('Горнодобывающая империя',p=>{const text=document.createElement('p');text.textContent=`Руда: ${Math.floor(s.stock70)} · Продукция: ${Math.floor(s.product70)} · Доход: ${Math.floor(s.earned70)} 🪙`;p.append(text);for(const [k,label,base] of [['plant70','Завод',350],['fleet70','Самосвалы',220],['rail70','Ж/Д терминал',500],['land70','Новые участки',300]]){const price=base*(1+s[k]);action(p,`${label} · ур. ${s[k]} · ${price} 🪙`,()=>buy70(k,price),s[k]>=5||s.cash<price);}action(p,'Продать продукцию · 4 🪙/ед.',()=>{const v=s.product70*4;s.product70=0;s.cash+=v;s.earned70+=v;save();ui();empire70()},s.product70<1);action(p,'Статистика производства',()=>panel('Статистика',q=>{const r=rates70();for(const line of [`Переработано: ${Math.floor(s.units70)}`,`Доход: ${Math.floor(s.earned70)} монет`,`Перевозка: ${r.haul}/с`,`Завод: ${r.process}/с`,`Ж/Д: ${r.rail}/с`,`Офлайн: до 8 часов`]){const e=document.createElement('p');e.textContent=line;q.append(e);}action(q,'Назад',empire70);}));});}
$('garage').onclick=()=>panel('Гараж · 5 комплектаций',p=>{names70.forEach((name,i)=>{const owned=(s.owned70&(1<<i))!==0;action(p,`${name} · ${s.vehicle70===i?'Выбрано':owned?'Выбрать':prices70[i]+' 🪙'}`,()=>{if(!owned){if(s.cash<prices70[i])return;s.cash-=prices70[i];s.owned70|=1<<i;}s.vehicle70=i;save();ui();$('garage').click();},s.vehicle70===i||(!owned&&s.cash<prices70[i]));});});
more42.onclick=()=>panel('Управление империей',p=>{action(p,'Предприятия и производство',empire70);for(const [id,label] of [['garage','Гараж'],['tasks','Задания'],['settings','Настройки'],['bonus','Бонус ×2']])action(p,label,()=>{$('panel').hidden=true;$(id).click()},$(id).disabled);});
const empireButton70=document.createElement('button');empireButton70.id='empire70';empireButton70.textContent='Империя';more42.before(empireButton70);empireButton70.onclick=empire70;
const prior70=redesign;let last70=0,landSeen70=-1;redesign=function(dt,t){prior70(dt,t);paint70.color.setHex(colors70[s.vehicle70]||colors70[0]);details70.scale.set(s.vehicle70===1?1.12:1,1,s.vehicle70===2?1.12:1);sites70.forEach(g=>g.visible=false);fleetGroup70.children.forEach((g,i)=>{g.visible=i<s.fleet70;g.position.set(-1.3,0,18-((t*.002+i*13)%70));g.rotation.y=Math.PI;});if(s.land70!==landSeen70){if(landSeen70>=0&&s.land70>landSeen70)extend();landSeen70=s.land70;}if(t-last70>1000){last70=t;const elapsed=Math.min(28800,Math.max(0,Math.floor((Date.now()-s.clock70)/1000)));if(elapsed){cycle70(elapsed);s.clock70=Date.now();save();ui();}}};

// 7.1 Industrial Expansion — visual production driven by existing save fields.
const expansion71=new T.Group();scene.add(expansion71);
const modules71=[],workers71=[],smoke71=[],windows71=[],lights71=[];
const window71=new T.MeshStandardMaterial({color:0x9bc4d5,emissive:0xffc879,emissiveIntensity:0});
const moduleFiles71=['world5-building-m.glb','world5-building-n.glb','world5-building-p.glb','world5-building-k.glb'];
for(let type=0;type<4;type++)for(let i=0;i<1;i++){
 const g=new T.Group();expansion71.add(g);const x=(type%2?1:-1)*17,z=73+Math.floor(type/2)*34;g.position.set(x,0,z);
 B6(g,6,.16,7,0,.01,0,concrete5);if(type!==1)repeatAsset(moduleFiles71[type],g,[[0,0,0]],5.5,4);
 for(let j=0;j<3;j++)windows71.push(B6(g,.65,.42,.06,-1.1+j*1.1,1.5,2.7,window71));
 const stack=mesh(new T.CylinderGeometry(.24,.35,2.8,10),steel,2.1,2.2,-2,g);
 for(let j=0;j<2;j++){const o=mesh(smokeGeo62,new T.MeshBasicMaterial({color:0xadb7bd,transparent:true,opacity:.2,depthWrite:false}),2.1,4,-2,g);o.castShadow=false;smoke71.push({o,j});}
 const worker=new T.Group();g.add(worker);installModel('worker.glb',worker,[],new T.Vector3());workers71.push(worker);
 const b={x,z,hx:3,hz:3.5};modules71.push({g,type,i,b});g.visible=false;
}
// Extend rear access with a connected road; keep the original unloading area intact.
B6(expansion71,64,.2,90,0,-.16,85,concrete5);
for(let z=26;z<125;z+=12)for(const x of [-4,4]){B6(expansion71,.12,3.8,.12,x,1.9,z,steel);const lamp71=B6(expansion71,.55,.18,.35,x,3.8,z,window71);lights71.push(lamp71);}
// Visible production line and stock piles near the existing plant.
const line71=new T.Group();scene.add(line71);line71.position.set(-11,0,12.5);
B6(line71,8,.2,2,0,.15,0,concrete5);repeatAsset('kenney-factory-conveyor-long-sides.glb',line71,[[0,0,0]],7,1.4);
const ore71=[];for(let i=0;i<12;i++)ore71.push(mesh(dustGeo,rockMats[3+i%3],0,1.1,0,line71));
const piles71=[];for(let i=0;i<24;i++){const o=mesh(rockGeo,rockMats[i%6],12+(i%4)*.65,.35+Math.floor(i/12)*.4,22+Math.floor(i/4)%3*.65);o.scale.setScalar(.45);piles71.push(o);}
const railOre71=[];for(let i=0;i<18;i++){const o=mesh(rockGeo,rockMats[3+i%3],4+Math.floor(i/6)*4+(i%3-1)*.65,2.05,(Math.floor(i/3)%2-.5)*.65,train6);o.scale.setScalar(.42);railOre71.push(o);}
const cabDetail71=new T.Group();rig.add(cabDetail71);for(const x of [-.72,.72]){B6(cabDetail71,.08,.08,1.1,x,1.48,0,steel);for(let j=0;j<4;j++)B6(cabDetail71,.08,.08,.14,x,1.02,.15+j*.15,dark);const piston=mesh(new T.CylinderGeometry(.065,.065,.75,10),steel,x,.8,-.8,cabDetail71);piston.rotation.x=Math.PI/2;}
const attachment71=[];for(let i=0;i<5;i++){const g=new T.Group();cabDetail71.add(g);if(i===1||i===2){B6(g,1.6,.24,.18,0,1.25,-.65,steel);B6(g,.25,.3,.85,.85,1.0,0,amber51);}if(i===3){B6(g,1.55,.18,.9,0,1.2,.65,amber51);B6(g,1.55,.38,.12,0,1.4,1.05,steel);}if(i===4){for(const x of [-.5,.5])B6(g,.15,.18,1.25,x,.5,-1.05,steel);}attachment71.push(g);}
const asphaltTex71=bump53.clone();asphaltTex71.repeat.set(3,45);asphaltTex71.needsUpdate=true;asphalt.bumpMap=asphaltTex71;asphalt.bumpScale=.035;asphalt.needsUpdate=true;
const ridges71=[];for(let i=0;i<90;i++)for(const side of [-1,1])ridges71.push([side*(35+i%3*3),2+i%4,-i*7,4,3+i%4,5,i]);
const ridgeMat71=mat(0x9c8068);const ridge71=instances6(rockGeo,ridgeMat71,ridges71);scene.add(ridge71);
const income71=document.createElement('div');income71.id='income71';document.querySelector('header').append(income71);
let sample71=s.earned70,rate71=0,lastSample71=performance.now(),lastHud71=0;
const oldEmpire71=empire70;empire70=function(){oldEmpire71();const p=$('panelBody'),r=rates70();const stats=document.createElement('p');stats.textContent=`Доход за минуту (текущий темп): ${Math.round(rate71)} · Предприятия: ${s.plant70+s.fleet70+s.rail70+s.land70} / 20 · Руда на складе: ${Math.floor(s.stock70)} · Продукция: ${Math.floor(s.product70)} · Мощность завода: ${r.process}/с`;p.prepend(stats);};empireButton70.onclick=empire70;
const oldFrame71=redesign;let state71='';redesign=function(dt,t){oldFrame71(dt,t);const levels=[s.plant70,s.fleet70,s.rail70,s.land70],state=levels.join(',');if(state!==state71){state71=state;for(const m of modules71){m.g.visible=m.i<levels[m.type];const idx=obstacles.indexOf(m.b);if(m.g.visible&&idx<0)obstacles.push(m.b);if(!m.g.visible&&idx>=0)obstacles.splice(idx,1);} }
 expansion71.visible=rig.position.z> -55;const night=1-(.5+.5*Math.cos(day6*Math.PI*2));window71.emissiveIntensity=night*1.8;for(const {o,j} of smoke71){if(!o.parent.visible)continue;const a=(t*.00025+j*.5)%1;o.position.y=3.7+a*2.7;o.position.x=2.1+a*.7;o.scale.setScalar(.5+a*1.6);o.material.opacity=(1-a)*.22;o.visible=!!s.quality&&s.plant70>0;}
 workers71.forEach((g,i)=>{if(!g.parent.visible)return;g.position.set(Math.sin(t*.001+i)*1.7,0,3.1);g.rotation.y=Math.cos(t*.001+i)>0?Math.PI/2:-Math.PI/2;});
 line71.visible=s.plant70>0;ore71.forEach((o,i)=>{o.visible=s.stock70>0&&i<Math.ceil(Math.min(12,s.stock70));o.position.x=-3.2+((t*.0015+i*.55)%6.4);o.rotation.y=t*.002+i;});piles71.forEach((o,i)=>o.visible=i<Math.ceil(Math.min(24,s.stock70/3)));railOre71.forEach((o,i)=>o.visible=s.rail70>0&&i<Math.ceil(Math.min(18,s.product70+ (s.stock70>0&&s.plant70>0?3:0))));
 attachment71.forEach((g,i)=>g.visible=i===s.vehicle70);ridgeMat71.color.setHex([0x9d8b72,0xa65e3b,0x93b6c4,0x79668d][(s.level-1)%4]);
 if(t-lastHud71>1000){lastHud71=t;const elapsed=(t-lastSample71)/1000;if(elapsed>=5){rate71=Math.max(0,(s.earned70-sample71)*60/elapsed);sample71=s.earned70;lastSample71=t;}income71.textContent=`+${Math.round(rate71)} / мин`;}
};
// Allow inspection of the newly built rear industrial district without changing mining limits.
function settle71(){const now=Date.now();const seconds=Math.min(28800,Math.max(0,Math.floor((now-s.clock70)/1000)));if(seconds>0){cycle70(seconds);s.clock70=now;save();ui();}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){settle71();sample71=s.earned70;lastSample71=performance.now();}else{settle71();save();}});window.addEventListener('pagehide',()=>{settle71();save();});

// 7.2 Industrial Revolution — visual layer, original economy and save schema retained.
const world72=new T.Group();scene.add(world72);
// Rebuild the continuous quarry surface and use the same height for vehicles and ore.
const oldHeight72=height61;
height61=function(x,z){const h=oldHeight72(x,z);return h*1.35;};
for(let i=0;i<fp61.count;i++){const x=fp61.getX(i),z=fp61.getZ(i);fp61.setY(i,height61(x,z)-.2);}fp61.needsUpdate=true;floor61.computeVertexNormals();
for(const r of rocks)r.o.position.y=.35+height61(r.o.position.x,r.o.position.z);
const terrainTex72=map5.clone();terrainTex72.wrapS=terrainTex72.wrapT=T.RepeatWrapping;terrainTex72.repeat.set(8,100);terrainTex72.needsUpdate=true;fm61.map=terrainTex72;fm61.needsUpdate=true;
const cliff72=mat(0x806f60),cliffPoints72=[];for(let i=0;i<100;i++)for(const side of [-1,1])cliffPoints72.push([side*(33+3*Math.sin(i)),1+2*Math.sin(i*.7),-i*6,5,5+2*Math.cos(i),4,i*.7]);const cliffs72=instances6(rockGeo,cliff72,cliffPoints72);world72.add(cliffs72);
const plant72=new T.Group();world72.add(plant72);plant72.position.set(-15,0,54);
repeatAsset('world5-building-o.glb',plant72,[[0,0,0]],8,5);B6(plant72,10,.2,9,0,0,0,concrete5);
const crushers72=[];for(let i=0;i<2;i++){const g=new T.Group();plant72.add(g);g.position.set(-2+i*4,1,5);B6(g,2.4,.4,2,0,0,0,dark);for(const x of [-.6,.6]){const o=mesh(new T.CylinderGeometry(.55,.55,1.8,12),steel,x,.8,0,g);o.rotation.x=Math.PI/2;crushers72.push(o);}}
const belts72=[];for(let i=0;i<3;i++){const g=new T.Group();plant72.add(g);g.position.set(5+i*2.5,0,3);repeatAsset('kenney-factory-conveyor-long-sides.glb',g,[[0,0,0]],3,1.3);g.position.y=i*.65;for(let j=0;j<3;j++){const o=mesh(dustGeo,rockMats[3+j],0,1,0,g);belts72.push({o,i,j});}}
const station72=new T.Group();world72.add(station72);station72.position.set(12,0,35);repeatAsset('world5-catwalk-straight.glb',station72,[[0,0,0]],7,3);for(const x of [-3,3])B6(station72,.25,3,.25,x,1.5,0,steel);B6(station72,7,.2,2,0,3,0,amber51);
const trucks72=[];for(let i=0;i<10;i++){const g=new T.Group();world72.add(g);repeatAsset('kenney-car-truck-flat.glb',g,[[0,0,0]],4.4,2.8);B6(g,2.1,.35,1.5,0,1.5,.4,amber51);trucks72.push(g);}
const detail72=new T.Group();rig.add(detail72);for(const x of [-.75,.75]){B6(detail72,.11,.14,1.1,x,1.7,0,steel);B6(detail72,.15,.25,.25,x,1.45,-.7,lightMat42);for(let i=0;i<3;i++)B6(detail72,.12,.08,.2,x,.95,.1+i*.25,dark);}
const built72=new Set(),buildStart72=new Map();let nav72=null,lastMap72=0;
const navLabel72=document.createElement('button');navLabel72.id='nav72';navLabel72.textContent='Объекты';document.querySelector('main').append(navLabel72);
const destinations72=[['Разгрузка',6.7,6.7],['Завод',-15,54],['Ж/Д станция',0,34],['Новые предприятия',0,85]];
navLabel72.onclick=()=>panel('Навигация',p=>{for(const [name,x,z] of destinations72)action(p,name,()=>{nav72={name,x,z};$('panel').hidden=true;});action(p,'Отменить маршрут',()=>{nav72=null;$('panel').hidden=true;});});
const navText72=document.createElement('div');navText72.id='navText72';document.querySelector('main').append(navText72);
const previous72=redesign;redesign=function(dt,t){previous72(dt,t);const b=(s.level-1)%4;cliff72.color.setHex([0x99805f,0x985139,0x839fae,0x68527e][b]);plant72.visible=s.plant70>0&&rig.position.z>-35;station72.visible=rig.position.z>-45;for(const o of crushers72)o.rotateY(dt*(s.stock70>0?4:0));for(const {o,i,j} of belts72){o.visible=s.stock70>0;o.position.x=-1.1+(t*.001+j*.7)%2.2;}
fleetGroup70.visible=false;trucks72.forEach((g,i)=>{g.visible=i<s.fleet70&&rig.position.z>-55;g.position.set(2,0,30+(t*.0015+i*15)%85);g.rotation.y=0;});
for(const m of modules71){if(m.g.visible&&!built72.has(m)){built72.add(m);buildStart72.set(m,t);}if(m.g.visible){const f=Math.min(1,(t-(buildStart72.get(m)||0))/900);m.g.scale.y=Math.max(.08,f);}}
navText72.textContent=nav72?`${nav72.name} · ${Math.round(Math.hypot(nav72.x-rig.position.x,nav72.z-rig.position.z))} м`:'';navText72.hidden=!nav72;
if(t-lastMap72>200){lastMap72=t;for(const m of modules71){if(!m.g.visible)continue;const x=50+(m.b.x-rig.position.x)*1.6,y=50+(m.b.z-rig.position.z)*3;if(x>0&&x<96&&y>0&&y<96){mc.fillStyle='#ff9f45';mc.fillRect(x,y,4,4);}}if(nav72){mc.strokeStyle='#fff';mc.beginPath();mc.moveTo(50,50);mc.lineTo(Math.max(3,Math.min(97,50+(nav72.x-rig.position.x)*1.6)),Math.max(3,Math.min(97,50+(nav72.z-rig.position.z)*3)));mc.stroke();}}
};
document.querySelector('.cash').append(income71);

// 7.3: one continuous terrain surface, with smooth outer slopes.
const world73=new T.Group();scene.add(world73);floorMesh61.visible=false;
const h73=height61;height61=function(x,z){return h73(x,z)-.35*T.MathUtils.smoothstep(Math.abs(x),5,12)*T.MathUtils.smoothstep(-z,8,18)*(1+Math.sin(z*.19+x*.4));};
const geo73=new T.PlaneGeometry(240,1100,240,550);geo73.rotateX(-Math.PI/2);const p73=geo73.attributes.position;const colors73=new Float32Array(p73.count*3);const tint73=new T.Color();
for(let i=0;i<p73.count;i++){const x=p73.getX(i),z=p73.getZ(i)-330;const edge=Math.max(0,Math.abs(x)-32,z-130,-z-770);const blend=T.MathUtils.smoothstep(edge,0,18);const mountain=blend*(8+5*Math.sin(z*.048+x*.13)+3*Math.cos(z*.095-x*.21))+Math.min(16,edge*.18);p73.setXYZ(i,x,height61(x,z)-.2+mountain,z);const f=.88+.09*Math.sin(x*.31+z*.17)+.03*Math.cos(z*.8);colors73.set([f,f,f],i*3);}
geo73.setAttribute('color',new T.BufferAttribute(colors73,3));geo73.computeVertexNormals();land6.visible=false;const terrainMat73=fm61.clone();terrainMat73.vertexColors=true;const surface73=mesh(geo73,terrainMat73,0,0,0,world73);surface73.castShadow=false;cliffs72.visible=false;ridge71.visible=false;
for(const r of rocks)r.o.position.y=.35+height61(r.o.position.x,r.o.position.z);
const gravel73=[];for(let i=0;i<420;i++){const z=-8-i*1.65,x=(i%2?1:-1)*(26+Math.sin(i*2.7)*1.8);gravel73.push([x,height61(x,z)+.02,z,.25+(i%5)*.11,.15+(i%3)*.1,.35,i]);}const gravelMesh73=instances6(rockGeo,rockMats[0],gravel73);world73.add(gravelMesh73);
for(let i=3;i<6;i++){rockMats[i].roughness=.24;rockMats[i].metalness=.18;rockMats[i].emissiveIntensity=.12;}
const annex73=new T.Group();world73.add(annex73);annex73.position.set(25,0,124);repeatAsset('world5-building-l.glb',annex73,[[0,0,0]],7,5);repeatAsset('world5-water-tower.glb',annex73,[[0,5,0]],2.5,4);const annexObstacle73={x:25,z:124,hx:4,hz:4};
const signs73=[];const labels73=['Завод','Автопарк','Терминал','Участок'];for(const m of modules71){const c=document.createElement('canvas');c.width=256;c.height=64;const tex=new T.CanvasTexture(c);const sprite=new T.Sprite(new T.SpriteMaterial({map:tex,depthTest:true}));sprite.position.set(0,5.3,0);sprite.scale.set(5,1.25,1);m.g.add(sprite);signs73.push({m,c,tex});}
const light73=new T.MeshStandardMaterial({color:0xffe6aa,emissive:0xffce78,emissiveIntensity:0});const lamps73=[];for(const [x,z] of [[-8,8],[9,9],[-8,30],[8,30]]){B6(world73,.16,4.8,.16,x,2.4,z,steel);B6(world73,.8,.25,.45,x,4.8,z,light73);const l=new T.PointLight(0xffd49a,0,13,2);l.position.set(x,4.4,z);world73.add(l);lamps73.push(l);}
for(const x of [-10,10]){B6(station72,.15,2.8,.15,x,1.4,0,steel);B6(station72,2.8,.15,2,x,2.8,0,amber51);}
const cargo73=[];for(let i=0;i<10;i++){const g=trucks72[i];const o=B6(g,1.5,.4,1.1,0,1.85,.4,i%2?steel:rockMats[3+i%3]);cargo73.push(o);}
const oldGarage73=$('garage').onclick;$('garage').onclick=()=>{oldGarage73();const p=document.createElement('p');p.textContent='Текущая комплектация: '+(names70[s.vehicle70]||names70[0])+' · Мощность '+s.power+' · Скорость '+s.speed+' · Кузов '+cap();$('panelBody').prepend(p);};
const prev73=redesign;let hud73=0;redesign=function(dt,t){prev73(dt,t);terrainMat73.color.copy(fm61.color);terrainMat73.bumpMap=bump53;terrainMat73.bumpScale=.15;const night=(1-Math.cos(day6*Math.PI*2))/2;light73.emissiveIntensity=night*2.5;for(const l of lamps73)l.intensity=s.quality?night*28:0;annex73.visible=s.plant70>=3&&rig.position.z>-45;const ai=obstacles.indexOf(annexObstacle73);if(annex73.visible&&ai<0)obstacles.push(annexObstacle73);if(!annex73.visible&&ai>=0)obstacles.splice(ai,1);for(const o of trails)if(o.visible)o.position.y=height61(o.position.x,o.position.z)-.175;for(const o of cargo73)o.visible=s.stock70>0;for(const {o,i,j} of belts72){o.rotation.y=t*.002+j;o.position.y=1+.08*Math.sin(t*.004+j);}
if(t-hud73>1000){hud73=t;for(const {m,c,tex} of signs73){if(!m.g.visible)continue;const q=c.getContext('2d');q.clearRect(0,0,256,64);q.fillStyle='#15313c';q.fillRect(0,0,256,64);q.fillStyle='#fff';q.font='bold 22px sans-serif';q.textAlign='center';q.fillText(labels73[m.type]+' · ур. '+[s.plant70,s.fleet70,s.rail70,s.land70][m.type],128,25);q.font='17px sans-serif';q.fillStyle='#b9f4d0';q.fillText(m.type===0?'+'+(s.plant70*4.8).toFixed(1)+' / мин':m.type===1?'Перевозка':m.type===2?'Отгрузка':'Расширение',128,49);tex.needsUpdate=true;}}
};

// 8.0: unified quarry elevation, instanced scenery and industrial visual upgrades.
const world80=new T.Group();scene.add(world80);
const baseHeight80=height61;
height61=function(x,z){const edge=Math.max(0,Math.abs(x)-32,z-130,-z-770);const f=T.MathUtils.smoothstep(edge,0,20);return baseHeight80(x,z)+f*(5+3*Math.sin(z*.09+x*.16)+2*Math.cos(z*.13-x*.21))+Math.min(14,edge*.16);};
for(let i=0;i<p73.count;i++){const x=p73.getX(i),z=p73.getZ(i);p73.setY(i,height61(x,z)-.2);const f=.78+.12*Math.sin(x*.31+z*.17)**2+.1*Math.cos(z*.11+x*.19)**2;colors73.set([f,f,f],i*3);}
p73.needsUpdate=true;geo73.attributes.color.needsUpdate=true;geo73.computeVertexNormals();geo73.computeBoundingSphere();
for(const r of rocks)r.o.position.y=.35+height61(r.o.position.x,r.o.position.z);
const cliffMat80=mat(0x887568),ridgePoints80=[],gravelPoints80=[];
for(let i=0;i<180;i++)for(const side of [-1,1]){const z=15-i*4.3,x=side*(39+7*Math.sin(i*1.73));ridgePoints80.push([x,height61(x,z)+.8,z,2.4+i%4,2+i%5,2.8+i%3,i*1.7]);const xx=side*(28+Math.sin(i*2.4)*2);gravelPoints80.push([xx,height61(xx,z),z,.4,.3,.5,i]);}
world80.add(instances6(rockGeo,cliffMat80,ridgePoints80));world80.add(instances6(rockGeo,cliffMat80,gravelPoints80));
// Detailed Kenney vegetation follows the actual terrain instead of floating above it.
const vegetation80=new T.Group();world80.add(vegetation80);
repeatAsset('kenney-nature-tree_detailed.glb',vegetation80,Array.from({length:48},(_,i)=>[(i%2?1:-1)*(46+i%5*2),20-i*15,i*1.7]),3,4.5);
const yard80=new T.Group();world80.add(yard80);yard80.position.set(-24,0,120);
B6(yard80,12,.18,12,0,-.08,0,concrete5);repeatAsset('world5-building-p.glb',yard80,[[0,0,0]],8,5);repeatAsset('kenney-factory-machine-fortified.glb',yard80,[[4,4,0]],2.5,2);
for(let i=0;i<5;i++)B6(yard80,.15,.9,.15,-5+i*2,.45,6,amber51);
const yardObstacle80={x:-24,z:120,hx:5,hz:5};
const loading80=[];for(let i=1;i<4;i++){const o=B6(train6,2.4,.42,1.3,i*4,2.1,0,rockMats[3+i%3]);loading80.push(o);}
const bucket80=B6(tip51,1.05,.24,.8,0,-1.7,0,steel);for(let i=0;i<4;i++)B6(tip51,.13,.22,.35,-.4+i*.26,-1.8,-.4,steel);
const oldBurst80=burst;burst=function(p,m){oldBurst80(p,m);for(const d of dust){if(d.life>.5&&Math.abs(d.o.position.x-p.x)<.01&&Math.abs(d.o.position.z-p.z)<.01)d.o.position.y=height61(p.x,p.z)+.6;}};
const previous80=redesign;let biome80=-1,quality80=-1;redesign=function(dt,t){previous80(dt,t);const b=(s.level-1)%4;if(b!==biome80){biome80=b;cliffMat80.color.setHex([0x89765b,0x985e43,0x9ebbc8,0x69527d][b]);}for(const g of vegetation80.children)if(!g.userData.placed81){g.position.y=height61(g.position.x,g.position.z);g.userData.placed81=true;}rig.position.y=height61(rig.position.x,rig.position.z)+.22;yard80.visible=s.land70>0&&rig.position.z>-45;const ix=obstacles.indexOf(yardObstacle80);if(yard80.visible&&ix<0)obstacles.push(yardObstacle80);if(!yard80.visible&&ix>=0)obstacles.splice(ix,1);loading80.forEach((o,i)=>{o.visible=s.rail70>0&&s.product70>i;o.scale.y=.5+.5*Math.min(1,s.product70/10);});if(quality80!==s.quality){quality80=s.quality;renderer.setPixelRatio(Math.min(devicePixelRatio,s.quality?1.35:1));} };

// 8.1 Living Industrial World — visual construction, transport and stable income HUD.
const world81=new T.Group();scene.add(world81);
const fence81=mat(0x697b80),white81=mat(0xe4e5d9),red81=mat(0xb94032);
// Connected access roads, crossing and turnaround at the rear.


for(const z of [29.3,30.7])B6(world81,116,.10,.10,0,.17,z,steel);
const gates81=[];for(const [x,z,a] of [[-3.5,26.8,0],[3.5,33.2,Math.PI]]){const g=new T.Group();world81.add(g);g.position.set(x,0,z);g.rotation.y=a;B6(g,.32,1.3,.32,0,.65,0,red81);const arm=new T.Group();g.add(arm);arm.position.y=1.25;for(let i=0;i<8;i++)B6(arm,.48,.13,.13,.24+i*.48,0,0,i%2?white81:red81);gates81.push(arm);}
// Garage silhouettes, distinct yard fittings and fences.
const build81=new Map();const existing81=[s.plant70,s.fleet70,s.rail70,s.land70];
for(const m of modules71){const g=m.g;if(m.type===1){B6(g,5.2,2.5,4.4,0,1.25,0,steel);B6(g,5.6,.24,4.8,0,2.65,0,amber51);for(const x of [-1.25,1.25]){B6(g,2.05,1.9,.12,x,1.1,2.24,dark);for(let y=.4;y<2;y+=.28)B6(g,1.9,.035,.15,x,y,2.32,fence81);}}else if(m.type===2){B6(g,2,.3,2,0,.2,3,amber51);}else if(m.type===3){B6(g,2,.5,1.1,0,.3,2.9,rockMats[0]);}
 for(const x of [-2.9,2.9]){for(const z of [-3,0,3])B6(g,.12,.8,.12,x,.4,z,fence81);for(const y of [.35,.7])B6(g,.07,.07,6,x,y,0,fence81);}
 const site=new T.Group();world81.add(site);site.position.copy(g.position);site.visible=false;B6(site,5.8,.12,6,0,.07,0,concrete5);for(const x of [-2.4,2.4])B6(site,.15,3,.15,x,1.5,-2,amber51);const boom=B6(site,4.8,.18,.18,0,3,-2,amber51);const hook=B6(site,.12,1.5,.12,0,2.2,-2,steel);build81.set(m,{site,hook,start:m.i<existing81[m.type]?-Infinity:null});}
const decor81=new T.Group();world81.add(decor81);
for(const x of [-30,30])for(let z=48;z<126;z+=9){B6(decor81,1.8,.25,3,x,.12,z,grass);B6(decor81,.12,1,.12,x,.5,z,steel);}
repeatAsset('kenney81-tree_oak.glb',decor81,Array.from({length:12},(_,i)=>[(i%2?1:-1)*30,49+i*6,i]),2.2,3.4);
repeatAsset('kenney81-tree_pineDefaultA.glb',decor81,Array.from({length:16},(_,i)=>[(i%2?1:-1)*31,-15-i*18,i]),2.6,4.5);
repeatAsset('kenney81-rock_largeD.glb',decor81,Array.from({length:12},(_,i)=>[(i%2?1:-1)*32,-12-i*21,i]),3.4,3.1);
const pools81=[];const glowCanvas81=document.createElement('canvas');glowCanvas81.width=glowCanvas81.height=64;const gc81=glowCanvas81.getContext('2d');const grad81=gc81.createRadialGradient(32,32,0,32,32,32);grad81.addColorStop(0,'rgba(255,221,151,0.65)');grad81.addColorStop(1,'rgba(255,221,151,0)');gc81.fillStyle=grad81;gc81.fillRect(0,0,64,64);const glow81=new T.MeshBasicMaterial({map:new T.CanvasTexture(glowCanvas81),transparent:true,depthWrite:false,opacity:0});for(let z=12;z<=120;z+=12)for(const x of [-4,4]){const o=mesh(new T.PlaneGeometry(7,7),glow81,x,.16,z,world81);o.rotation.x=-Math.PI/2;o.castShadow=false;pools81.push(o);}
const trainObstacle81={x:-58,z:30,hx:8,hz:1};obstacles.push(trainObstacle81);const crossing81={x:0,z:30,hx:3.4,hz:.35};let trainX81=-58,trainDir81=1;
const previous81=redesign;let hud81=0,active81=0,previousEarn81=s.earned70,previousTime81=performance.now();
redesign=function(dt,t){previous81(dt,t);
 const candidate=railStep103(trainX81,trainDir81,dt,railWait103);railWait103=candidate.wait;trainDir81=candidate.dir;const nextX103=candidate.x;const b={x:nextX103+6,z:30,hx:8,hz:1};if(!overlap62(rig.position.x,rig.position.z,rig.rotation.y,b))trainX81=nextX103;train6.position.set(trainX81,0,30);trainObstacle81.x=trainX81+6;
 const closed=railClosed103(trainObstacle81.x);for(const g of gates81)g.rotation.z+=( (closed?0:Math.PI/2)-g.rotation.z)*Math.min(1,dt*4);const ix=obstacles.indexOf(crossing81);if(closed&&ix<0)obstacles.push(crossing81);if(!closed&&ix>=0)obstacles.splice(ix,1);
 for(const [m,v] of build81){const owned=m.i<[s.plant70,s.fleet70,s.rail70,s.land70][m.type];if(owned&&v.start===null)v.start=t;const f=owned?Math.min(1,(t-v.start)/6000):0;v.site.visible=owned&&f<1&&expansion71.visible;m.g.visible=owned&&f>=1;m.g.scale.y=1;const oi=obstacles.indexOf(m.b);if(owned&&oi<0)obstacles.push(m.b);v.hook.position.x=Math.sin(t*.002)*1.8;}
 for(const g of decor81.children)if(g.isGroup&&!g.userData.placed81){g.position.y=height61(g.position.x,g.position.z);g.userData.placed81=true;}
 const night=(1-Math.cos(day6*Math.PI*2))/2;glow81.opacity=night*.7;world81.visible=true;decor81.visible=true;
 trucks72.forEach((g,i)=>{const u=(t*.0012+i*19)%120;const z=58+Math.min(u,120-u);g.position.set(u<60?1.5:-1.5,0,z);g.rotation.y=u<60?0:Math.PI;});
 loading80.forEach((o,i)=>{if(o.visible)o.scale.y=.25+.75*Math.min(1,s.product70/10)*(.85+.15*Math.sin(t*.002+i));});
 if(t-hud81>1000){hud81=t;const passive=s.plant70*4.8;const elapsed=(t-previousTime81)/1000;if(elapsed>=5){active81=Math.max(0,(s.earned70-previousEarn81)*60/elapsed-passive);previousEarn81=s.earned70;previousTime81=t;}income71.textContent=`+${Math.round(passive)} / мин`;income71.title=`Базовый пассивный: ${passive.toFixed(1)}; переработка: ${Math.round(active81)} / мин`;}
};
const empire81=empire70;empire70=function(){empire81();const p=document.createElement('p');p.textContent=`Базовый пассивный доход: ${(s.plant70*4.8).toFixed(1)} / мин · Переработка (темп): ${Math.round(active81)} / мин`; $('panelBody').prepend(p);};empireButton70.onclick=empire70;

// 8.2 — one upgradeable site per existing economic category. No save migration needed.
const specs82=[['plant70','Завод',350],['fleet70','Автопарк',220],['rail70','Ж/Д терминал',500],['land70','Добывающий участок',300]];
const selectedMat82=new T.MeshBasicMaterial({color:0xffd45c,transparent:true,opacity:.85});
const ring82=new T.Mesh(new T.RingGeometry(4.5,4.7,48),selectedMat82);ring82.rotation.x=-Math.PI/2;scene.add(ring82);ring82.visible=false;
let selected82=null,focus82=0;
const additions82=new Map();
for(const m of modules71){const parts=[];for(let i=0;i<9;i++){const g=new T.Group();m.g.add(g);const x=(i%3-1)*1.5,z=-1.8+Math.floor(i/3)*1.5;B6(g,1.1,.35,1.1,x,2.9+Math.floor(i/3)*.35,z,amber51);B6(g,.75,.22,.75,x,3.2+Math.floor(i/3)*.35,z,steel);g.visible=false;parts.push(g);}additions82.set(m,parts);}
function metric82(type,l){return [ `${l*2} ед./с · +${(l*4.8).toFixed(1)} / мин`,`${l} грузовиков · ${1+l*2} ед./с`,`${l*3} ед./с`,`${l} расширений`][type];}
function site82(m){selected82=m;focus82=performance.now()+900;const [k,name,base]=specs82[m.type],l=s[k],price=base*(l+1);panel(name,p=>{const info=document.createElement('p');info.textContent=`Уровень ${l}/10 · Баланс ${Math.floor(s.cash)} 🪙`;p.append(info);const bar=document.createElement('progress');bar.max=10;bar.value=l;bar.style.width='100%';p.append(bar);const details=document.createElement('p');details.textContent=`Сейчас: ${metric82(m.type,l)}${l<10?' · После улучшения: '+metric82(m.type,l+1):''}`;p.append(details);action(p,l===10?'Максимальный уровень':`${l?'Улучшить':'Построить'} · ${price} 🪙`,()=>{if(s[k]>=10||s.cash<price)return;s.cash-=price;s[k]++;build81.get(m).start=performance.now();save();ui();site82(m);},l>=10||s.cash<price);action(p,'Все предприятия',empire70);});}
empire70=function(){selected82=null;panel('Империя · предприятия',p=>{const info=document.createElement('p');info.textContent=`Пассивный доход: ${(s.plant70*4.8).toFixed(1)} / мин · Руда: ${Math.floor(s.stock70)} · Продукция: ${Math.floor(s.product70)}`;p.append(info);for(const m of modules71){const [k,name]=specs82[m.type];action(p,`${name} · ${s[k]}/10`,()=>site82(m));}action(p,'Продать продукцию · 4 🪙/ед.',()=>{const v=s.product70*4;s.product70=0;s.cash+=v;s.earned70+=v;save();ui();empire70();},s.product70<1);action(p,'Статистика',()=>panel('Статистика',q=>{const e=document.createElement('p');e.textContent=`Переработано: ${Math.floor(s.units70)} · Заработано: ${Math.floor(s.earned70)} · Офлайн до 8 часов`;q.append(e);action(q,'Назад',empire70);}));});};empireButton70.onclick=empire70;
let tap82=null;canvas.addEventListener('pointerdown',e=>{tap82={x:e.clientX,y:e.clientY,id:e.pointerId};});canvas.addEventListener('pointercancel',()=>tap82=null);canvas.addEventListener('pointerup',e=>{const a=tap82;tap82=null;if(!a||a.id!==e.pointerId||Math.hypot(a.x-e.clientX,a.y-e.clientY)>9)return;const r=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera);const candidates=modules71.filter(m=>m.g.visible&&expansion71.visible);const hits=ray.intersectObjects(candidates.map(m=>m.g),true);if(hits.length){let o=hits[0].object;while(o){const m=candidates.find(m=>m.g===o);if(m){site82(m);return;}o=o.parent;}}});
const frame82=redesign;redesign=function(dt,t){frame82(dt,t);for(const m of modules71){const l=s[specs82[m.type][0]],scale=1+Math.max(0,l-1)*.055; m.g.scale.set(scale,1+Math.max(0,l-1)*.035,scale);m.b.hx=3*scale;m.b.hz=3.5*scale;additions82.get(m).forEach((g,i)=>g.visible=i<l-1);const ix=obstacles.indexOf(m.b);if(!l&&ix>=0)obstacles.splice(ix,1);}
// Auxiliary machinery remains, but duplicate enterprise buildings are suppressed.
annex73.visible=false;yard80.visible=false;plant72.visible=false;for(const b of [annexObstacle73,yardObstacle80]){const i=obstacles.indexOf(b);if(i>=0)obstacles.splice(i,1);}
trucks72.forEach((g,i)=>{g.visible=i<s.fleet70&&rig.position.z>-55;const u=(t*.0012+i*12)%120;g.position.set(u<60?1.5:-1.5,0,58+Math.min(u,120-u));});
ring82.visible=!!selected82&&!$('panel').hidden&&selected82.g.visible;if(ring82.visible){ring82.position.set(selected82.b.x,.19,selected82.b.z);ring82.scale.setScalar(selected82.g.scale.x);if(t<focus82){const x=selected82.b.x,z=selected82.b.z;camera.position.lerp(new T.Vector3(x+11,19,z+15),Math.min(1,dt*5));camera.lookAt(x,0,z);}}};

// 8.3 Industrial Megapolis: additive visual upgrade, unchanged economy and storage.
const city83=new T.Group();scene.add(city83);
const road83=(x,z,w,d)=>B6(city83,w,.08,d,x,.18,z,asphalt);


const sites83=new Map();
for(const m of modules71){const g=m.g,parts=[],doors=[];const color=[amber51,steel,amber51,grass][m.type];
 for(let i=0;i<9;i++){const p=new T.Group();g.add(p);const y=3.4+Math.floor(i/3)*.65;const x=(i%3-1)*1.45;B6(p,1.3,.65,1.65,x,y,-.6,color);B6(p,1.05,.28,.06,x,y, .24,window71);B6(p,1.4,.12,1.8,x,y+.38,-.6,steel);p.visible=false;parts.push(p);}
 for(const x of [-1.25,1.25]){const door=B6(g,1.95,1.8,.14,x,1.1,2.38,dark);doors.push(door);B6(g,.13,2.2,.2,x-1,1.1,2.4,amber51);}
 sites83.set(m,{parts,doors});
 const yard=new T.Group();city83.add(yard);yard.position.set(m.b.x,0,m.b.z+7);B6(yard,8,.08,4,0,.1,0,asphalt);for(let i=0;i<5;i++)B6(yard,.08,.025,3,-3.6+i*1.8,.16,0,warning);
 for(const x of [-4,4]){for(let z=-2;z<=2;z+=2)B6(yard,.12,1,.12,x,.5,z,fence81);B6(yard,.09,.09,4,x,.8,0,fence81);}
}
for(const x of [-27,27])for(let z=61;z<120;z+=12){B6(city83,3,.12,5,x,.06,z,grass);B6(city83,.16,1.2,.16,x,.6,z,steel);B6(city83,.6,.22,.6,x,1.25,z,window71);}
repeatAsset('world5-shipping-container-a.glb',city83,[[-25,65,0],[25,98,0],[-25,115,0]],2.5,2);
for(let i=0;i<4;i++){const x=i*4;B6(train6,3.4,.12,1.75,x,1.96,0,steel);for(const dx of [-1,0,1])B6(train6,.08,1.1,.08,x+dx,1.3,.84,steel);}
const load83=[];for(let i=0;i<5;i++){const o=mesh(rockGeo,rockMats[3+i%3],0,0,0,city83);o.scale.setScalar(.32);load83.push(o);}
const oldSite83=site82;site82=function(m){oldSite83(m);const p=document.createElement('p');p.textContent=m.type===0?`Гарантированный доход: ${(s.plant70*4.8).toFixed(1)} монет/мин`:'Прямой пассивный доход: 0. Предприятие увеличивает производительность общей цепочки.';$('panelBody').prepend(p);};
const frame83=redesign;redesign=function(dt,t){frame83(dt,t);city83.visible=rig.position.z>-55; glow81.opacity=(1-Math.cos(day6*Math.PI*2))*.39;
 for(const [m,v] of sites83){const l=s[specs82[m.type][0]];v.parts.forEach((p,i)=>p.visible=i<l-1);const f=.5+.5*Math.sin(t*.001+m.type);v.doors.forEach(d=>d.position.y=1.1+f*1.65);}
 trucks72.forEach((g,i)=>{const u=(t*.0011+i*14)%100;const garage=modules71.find(m=>m.type===1);const x=garage.b.x,z=garage.b.z+4;let px,pz,a;if(u<18){px=x-u;pz=z;a=-Math.PI/2;}else if(u<43){px=x-18;pz=z+u-18;a=0;}else if(u<61){px=x-18+u-43;pz=z+25;a=Math.PI/2;}else if(u<86){px=x;pz=z+25-(u-61);a=Math.PI;}else{px=x;pz=z;a=Math.PI;}g.position.set(px,0,pz);g.rotation.y=a;});
 load83.forEach((o,i)=>{const u=(t*.001+i*.2)%1;o.visible=s.product70>0&&s.rail70>0;o.position.set(train6.position.x+4,3.8-u*1.5,30+(1-u)*2);});
};

// 9.0 expansion preview: additive visuals and management; original rates unchanged.
const city90=new T.Group();scene.add(city90);
const curb90=mat(0xc0c4bd), lawn90=mat(0x64865b), stripe90=mat(0xf4e4bc);
for(const x of [-4,4]){for(let z=43;z<121;z+=8){B6(city90,2,.08,2,x*1.7,.1,z,lawn90);}}

repeatAsset('kenney-city-building-d.glb',city90,[[-25,48,0],[25,48,Math.PI]],4,3);
repeatAsset('kenney81-tree_oak.glb',city90,[[-26,55,0],[26,55,0],[-26,80,0],[26,80,0],[-26,105,0],[26,105,0]],2,3);
const signals90=[];for(const z of [73,107])for(const x of [-3.6,3.6]){B6(city90,.13,2.6,.13,x,1.3,z-3,steel);B6(city90,.4,.9,.35,x,2.8,z-3,dark);const lamps=[];for(let i=0;i<3;i++){const m=new T.MeshStandardMaterial({color:[0xf34a3c,0xf5bd32,0x3cde8a][i],emissive:[0xf34a3c,0xf5bd32,0x3cde8a][i]});lamps.push(m);mesh(new T.SphereGeometry(.12,8,6),m,x,3.05-i*.25,z-2.79,city90);}signals90.push(lamps);}
const rainGeo90=new T.BufferGeometry(),rainArray90=new Float32Array(240*3);rainGeo90.setAttribute('position',new T.BufferAttribute(rainArray90,3));const rain90=new T.Points(rainGeo90,new T.PointsMaterial({color:0xb8d9ef,size:.065,transparent:true,opacity:.65}));rain90.frustumCulled=false;scene.add(rain90);rain90.visible=false;
const weather90=document.createElement('div');weather90.id='weather90';document.querySelector('main').append(weather90);
let weatherMode90=0;try{weatherMode90=Number(localStorage.getItem(key+'-weather90'))||0}catch{}
const names90=['Авто','Ясно','Дождь','Туман'];let fps90=0,frames90=0,elapsed90=0,nav90=null;
function report90(){panel('Отчёт империи',p=>{const r=rates70();const worth=specs82.reduce((a,[k,n,b])=>a+b*s[k]*(s[k]+1)/2,0);for(const line of [`Баланс: ${Math.floor(s.cash)} монет`,`Вложения в предприятия: ${Math.floor(worth)} монет`,`Пассивный доход: ${(s.plant70*4.8).toFixed(1)} / мин`,`Переработка: ${Math.round(active81)} / мин`,`Мощность цепочки: ${r.haul} / ${r.process} / ${r.rail} ед./с`,`Переработано всего: ${Math.floor(s.units70)}`,`Офлайн: ${Math.floor(offline70/60)} мин · начислено ${Math.floor(s.clock70&&offline70>30?Math.max(0,offlineGain90):0)} монет`]){const e=document.createElement('p');e.textContent=line;p.append(e);}action(p,'Назад',empire70);});}
const offlineGain90=offline70>30?Math.max(0,initialOfflineGain90):0;
function achievements90(){panel('Достижения',p=>{for(const [label,ok] of [['Первая шахта',s.level>=1],['Глубина 100 м',s.level>=10],['Промышленник',s.plant70>=5],['Логист',s.fleet70>=5],['Терминал максимального уровня',s.rail70>=10],['Миллионер',s.cash>=1000000]]){const e=document.createElement('p');e.textContent=(ok?'✓ ':'○ ')+label;p.append(e);}action(p,'Назад',empire70);});}
const empire90=empire70;empire70=function(){empire90();action($('panelBody'),'Финансовый отчёт',report90);action($('panelBody'),'Достижения',achievements90);action($('panelBody'),'Навигация по предприятиям',navigation90);};empireButton70.onclick=empire70;
function navigation90(){panel('Куда направиться?',p=>{for(const m of modules71){const [k,name]=specs82[m.type];action(p,`${name} · ур. ${s[k]}`,()=>{nav90=m;$('panel').hidden=true;});}action(p,'Отменить маршрут',()=>{nav90=null;$('panel').hidden=true;});});}map.addEventListener('click',navigation90);
const settings90=settings;settings=function(){settings90();action($('panelBody'),'Погода: '+names90[weatherMode90],()=>{weatherMode90=(weatherMode90+1)%4;try{localStorage.setItem(key+'-weather90',weatherMode90)}catch{}settings();});action($('panelBody'),'Сохранить резервную копию',()=>{try{localStorage.setItem(key+'-backup',JSON.stringify(s));notify('Резервная копия сохранена')}catch{notify('Хранилище недоступно')}});};$('settings').onclick=settings;
const frame90=redesign;redesign=function(dt,t){frame90(dt,t);city90.visible=rig.position.z>-55;const phase=Math.floor(t/7000)%3;signals90.forEach((a,j)=>a.forEach((m,i)=>m.emissiveIntensity=i===(phase+j%2)%3?2:.05));const mode=weatherMode90||[1,1,2,1,3][Math.floor(t/45000)%5];rain90.visible=mode===2&&!!s.quality;if(rain90.visible){for(let i=0;i<240;i++){rainArray90[i*3]=rig.position.x+Math.sin(i*12.7)*15;rainArray90[i*3+1]=((i*1.37-t*.006)%12+12)%12;rainArray90[i*3+2]=rig.position.z+Math.cos(i*8.9)*15;}rainGeo90.attributes.position.needsUpdate=true;}scene.fog.near=mode===3?15:48;scene.fog.far=mode===3?42:100;frames90++;elapsed90+=dt;if(elapsed90>=1){fps90=Math.round(frames90/elapsed90);frames90=0;elapsed90=0;weather90.textContent=['','☀ Ясно','☂ Дождь','≋ Туман'][mode]+' · '+fps90+' FPS';}if(nav90){const d=Math.hypot(nav90.b.x-rig.position.x,nav90.b.z-rig.position.z);if(d<5){nav90=null;notify('Вы прибыли');}else weather90.textContent='→ '+specs82[nav90.type][1]+' · '+Math.round(d)+' м';}};

// Stage 1: cosmetic district improvements, no changes to save or economy.
const district901=new T.Group();scene.add(district901);
const paving901=mat(0x9ca5a3), green901=mat(0x627c50), edge901=mat(0xc5c9bf), metal901=mat(0x52636b);
const paint901=mat(0xe4d9b7), roof901=mat(0x40545b);
const block901=(w,h,d,x,y,z,m)=>{const o=B6(district901,w,h,d,x,y,z,m);o.castShadow=h>.3;return o;};
// Peripheral landscaped strips and parking, outside enterprise footprints.
for(const side of [-1,1]){
 const x=side*23;
 for(const z of [60,90,120]){
  block901(5,.12,7,x,.08,z,paving901);
  for(let i=0;i<4;i++)block901(.09,.025,5,x-2.1+i*1.4,.155,z,paint901);
  block901(5,.15,.25,x,.15,z+3.5,edge901);
 }
 for(const z of [68,83,98,113]){
  block901(2.5,.12,3,side*29,.08,z,green901);
  block901(2.7,.12,.15,side*29,.13,z-1.5,edge901);
 }
 for(let z=58;z<=122;z+=4)block901(.12,1.15,.12,side*31,.58,z,metal901);
 for(const y of [.35,.85])block901(.09,.09,64,side*31,y,90,metal901);
 // Entrance checkpoint, decorative only.
 block901(2.1,1.9,2,side*8,1,49,paving901);
 block901(2.4,.18,2.4,side*8,2.05,49,roof901);
 block901(1.5,.65,.06,side*8,1.35,50.02,window71);
 // Low voltage substation in the outer service strip.
 block901(3,.16,3,side*28,.08,44,paving901);
 for(let i=0;i<3;i++){block901(.55,1.15,.65,side*28-1+i, .7,44,metal901);block901(.7,.12,.8,side*28-1+i,1.32,44,roof901);}
 block901(2.8,.12,.12,side*28,1.65,44,metal901);
}
repeatAsset('city90-building-q.glb',district901,[[-23,38,0]],4,3.4);
repeatAsset('city90-building-r.glb',district901,[[23,38,Math.PI]],4,3.4);
repeatAsset('city90-building-s.glb',district901,[[-23,127,0]],4,3.4);
repeatAsset('city90-building-t.glb',district901,[[23,127,Math.PI]],4,3.4);
repeatAsset('city90-solar-panel-flat.glb',district901,[[-28,49,0],[28,49,0]],2,1.2);
repeatAsset('kenney81-tree_pineDefaultA.glb',district901,[-1,1].flatMap(a=>[68,83,98,113].map(z=>[a*29,z,0])),1.7,2.6);
const sign901=document.createElement('canvas');sign901.width=256;sign901.height=128;const ctx901=sign901.getContext('2d');ctx901.fillStyle='#253b43';ctx901.fillRect(0,0,256,128);ctx901.fillStyle='#e7e5d7';ctx901.font='bold 30px sans-serif';ctx901.textAlign='center';ctx901.fillText('INDUSTRIAL',128,48);ctx901.fillText('DISTRICT',128,88);const signTex901=new T.CanvasTexture(sign901);signTex901.colorSpace=T.SRGBColorSpace;
for(const x of [-7,7]){block901(.12,2,.12,x,1,55,metal901);const o=mesh(new T.PlaneGeometry(2.3,1.15),new T.MeshBasicMaterial({map:signTex901,side:T.DoubleSide}),x,2,55,district901);o.castShadow=false;}
// Seeded fine surface detail, shared texture and no per-frame allocation.
const texCanvas901=document.createElement('canvas');texCanvas901.width=texCanvas901.height=128;const tc901=texCanvas901.getContext('2d');let seed901=901;const img901=tc901.createImageData(128,128);for(let i=0;i<img901.data.length;i+=4){seed901=(Math.imul(seed901,1664525)+1013904223)>>>0;const v=190+(seed901>>>26);img901.data[i]=img901.data[i+1]=img901.data[i+2]=v;img901.data[i+3]=255;}tc901.putImageData(img901,0,0);const detail901=new T.CanvasTexture(texCanvas901);detail901.wrapS=detail901.wrapT=T.RepeatWrapping;detail901.repeat.set(4,4);asphalt.map=detail901;asphalt.roughness=.94;asphalt.needsUpdate=true;
const prior901=redesign;redesign=function(dt,t){prior901(dt,t);district901.visible=rig.position.z>5;const daylight=.5+.5*Math.cos(day6*Math.PI*2);sun.shadow.radius=3;renderer.toneMappingExposure=.95+.17*daylight;for(let i=3;i<rockMats.length;i++)rockMats[i].emissiveIntensity=.12+.22*(1-daylight);};

// Stage 2: visual logistics, independent of economic simulation.
const logistics902=new T.Group();scene.add(logistics902);
// Rounded rectangular lane loops, with distinct directions and no shared lane.
function loop902(x0,x1,z0,z1,r,reverse=false){
 const points=[];for(const [x,z,a] of [[x1-r,z0+r,-Math.PI/2],[x1-r,z1-r,0],[x0+r,z1-r,Math.PI/2],[x0+r,z0+r,Math.PI]])for(let j=0;j<=12;j++){const q=a+j*Math.PI/24;points.push(new T.Vector3(x+r*Math.cos(q),0,z+r*Math.sin(q)));}
 if(reverse)points.reverse();return new T.CatmullRomCurve3(points,true,'centripetal');
}
const lanes902=[loop902(1.6,11.6,58,118,3),loop902(-11.6,-1.6,58,118,3,true)];
const lengths902=lanes902.map(c=>c.getLength());
// Lay a continuous ribbon under each lane, including the rounded corners.

// Connected garage apron and terminal access; keep original city objects.

const phase902=[0,0];const signalStop902=[.21,.71];
function advance902(u,step,red,stop){const distance=(stop-u+1)%1;return red&&distance<=step+.002?(u+Math.max(0,distance-.002))%1:(u+step)%1;}
// Each lane is a convoy with fixed arc-length spacing. Stop the entire lane at red.
const upgrades902=new Map();
for(const m of modules71){const g=new T.Group();m.g.add(g);const parts=[];for(let i=0;i<9;i++){const p=new T.Group();g.add(p);const x=(i%3-1)*1.5,z=-1.5+Math.floor(i/3)*1.35;const y=4.2+Math.floor(i/3)*.65;B6(p,1.15,.55,1.1,x,y,z,m.type===0?amber51:steel);B6(p,1.25,.1,1.2,x,y+.33,z,dark);if(m.type===0){const pipe=mesh(new T.CylinderGeometry(.13,.13,1.2,8),steel,x,y+.6,z,p);pipe.rotation.z=Math.PI/2;}else if(m.type===1){B6(p,.8,.25,.08,x,y,z+.59,window71);}else if(m.type===2){B6(p,.9,.13,.8,x,y+.45,z,amber51);}else{B6(p,.65,.25,.65,x,y+.45,z,rockMats[i%6]);}p.visible=false;parts.push(p);}upgrades902.set(m,parts);}
// Additional Kenney vehicle variety, using existing licensed assets.
for(let i=0;i<trucks72.length;i++){const g=trucks72[i];if(i%3===1){const alt=new T.Group();g.add(alt);repeatAsset('kenney-car-delivery.glb',alt,[[0,0,0]],3.4,2.4);g.userData.alt902=alt;}}
const prior902=redesign;redesign=function(dt,t){prior902(dt,t);logistics902.visible=rig.position.z>-55;
 const phase=Math.floor(t/7000)%2;signals90.forEach((a,j)=>a.forEach((m,i)=>m.emissiveIntensity=i===((j%2===phase)?2:0)?2:.05));
 const count=Math.max(0,Math.min(10,s.fleet70));for(let lane=0;lane<2;lane++){const n=Math.ceil((count-lane)/2);if(n<=0)continue;const step=Math.min(dt,.1)*2.8/lengths902[lane];let allowed=step;if(lane!==phase){for(let j=0;j<n;j++){const u=(phase902[lane]+j/n)%1;const next=advance902(u,step,true,signalStop902[lane]);allowed=Math.min(allowed,next===u?0:(next-u+1)%1);}}phase902[lane]=(phase902[lane]+allowed)%1;for(let j=0;j<n;j++){const g=trucks72[j*2+lane],u=(phase902[lane]+j/n)%1,p=lanes902[lane].getPointAt(u),d=lanes902[lane].getTangentAt(u);g.position.set(p.x,.32,p.z);g.rotation.y=Math.atan2(d.x,d.z);g.visible=logistics902.visible;const alt=g.userData.alt902;if(alt&&alt.children.length){for(const child of g.children)if(child!==alt&&child.isGroup)child.visible=false;}}}
 for(let i=count;i<trucks72.length;i++)trucks72[i].visible=false;
 for(const [m,parts] of upgrades902){const l=s[specs82[m.type][0]];parts.forEach((p,i)=>p.visible=i<l-1);}
 // Keep decorative vehicles away from the railway while the existing crossing is closed.
 traffic62.visible=false;fleetGroup70.visible=false;
};

// Stage 3: production visualization only; no mutations of saved state.
const production903=new T.Group();scene.add(production903);
const plant903=modules71.find(m=>m.type===0), rail903=modules71.find(m=>m.type===2);
const hot903=new T.MeshStandardMaterial({color:0xff9b35,emissive:0xff5500,emissiveIntensity:0});
const belts903=[];
function belt903(x,z,len){const g=new T.Group();production903.add(g);g.position.set(x,0,z);B6(g,1.3,.22,len,0,1.1,0,dark);for(const a of [-.65,.65])B6(g,.09,.28,len,a,1.28,0,steel);for(let q=-len/2+.5;q<len/2;q+=2)B6(g,.18,1,.18,0,.5,q,steel);const ores=[];for(let i=0;i<8;i++){const o=mesh(dustGeo,rockMats[i%6],0,1.4,0,g);o.scale.setScalar(2);ores.push(o);}belts903.push({g,len,ores});}
belt903(-21,90,25);belt903(-21,67,8);
// Pipe run along the outside of the production buildings.
for(const x of [-23,-23.6]){const pipe=mesh(new T.CylinderGeometry(.13,.13,32,8),steel,x,2.4,90,production903);pipe.rotation.x=Math.PI/2;for(let z=75;z<107;z+=5)B6(production903,.16,2.4,.16,x,1.2,z,dark);}
const furnace903=new T.Group();production903.add(furnace903);furnace903.position.set(-23,0,73);B6(furnace903,2,2,2,0,1,0,steel);B6(furnace903,1.2,.7,.08,0,.9,1.04,hot903);repeatAsset('stage3-machine-generator.glb',furnace903,[[0,0,0]],1.8,2.2);
const sorter903=new T.Group();production903.add(sorter903);sorter903.position.set(-21,0,77);B6(sorter903,2,.4,2,0,.8,0,dark);for(let i=0;i<3;i++){B6(sorter903,.55,.65,.8,i*.65-.65,.4,1.4,rockMats[3+i]);}const arm903=B6(sorter903,.18,.18,1.5,0,1.2,0,steel);
const cargo903=trucks72.map(g=>{const a=[];for(let i=0;i<6;i++){const o=mesh(dustGeo,rockMats[3+i%3],(i%2-.5)*.65,1.85+Math.floor(i/4)*.22,.1+Math.floor(i/2)%2*.45,g);o.scale.setScalar(2);a.push(o);}return a;});
for(let i=0;i<4;i++){const x=i*4;for(const z of [-.86,.86]){B6(train6,3.2,.09,.08,x,.75,z,steel);for(let j=0;j<4;j++)B6(train6,.08,.75,.08,x-1.2+j*.8,1.35,z,dark);}if(i===0){B6(train6,.08,.4,.5,-1.7,1.3,0,window71);B6(train6,.35,.55,.35,.7,2.15,0,dark);}}
const machine903=new T.Group();rig.add(machine903);const lamp903=new T.MeshStandardMaterial({color:0xffe6a3,emissive:0xffcc66,emissiveIntensity:1});const rear903=new T.MeshStandardMaterial({color:0xff3333,emissive:0xff2222,emissiveIntensity:.7});
for(const x of [-.7,.7]){B6(machine903,.16,.12,.17,x,1.6,-.75,lamp903);B6(machine903,.16,.12,.12,x,.9,1.0,rear903);B6(machine903,.07,.07,.8,x,1.72,0,steel);}
const engine903=new T.Group();machine903.add(engine903);for(let i=0;i<5;i++)B6(engine903,.8,.07,.07,0,1.1,.35+i*.12,dark);
const cargoBed903=new T.Group();machine903.add(cargoBed903);for(const x of [-.62,.62])B6(cargoBed903,.08,.28,.65,x,1.04,.65,yellow);const chunks903=[];for(let i=0;i<12;i++){const o=mesh(dustGeo,rockMats[i%6],(i%3-1)*.29,1.15+Math.floor(i/6)*.16,.43+Math.floor(i/3)%2*.32,cargoBed903);o.scale.setScalar(1.7);chunks903.push(o);}
const cutter903=new T.Group();machine903.add(cutter903);cutter903.position.set(0,.52,-1.15);for(let i=0;i<8;i++){const a=i*Math.PI/4;const o=B6(cutter903,.12,.14,.18,Math.cos(a)*.56,Math.sin(a)*.56,0,steel);o.rotation.z=a;}
const dust903=[];for(let i=0;i<12;i++){const o=mesh(dustGeo,mat(0xb7a58a),0,0,0);o.castShadow=false;o.visible=false;dust903.push(o);}
let last903=rig.position.clone(),distance903=0;const prev903=redesign;redesign=function(dt,t){prev903(dt,t);const active=s.stock70>0,finished=s.product70>0;production903.visible=s.plant70>0&&rig.position.z>-35;for(const {len,ores} of belts903)ores.forEach((o,i)=>{o.visible=active;o.position.z=-len/2+((t*.0009+i*len/8)%len);});hot903.emissiveIntensity=active?1.5+.5*Math.sin(t*.008):0;arm903.rotation.y=active?Math.sin(t*.003)*.7:0;
 cargo903.forEach((a,i)=>{const g=trucks72[i];const u=(g.position.z-58)/60;const fraction=finished?T.MathUtils.clamp(g.position.x>0?u:1-u,0,1):0;a.forEach((o,j)=>o.visible=j<Math.ceil(fraction*a.length));});
 const near=Math.abs(train6.position.x+4-12)<5;load83.forEach((o,i)=>{o.visible=near&&finished&&s.rail70>0;});
 const moved=rig.position.distanceTo(last903);last903.copy(rig.position);distance903+=moved;engine903.scale.x=1+Math.min(s.power-1,12)*.018;cargoBed903.scale.x=1+Math.min(s.capacity-1,12)*.018;chunks903.forEach((o,i)=>o.visible=i<Math.ceil(12*s.cargo/cap()));cutter903.visible=s.power>=3;cutter903.scale.setScalar(1+Math.min(s.power-3,12)*.018);if(held||target&&target.hp>0&&rig.position.distanceTo(target.o.position)<2.2)cutter903.rotation.z+=dt*5;
 dust903.forEach((o,i)=>{const u=(distance903*.8+i/12)%1;o.visible=!!s.quality&&moved>.015;o.position.set(rig.position.x+Math.sin(i*2.4)*1.1,rig.position.y+.1+u*.6,rig.position.z+Math.cos(i*2.4)*1.1);o.scale.setScalar(.3+u*.7);});
};

// Stage 4: presentation-only geology and ambient activity.
const geology904=new T.Group();scene.add(geology904);
const gems904=[0x63e5ff,0xffcf48,0xb985ff,0x39e3a0,0xff7272,0xeafaff].map(c=>new T.MeshStandardMaterial({color:c,roughness:.22,metalness:.3,emissive:c,emissiveIntensity:.18}));
const gemGeo904=new T.OctahedronGeometry(.23);const veinGeo904=new T.BoxGeometry(.09,.07,.45);const seen904=new WeakSet();
function decorate904(){for(const r of rocks){if(seen904.has(r.o))continue;seen904.add(r.o);const hash=Math.abs(Math.sin(r.o.position.x*12.9898+r.o.position.z*78.233)*43758.5453)%1;if(r.type<3&&hash>.12)continue;const m=gems904[r.type===4?1:r.type===5?5:Math.floor(hash*6)];for(let j=0;j<3;j++){const a=j*2.4;const o=mesh(r.type===4?veinGeo904:gemGeo904,m,Math.cos(a)*.35,.45,Math.sin(a)*.35,r.o);o.rotation.set(a,.5,a);o.castShadow=false;}}}
repeatAsset('stage4-cliff.glb',geology904,[[-28,-18,0],[28,-18,Math.PI],[-28,-35,0],[28,-35,Math.PI]],3,2);
const lava904=new T.Group(),ice904=new T.Group();geology904.add(lava904,ice904);const lavaMat904=new T.MeshStandardMaterial({color:0xf45c19,emissive:0xff3300,emissiveIntensity:.8});for(const x of [-25,25])for(let i=0;i<8;i++){const z=-8-i*6;const o=B6(lava904,.35,.035,3,x,.1,z,lavaMat904);o.rotation.y=Math.sin(i)*.4;const crystal=mesh(new T.OctahedronGeometry(.65),gems904[0],x,.8,z,ice904);crystal.scale.y=2;}
const ambient904=new T.Group();scene.add(ambient904);const people904=[];for(let i=0;i<6;i++){const g=new T.Group();ambient904.add(g);const body=B6(g,.28,.42,.18,0,.62,0,amber51);mesh(new T.SphereGeometry(.14,8,6),yellow,0,.94,0,g);const legs=[-.09,.09].map(x=>B6(g,.1,.36,.12,x,.25,0,dark));const arms=[-.19,.19].map(x=>B6(g,.09,.3,.1,x,.62,0,steel));people904.push({g,legs,arms});}
const clouds904=new T.Group();scene.add(clouds904);const cloudMat904=new T.MeshBasicMaterial({color:0xe5e8ec,transparent:true,opacity:.23,depthWrite:false});const cloudGeo904=new T.SphereGeometry(1,8,6);for(let i=0;i<4;i++){const g=new T.Group();clouds904.add(g);for(let j=0;j<3;j++){const o=mesh(cloudGeo904,cloudMat904,j*2,0,0,g);o.scale.set(2.5,.65,1.5);o.castShadow=false;}}
const steam904=[];for(let i=0;i<8;i++){const o=mesh(smokeGeo62,new T.MeshBasicMaterial({color:0xe0edf1,transparent:true,opacity:.2,depthWrite:false}),-23,3,73,ambient904);o.castShadow=false;steam904.push(o);}
for(const g of [excav51,excav62]){for(const x of [-1.1,1.1])for(let j=0;j<6;j++)B6(g,.25,.13,.32,x,.25,-1+j*.4,steel);B6(g,.4,.18,.3,0,1.8,.4,yellow);}
const prev904=redesign;let scan904=0;redesign=function(dt,t){prev904(dt,t);scan904+=dt;if(scan904>.35){scan904=0;decorate904();}const b=(s.level-1)%4;lava904.visible=b===1;ice904.visible=b===2;lavaMat904.emissiveIntensity=.65+.25*Math.sin(t*.003);if(b===1)$('biome').textContent='Вулканические глубины';const city=rig.position.z>15;ambient904.visible=city;people904.forEach(({g,legs,arms},i)=>{const a=t*.001+i*1.7;g.position.set((i%2?1:-1)*15+Math.sin(a*.3)*2,0,59+i*9+Math.cos(a*.3)*3);g.rotation.y=Math.atan2(Math.cos(a*.3)*2,-Math.sin(a*.3)*3);legs.forEach((o,j)=>o.rotation.x=Math.sin(a*5+j*Math.PI)*.5);arms.forEach((o,j)=>o.rotation.x=-Math.sin(a*5+j*Math.PI)*.4);});clouds904.visible=!!s.quality;clouds904.children.forEach((g,i)=>g.position.set(rig.position.x-25+(t*.0007+i*14)%50,12,rig.position.z-12+i*8));steam904.forEach((o,i)=>{const u=(t*.00035+i/8)%1;o.visible=!!s.quality&&s.plant70>0&&s.stock70>0;o.position.set(-23+u*.8,3+u*3,73);o.scale.setScalar(.5+u);o.material.opacity=(1-u)*.25;});};

// Stage 5: reporting and optional objectives; core economy unchanged.
const metaKey905=key+'-objectives90';let meta905={day:day(),baseline:s.units70,claimed:false,history:[]};try{const v=JSON.parse(localStorage.getItem(metaKey905));if(v&&v.day===day()&&Number.isFinite(v.baseline)&&Array.isArray(v.history))meta905=v;}catch{}
function store905(){try{localStorage.setItem(metaKey905,JSON.stringify(meta905));}catch{}}
function line905(p,label,value){const e=document.createElement('div');e.className='stat905';const a=document.createElement('span'),b=document.createElement('strong');a.textContent=label;b.textContent=value;e.append(a,b);p.append(e);}
function contracts905(){if(meta905.day!==day()){meta905={day:day(),baseline:s.units70,claimed:false,history:meta905.history.slice(-30)};store905();}const n=Math.max(0,Math.floor(s.units70-meta905.baseline));panel('Производственный контракт',p=>{line905(p,'Переработать 100 единиц',Math.min(n,100)+'/100');line905(p,'Награда','Памятный знак (без монет)');action(p,meta905.claimed?'Контракт выполнен':'Получить знак',()=>{if(meta905.claimed||n<100)return;meta905.claimed=true;meta905.history.push(day());store905();contracts905();},meta905.claimed||n<100);line905(p,'Выполнено контрактов',meta905.history.length);action(p,'Назад',empire70);});}
const oldSite905=site82;site82=function(m){oldSite905(m);const [k,name]=specs82[m.type];const l=s[k];const p=$('panelBody');const rate=(a,b,c)=>Math.min(1+b*2,a*2,c*3)*240+a*4.8;const before=[s.plant70,s.fleet70,s.rail70],after=before.slice();if(m.type<3)after[m.type]=Math.min(10,l+1);line905(p,'Потенциал цепочки сейчас',rate(...before).toFixed(1)+' / мин');line905(p,'После улучшения',rate(...after).toFixed(1)+' / мин');line905(p,'Условие','При непрерывной подаче руды');};
const oldEmpire905=empire70;empire70=function(){oldEmpire905();const p=$('panelBody');line905(p,'Стоимость вложений и активов',Math.floor(s.cash+s.stock70*4+s.product70*4+specs82.reduce((a,[k,n,b])=>a+b*s[k]*(s[k]+1)/2,0))+' монет (оценка)');action(p,'Производственные контракты',contracts905);};empireButton70.onclick=empire70;
const oldTasks905=tasks;tasks=function(){oldTasks905();action($('panelBody'),'Производственный контракт',contracts905);};$('tasks').onclick=tasks;
const oldSettings905=settings;settings=function(){oldSettings905();action($('panelBody'),'Восстановить автоматическую копию',()=>{try{const raw=localStorage.getItem(key+'-rolling90')||localStorage.getItem(key+'-pre90')||localStorage.getItem(key+'-backup');const v=JSON.parse(raw);if(!v||!Object.keys(defaults).every(k=>Number.isFinite(v[k])&&v[k]>=0)||v.level<1||v.power<1||v.speed<1||v.capacity<1||specs82.some(([k])=>v[k]>10))throw Error('invalid');if(!confirm('Заменить текущий прогресс резервной копией?'))return;localStorage.setItem(key+'-before-restore',JSON.stringify(s));v.clock70=Date.now();localStorage.setItem(key,JSON.stringify(v));location.reload();}catch{notify('Нет совместимой резервной копии');}});};$('settings').onclick=settings;
let backup905=0;const oldFrame905=redesign;redesign=function(dt,t){oldFrame905(dt,t);if(t-backup905>60000){backup905=t;try{localStorage.setItem(key+'-rolling90',JSON.stringify(s));}catch{}}};

// 10.0 stage 1: presentation only; existing routes and economic state retained.
const streets100=new T.Group();scene.add(streets100);
const white100=new T.MeshStandardMaterial({color:0xe9e5d7,roughness:.85});
const curb100=new T.MeshStandardMaterial({color:0xaeb8b8,roughness:.85});
const sign100=new T.MeshStandardMaterial({color:0x235c85,roughness:.6});
const block100=(w,h,d,x,y,z,m)=>{const o=B6(streets100,w,h,d,x,y,z,m);o.castShadow=h>.2;return o;};
// Replace only obsolete markings, not the underlying crossing or route geometry.
for(const group of [city83,world81,city90])for(const o of group.children){if(o.isMesh&&(o.material===warning||o.material===stripe90)&&o.geometry.parameters?.height<=.03)o.visible=false;}
// Give existing curved ribbons proper UVs and narrower consistent lane edges.
const laneMaterials100=[];
for(const o of logistics902.children){if(!o.isMesh||o.geometry.type!=='BufferGeometry')continue;const a=o.geometry.attributes.position;const uv=[];for(let i=0;i<a.count;i++){uv.push(i%2,Math.floor(i/2)/12);}o.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));o.material.color.setHex(0x46525b);o.material.roughness=.88;o.material.metalness=.06;laneMaterials100.push(o.material);}
// Mark edges along actual route curves; leave junction mouths clear.
const edgeGeo100=new T.BoxGeometry(.09,.018,1.05);const marks100=[];
for(const c of lanes902)for(let i=0;i<100;i++){const u=i/100,p=c.getPointAt(u),d=c.getTangentAt(u);if([58,73,88,107,118].some(z=>Math.abs(p.z-z)<2.8))continue;for(const side of [-1,1])marks100.push({x:p.x+side*d.z*1.95,z:p.z-side*d.x*1.95,a:Math.atan2(d.x,d.z)});}


for(const x of [-15,15])for(const z of [64,82,100,116]){block100(.22,.2,3.8,x,.18,z,curb100);block100(.1,1.65,.1,x, .85,z+2.2,steel);block100(.65,.48,.08,x,1.7,z+2.2,sign100);block100(.36,.07,.09,x,1.7,z+2.15,white100);}
// Parking bays outside moving lane loops.
for(const x of [-23,23])for(const z of [60,90,120])for(let i=0;i<3;i++)block100(.08,.02,3.5,x-1.4+i*1.4,.17,z,white100);
steel.roughness=.34;steel.metalness=.55;window71.roughness=.28;window71.metalness=.18;roof901.roughness=.67;paving901.roughness=.91;
// Additional original Kenney model on the peripheral strip.
repeatAsset('ng100-chimney-small.glb',streets100,[[-29,39,0],[29,39,0]],1.2,3.2);
const prior100=redesign;redesign=function(dt,t){prior100(dt,t);streets100.visible=rig.position.z>-55;const daylight=.5+.5*Math.cos(day6*Math.PI*2);const dusk=Math.pow(1-Math.abs(2*daylight-1),3);const wet=rain90.visible;sun.color.setRGB(1,.79+.17*daylight,.72+.22*daylight-.12*dusk);sun.intensity=.42+1.55*daylight;hemi6.intensity=.82+.65*daylight;renderer.toneMappingExposure=1.08+.08*daylight;sun.shadow.radius=4;glow81.opacity=(1-daylight)*.55;for(const m of laneMaterials100){m.roughness=wet?.38:.88;m.metalness=wet?.18:.06;}asphalt.roughness=wet?.48:.9;asphalt.metalness=wet?.12:.03;};

// 10.0 stage 2: independent vehicle dispatch and visible enterprise tiers.
const transport102=new T.Group();scene.add(transport102);
const garage102=modules71.find(m=>m.type===1);
const fleet102=trucks72.map((g,i)=>({g,i,u:0,v:0,wait:0}));
// A dedicated garage service loop, separated from the western circulation loop.
const route102=new T.CatmullRomCurve3([[17,77],[17,84],[13,88],[8,88],[5,84],[5,63],[8,59],[13,59],[17,64],[17,69],[17,73]].map(([x,z])=>new T.Vector3(x,0,z)),true,'centripetal');
const length102=route102.getLength();

// Replace solid garage facade with a drive-through shelter; keep the enterprise group and hit target.
for(const o of garage102.g.children){if(!o.isMesh)continue;const p=o.geometry.parameters||{};if((p.width===5.2&&p.height===2.5)||(Math.abs(o.position.z-2.32)<.03)||(Math.abs(o.position.z-2.24)<.03))o.visible=false;}
for(const x of [-2.5,2.5])B6(garage102.g,.25,3,4.4,x,1.5,0,steel);
const roof102=B6(garage102.g,5.6,.24,4.8,0,3.15,0,amber51);
const doors102=sites83.get(garage102).doors;doors102.forEach(o=>o.visible=false);
const tier102=new Map();for(const m of modules71){const parts=[];for(let i=0;i<9;i++){const p=new T.Group();m.g.add(p);const x=(i%3-1)*1.45,z=-1.6+Math.floor(i/3)*1.4,y=4.8+Math.floor(i/3)*.65;B6(p,1.15,.42,1.05,x,y,z,[amber51,steel,amber51,grass][m.type]);B6(p,.85,.18,.75,x,y+.3,z,window71);parts.push(p);}tier102.set(m,parts);}
const oldSite102=site82;site82=function(m){oldSite102(m);const l=s[specs82[m.type][0]];line905($('panelBody'),'Внешнее развитие',l>=10?'Максимальная комплектация':`${Math.max(0,l-1)} → ${l} дополнительных модулей`);};
// Pure spacing rule: advance only into free arc length, including the wrap boundary.
function step102(a,dt,length){const sorted=a.slice().sort((x,y)=>x.u-y.u);const next=sorted.map((o,i)=>{const lead=sorted[(i+1)%sorted.length];const gap=sorted.length===1?length:((lead.u-o.u+1)%1)*length;const desired=Math.min(3.2,o.v+dt*1.8);const v=Math.min(desired,Math.max(0,(gap-5.8)/Math.max(dt,.001)));return {o,v,u:(o.u+v*dt/length)%1};});next.forEach(({o,v,u})=>{o.v=v;o.u=u;});}
let count102=-1;const prior102=redesign;redesign=function(dt,t){prior102(dt,t);const count=Math.max(0,Math.min(10,s.fleet70));transport102.visible=rig.position.z>-55;if(count!==count102){count102=count;fleet102.forEach((o,i)=>{o.u=i/Math.max(1,count);o.v=0;});}const active=fleet102.slice(0,count);step102(active,dt,length102);for(const o of fleet102){o.g.visible=o.i<count&&transport102.visible;if(!o.g.visible)continue;const p=route102.getPointAt(o.u),d=route102.getTangentAt(o.u);o.g.position.set(p.x,.36,p.z);o.g.rotation.y=Math.atan2(d.x,d.z);}
for(const [m,parts] of tier102){const l=s[specs82[m.type][0]];parts.forEach((p,i)=>p.visible=i<l-1);}
};

// 10.0 stage 3: visual production and shared railway state.
let railWait103=0;
function railClosed103(center){return Math.abs(center)<=20;}
function railStep103(x,dir,dt,wait){if(wait>0)return {x,dir,wait:Math.max(0,wait-dt)};const next=x+dir*dt*3;const stop=dir>0?44:-58;if(dir*(next-stop)>=0)return {x:stop,dir:-dir,wait:3};return {x:next,dir,wait:0};}
const railDecor103=new T.Group();scene.add(railDecor103);
for(let x=-58;x<=58;x+=1.2)B6(railDecor103,.24,.08,2.1,x,.11,30,dark);
const signalRed103=new T.MeshStandardMaterial({color:0xe32d24,emissive:0xff2211,emissiveIntensity:0});
const signalGreen103=new T.MeshStandardMaterial({color:0x32b86c,emissive:0x22ff55,emissiveIntensity:0});
for(const [x,z] of [[-3.8,26.8],[3.8,33.2]]){B6(railDecor103,.12,2,.12,x,1,z,steel);B6(railDecor103,.35,.7,.25,x,2,z,dark);mesh(new T.SphereGeometry(.12,8,6),signalRed103,x,2.18,z+.14,railDecor103);mesh(new T.SphereGeometry(.12,8,6),signalGreen103,x,1.86,z+.14,railDecor103);}
const plantLink103=new T.Group();scene.add(plantLink103);
function pipe103(a,b){const v=new T.Vector3(...a),w=new T.Vector3(...b),d=w.clone().sub(v);const o=mesh(new T.CylinderGeometry(.15,.15,d.length(),8),steel,0,0,0,plantLink103);o.position.copy(v.add(w).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());}
for(const x of [-23,-23.6]){pipe103([x,2.4,74],[x,2.4,70]);pipe103([x,2.4,70],[-19,2.4,70]);pipe103([-19,2.4,70],[-19,1,70]);}
repeatAsset('ng103-cog.glb',sorter903,[[0,0,0]],.9,.9);
const hydraulic103=new T.Group();rig.add(hydraulic103);for(const x of [-.85,.85]){B6(hydraulic103,.14,.14,.8,x,.7,-.55,steel);B6(hydraulic103,.2,.2,.42,x,.7,-.25,dark);}
const prior103=redesign;let prevCargo103=s.cargo,tip103=0;redesign=function(dt,t){prior103(dt,t);const closed=railClosed103(trainObstacle81.x);signalRed103.emissiveIntensity=closed?2:0;signalGreen103.emissiveIntensity=closed?0:1.5;plantLink103.visible=production903.visible;railDecor103.visible=rig.position.z>-55;hydraulic103.rotation.x=.06*Math.sin(t*.008);if(prevCargo103>0&&s.cargo===0)tip103=1;prevCargo103=s.cargo;tip103=Math.max(0,tip103-dt*.7);cargoBed903.rotation.x=-.45*Math.sin(Math.PI*tip103);};

// 10.0 stage 4: independent analytics and peripheral city activity.
const park104=new T.Group();scene.add(park104);
for(const x of [-30,30])for(const z of [65,85,105,125]){B6(park104,3,.12,5,x,.08,z,grass);B6(park104,1.8,.12,.45,x,.48,z,steel);for(const dx of [-.65,.65])B6(park104,.12,.42,.3,x+dx,.25,z,dark);}
repeatAsset('kenney81-tree_oak.glb',park104,[-30,30].flatMap(x=>[62,82,102,122].map(z=>[x,z,0])),1.5,2.7);
const van104=new T.Group();park104.add(van104);repeatAsset('ng104-van.glb',van104,[[0,0,0]],1.35,1.5);
const fans104=[];for(const z of [68,78,88]){const g=new T.Group();park104.add(g);g.position.set(-29,1.4,z);B6(g,.12,1.2,1.2,0,0,0,dark);const f=new T.Group();g.add(f);f.position.x=.12;for(let i=0;i<4;i++){const blade=B6(f,.08,.12,.85,0,0,0,steel);blade.rotation.x=i*Math.PI/4;}fans104.push(f);}
const analyticsKey104=key+'-analytics104';
function clean104(v){return {days:Array.isArray(v?.days)?v.days.filter(a=>Number.isInteger(a.day)&&Number.isFinite(a.income)&&a.income>=0).slice(-8):[], purchases:Array.isArray(v?.purchases)?v.purchases.filter(a=>Number.isFinite(a.cost)&&a.cost>=0&&typeof a.name==='string').slice(-100):[], last:Number.isFinite(v?.last)&&v.last>=0?v.last:null};}
let ledger104=clean104(null);try{ledger104=clean104(JSON.parse(localStorage.getItem(analyticsKey104)));}catch{}
function record104(l,earned,d){if(!Number.isFinite(earned)||earned<0)return;const delta=l.last===null?0:Math.max(0,earned-l.last);l.last=earned;let row=l.days.find(a=>a.day===d);if(!row){row={day:d,income:0};l.days.push(row);}row.income+=delta;l.days=l.days.filter(a=>a.day>=d-7&&a.day<=d).sort((a,b)=>a.day-b.day);}
const utc104=()=>Math.floor(Date.now()/86400000);
function persist104(){try{localStorage.setItem(analyticsKey104,JSON.stringify(ledger104));}catch{}}
function sample104(){record104(ledger104,s.earned70,utc104());persist104();}
let levels104=specs82.map(([k])=>s[k]);function purchases104(){specs82.forEach(([k,name,base],i)=>{const l=s[k],old=levels104[i];if(l===old+1)ledger104.purchases.push({name,cost:base*l,level:l,time:Date.now()});levels104[i]=l;});ledger104.purchases=ledger104.purchases.slice(-100);}
function finance104(){sample104();panel('История производства',p=>{const d=utc104(),today=ledger104.days.find(a=>a.day===d)?.income||0;line905(p,'Сегодня · производственный доход',Math.floor(today)+' монет');const rows=ledger104.days.filter(a=>a.day>=d-6);line905(p,'Последние 7 дней',Math.floor(rows.reduce((a,b)=>a+b.income,0))+' монет');const max=Math.max(1,...rows.map(a=>a.income));for(const a of rows){line905(p,new Date(a.day*86400000).toISOString().slice(0,10),Math.floor(a.income));const bar=document.createElement('progress');bar.max=max;bar.value=a.income;bar.style.width='100%';p.append(bar);}line905(p,'Учёт','Только доход производства с момента установки; дни UTC');line905(p,'Переработано всего',Math.floor(s.units70));for(const a of ledger104.purchases.slice(-10).reverse())line905(p,a.name+' · ур. '+a.level,a.cost+' монет');line905(p,'Окупаемость завода (только пассивный доход)',s.plant70<10?Math.ceil(350*(s.plant70+1)/4.8)+' мин':'Максимум');line905(p,'Цель · уровни предприятий',specs82.reduce((a,[k])=>a+s[k],0)+'/40');line905(p,'Контракты · знаки',meta905.history.length);action(p,'Контракты',contracts905);});}
const empire104=empire70;empire70=function(){empire104();action($('panelBody'),'История доходов и покупок',finance104);};
let sampleClock104=0;const frame104=redesign;redesign=function(dt,t){frame104(dt,t);park104.visible=rig.position.z>15;const u=(t*.0004)%1;van104.position.set(30,0,64+u*58);van104.visible=u>.05&&u<.95;fans104.forEach(f=>f.rotation.x=t*.004);sampleClock104+=dt;if(sampleClock104>=5){sampleClock104=0;purchases104();sample104();}};
document.addEventListener('visibilitychange',()=>{purchases104();sample104();});sample104();

// 10.0 stage 5: independent display preferences and validated backups.
const prefsKey105=key+'-display105';
function cleanPrefs105(v){return {fps:v?.fps===30?30:60,mode:['auto','eco','high'].includes(v?.mode)?v.mode:'auto',compact:v?.compact!==false};}
let prefs105=cleanPrefs105(null);try{prefs105=cleanPrefs105(JSON.parse(localStorage.getItem(prefsKey105)))}catch{}
function storePrefs105(){try{localStorage.setItem(prefsKey105,JSON.stringify(prefs105))}catch{}}
let renderAt105=-Infinity, avg105=16.7, qualityAt105=0, ratio105=Math.min(devicePixelRatio,1.5);
let renderDeadline115=null, renderRate115=0;
function frameGate115(t,fps,deadline){const step=1000/fps;if(deadline===null||t-deadline>step*4)return [true,t+step];if(t+.6<deadline)return [false,deadline];return [true,deadline+step];}
function render105(t){if(document.hidden){renderDeadline115=null;return;}if(renderRate115!==prefs105.fps){renderRate115=prefs105.fps;renderDeadline115=null;}const [draw,next]=frameGate115(t,prefs105.fps,renderDeadline115);renderDeadline115=next;if(draw){renderAt105=t;renderer.render(scene,camera);}}
function validSave105(v){return !!v&&typeof v==='object'&&Object.keys(defaults).every(k=>Number.isFinite(v[k])&&v[k]>=0)&&['level','power','speed','capacity'].every(k=>Number.isInteger(v[k])&&v[k]>=1)&&v.workers<=3&&v.vehicle<=1&&['plant70','fleet70','rail70','land70'].every(k=>Number.isInteger(v[k])&&v[k]<=10);}
const backupKey105=key+'-verified105';
function backup105(){try{if(validSave105(s)){const raw=JSON.stringify(s);localStorage.setItem(backupKey105,raw);return true}}catch{}return false;}
function restore105(){try{const v=JSON.parse(localStorage.getItem(backupKey105));if(!validSave105(v))throw Error();if(!confirm('Восстановить последнюю проверенную копию?'))return;localStorage.setItem(key+'-before105',JSON.stringify(s));localStorage.setItem(key,JSON.stringify(v));location.reload()}catch{notify('Проверенная копия недоступна')}}
const hud105=document.createElement('button');hud105.id='hud105';hud105.textContent='Обзор';document.querySelector('main').append(hud105);
let overview105=false,angle105=0,focus105=null;
function applyHud105(){document.body.classList.toggle('compact105',prefs105.compact);document.body.classList.toggle('overview105',overview105);hud105.textContent=overview105?'Вернуть меню':'Обзор';}
hud105.onclick=()=>{overview105=!overview105;focus105=null;applyHud105()};applyHud105();
const oldSettings105=settings;settings=function(){oldSettings105();const p=$('panelBody');action(p,'FPS: '+prefs105.fps,()=>{prefs105.fps=prefs105.fps===60?30:60;storePrefs105();settings()});action(p,'Режим: '+prefs105.mode,()=>{prefs105.mode=({auto:'eco',eco:'high',high:'auto'})[prefs105.mode];storePrefs105();settings()});action(p,'Компактный интерфейс: '+(prefs105.compact?'да':'нет'),()=>{prefs105.compact=!prefs105.compact;storePrefs105();applyHud105();settings()});action(p,'Проверенная резервная копия',()=>notify(backup105()?'Копия сохранена':'Не удалось сохранить копию'));action(p,'Восстановить проверенную копию',restore105);action(p,'Повернуть камеру',()=>{angle105=(angle105+Math.PI/2)%(2*Math.PI);$('panel').hidden=true});};$('settings').onclick=()=>settings();
const fingers105=new Map();let pinch105=0;const canvas105=$('scene');canvas105.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')fingers105.set(e.pointerId,[e.clientX,e.clientY]);});canvas105.addEventListener('pointermove',e=>{if(!fingers105.has(e.pointerId))return;fingers105.set(e.pointerId,[e.clientX,e.clientY]);if(fingers105.size===2){const [a,b]=[...fingers105.values()];const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch105>0)zoomTarget=Math.max(.7,Math.min(1.55,zoomTarget*d/pinch105));pinch105=d;}});for(const ev of ['pointerup','pointercancel','pointerleave'])canvas105.addEventListener(ev,e=>{fingers105.delete(e.pointerId);pinch105=0});
const oldNav105=navigation90;navigation90=function(){oldNav105();for(const m of modules71){const [,name]=specs82[m.type];action($('panelBody'),'Обзор: '+name,()=>{focus105=m;$('panel').hidden=true;overview105=true;applyHud105()})}};map.removeEventListener('click',oldNav105);map.addEventListener('click',navigation90);
let backupAt105=0,mapAt105=0;const prior105=redesign;redesign=function(dt,t){prior105(dt,t);avg105=avg105*.98+dt*1000*.02;if(t-qualityAt105>2500){qualityAt105=t;const limit=prefs105.mode==='eco'?1:prefs105.mode==='high'?1.5:avg105>22?1:1.5;const ratio=Math.min(devicePixelRatio,limit,s.quality?1.5:1);if(ratio!==ratio105){ratio105=ratio;renderer.setPixelRatio(ratio);const r=canvas105.getBoundingClientRect();renderer.setSize(r.width,r.height,false)}renderer.shadowMap.enabled=!!s.quality&&prefs105.mode!=='eco';}if(prefs105.mode==='eco')rainGeo90.setDrawRange(0,80);else rainGeo90.setDrawRange(0,240);if(overview105||angle105){const x=focus105?focus105.b.x:rig.position.x,z=focus105?focus105.b.z:rig.position.z;camera.position.set(x+11*Math.cos(angle105)+15*Math.sin(angle105),19,z+15*Math.cos(angle105)-11*Math.sin(angle105));camera.lookAt(x,0,z);}if(t-backupAt105>60000){backupAt105=t;backup105()}if(t-mapAt105>200){mapAt105=t;const X=x=>50+(x-rig.position.x)*1.6,Y=z=>50+(z-rig.position.z)*3;mc.strokeStyle='#c2a76a';mc.lineWidth=1;mc.beginPath();mc.moveTo(X(-58),Y(30));mc.lineTo(X(58),Y(30));mc.stroke();for(const m of modules71){const x=X(m.b.x),y=Y(m.b.z);if(x>2&&x<98&&y>2&&y<98){mc.fillStyle='#ffcf70';mc.fillRect(x-2,y-2,4,4)}}}};
backup105();window.addEventListener('pagehide',backup105);

// 11.0: unified road footprint, one cell per location, no stacked road ribbons.
const roads110=new T.Group();scene.add(roads110);
const cell110=.25, cells110=new Set();
function stamp110(x,z,r){for(let i=Math.floor((x-r)/cell110);i<=Math.floor((x+r)/cell110);i++)for(let j=Math.floor((z-r)/cell110);j<=Math.floor((z+r)/cell110);j++)if(Math.hypot((i+.5)*cell110-x,(j+.5)*cell110-z)<=r)cells110.add(i+','+j);}
function segment110(x,z,X,Z,r){const n=Math.max(1,Math.ceil(Math.hypot(X-x,Z-z)/.12));for(let i=0;i<=n;i++)stamp110(x+(X-x)*i/n,z+(Z-z)*i/n,r);}
segment110(0,14,0,122,2.5);
for(const z of [30,58,73,88,107,118,122])segment110(-10,z,10,z,2);
for(const x of [-10,10])segment110(x,58,x,122,2);
for(let i=0;i<=1200;i++){const p=route102.getPointAt(i/1200);stamp110(p.x,p.z,1.85);}
for(const m of modules71){const x=m.b.x,z=m.b.z+7;segment110(x,z,x<0?-10:10,z,1.85);segment110(x<0?-10:10,z,x<0?-10:10,m.b.z,1.85);}
// 11.0 stage 2: connected peripheral service roads.
for(const x of [-10,10]){segment110(x,122,x,132,2);segment110(x,132,0,132,2);}
segment110(0,122,0,132,2.5);
function meshCells110(cells,y,material){const v=[],uv=[],idx=[];for(const k of cells){const [i,j]=k.split(',').map(Number),x=i*cell110,z=j*cell110,a=v.length/3;for(const [X,Z] of [[x,z],[x,z+cell110],[x+cell110,z+cell110],[x+cell110,z]]){v.push(X,y,Z);uv.push(X/4,Z/4);}idx.push(a,a+1,a+2,a,a+2,a+3);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();const m=new T.Mesh(g,material);m.receiveShadow=true;roads110.add(m);return m;}
const edge110=new Set();for(const k of cells110){const [i,j]=k.split(',').map(Number);for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const q=(i+a)+','+(j+b);if(!cells110.has(q))edge110.add(q);}}
const road110mat=new T.MeshStandardMaterial({color:0x46515a,roughness:.92,map:detail901});meshCells110(cells110,.34,road110mat);meshCells110(edge110,.36,new T.MeshStandardMaterial({color:0xaeb6b4,roughness:.95}));
for(let z=18;z<122;z+=4){if([30,58,73,88,107,118,122].some(q=>Math.abs(q-z)<4))continue;const m=B6(roads110,.1,.015,1.6,0,.355,z,white100);m.castShadow=false;}
for(const m of pools81){m.position.y=.38;m.scale.setScalar(.85);}
concrete5.map=detail901;concrete5.roughness=.95;concrete5.needsUpdate=true;
repeatAsset('pro110-chimney-medium.glb',district901,[[-28,38,0],[28,38,0]],1.2,3.2);
const prior110=redesign;redesign=function(dt,t){prior110(dt,t);roads110.visible=rig.position.z>-55;const daylight=.5+.5*Math.cos(day6*Math.PI*2);const light=T.MathUtils.smoothstep(daylight,.15,.8);sun.intensity=.12+1.65*light;hemi6.intensity=.28+.85*light;renderer.toneMappingExposure=.85+.25*light;dayLabel6.textContent=daylight>.55?'☀ День':'☾ Ночь';glow81.opacity=(1-light)*.48;road110mat.roughness=rain90.visible?.48:.92;};

// 11.0 stage 2: peripheral utility district and fleet variants.
const city112=new T.Group();scene.add(city112);
for(const x of [-38,38])for(const z of [65,90,115]){
 B6(city112,10,.12,12,x,.10,z,concrete5);
 B6(city112,8,.08,2,x,.18,z+4,grass);
 for(let i=0;i<4;i++)B6(city112,.08,.025,3,x-3+i*2,.19,z+1,white100);
}
repeatAsset('pro112-windmill.glb',city112,[[-38,65,0]],5,9);
repeatAsset('pro112-solar-panel-landscape-group.glb',city112,[[-38,90,0],[-38,94,0]],5,2);
repeatAsset('world5-water-tower.glb',city112,[[38,65,0]],4,7);
repeatAsset('pro112-shipping-container-c.glb',city112,[[36,90,0],[40,90,0],[36,94,0]],3,3);
repeatAsset('world5-building-p.glb',city112,[[38,115,0]],7,5);
repeatAsset('pro112-tractor-shovel.glb',city112,[[-38,115,0]],3,2.5);
const variants112=[];
for(const o of fleet102){
 const g=new T.Group();o.g.add(g);const file=['pro112-truck.glb','pro112-garbage-truck.glb','kenney-car-delivery.glb'][o.i%3];
 const original=o.g.children.filter(c=>c!==g&&c.isGroup);
 repeatAsset(file,g,[[0,0,0]],4.1,2.6);
 const lamps=[];for(const x of [-.85,.85]){const m=new T.MeshStandardMaterial({color:0xffa500,emissive:0xffa500,emissiveIntensity:0});lamps.push(B6(g,.15,.13,.12,x,.75,-1.7,m));}
 variants112.push({o,g,original,lamps});
}
const prior112=redesign;redesign=function(dt,t){prior112(dt,t);city112.visible=rig.position.z>-55;
 for(const a of variants112){if(a.g.children.length>2){a.original.forEach(c=>c.visible=false);a.g.visible=true;}
 const d=route102.getTangentAt(a.o.u),e=route102.getTangentAt((a.o.u+.025)%1),turn=d.z*e.x-d.x*e.z;
 a.lamps.forEach((l,i)=>l.material.emissiveIntensity=(i===0?turn<-.12:turn>.12)&&Math.floor(t/350)%2?2:0);
 }
};

// 11.0 stage 3: readable enterprise signs and independent visual equipment.
const signs113=signs73.map(({m})=>({m,sprite:m.g.children.find(o=>o.isSprite)}));
for(const {sprite} of signs113){if(!sprite)continue;sprite.material.depthTest=false;sprite.material.depthWrite=false;sprite.renderOrder=1000;}
const equipment113=new Map();
for(const m of modules71){const parts=[];for(let i=0;i<9;i++){const g=new T.Group();m.g.add(g);const x=(i%3-1)*1.45,z=-1.65+Math.floor(i/3)*1.35;g.position.set(x,5.55+Math.floor(i/3)*.65,z);B6(g,.85,.35,.85,0,0,0,[amber51,steel,amber51,grass][m.type]);B6(g,.55,.18,.55,0,.26,0,dark);parts.push(g);}equipment113.set(m,parts);}
const station113=new T.Group();scene.add(station113);
repeatAsset('pro113-box-long.glb',station113,[[15,34,0],[18,34,0]],1.8,1.3);
repeatAsset('pro113-catwalk-corner.glb',station113,[[21,34,0]],2,2);
repeatAsset('pro113-conveyor-bars-fence.glb',production903,[[-21,73,0]],1.3,1.2);
const wagon113=[];for(let i=1;i<4;i++){const g=new T.Group();train6.add(g);g.position.set(i*4,0,0);for(const z of [-.88,.88])B6(g,2.9,.18,.08,0,1.7,z,i%2?amber51:steel);wagon113.push(g);}
function tierCount113(level){return Math.max(0,Math.min(9,Math.floor(level)-1));}
const previous113=redesign;let lastLabels113=-Infinity;
redesign=function(dt,t){previous113(dt,t);station113.visible=rig.position.z>-55&&s.rail70>0;
for(const [m,parts] of equipment113){const count=tierCount113(s[specs82[m.type][0]]);parts.forEach((g,i)=>g.visible=i<count);}
if(t-lastLabels113>500){lastLabels113=t;for(const {m,sprite} of signs113){if(!sprite||!m.g.visible)continue;sprite.position.y=8.4;sprite.scale.set(5.5,1.375,1);}}
};

// 11.0 stage 4: independent mining observations and financial dashboard.
const key114=key+'-observations114';
function clean114(v){return {ores:Array.from({length:6},(_,i)=>Number.isSafeInteger(v?.ores?.[i])&&v.ores[i]>=0?v.ores[i]:0),history:Array.isArray(v?.history)?v.history.filter(x=>x&&Number.isFinite(x.delta)&&Number.isFinite(x.time)).slice(-200):[],worth:Array.isArray(v?.worth)?v.worth.filter(x=>x&&Number.isFinite(x.value)&&Number.isInteger(x.day)).slice(-30):[],week:Number.isInteger(v?.week)?v.week:-1,baseline:Number.isFinite(v?.baseline)&&v.baseline>=0?v.baseline:0,awards:Array.isArray(v?.awards)?v.awards.filter(Number.isInteger).slice(-52):[]};}
function potential114(a){return Math.min(1+a[1]*2,a[0]*2,a[2]*3)*240+a[0]*4.8;}
function ranking114(a,bases){return a.map((l,i)=>{const next=a.slice();next[i]=Math.min(10,l+1);const gain=potential114(next)-potential114(a),cost=l<10?bases[i]*(l+1):0;return {i,gain,cost,minutes:gain>0?cost/gain:null};}).sort((a,b)=>b.gain-a.gain);}
let obs114=clean114(null);try{obs114=clean114(JSON.parse(localStorage.getItem(key114)))}catch{}
function store114(){try{localStorage.setItem(key114,JSON.stringify(obs114))}catch{}}
const names114=['Песчаник','Светлая порода','Каменная руда','Кристалл','Золото','Аметист'];
const dig114=dig;dig=function(dt,auto=true){const candidate=target&&rocks.includes(target)?target:nearest(),before=s.cargo;dig114(dt,auto);if(candidate&&!rocks.includes(candidate)&&s.cargo>before&&Number.isInteger(candidate.type)&&candidate.type>=0&&candidate.type<6){obs114.ores[candidate.type]++;store114();}};
const motor114=new T.Group();rig.add(motor114);motor114.position.set(0,.85,.75);repeatAsset('pro114-cog-b.glb',motor114,[[0,0,0]],.48,.48);
const cab114=new T.Group();rig.add(cab114);for(const x of [-.65,.65]){B6(cab114,.08,.42,.08,x,1.35,.35,steel);B6(cab114,.1,.1,.65,x,1.55,.05,steel);}
const tracks114=[];const trackMat114=new T.MeshBasicMaterial({color:0x51483b,transparent:true,opacity:.22,depthWrite:false});const trackGeo114=new T.PlaneGeometry(.48,.16);for(let i=0;i<48;i++){const o=new T.Mesh(trackGeo114,trackMat114);o.rotation.x=-Math.PI/2;o.visible=false;scene.add(o);tracks114.push(o);}
let cursor114=0,lastTrack114=rig.position.clone(),lastCash114=s.cash,clock114=0;
function worth114(){return s.cash+specs82.reduce((a,[k,n,b])=>a+b*s[k]*(s[k]+1)/2,0);}
function sample114(){const now=Date.now(),d=Math.floor(now/86400000),w=Math.floor((d+3)/7);if(s.cash!==lastCash114){obs114.history.push({time:now,delta:s.cash-lastCash114});obs114.history=obs114.history.slice(-200);lastCash114=s.cash;}const row=obs114.worth.find(x=>x.day===d);if(row)row.value=worth114();else obs114.worth.push({day:d,value:worth114()});obs114.worth=obs114.worth.slice(-30);if(obs114.week!==w||s.units70<obs114.baseline){obs114.week=w;obs114.baseline=s.units70;}store114();}
function minerals114(){panel('Энциклопедия минералов',p=>{names114.forEach((n,i)=>line905(p,n,obs114.ores[i]+' · базовая цена '+[3,4,5,10,20,35][i]));line905(p,'Учёт','Ручная и автоматическая добыча машиной с установки; рабочие не учитываются');action(p,'Назад',empire70);});}
function finance114(){sample114();panel('Финансы · Professional',p=>{line905(p,'Баланс',Math.floor(s.cash));line905(p,'Стоимость: деньги + вложения',Math.floor(worth114()));const max=Math.max(1,...obs114.worth.map(x=>x.value));for(const row of obs114.worth.slice(-7)){line905(p,new Date(row.day*86400000).toISOString().slice(0,10),Math.floor(row.value));const bar=document.createElement('progress');bar.max=max;bar.value=row.value;bar.style.width='100%';p.append(bar);}const a=specs82.map(([k])=>s[k]);line905(p,'Потенциал цепочки / мин',potential114(a).toFixed(1));for(const r of ranking114(a,specs82.map(x=>x[2]))){line905(p,specs82[r.i][1]+' · прирост потенциала',r.gain.toFixed(1)+'/мин');line905(p,'Окупаемость при полной загрузке',r.minutes===null?'Нет прямого прироста':Math.ceil(r.minutes)+' мин');}line905(p,'История','Чистые изменения баланса за интервалы, не отдельные операции');for(const h of obs114.history.slice(-10).reverse())line905(p,new Date(h.time).toLocaleTimeString(),(h.delta>0?'+':'')+h.delta.toFixed(1));action(p,'История производства',finance104);action(p,'Назад',empire70);});}
function weekly114(){sample114();panel('Еженедельная цель',p=>{const n=Math.max(0,Math.floor(s.units70-obs114.baseline));line905(p,'Переработать 500 единиц',Math.min(n,500)+'/500');const claimed=obs114.awards.includes(obs114.week);action(p,claimed?'Знак получен':'Получить знак недели',()=>{if(n>=500&&!obs114.awards.includes(obs114.week)){obs114.awards.push(obs114.week);obs114.awards=obs114.awards.slice(-52);store114();weekly114();}},claimed||n<500);line905(p,'Коллекция знаков',obs114.awards.length);action(p,'Ежедневный контракт',contracts905);action(p,'Назад',empire70);});}
const empire114=empire70;empire70=function(){empire114();const p=$('panelBody');action(p,'Финансы Professional',finance114);action(p,'Энциклопедия минералов',minerals114);action(p,'Еженедельная цель',weekly114);};empireButton70.onclick=()=>empire70();
const frame114=redesign;redesign=function(dt,t){frame114(dt,t);motor114.rotation.z+=dt*2;cab114.visible=s.power>=3;const dist=rig.position.distanceTo(lastTrack114);if(dist>.55){if(dist<3&&rig.position.z<0){for(const side of [-1,1]){const o=tracks114[cursor114++%tracks114.length];const a=rig.rotation.y,x=rig.position.x+side*.85*Math.cos(a),z=rig.position.z-side*.85*Math.sin(a);o.position.set(x,height61(x,z)+.035,z);o.rotation.set(-Math.PI/2,0,-a);o.visible=true;}}lastTrack114.copy(rig.position);}clock114+=dt;if(clock114>=5){clock114=0;sample114();}};
window.addEventListener('pagehide',sample114);sample114();

// 11.0 stage 5: independent HUD, road overview and rendering controls.
const hide115=document.createElement('button');hide115.id='hide115';hide115.textContent='Скрыть HUD';hide115.setAttribute('aria-pressed','false');document.querySelector('main').append(hide115);
function toggleHud115(){const hidden=document.body.classList.toggle('hidden115');hide115.textContent=hidden?'Вернуть HUD':'Скрыть HUD';hide115.setAttribute('aria-pressed',String(hidden));if(hidden){stopFloating();$('panel').hidden=true;}}
hide115.onclick=toggleHud115;
const map115=document.createElement('canvas');map115.width=map115.height=100;const ctx115=map115.getContext('2d');
// A static overview derived from the actual unified road cells, not a second road layout.
const mx115=x=>50+x*.72,mz115=z=>5+(z-14)*.72;
ctx115.fillStyle='#12232d';ctx115.fillRect(0,0,100,100);ctx115.fillStyle='#84949b';for(const k of cells110){const [i,j]=k.split(',').map(Number);ctx115.fillRect(mx115(i*cell110),mz115(j*cell110),.4,.4);}
ctx115.strokeStyle='#e2b765';ctx115.beginPath();ctx115.moveTo(mx115(-58),mz115(30));ctx115.lineTo(mx115(58),mz115(30));ctx115.stroke();
const oldPanel115=panel;panel=function(title,body){oldPanel115(title,body);$('panel').classList.toggle('wide115',/импери|финанс/i.test(title));};
let mapTime115=-Infinity;const oldFrame115=redesign;redesign=function(dt,t){oldFrame115(dt,t);if(t-mapTime115>=250&&rig.position.z>=0){mapTime115=t;mc.drawImage(map115,0,0);for(const m of modules71){mc.fillStyle='#ffd477';mc.fillRect(mx115(m.b.x)-2,mz115(m.b.z)-2,4,4);}mc.fillStyle='#55f1b1';mc.beginPath();mc.arc(mx115(rig.position.x),mz115(rig.position.z),2.5,0,Math.PI*2);mc.fill();}};
