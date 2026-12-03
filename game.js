const el=id=>document.getElementById(id);
let current=0;
const initial=()=>({started:false,sewn:[],color:0,up:false});
const states=designs.map(initial);
function spool(i){
 let strands='';for(let y=11;y<=35;y+=2.4)strands+='<path d="M7 '+y+'q12 2 25 -1" stroke="#000" opacity=".28" fill="none"/><path d="M7 '+(y+.85)+'q13 2 25 -1" stroke="#fff" opacity=".45" fill="none" stroke-width=".7"/>';
 return '<svg viewBox="0 0 40 46"><g transform="rotate(-8 20 23)"><path d="M4 5q15 -3 31 0v4l-3 2v24l3 2v4q-16 3 -31 0v-4l3-2V11L4 9Z" fill="#ddbb87" stroke="#96754d"/><rect x="6" y="10" width="27" height="26" rx="3" fill="'+colors[i]+'"/>'+strands+'</g></svg>';
}
function render(){
 const s=states[current], design=designs[current],art=artwork(current,s.started?'play':'preview',s.sewn,'main'),n=art.parts.length,done=s.sewn.length===n;
 el('canvas').innerHTML=art.svg;el('title').textContent=design.name;el('en').textContent=design.en;el('num').textContent='Nº 0'+(current+1);el('tag').textContent='样布 · 0'+(current+1);
 el('tone').textContent=colorNames[s.color];el('count').textContent=s.sewn.length+' / '+n+' 绣区';el('bar').style.width=s.sewn.length/n*100+'%';
 el('stage').textContent=done?'已收针':s.started?'绣制中':'成品预览';
 el('hint').textContent=done?'最后一针已收好，你的绣品完成了。':!s.started?'挑一卷喜欢的绣线，开始绣制这幅图样。':s.up?'绣线已穿出，点亮着的针孔收针。':'点击亮着的针孔起针，可自由更换线色。';
 el('action').textContent=done?'重新绣制':!s.started?'✧　开始刺绣':s.up?'收针':'起针';
 document.querySelectorAll('.spool').forEach((b,i)=>b.setAttribute('aria-pressed',s.color===i));
 document.querySelectorAll('.card').forEach((b,i)=>{b.setAttribute('aria-pressed',i===current);b.lastElementChild.textContent=i===current?'✓':''});
 const marker=el('canvas').querySelector('.target');
 if(marker){let [x,y]=art.parts[s.sewn.length].point;
 if(s.up){let ox=x+10,oy=y-7;marker.setAttribute('transform','translate('+ox+' '+oy+')');marker.insertAdjacentHTML('afterbegin','<path d="M-10 7Q-20 -14 0 0" fill="none" stroke="'+colors[s.color]+'" stroke-width="2"/>')}
 marker.setAttribute('aria-label',s.up?'收针':'起针');marker.setAttribute('role','button');marker.setAttribute('tabindex','0');marker.onclick=advance;marker.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();advance();el('canvas').querySelector('.target')?.focus()}}}
}
function advance(){
 let s=states[current],parts=artwork(current,'preview',[],'guide').parts;
 if(s.sewn.length===parts.length){states[current]=initial();render();return}
 if(!s.started)s.started=true;
 else if(!s.up)s.up=true;
 else{s.sewn.push(s.color);s.up=false;if(s.sewn.length<parts.length)s.color=parts[s.sewn.length].c}
 render();
}
el('spools').innerHTML=colors.map((c,i)=>'<button class="spool" title="'+colorNames[i]+'" aria-label="'+colorNames[i]+'">'+spool(i)+'</button>').join('');
document.querySelectorAll('.spool').forEach((b,i)=>b.onclick=()=>{states[current].color=i;render()});
el('cards').innerHTML=designs.map((d,i)=>'<button class="card"><svg viewBox="25 35 250 235">'+artwork(i,'preview',[],'t'+i).svg+'</svg><span><b>'+d.name+'</b><em>'+d.en+'</em></span><strong class="tick"></strong></button>').join('');
document.querySelectorAll('.card').forEach((b,i)=>b.onclick=()=>{current=i;render()});
el('action').onclick=advance;render();
