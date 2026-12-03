const el = id => document.getElementById(id);
const canvas = el('canvas');
const pitch = 3.6;
let current = 0;
let drag = null;
let tip = null;
const initial = () => ({started:false, sewn:[], color:0});
const states = designs.map(initial);
function spool(i){
 let strands='';for(let y=11;y<=35;y+=2.4)strands+='<path d="M7 '+y+'q12 2 25 -1" stroke="#000" opacity=".28" fill="none"/><path d="M7 '+(y+.85)+'q13 2 25 -1" stroke="#fff" opacity=".45" fill="none" stroke-width=".7"/>';
 return '<svg viewBox="0 0 40 46"><g transform="rotate(-8 20 23)"><path d="M4 5q15 -3 31 0v4l-3 2v24l3 2v4q-16 3 -31 0v-4l3-2V11L4 9Z" fill="#ddbb87" stroke="#96754d"/><rect x="6" y="10" width="27" height="26" rx="3" fill="'+colors[i]+'"/>'+strands+'</g></svg>';
}

// Intersect parallel satin stitches with the visible silhouette, omitting areas
// covered by later pieces (e.g. the fox's muzzle and the mushroom spots).
function planStitches(parts) {
  const ctx = document.createElement('canvas').getContext('2d');
  const shapes = parts.map(part => new Path2D(part.d));
  const steps = [];
  parts.forEach((part, region) => {
    const angle = part.angle * Math.PI / 180;
    const u = {x:-Math.sin(angle), y:Math.cos(angle)};
    const v = {x:u.y, y:-u.x};
    const point = (row,t) => ({x:150+row*v.x+t*u.x, y:150+row*v.y+t*u.y});
    for (let row = -120; row <= 120; row += pitch) {
      let start = null;
      for (let t = -124; t <= 125; t++) {
        const p = point(row,t);
        const inside = ctx.isPointInPath(shapes[region],p.x,p.y) &&
          !shapes.slice(region+1).some(shape => ctx.isPointInPath(shape,p.x,p.y));
        if (inside && start === null) start = t;
        if (!inside && start !== null) {
          if (t-start >= 2) {
            let a = point(row,start-.35), b = point(row,t-.65);
            if (steps.length % 2) [a,b] = [b,a];
            steps.push({a,b,region,color:part.c});
          }
          start = null;
        }
      }
    }
  });
  return steps;
}
const patterns = designs.map((_,i) => {
  const art = artwork(i,'work'+i,false);
  return {art, steps:planStitches(art.parts), preview:artwork(i,'preview'+i).svg};
});
function stitchLine(step, color) {
  const {a,b} = step;
  const line = 'M'+a.x+' '+a.y+' L'+b.x+' '+b.y;
  return '<g class="stitch" clip-path="url(#region'+step.region+')" stroke-linecap="round"><path d="'+line+'" stroke="'+colors[color]+'" stroke-width="3.8"/><path d="'+line+'" stroke="#ffedc7" stroke-opacity=".5" stroke-width=".7" transform="translate(-.7 -.4)"/></g>';
}
function nextStep() {
  return patterns[current].steps[states[current].sewn.length];
}
function resetTip() {
  const {a,b} = nextStep();
  const distance = Math.hypot(a.x-b.x,a.y-b.y);
  // Lift the tip above its exit hole so even tiny satin stitches need a real drag.
  tip = {x:a.x+18*(a.x-b.x)/distance,y:a.y+18*(a.y-b.y)/distance};
}
function xy(p) { return p.x+' '+p.y; }
function drawNeedle() {
  const {a,b} = nextStep();
  const eye = {x:tip.x-23,y:tip.y+24};
  el('needle').setAttribute('transform','translate('+xy(tip)+')');
  el('thread').setAttribute('d','M'+xy(a)+' Q'+(eye.x-8)+' '+(eye.y+12)+' '+xy(eye));
  el('target').classList.toggle('ready',Math.hypot(tip.x-b.x,tip.y-b.y)<=8);
}
function stopDrag() {
  if (!drag) return;
  const id = drag.id;
  drag = null;
  if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
}
function render() {
  stopDrag();
  const s=states[current], design=designs[current], pattern=patterns[current];
  const n=pattern.steps.length, done=s.sewn.length===n;
  const clip=pattern.art.parts.map((p,i)=>'<clipPath id="region'+i+'"><path d="'+p.d+'"/></clipPath>').join('');
  canvas.innerHTML=s.started ? pattern.art.svg+'<defs>'+clip+'</defs>'+s.sewn.map((c,i)=>stitchLine(pattern.steps[i],c)).join('') : pattern.preview;
  const active=s.started&&!done;
  canvas.classList.toggle('active',active);
  canvas.setAttribute('tabindex',active?'0':'-1');
  if(active){
    const {a,b}=nextStep();
    canvas.insertAdjacentHTML('beforeend','<path d="M'+xy(a)+' L'+xy(b)+'" stroke="#89633b" stroke-width="1.2" stroke-dasharray="3 3"/><circle cx="'+a.x+'" cy="'+a.y+'" r="2.3" fill="#68513b"/><path id="thread" fill="none" stroke="'+colors[s.color]+'" stroke-width="2.2"/><g id="target" transform="translate('+xy(b)+')"><circle r="7.4"/><circle r="2.6" fill="#503e29"/></g><g id="needle"><path d="M0 0L-20 25Q-25 31 -27 26Q-28 24 -23 20Z" fill="#c6cbd1" stroke="#534f49" stroke-width="1.1"/><path d="M-21 21l17-17" stroke="white" stroke-width="1"/><path d="m-25 26 4-4" stroke="#665f55" stroke-width="1.7"/><path d="M0 0L-24 25" stroke="transparent" stroke-width="34" stroke-linecap="round"/></g>');
    resetTip();drawNeedle();
  }
  el('title').textContent=design.name;el('en').textContent=design.en;el('num').textContent='Nº 0'+(current+1);el('tag').textContent='样布 · 0'+(current+1);
  el('tone').textContent=colorNames[s.color];el('count').textContent=s.sewn.length+' / '+n+' 针';el('bar').style.width=s.sewn.length/n*100+'%';
  el('stage').textContent=done?'已收针':active?'绣制中':'成品预览';
  el('hint').textContent=done?'最后一针已收好，你的绣品完成了。':active?'按住银针，把针尖拖进金色针孔，变绿后松手。':'挑一卷喜欢的绣线，开始绣制这幅图样。';
  el('action').hidden=active;
  el('action').textContent=done?'重新绣制':'✧　开始刺绣';
  document.querySelectorAll('.spool').forEach((b,i)=>b.setAttribute('aria-pressed',s.color===i));
  document.querySelectorAll('.card').forEach((b,i)=>{b.setAttribute('aria-pressed',i===current);b.lastElementChild.textContent=i===current?'✓':''});
}
function coords(e) {
  return new DOMPoint(e.clientX,e.clientY).matrixTransform(canvas.getScreenCTM().inverse());
}
function moveTip(e) {
  const p=coords(e);
  tip={x:p.x+drag.dx,y:p.y+drag.dy};
  drawNeedle();
}
function drop() {
  const s=states[current], step=nextStep();
  if(Math.hypot(tip.x-step.b.x,tip.y-step.b.y)>8){
    resetTip();drawNeedle();el('hint').textContent='针尖还没穿过孔，再拖一次，等圆环变绿后松手。';return;
  }
  s.sewn.push(s.color);
  const next=nextStep();
  if(next && next.region!==step.region) s.color=next.color;
  render();
}
canvas.onpointerdown=e=>{
  if(drag || e.button!==0 || !e.target.closest('#needle')) return;
  const p=coords(e);
  drag={id:e.pointerId,dx:tip.x-p.x,dy:tip.y-p.y};
  canvas.setPointerCapture(e.pointerId);
  e.preventDefault();
};
canvas.onpointermove=e=>{if(e.pointerId===drag?.id) moveTip(e)};
canvas.onpointerup=e=>{
  if(e.pointerId!==drag?.id) return;
  moveTip(e);stopDrag();drop();
};
function cancel(e) {
  if(e.pointerId!==drag?.id) return;
  stopDrag();resetTip();drawNeedle();
}
canvas.onpointercancel=cancel;
canvas.onlostpointercapture=cancel;
canvas.onkeydown=e=>{
  if(!canvas.classList.contains('active')||drag) return;
  const moves={ArrowLeft:[-3,0],ArrowRight:[3,0],ArrowUp:[0,-3],ArrowDown:[0,3]};
  if(moves[e.key]){
    e.preventDefault();const [dx,dy]=moves[e.key];
    tip={x:Math.max(0,Math.min(300,tip.x+dx)),y:Math.max(0,Math.min(300,tip.y+dy))};drawNeedle();
  }else if(e.key==='Enter'){e.preventDefault();if(!e.repeat) drop()}
};
el('spools').innerHTML=colors.map((c,i)=>'<button class="spool" title="'+colorNames[i]+'" aria-label="'+colorNames[i]+'">'+spool(i)+'</button>').join('');
document.querySelectorAll('.spool').forEach((b,i)=>b.onclick=()=>{states[current].color=i;render()});
el('cards').innerHTML=designs.map((d,i)=>'<button class="card"><svg viewBox="25 35 250 235">'+artwork(i,'t'+i).svg+'</svg><span><b>'+d.name+'</b><em>'+d.en+'</em></span><strong class="tick"></strong></button>').join('');
document.querySelectorAll('.card').forEach((b,i)=>b.onclick=()=>{current=i;render()});
el('action').onclick=()=>{
  if(states[current].started) states[current]=initial();
  else states[current].started=true;
  render();
  if(canvas.classList.contains('active')) canvas.focus({preventScroll:true});
};
render();
