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

// Normalized coordinates refer to each background photograph.
const sceneArt = {
  oak: {
    image: 'hearth.webp', rear: backVents, front: frontVents,
    rearMask: outline(rearSeam), frontMask: outline(frontLog),
    embers: [[.337,.847,.061],[.402,.807,.045],[.530,.863,.048],[.718,.852,.07],[.572,.666,.045],[.429,.705,.04],[.244,.696,.045],[.217,.876,.045]],
    sources: [[.25,.69],[.39,.72],[.46,.81],[.55,.69],[.61,.76],[.72,.65]],
    logBed: { x: 51, y: 71, angle: -6 },
    logs: [
      { image: 'log.webp', description: 'an oak log', width: 39 },
      { image: 'oak-round.webp', description: 'a bark-covered oak round', width: 30 },
      { image: 'oak-wedge.webp', description: 'a split oak wedge', width: 34 }
    ]
  },
  pine: {
    image: 'pine.webp',
    rear: [[.365,.71,.105,.22,0],[.425,.69,.14,.33,2],[.50,.675,.155,.37,1],[.56,.686,.14,.29,0],[.616,.701,.11,.22,2]],
    // The upper edge of the crossed wood hides the base of the rear flames.
    rearMask: outline([[0,.78],[.285,.75],[.42,.67],[.413,.603],[.45,.628],[.558,.576],[.576,.585],[.498,.659],[.65,.681],[.677,.726],[1,.79],[1,1],[0,1]]),
    front: [[.37,.748,.08,.14,0],[.466,.754,.095,.19,1],[.53,.766,.08,.13,2],[.592,.785,.065,.115,0]],
    frontMask: outline([[.319,.792],[.405,.69],[.557,.58],[.576,.585],[.568,.614],[.387,.798]]),
    embers: [[.342,.767,.033],[.455,.756,.031],[.502,.762,.043],[.552,.78,.031],[.597,.814,.026]],
    sources: [[.36,.742],[.42,.702],[.49,.747],[.54,.725],[.61,.76]],
    logBed: { x: 49, y: 71, angle: -24 },
    logs: [
      { image: 'pine-log.webp', description: 'a split pine log', width: 30 },
      { image: 'pine-branch.webp', description: 'a pine branch', width: 28 },
      { image: 'pine-knot.webp', description: 'a knotty pine split', width: 24 }
    ]
  },
  banked: {
    image: 'banked.webp',
    rear: [[.231,.626,.07,.18,0],[.454,.67,.10,.23,1],[.51,.615,.065,.21,2],[.61,.72,.074,.16,2],[.774,.655,.058,.14,0]],
    front: [], embers: [[.12,.667,.04],[.30,.827,.034],[.431,.759,.04],[.49,.654,.064],[.557,.709,.05],[.678,.793,.038],[.813,.732,.038]],
    sources: [[.23,.63],[.43,.72],[.5,.65],[.61,.71],[.77,.66]],
    logBed: { x: 52, y: 73, angle: 4 },
    logs: [
      { image: 'banked-log.webp', description: 'a charred log', width: 22 },
      { image: 'banked-chunk.webp', description: 'a chunk of charred hardwood', width: 16 },
      { image: 'banked-ash.webp', description: 'an ash-covered stick', width: 24 }
    ]
  }
};

function createFire(canvas) {
  const ctx = canvas.getContext('2d');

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
  return (t,power,art) => {
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.setTransform(canvas.width,0,0,canvas.height,0,0);
    const draft = fireNoise(t*.64,9)-.5;
    ctx.globalCompositeOperation = 'screen';
    art.rear.forEach(v => drawVent(v,t,power,draft));
    ctx.globalCompositeOperation = 'destination-out';
    if (art.rearMask) ctx.fill(art.rearMask);
    ctx.globalCompositeOperation = 'screen';
    art.front.forEach(v => drawVent(v,t,power,draft));
    ctx.globalCompositeOperation = 'destination-out';
    if (art.frontMask) ctx.fill(art.frontMask);
  };
}
