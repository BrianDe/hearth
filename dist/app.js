'use strict';
const el=id=>document.getElementById(id);
const scene=el('scene'),world=el('world'),sparkCanvas=el('sparks'),drawFire=createFire(el('flames')),flameCanvas=el('flames');
const ctx=sparkCanvas.getContext('2d'),heat=el('heat'),auto=el('auto'),add=el('add'),log=el('newlog');
let fuel=.88,intensity=.65,autoTend=true,elapsed=0,last=0,logAge=Infinity,logPosition=0,cycleLength=135;
const profiles = {
  oak:    { flame: 1,    pace: 1,    sparks: 1,    embers: 1,   burnRate: 1 },
  pine:   { flame: 1.17, pace: 1.28, sparks: 2.2,  embers: .9,  burnRate: 1.35 },
  beach: { flame: 1.12, pace: 1.08, sparks: 1.25, embers: 1.1, burnRate: 1.12, sound: 'pine' },
  alley: { flame: 1.09, pace: 1.15, sparks: 1.35, embers: 1.2, burnRate: 1.16 },
  chiminea: { flame: .94, pace: 1.06, sparks: .62, embers: 1.22, burnRate: 1.08 },
  cabin: { flame: .88, pace: .86, sparks: .32, embers: 1.18, burnRate: .78 },
  banked: { flame: .23,  pace: .66,  sparks: .16,  embers: 2.8, burnRate: .52 }
};
const hearthSound = createHearthSound(el('fire-audio'), el('audio'));
const fireType = el('fire-type');
const surf = el('surf');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function syncSurf() {
  if (fireType.value !== 'beach' || document.hidden || reducedMotion.matches) {
    surf.pause();
    surf.classList.remove('running');
    return;
  }
  if (!surf.hasAttribute('src')) surf.src = 'beach-surf.mp4?v=rialto-1';
  surf.play().catch(() => {}); // The photograph stays visible if motion is unavailable.
}

surf.addEventListener('playing', () => surf.classList.toggle('running', !surf.paused));
surf.addEventListener('error', () => surf.classList.remove('running'));
reducedMotion.addEventListener('change', syncSurf);
document.addEventListener('visibilitychange', syncSurf);
let profile = profiles.oak, art = sceneArt.oak, flameTime = 0;
// Each fire keeps its place in its own shuffle when the selection changes.
const woodpiles = new Map();
let woodpile;

function takeLog() {
  if (!woodpile.remaining.length) woodpile.remaining = [...art.logs];
  const choices = woodpile.remaining.filter(wood => wood !== woodpile.last);
  const wood = choices[Math.floor(Math.random() * choices.length)];
  woodpile.remaining.splice(woodpile.remaining.indexOf(wood), 1);
  woodpile.last = wood;
  return wood;
}

const sparks = createSparks(sparkCanvas, scene);
// Anchor the log's centre to its supporting wood or coals, at any screen size.
function logAnchor() {
  return {x: art.logBed.x + [-1, 2, -2][logPosition], y: art.logBed.y + [1, -1, 0][logPosition]};
}

function placeLog() {
  const anchor = logAnchor();
  const wood = woodpile.last || art.logs[0];
  log.src = wood.image;
  log.style.width = wood.width + '%';
  log.style.left = anchor.x + '%';
  log.style.top = anchor.y + '%';
}

