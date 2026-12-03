const colors=['#bf5735','#dcaa49','#64774d','#326465','#eee0bf','#403c36'];
const colorNames=['柿子橙','麦穗金','苔藓绿','松针青','奶油白','炭灰'];
const designs=[{name:'林间小狐',en:'Woodland Fox'},{name:'野生蘑菇',en:'Forest Mushrooms'},{name:'盛夏花束',en:'Summer Bouquet'}];
const leaf='M0 0 Q-8 -10 -2 -22 Q8 -13 0 0Z';
function artwork(type,mode='preview',sewn=[],uid='a'){
 let defs='',base='',parts=[],seq=0;
 function satin(d,c,angle,transform='',part=false,point=null){
  let n=parts.length, done=!part||mode==='preview'||n<sewn.length;
  let color=part&&mode!=='preview'&&n<sewn.length?colors[sewn[n]]:colors[c];
  let id=uid+(seq++), fill=done?'url(#p'+id+')':'#e8dfc9';
  defs+='<pattern id="p'+id+'" width="4.1" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate('+angle+')"><rect width="5" height="8" fill="'+color+'"/><path d="M.45 -1 Q1 2 .5 8" fill="none" stroke="#231a12" opacity=".32" stroke-width=".95"/><path d="M1.55 -1 Q2.2 3 1.6 8" fill="none" stroke="#fff3d1" opacity=".45" stroke-width=".8"/><path d="m2.5 5 1 -2" stroke="#fff" opacity=".22" stroke-width=".7"/></pattern>';
  let s='<path transform="'+transform+'" d="'+d+'" fill="'+fill+'" stroke="'+(done?color:'#a99f89')+'" stroke-width="'+(done?1.8:1.4)+'" '+(done?'':'stroke-dasharray="4 3"')+' stroke-linejoin="round"/>';
  if(part)parts.push({s,point,c});else base+=s;
 }
 function stem(d){base+='<path d="'+d+'" fill="none" stroke="#596849" stroke-width="3" stroke-linecap="round"/><path d="'+d+'" fill="none" stroke="#c5c39b" stroke-width="1" stroke-dasharray="5 3"/>'}
 function foliage(){
 for(let side of [-1,1]){
 base+='<g transform="translate(150 0) scale('+side+' 1) translate(-150 0)">';
 stem('M137 244 Q61 235 46 144 M88 219 Q57 208 40 183 M60 182 Q74 156 65 133');
 [[47,155,-27],[52,173,-70],[53,173,27],[64,194,-59],[68,203,30],[81,214,-68],[86,219,32],[104,231,-63],[117,237,38],[97,228,28],[59,195,-73],[46,188,-28]].forEach(([x,y,r],i)=>satin(leaf,i%4===1?1:2,34,'translate('+x+' '+y+') rotate('+r+') scale(.78)'));
 for(let [x,y,r] of [[46,142,-15],[65,134,9],[39,180,-30]]){for(let k=0;k<5;k++)satin('M0 0 Q-6 -4 -4 -10 Q0 -14 3 -8 Q5 -3 0 0Z',x===65?0:1,25,'translate('+x+' '+y+') rotate('+(r+k*72)+') scale(.67)');base+='<circle cx="'+x+'" cy="'+y+'" r="2.4" fill="#75582e"/>'}
 base+='</g>';}
 }
 foliage();
 const p=(d,c,a,pt)=>satin(d,c,a,'',true,pt);
 if(type===0){
 p('M139 125 Q164 113 182 134 Q204 159 194 187 Q188 212 157 216 Q126 216 118 196 Q109 174 139 125Z',0,-28,[157,162]);
 p('M140 135 Q152 146 140 166 Q132 184 139 201 L127 208 Q115 191 119 169 Q118 150 140 135Z',4,25,[132,163]);
 p('M105 113 Q99 94 107 64 Q125 77 132 93 Q146 85 159 88 Q170 71 185 65 Q185 91 173 111 Q176 130 156 143 Q146 153 133 158 Q121 147 105 145 L93 139 L101 133 L93 130Z',0,42,[139,116]);
 p('M107 86 L109 73 Q122 84 124 93Z M163 91 Q172 80 180 74 L176 94Z',5,-20,[114,86]);
 p('M95 128 Q118 121 136 143 Q149 122 174 112 Q172 133 156 144 L134 157 Q116 146 102 144 L108 140Z',4,58,[146,140]);
 p('M109 121 Q117 127 124 120 Q118 131 109 123Z M148 117 Q156 121 162 112 Q159 123 150 122Z M128 144 Q134 140 139 143 Q138 149 134 150Z',5,45,[134,145]);
 p('M192 149 Q218 143 218 112 Q238 143 222 180 Q216 204 187 215 Q151 232 113 215 Q105 210 95 210 Q109 192 128 190 Q148 186 163 179 Q184 170 192 149Z',0,65,[196,181]);
 p('M95 210 Q107 192 129 190 L124 198 L139 194 L132 202 L143 201 Q135 215 151 222 Q126 221 112 215Z',4,63,[119,206]);
 }else if(type===1){
 p('M138 142 Q148 166 135 196 Q133 210 149 211 Q173 212 169 197 L163 140Z',4,8,[151,176]);
 p('M90 142 Q105 93 138 78 Q170 62 206 126 Q214 138 204 143 Q145 153 90 142Z',0,20,[155,115]);
 p('M96 143 Q139 136 205 138 Q185 159 141 155 Q113 156 96 143Z',1,27,[150,148]);
 p('M123 107q-7 -7 2 -12q13 -5 12 4q-1 7 -14 8Z M157 94q-5 -7 2 -9q9 -1 9 6q-3 5 -11 3Z M173 123q-4 -9 7 -9q11 1 8 8q-7 5 -15 1Z',4,44,[129,102]);
 p('M106 179 L114 179 L120 211 Q112 219 104 209Z',4,8,[111,196]);
 p('M85 182 Q83 171 98 156 Q111 146 125 166 L132 180 Q110 188 85 182Z',1,-25,[110,172]);
 }else{
 stem('M144 221 Q139 168 115 121 M145 222 Q154 148 177 101 M145 222 Q169 185 182 160');
 [[135,180,-48],[151,181,42],[137,193,-54]].slice(0,3).forEach(([x,y,r])=>satin(leaf,2,22,'translate('+x+' '+y+') rotate('+r+') scale(1.3)'));
 for(const [x,y,r,c] of [[114,116,1.09,0],[174,99,.88,1],[183,157,.78,4]]){
 let d='';for(let k=0;k<8;k++){let a=k*Math.PI/4;const pt=(u,v)=>[x+(u*Math.cos(a)-v*Math.sin(a))*r,y+(u*Math.sin(a)+v*Math.cos(a))*r].join(' ');d+='M'+pt(0,0)+' Q'+pt(-16,-14)+' '+pt(-6,-24)+' Q'+pt(9,-32)+' '+pt(9,-17)+' Q'+pt(8,-7)+' '+pt(0,0)+'Z '}
 p(d,c,36,[x,y-18*r]);p('M'+(x-7)+' '+y+'a7 7 0 1 0 14 0a7 7 0 1 0 -14 0',c===1?5:1,78,[x,y]);}
 }
 let marker='';if(mode==='play'&&sewn.length<parts.length){let [x,y]=parts[sewn.length].point;marker='<g class="target" transform="translate('+x+' '+y+')"><circle r="13" fill="transparent"/><circle r="8" fill="#fbf7e8" stroke="#8c462e" stroke-width="1.5"/><circle r="3" fill="#a14b32"/></g>'}
 return {svg:'<defs>'+defs+'</defs>'+base+parts.map(o=>o.s).join('')+marker,parts};
}
