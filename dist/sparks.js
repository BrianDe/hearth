// Draw sparks in screen-sized pixels so the hot core survives portrait cropping.
function createSparks(canvas, scene) {
  const ctx = canvas.getContext('2d');

  const particles = [];
  let carry = 0, nextPop = 2.4, pixelScale = 1, visibleSources = [];
  let seeded = false;

  const glow = document.createElement('canvas');
  glow.width = glow.height = 48;
  const brush = glow.getContext('2d'), halo = brush.createRadialGradient(24,24,0,24,24,24);
  halo.addColorStop(0,'#fff4bd');
  halo.addColorStop(.13,'#ffd16b');
  halo.addColorStop(.25,'rgba(255,141,39,.8)');
  halo.addColorStop(.53,'rgba(255,84,11,.20)');
  halo.addColorStop(1,'rgba(255,67,4,0)');
  brush.fillStyle = halo;
  brush.fillRect(0,0,48,48);

  function resize(worldWidth, sources) {
    pixelScale = canvas.width/worldWidth;
    const halfVisible = scene.clientWidth/worldWidth*.47;
    visibleSources = sources.filter(([x]) => Math.abs(x-.5) < halfVisible);
    if (!visibleSources.length) visibleSources = [[.5,.72]];
  }
  function randomSource() {
    return visibleSources[Math.floor(Math.random()*visibleSources.length)];
  }
  function emit(source, force, spread=.030) {
    const heat = Math.random();
    particles.push({
      x:source[0]+(Math.random()-.5)*spread, y:source[1]+(Math.random()-.5)*.016,
      vx:(Math.random()-.5)*(.06+.20*force), vy:-(.10+.13*heat+.17*force*Math.random()),
      size:.92+1.05*heat, phase:Math.random()*20, age:0,
      life:1.25+1.65*heat+Math.random()*.7
    });
  }
  function burst(x,y,count,force) {
    for(let i=0;i<count;i++) emit([x,y],force,.034+.08*force);
  }
  function advance(s, dt, time) {
    const eddy = Math.sin(time*2.3+s.phase+s.y*13)*.035 + Math.sin(time*.93+4*s.y)*.022;
    s.vx += (eddy-s.vx)*dt*1.25;
    s.vy += (-.092-s.vy)*dt*.48;
    s.x += s.vx*dt; s.y += s.vy*dt; s.age += dt;
  }
  function draw(dt, time, power, activity) {
    if (!seeded) {
      for(let i=0;i<Math.round(19*activity);i++){
        emit(randomSource(),0);
        const s=particles[particles.length-1], age=Math.random()*2.55;
        for(let step=0;step<12;step++) advance(s,age/12,time-age+step*age/12);
      }
      seeded=true;
    }
    carry += dt*activity*(1.1+8.4*power);
    while(carry>=1){emit(randomSource(),0);carry--;}
    nextPop-=dt*activity;
    if(nextPop<=0){
      const [x,y]=randomSource();
      burst(x,y,Math.max(1, Math.round((2+5*power)*Math.sqrt(activity))),.42);
      pop(.13+.17*power);
      nextPop=2.4+Math.random()*4.7+(1-power)*2;
    }
    const w=canvas.width,h=canvas.height;
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
    for(let i=particles.length-1;i>=0;i--){
      const s=particles[i];
      advance(s,dt,time);
      if(s.age>=s.life||s.y<0){particles.splice(i,1);continue;}
      const remaining=1-s.age/s.life;
      const fade=Math.min(1,s.age*16,remaining*3.8);
      const twinkle=.80+.20*Math.sin(time*9+s.phase);
      const r=(.78+.22*remaining)*s.size*pixelScale;
      const x=s.x*w,y=s.y*h;
      ctx.globalAlpha=fade*twinkle;
      const d=r*8;
      ctx.drawImage(glow,x-d/2,y-d/2,d,d);
      ctx.strokeStyle=remaining>.36?'#ffe1a1':'#ff9841';
      ctx.lineWidth=r*1.14;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-s.vx*w*.040,y-s.vy*h*.040);ctx.stroke();
    }
    ctx.restore();
  }
  function reset() {
    particles.length = 0;
    seeded = false;
    carry = 0;
    nextPop = 2.4;
  }
  return {resize, reset, burst, draw};
}