function selectFire() {
  profile = profiles[fireType.value];
  hearthSound.select(profile.sound || fireType.value);
  art = sceneArt[fireType.value];
  world.dataset.fire = fireType.value;
  el('surf-credit').hidden = fireType.value !== 'beach';
  el('back').src = art.image;
  syncSurf();
  scene.style.setProperty('--scene-photo', 'url("' + art.image + '")');
  if (!woodpiles.has(art)) {
    woodpiles.set(art, { remaining: [], last: null });
    for (const wood of art.logs) {
      const preload = new Image();
      preload.src = wood.image;
    }
  }
  woodpile = woodpiles.get(art);
  sparks.reset();
  placeLog();
  resize();
  const name = fireType.selectedOptions[0].textContent;
  el('fire-name').textContent = name;
  scene.setAttribute('aria-label', name);
}
try {
  const saved = localStorage.getItem('hearth.fireType');
  if (Object.hasOwn(profiles, saved)) fireType.value = saved;
} catch {}
selectFire();
fireType.addEventListener('change', () => {
  selectFire();
  try { localStorage.setItem('hearth.fireType', fireType.value); } catch {}
});
function resize() {
  const frameWidth = scene.clientWidth;
  const frameHeight = scene.clientHeight;
  if (!frameWidth || !frameHeight) return;

  // The photo and every overlay share one 3:2 coordinate system.
  const immersive = document.body.classList.contains('immersive');
  const widthAtFullHeight = frameHeight * 1.5;
  const width = immersive
    ? Math.min(frameWidth, widthAtFullHeight)
    : Math.max(frameWidth, widthAtFullHeight);
  const height = width / 1.5;
  const verticalFocus = immersive ? .5 : art === sceneArt.cabin ? .32 : .62;
  Object.assign(world.style, {
    width: width + 'px',
    height: height + 'px',
    left: (frameWidth - width) / 2 + 'px',
    top: (frameHeight - height) * verticalFocus + 'px'
  });

  const resolution = Math.min(width, 1050);
  flameCanvas.width = Math.round(resolution * .78);
  flameCanvas.height = Math.round(resolution * .52);
  sparkCanvas.width = Math.round(resolution);
  sparkCanvas.height = Math.round(resolution / 1.5);
  sparks.resize(width, art.sources);
}
new ResizeObserver(resize).observe(scene);resize();
function setStatus(s){if(el('status').textContent!==s)el('status').textContent=s;}
function feed(){
 if(logAge<4)return;
 logAge=0;logPosition=(logPosition+1)%3;fuel=Math.max(.07,fuel*.94);cycleLength=115+Math.random()*55;
 const wood = takeLog();
 placeLog();
 add.disabled=true;add.querySelector('span').textContent='Adding…';el('announce').textContent='Added ' + wood.description + '.';setStatus('Fresh log settling');
}
add.onclick=feed;
auto.onclick=()=>{autoTend=!autoTend;auto.setAttribute('aria-checked',String(autoTend));if(autoTend&&fuel<.12&&logAge>10)feed();};
heat.oninput=()=>{intensity=Number(heat.value)/100;el('fire-audio').volume=.7+.3*intensity;heat.style.setProperty('--fill',heat.value+'%');};
function updateLog(dt){
 if(!Number.isFinite(logAge))return;
 const prev=logAge;logAge+=dt;
 if (prev < .58 && logAge >= .58) {
  const impact = logAnchor();
  sparks.burst(impact.x/100, impact.y/100, Math.round(34 * Math.sqrt(profile.sparks)), 1);
  pop(.34);
 }
 let drop=Math.min(1,logAge/.58),settle=logAge>.58?Math.sin((logAge-.58)*22)*Math.exp(-(logAge-.58)*8)*1.4:0;
 let angle=art.logBed.angle+[-3,2,0][logPosition]+(1-drop)*17+settle;
 log.style.transform='translate(-50%, '+(-50+(drop*drop-1)*245-settle)+'%) rotate('+angle+'deg) scale('+(1-Math.min(.22,Math.max(0,logAge-20)/cycleLength*.22))+')';
 log.style.opacity=String(Math.min(1,logAge*4)*Math.min(1,Math.max(0,fuel/.26)+Math.max(0,1-logAge/10)));
 log.style.filter='brightness('+(.41+.56*Math.min(1,logAge/12))+')';
 if(logAge<11){fuel=Math.min(1,fuel+dt*.09);}
 if(add.disabled&&logAge>=4){add.disabled=false;add.querySelector('span').textContent='Add a log';}
}
function drawSparks(dt,t,p){
 const emberPatches = art.embers;
 let w=sparkCanvas.width,h=sparkCanvas.height;ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter';
 for(let i=0;i<emberPatches.length;i++){
  const [x,y,r]=emberPatches[i],rad=r*w,alpha=(.105+.06*Math.sin(t*1.7+i)*Math.cos(t*.67+i*8))*(.65+.5*p)*profile.embers;
  ctx.save();ctx.translate(x*w,y*h);ctx.scale(1,.36);let g=ctx.createRadialGradient(0,0,0,0,0,rad);g.addColorStop(0,'rgba(255,102,12,'+alpha+')');g.addColorStop(1,'rgba(255,62,0,0)');ctx.fillStyle=g;ctx.fillRect(-rad,-rad,rad*2,rad*2);ctx.restore();
 }
 sparks.draw(dt,t,p,profile.sparks);
}
function frame(now){
 requestAnimationFrame(frame);if(document.hidden||now-last<32)return;
 const dt=last?Math.min(.12,(now-last)/1000):0;last=now;elapsed+=dt;
 fuel=Math.max(0,fuel-dt*(.75+.45*intensity)*profile.burnRate/cycleLength);
 if(autoTend&&fuel<.115&&logAge>12)feed();updateLog(dt);
 const p=Math.max(.015,Math.pow(fuel,.64)*(.29+.82*intensity));
 flameTime += dt * profile.pace;
 drawFire(flameTime,p * profile.flame,art);drawSparks(dt,elapsed,p);
 el('scenery').style.filter='brightness('+(.65+.30*p+.055*p*(fireNoise(elapsed*4.5,18)-.5)+.12*p*(fireNoise(elapsed*.95,20)-.5))+')';
 if(logAge<1)setStatus('Fresh log settling');else if(logAge<11)setStatus('Fresh log catching');else setStatus(fuel<.13?'Glowing embers':fuel<.34?'Burning low':fireType.value==='banked'?'Coals glowing':'Burning steadily');

}
function pop(volume) { hearthSound.pop(volume); }
const enterView = el('focus');
const leaveView = el('exit');
let exitTimer;

