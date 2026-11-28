// All geometry uses the uncropped hearth so flames stay rooted in the wood
// when the phone rotates or switches to fullscreen.
const sources = [[.198,.666],[.395,.682],[.553,.695],[.677,.631],[.797,.641]];
const plates = [0,1,2].map(index=>{
 const image=new Image();image.src='flames-'+index+'.webp';return image;
});
const backFlames=[
 [.249,.649,.162,.346,0,1.9], [.371,.594,.115,.393,1,.8],
 [.470,.555,.141,.345,2,2.4], [.568,.662,.172,.508,0,3.6],
 [.693,.598,.164,.427,1,5.4], [.797,.627,.145,.265,2,1.4]
];
const frontFlames=[
 [.206,.679,.092,.156,1,4.1], [.424,.704,.125,.288,2,1.2],
 [.55,.698,.102,.247,1,2.5], [.718,.651,.129,.216,0,5.1]
];
const logEdge=[[0,.84],[.06,.775],[.09,.694],[.155,.657],[.198,.668],[.226,.62],[.294,.583],[.36,.559],[.455,.506],[.53,.49],[.55,.52],[.562,.635],[.584,.65],[.607,.546],[.625,.521],[.72,.545],[.826,.587],[.916,.659],[.972,.718],[1,.785],[1,1],[0,1]];
function createFire(canvas){
 const ctx=canvas.getContext('2d',{alpha:true});const silhouette=new Path2D();
 logEdge.forEach(([x,y],i)=>i?silhouette.lineTo(x,y):silhouette.moveTo(x,y));silhouette.closePath();
 function plume(s,t,p){
  const [x,y,width,height,plate,seed]=s,img=plates[plate];
  if(!img.complete||!img.naturalWidth)return;
  const frame=Math.floor(t*(23+seed*1.8)+seed*13)%48;
  const sw=img.naturalWidth/8,sh=img.naturalHeight/6;
  const swaying=Math.sin(t*2.3+seed)*.004+Math.sin(t*3.8-seed)*.002;
  const w=width*(.45+.72*Math.sqrt(p))*(1+.073*Math.sin(t*2.1+seed));
  const h=height*(.10+1.04*p)*(.99+.11*Math.sin(t*2.7+seed*4)+.055*Math.cos(t*4.6-seed));
  ctx.save();ctx.translate(x,y);ctx.transform(1,0,-swaying/Math.max(h,.01),1,0,0);
  ctx.globalAlpha=Math.min(1,.36+.78*p+.11*Math.sin(t*5.1+seed));
  if(seed>3)ctx.scale(-1,1);
  ctx.drawImage(img,frame%8*sw,Math.floor(frame/8)*sh,sw,sh,-w/2,-h,w,h);ctx.restore();
 }
 return (t,p)=>{
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.setTransform(canvas.width,0,0,canvas.height,0,0);ctx.globalCompositeOperation='screen';
  backFlames.forEach(s=>plume(s,t,p));
  ctx.globalCompositeOperation='destination-out';ctx.fill(silhouette);
  ctx.globalCompositeOperation='screen';frontFlames.forEach(s=>plume(s,t,p));
 };
}
