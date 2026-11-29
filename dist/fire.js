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
  ruins: {
    image: 'courtyard.webp', sound: 'courtyard-fire.mp3',
    rear: [[.315,.666,.105,.225,2],[.39,.659,.13,.31,0],[.467,.651,.15,.37,1],[.529,.639,.14,.33,2],[.597,.652,.125,.30,0],[.674,.672,.103,.215,1]],
    rearMask: outline([[.25,.71],[.275,.627],[.318,.636],[.37,.642],[.45,.637],[.452,.611],[.492,.63],[.51,.634],[.51,.615],[.543,.597],[.586,.623],[.634,.645],[.683,.646],[.732,.664],[.755,.704],[.79,.755],[.79,1],[.25,1]]),
    front: [[.355,.704,.075,.155,2],[.43,.732,.085,.18,0],[.497,.71,.102,.205,1],[.569,.708,.082,.16,2],[.65,.724,.074,.14,0]],
    frontMask: outline([[.506,.622],[.537,.597],[.551,.599],[.698,.712],[.695,.738],[.668,.759],[.648,.752],[.528,.655]]),
    embers: [[.297,.683,.029],[.368,.666,.042],[.451,.663,.035],[.474,.741,.042],[.535,.761,.04],[.572,.708,.045],[.647,.673,.032],[.708,.726,.036]],
    sources: [[.315,.666],[.394,.657],[.468,.657],[.501,.709],[.568,.698],[.62,.665],[.682,.694]],
    logBed: { x: 51, y: 69, angle: -8 },
    logs: [
      { image: 'timber-offcut.webp', description: 'a salvaged timber offcut', width: 31 },
      { image: 'pallet-slat.webp', description: 'a weathered pallet slat', width: 35 },
      { image: 'crate-splinter.webp', description: 'a split crate board', width: 29 }
    ]
  },
  chateau: {
    image: 'chateau.webp', sound: 'chateau-fire.mp3?v=winter-2',
    rear: [[.307,.645,.13,.34,2],[.382,.596,.15,.41,0],[.443,.594,.17,.46,1],[.509,.586,.17,.43,2],[.576,.565,.15,.40,0],[.641,.602,.14,.35,1],[.704,.65,.11,.26,2]],
    rearMask: outline([[.22,.70],[.30,.65],[.387,.484],[.429,.501],[.438,.515],[.452,.485],[.506,.52],[.583,.46],[.60,.472],[.614,.50],[.636,.498],[.695,.575],[.773,.646],[.785,.69],[.785,1],[.22,1]]),
    front: [[.348,.666,.08,.17,1],[.442,.615,.10,.21,0],[.504,.686,.09,.16,2],[.576,.597,.10,.19,1],[.652,.663,.075,.14,0]],
    frontMask: outline([[.278,.684],[.287,.663],[.437,.611],[.54,.565],[.553,.582],[.557,.644],[.42,.687],[.322,.712],[.277,.69]]),
    embers: [[.261,.657,.030],[.443,.586,.039],[.454,.703,.052],[.527,.697,.044],[.577,.577,.033],[.591,.692,.036],[.682,.685,.041]],
    sources: [[.309,.644],[.391,.597],[.455,.576],[.502,.673],[.576,.572],[.641,.622],[.702,.668]],
    logBed: { x: 50, y: 64, angle: -10 },
    logs: [
      { image: 'pine-log.webp', description: 'a split pine log', width: 35 },
      { image: 'pine-knot.webp', description: 'a knotty pine billet', width: 29 },
      { image: 'birch-split.webp', description: 'a pale birch split', width: 32 }
    ]
  },
  beach: {
    image: 'beach.webp',
    rear: [[.32,.685,.10,.22,0],[.39,.636,.13,.32,1],[.46,.637,.16,.39,2],[.52,.632,.15,.36,0],[.59,.65,.14,.31,1],[.66,.683,.10,.22,2]],
    rearMask: outline([[.18,.74],[.23,.69],[.315,.648],[.41,.636],[.397,.566],[.393,.501],[.402,.493],[.482,.568],[.527,.599],[.585,.555],[.634,.528],[.642,.54],[.627,.576],[.567,.622],[.69,.66],[.788,.708],[.83,.795],[.83,1],[.18,1]]),
    front: [[.335,.716,.08,.16,0],[.416,.729,.10,.19,2],[.506,.739,.12,.24,1],[.57,.724,.09,.17,0],[.646,.745,.08,.14,2]],
    frontMask: outline([[.253,.794],[.276,.755],[.40,.683],[.465,.651],[.533,.594],[.632,.53],[.64,.542],[.628,.57],[.555,.64],[.51,.68],[.436,.71],[.328,.787],[.268,.812]]),
    embers: [[.30,.706,.035],[.408,.632,.04],[.467,.758,.045],[.512,.72,.048],[.569,.717,.035],[.629,.763,.032]],
    sources: [[.318,.694],[.395,.644],[.455,.693],[.504,.721],[.566,.688],[.642,.712]],
    logBed: { x: 50, y: 69, angle: -11 },
    logs: [
      { image: 'driftwood-fork.webp', description: 'a forked driftwood branch', width: 37 },
      { image: 'driftwood-knot.webp', description: 'a knotty piece of driftwood', width: 32 },
      { image: 'driftwood-cedar.webp', description: 'a salt-worn cedar split', width: 29 }
    ]
  },
  alley: {
    image: 'alley.webp',
    rear: [[.31,.615,.102,.29,0],[.383,.606,.13,.37,2],[.461,.603,.14,.36,1],[.535,.614,.133,.34,0],[.608,.61,.12,.30,2],[.674,.586,.09,.24,1]],
    rearMask: outline([[.17,.57],[.215,.565],[.233,.534],[.267,.479],[.285,.487],[.373,.601],[.406,.593],[.422,.524],[.447,.498],[.516,.596],[.574,.616],[.659,.476],[.716,.481],[.687,.598],[.80,.558],[.80,1],[.17,1]]),
    front: [[.365,.638,.075,.145,1],[.451,.636,.085,.17,0],[.551,.64,.078,.16,2]],
    embers: [[.367,.611,.032],[.415,.616,.029],[.475,.638,.044],[.523,.62,.029],[.57,.636,.033]],
    sources: [[.33,.60],[.397,.595],[.462,.615],[.506,.622],[.568,.616],[.637,.58]],
    logBed: { x: 49, y: 60, angle: -7 },
    logs: [
      { image: 'pallet-slat.webp', description: 'a splintered pallet slat', width: 32 },
      { image: 'timber-offcut.webp', description: 'a weathered timber offcut', width: 25 },
      { image: 'crate-splinter.webp', description: 'a split crate board', width: 28 }
    ]
  },
  chiminea: {
    image: 'chiminea.webp',
    rear: [[.335,.646,.096,.25,0],[.416,.653,.12,.36,2],[.49,.651,.14,.35,1],[.557,.676,.13,.30,0],[.643,.661,.10,.26,2]],
    rearMask: outline([[.21,.74],[.29,.695],[.30,.61],[.355,.614],[.42,.62],[.51,.638],[.555,.649],[.68,.626],[.704,.637],[.73,.76],[.79,.80],[.79,1],[.21,1]]),
    front: [[.362,.73,.072,.15,1],[.47,.726,.085,.20,2],[.575,.715,.09,.17,0]],
    embers: [[.32,.758,.028],[.41,.744,.041],[.504,.722,.045],[.603,.75,.04],[.691,.734,.03]],
    sources: [[.33,.68],[.415,.65],[.492,.70],[.544,.66],[.64,.69]],
    logBed: { x: 49, y: 72, angle: -5 },
    logs: [
      { image: 'orchard-split.webp', description: 'a short orchard hardwood split', width: 27 },
      { image: 'apple-branch.webp', description: 'an applewood branch', width: 24 },
      { image: 'cherry-split.webp', description: 'a cherrywood split', width: 25 }
    ]
  },
  cabin: {
    image: 'cabin.webp',
    rear: [[.332,.618,.10,.24,0],[.402,.598,.115,.28,2],[.491,.587,.122,.27,1],[.563,.64,.145,.29,0],[.647,.635,.11,.26,2],[.696,.627,.076,.19,0]],
    rearMask: outline([[.22,.69],[.27,.647],[.32,.637],[.371,.604],[.418,.58],[.465,.556],[.506,.548],[.528,.601],[.554,.612],[.625,.618],[.683,.612],[.747,.599],[.762,.664],[.78,.70],[.78,1],[.22,1]]),
    front: [[.365,.656,.071,.12,0],[.448,.65,.075,.17,1],[.568,.659,.08,.12,2]],
    embers: [[.33,.678,.024],[.405,.667,.045],[.49,.646,.03],[.572,.661,.035],[.648,.659,.026]],
    sources: [[.345,.635],[.439,.61],[.507,.627],[.553,.626],[.646,.633]],
    logBed: { x: 50, y: 64, angle: -6 },
    logs: [
      { image: 'birch-stick.webp', description: 'a white birch billet', width: 26 },
      { image: 'birch-split.webp', description: 'a split birch wedge', width: 28 },
      { image: 'birch-round.webp', description: 'a birch round', width: 20 }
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
