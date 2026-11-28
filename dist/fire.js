// Coordinates stay in the photograph's coordinate system as the scene crops.
const fireSheets = [0, 1, 2].map(index => {
  const image = new Image();
  image.src = 'combustion-' + index + '.webp';
  return image;
});

const rearSeam = [[0,.84],[.06,.775],[.09,.694],[.155,.657],[.198,.668],[.226,.62],[.294,.583],[.36,.559],[.455,.506],[.53,.49],[.55,.52],[.562,.635],[.584,.65],[.607,.546],[.625,.521],[.72,.545],[.826,.587],[.916,.659],[.972,.718],[1,.785],[1,1],[0,1]];
const frontLog = [[.45,.83],[.46,.79],[.49,.748],[.56,.709],[.66,.662],[.73,.642],[.84,.613],[.858,.637],[.85,.738],[.83,.807],[.71,.843],[.48,.873]];
const backVents = [
  [.253,.651,.190,.28,0], [.354,.626,.168,.43,1],
  [.477,.567,.222,.44,2], [.565,.675,.195,.49,1],
  [.647,.581,.249,.38,0], [.786,.628,.168,.27,2]
];
const frontVents = [
  [.207,.673,.095,.17,2], [.423,.741,.106,.185,0],
  [.555,.694,.138,.27,2], [.636,.704,.092,.20,1]
];

function outline(points) {
  const path = new Path2D();
  points.forEach(([x,y], i) => i ? path.lineTo(x,y) : path.moveTo(x,y));
  path.closePath();
  return path;
}

// Smoothly varying draught and fuel supply between rising sheets of flame.
function fireNoise(t, seed) {
  const knot = n => {
    const value = Math.sin(n * 78.233 + seed * 12.9898) * 43758.5453;
    return value - Math.floor(value);
  };
  const i = Math.floor(t), f = t-i, weight = f*f*(3-2*f);
  return knot(i)*(1-weight) + knot(i+1)*weight;
}

function createFire(canvas) {
  const ctx = canvas.getContext('2d');
  const rearMask = outline(rearSeam), frontMask = outline(frontLog);
  function drawVent(vent, t, power, draft) {
    const [x,y,width,height,index] = vent;
    const sheet = fireSheets[index];
    if (!sheet.complete || !sheet.naturalWidth) return;
    const seed = x*37;
    const feed = fireNoise(t*.9,seed);
    const flicker = fireNoise(t*3.1,seed+10);
    const frame = Math.floor(t*(27+seed%9)+seed*13) % 96;
    const w = width*(.40+.74*Math.sqrt(power))*(.76+.38*feed);
    const h = height*(.055+1.12*power)*(.42+.88*feed+.13*flicker);
    const lean = (draft*.055+(fireNoise(t*1.5,seed+4)-.5)*.048);
    ctx.save();
    ctx.translate(x,y);
    ctx.transform(1,0,-lean,1,0,0);
    if (index === 1 && x > .5) ctx.scale(-1,1);
    ctx.globalAlpha = Math.min(1,(.17+.94*Math.sqrt(power))*(.75+.31*flicker));
    ctx.drawImage(sheet,frame%12*160,Math.floor(frame/12)*240,160,240,-w/2,-h,w,h);
    ctx.restore();
  }
  return (t,power) => {
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.setTransform(canvas.width,0,0,canvas.height,0,0);
    const draft = fireNoise(t*.64,9)-.5;
    ctx.globalCompositeOperation = 'screen';
    backVents.forEach(v => drawVent(v,t,power,draft));
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fill(rearMask);
    ctx.globalCompositeOperation = 'screen';
    frontVents.forEach(v => drawVent(v,t,power,draft));
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fill(frontMask);
  };
}