function setExitVisible(visible) {
  clearTimeout(exitTimer);
  leaveView.hidden = !visible;
  scene.classList.toggle('show-exit', visible);
  if (visible) {
    exitTimer = setTimeout(() => {
      if (document.activeElement !== leaveView) setExitVisible(false);
    }, 3500);
  }
}

function syncView() {
  const active = location.hash === '#fireplace';
  if (active === document.body.classList.contains('immersive')) return;
  document.body.classList.toggle('immersive', active);
  setExitVisible(false);
  if (active) {
    scene.setAttribute('aria-label', 'Fullscreen fireplace. Tap to show the exit button, or press Escape.');
    scene.focus({preventScroll:true});
  } else {
    scene.setAttribute('aria-label', el('fire-name').textContent);
    if (document.fullscreenElement === scene) document.exitFullscreen().catch(() => {});
    enterView.focus({preventScroll:true});
  }
  resize();
}

function closeView() {
  if (location.hash !== '#fireplace') return;
  if (history.state?.hearthFullscreen) {
    history.back();
  } else {
    history.replaceState(history.state, '', location.pathname + location.search);
    syncView();
  }
}

enterView.addEventListener('click', () => {
  history.pushState({hearthFullscreen:true}, '', '#fireplace');
  syncView();
  if (document.fullscreenEnabled && scene.requestFullscreen) {
    scene.requestFullscreen().catch(() => {});
  }
});
leaveView.addEventListener('click', event => {
  event.stopPropagation();
  closeView();
});
scene.addEventListener('click', event => {
  if (event.target.closest('button') || location.hash !== '#fireplace') return;
  setExitVisible(leaveView.hidden);
});
document.addEventListener('keydown', event => {
  if (location.hash !== '#fireplace') return;
  if (event.key === 'Escape' && !document.fullscreenElement) {
    closeView();
  } else if (event.key === 'Tab' || (event.key === 'Enter' && event.target === scene)) {
    event.preventDefault();
    setExitVisible(true);
    leaveView.focus();
  }
});
document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement && location.hash === '#fireplace') closeView();
});
window.addEventListener('hashchange', syncView);
window.addEventListener('popstate', syncView);
syncView();
document.addEventListener('visibilitychange',()=>{last=0;});
requestAnimationFrame(frame);
