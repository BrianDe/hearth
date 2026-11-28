'use strict';
const el=id=>document.getElementById(id);
const scene=el('scene'),world=el('world'),sparkCanvas=el('sparks'),drawFire=createFire(el('flames')),flameCanvas=el('flames');
const ctx=sparkCanvas.getContext('2d'),heat=el('heat'),auto=el('auto'),add=el('add'),log=el('newlog');
let fuel=.88,intensity=.65,autoTend=true,elapsed=0,last=0,logAge=Infinity,logPosition=0,particleBudget=0,particles=[],cycleLength=135;
function resize(){
 const w=scene.clientWidth,h=scene.clientHeight,width=Math.max(w,h*1.5),height=width/1.5;
 Object.assign(world.style,{width:width+'px',height:height+'px',left:(w-width)/2+'px',top:(h-height)*.62+'px'});
 const resolution=Math.min(width,1050);
 flameCanvas.width=Math.round(resolution*.78);flameCanvas.height=Math.round(resolution*.52);
 sparkCanvas.width=Math.round(resolution);sparkCanvas.height=Math.round(resolution/1.5);
}
new ResizeObserver(resize).observe(scene);resize();
function setStatus(s){if(el('status').textContent!==s)el('status').textContent=s;}
function spark(burst=false){
 const s=sources[Math.floor(Math.random()*sources.length)];return {x:s[0]+(Math.random()-.5)*.055,y:s[1]+.015,vx:(Math.random()-.5)*(burst?.075:.022),vy:-(.049+Math.random()*(burst?.20:.12)),age:0,life:.85+Math.random()*2.8,seed:Math.random()*15,r:.4+Math.random()*.8};
}
function feed(){
 if(logAge<4)return;
 logAge=0;logPosition=(logPosition+1)%3;fuel=Math.max(.07,fuel*.94);cycleLength=115+Math.random()*55;
 log.style.left=[29,34,26][logPosition]+'%';log.style.top=[59,56,58][logPosition]+'%';
 add.disabled=true;add.querySelector('span').textContent='Adding…';el('announce').textContent='A fresh oak log was added.';setStatus('Fresh log settling');
}
add.onclick=feed;
auto.onclick=()=>{autoTend=!autoTend;auto.setAttribute('aria-checked',String(autoTend));if(autoTend&&fuel<.12&&logAge>10)feed();};
heat.oninput=()=>{intensity=Number(heat.value)/100;heat.style.setProperty('--fill',heat.value+'%');};
function updateLog(dt){
 if(!Number.isFinite(logAge))return;
 const prev=logAge;logAge+=dt;
 if(prev<.58&&logAge>=.58){for(let i=0;i<31;i++)particles.push(spark(true));pop(.34);}
 let drop=Math.min(1,logAge/.58),settle=logAge>.58?Math.sin((logAge-.58)*22)*Math.exp(-(logAge-.58)*8)*1.4:0;
 let angle=[-8,11,4][logPosition]+(1-drop)*17+settle;
 log.style.transform='translateY('+((drop*drop-1)*245-settle)+'%) rotate('+angle+'deg) scale('+(1-Math.min(.22,Math.max(0,logAge-20)/cycleLength*.22))+')';
 log.style.opacity=String(Math.min(1,logAge*4)*Math.min(1,Math.max(0,fuel/.26)+Math.max(0,1-logAge/10)));
 log.style.filter='brightness('+(.41+.56*Math.min(1,logAge/12))+')';
 if(logAge<11){fuel=Math.min(1,fuel+dt*.09);}
 if(add.disabled&&logAge>=4){add.disabled=false;add.querySelector('span').textContent='Add a log';}
}
const emberPatches=[[.337,.847,.061],[.402,.807,.045],[.530,.863,.048],[.718,.852,.07],[.572,.666,.045],[.429,.705,.04],[.244,.696,.045],[.217,.876,.045]];
function drawSparks(dt,t,p){
 let w=sparkCanvas.width,h=sparkCanvas.height;ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter';
 for(let i=0;i<emberPatches.length;i++){
  const [x,y,r]=emberPatches[i],rad=r*w,alpha=(.105+.06*Math.sin(t*1.7+i)*Math.cos(t*.67+i*8))*(.65+.5*p);
  ctx.save();ctx.translate(x*w,y*h);ctx.scale(1,.36);let g=ctx.createRadialGradient(0,0,0,0,0,rad);g.addColorStop(0,'rgba(255,102,12,'+alpha+')');g.addColorStop(1,'rgba(255,62,0,0)');ctx.fillStyle=g;ctx.fillRect(-rad,-rad,rad*2,rad*2);ctx.restore();
 }
 particleBudget+=dt*(1.3+5*p);while(particleBudget>=1){particles.push(spark());particleBudget--;}
 particles=particles.filter(s=>s.age<s.life);
 for(const s of particles){s.age+=dt;s.x+=(s.vx+Math.sin(s.age*3+s.seed)*.012)*dt;s.y+=s.vy*dt;
  let a=Math.min(1,s.age*7,(s.life-s.age)*2)*(.7+.3*Math.sin(s.seed+t*7));ctx.strokeStyle='rgba(255,166,73,'+Math.max(0,a)+')';ctx.lineWidth=s.r*w/800;ctx.beginPath();ctx.moveTo(s.x*w,s.y*h);ctx.lineTo((s.x-s.vx*.017)*w,(s.y-s.vy*.016)*h);ctx.stroke();
 }
}
function frame(now){
 requestAnimationFrame(frame);if(document.hidden||now-last<32)return;
 const dt=last?Math.min(.12,(now-last)/1000):0;last=now;elapsed+=dt;
 fuel=Math.max(0,fuel-dt*(.75+.45*intensity)/cycleLength);
 if(autoTend&&fuel<.115&&logAge>12)feed();updateLog(dt);
 const p=Math.max(.015,Math.pow(fuel,.64)*(.29+.82*intensity));
 drawFire(elapsed,p);drawSparks(dt,elapsed,p);
 el('back').style.filter='brightness('+(.64+.32*p+.023*Math.sin(elapsed*4.9)+.018*Math.sin(elapsed*8.4))+')';
 if(logAge<1)setStatus('Fresh log settling');else if(logAge<11)setStatus('Fresh log catching');else setStatus(fuel<.13?'Glowing embers':fuel<.34?'Burning low':'Burning steadily');
 soundTick(dt,p);
}
let audio=null,master=null,noise=null,enabled=false,nextPop=0;
function makeAudio(){
 audio=new (window.AudioContext||window.webkitAudioContext)();master=audio.createGain();master.gain.value=0;master.connect(audio.destination);
 noise=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate);let v=noise.getChannelData(0);for(let i=0;i<v.length;i++)v[i]=Math.random()*2-1;
 const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();source.buffer=noise;source.loop=true;filter.type='lowpass';filter.frequency.value=410;gain.gain.value=.19;source.connect(filter).connect(gain).connect(master);source.start();
}
function pop(volume){
 if(!enabled||!audio)return;
 const a=audio.currentTime,src=audio.createBufferSource(),g=audio.createGain(),f=audio.createBiquadFilter(),dur=.014+Math.random()*.066;
 src.buffer=noise;src.playbackRate.value=.75+Math.random()*1.3;f.type='bandpass';f.frequency.value=1100+Math.random()*3600;f.Q.value=.65;
 g.gain.setValueAtTime(.0001,a);g.gain.exponentialRampToValueAtTime(volume,a+.002);g.gain.exponentialRampToValueAtTime(.0001,a+dur);
 src.connect(f).connect(g).connect(master);src.start(a,Math.random());src.stop(a+dur+.01);src.onended=()=>{src.disconnect();f.disconnect();g.disconnect();};
}
function soundTick(dt,p){if(!enabled)return;nextPop-=dt;if(nextPop<=0){pop(.10+Math.random()*.45);nextPop=.025+Math.random()**2*(.55+.75*(1-p));}}
el('audio').onclick=async()=>{const b=el('audio');try{if(!audio)makeAudio();await audio.resume();enabled=!enabled;master.gain.setTargetAtTime(enabled?.58:0,audio.currentTime,.08);b.querySelector('span').textContent=enabled?'Sound on':'Sound off';b.querySelector('use').setAttribute('href',enabled?'#sound':'#mute');b.setAttribute('aria-pressed',String(enabled));}catch{el('announce').textContent='Audio is unavailable in this browser.';}};
el('audio').setAttribute('aria-pressed','false');
let hideTimer;
function showExit(){document.body.classList.remove('quiet');clearTimeout(hideTimer);hideTimer=setTimeout(()=>document.body.classList.add('quiet'),3000);}
function endFocus(){document.body.classList.remove('immersive','quiet');clearTimeout(hideTimer);el('focus').focus();}
el('focus').onclick=async()=>{document.body.classList.add('immersive');el('exit').focus({preventScroll:true});el('exit').blur();showExit();try{if(scene.requestFullscreen)await scene.requestFullscreen();}catch{/* The fixed scene also fills mobile browsers without the Fullscreen API. */}};
el('exit').onclick=async()=>{if(document.fullscreenElement)await document.exitFullscreen();endFocus();};
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)endFocus();});
scene.onpointermove=scene.onpointerdown=()=>{if(document.body.classList.contains('immersive'))showExit();};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('immersive'))endFocus();});
document.addEventListener('visibilitychange',()=>{last=0;if(audio&&enabled){if(document.hidden)audio.suspend();else audio.resume().catch(()=>{});}});
requestAnimationFrame(frame);
