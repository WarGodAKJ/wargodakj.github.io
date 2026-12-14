// Orthographic sketch in body coordinates (mm). The joints and contact
// points follow the same servo commands as the numerical readout.
const rad = Math.PI/180;
const project = (x,y,z) => [317-1.19*x+.64*y,156+.185*x+.344*y-1.14*z];
const point = p=>p.map(n=>n.toFixed(2)).join(',');
const line = (a,b,color,width)=>'<path d="M'+point(a)+' L'+point(b)+'" stroke="'+color+'" stroke-width="'+width+'"/>';
const polygon = (points,fill,stroke='#889198') =>
  '<polygon points="'+points.map(point).join(' ')+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.5"/>';
const part = (x,y,z,w,d,h,top,face,end)=>{
  const a=project(x,y,z), b=project(x-w,y,z), c=project(x-w,y-d,z), e=project(x,y-d,z);
  const f=project(x,y,z-h),g=project(x-w,y,z-h),i=project(x,y-d,z-h);
  return polygon([a,b,g,f],face)+polygon([a,e,i,f],end)+polygon([a,b,c,e],top);
};
const wire = (d,color,width=3)=>'<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+width+'"/>';
const blue='#175398',white='#fffefa',dark='#252e35',steel='#c3cbd1';
function frame(){
  let body=part(164,66,6,328,132,14,white,steel,'#aebbc7');
  for (const x of [157,-102]){
    body+=part(x,72,32,55,144,38,'#46505b',dark,blue);
    for(const y of [75,-43]) body+=part(x+2,y,35,60,32,11,white,'#dee4e6',steel);
  }
  for(const y of [70,-58]) body+=part(112,y,25,224,12,26,white,'#eef1f2',steel);
  for(const x of [104,-88]) body+=part(x,70,30,16,140,15,white,'#e0e4e5',steel);
  body+=part(58,42,32,111,79,9,'#25697b','#174961','#1b5062');
  body+=part(48,32,41,85,24,9,dark,'#151721','#333941');
  for(let i=0;i<14;i++) body+=line(project(45-6*i,34,42),project(45-6*i,34,36),'#e9b467',2.8);
  body+=part(22,-7,40,40,23,8,dark,'#222932','#333941');
  body+=wire('M131 165 C156 59 227 200 300 125 M314 129 Q320 13 412 120 T510 123',dark,4);
  body+=wire('M131 161 C154 51 227 195 296 122 M310 123 Q319 7 408 117 T513 119','#bb3722');
  body+=wire('M211 177 C265 51 271 189 331 113 S416 190 481 127',blue);
  body+=wire('M337 111 C246 -10 230 126 344 130 S441 12 367 109','#bc452a');
  body+=wire('M312 137 C236 55 349 40 366 118 M328 121 Q331 54 396 88','#34545e');
  body+=wire('M322 132 Q284 190 283 223 T340 196 L363 124',dark,6);
  body+=wire('M327 133 Q290 190 289 225 T345 197 L368 124','#bd3b1d',4);
  return body;
}

function joints(key,commands){
  const side=key[1]==='l'?1:-1;
  const x=key[0]==='f'?142.5:-142.5;
  const hip=(90-commands[0])*side*1.5*rad;
  const thigh=(commands[1]-90)*side*1.5*rad;
  const shin=thigh+((commands[2]-90)*side*1.5-10)*rad;
  const link=(back,down)=>project(x-back,side*(67.5+37*Math.cos(hip)+down*Math.sin(hip)),37*Math.sin(hip)-down*Math.cos(hip));
  const dx=105*Math.sin(thigh),dy=105*Math.cos(thigh);
  return [project(x,side*67.5,0),link(0,0),link(dx,dy),link(dx+140*Math.sin(shin),dy+140*Math.cos(shin))];
}
const shift=([x,y],dx,dy)=>[x+dx,y+dy];
function leg([hip,a,b,c],amount){
  const color=Math.abs(amount)<.05?'#56636e':amount>0?'#b84718':'#00766a';
  const pin=([x,y],r)=>`<g transform="translate(${x},${y})">
    <circle r="${r}" fill="#fbfbf9" stroke="#7d8992" stroke-width="2"/>
    <circle r="${r*.64}" fill="${dark}"/><circle r="4" fill="#dbbc8a"/>
    <path d="M-2 0h4" stroke="#584537" stroke-width="2"/></g>`;
  return line(hip,a,dark,44)+line(hip,a,blue,38)+
    line(b,c,'#193a60',23)+line(b,c,blue,19)+line(shift(b,-4,0),shift(c,-4,0),'#3a7bc0',4)+
    line(a,b,'#7d8992',38)+line(a,b,steel,35)+line(shift(a,4,-1),shift(b,4,-1),white,27)+
    line(shift(a,0,5),shift(b,0,-5),'#dfe5e8',10)+
    pin(a,20)+pin(b,16)+
    `<ellipse cx="${c[0]}" cy="${c[1]}" rx="17" ry="10" fill="${dark}"/>
     <ellipse cx="${c[0]}" cy="${c[1]-4}" rx="14" ry="8" fill="${color}" stroke="white" stroke-width="2"/>
     <circle class="selection" cx="${a[0]}" cy="${a[1]}" r="26" fill="none" stroke="${color}" stroke-width="4"/>`;
}

export function createSpotScene(){
  return `<svg class="mechanism" viewBox="0 0 704 540" role="img" aria-label="SpotMicro with white thighs and blue lower legs. A ring marks the selected leg." stroke-linecap="round" stroke-linejoin="round">
    <g data-ground></g>
    <g data-drawn-leg="rr"></g><g data-drawn-leg="fr"></g>
    <g>${frame()}</g>
    <g data-drawn-leg="rl"></g><g data-drawn-leg="fl"></g>
    <path d="M101 225l-49 8 9-12m-9 12 13 8" fill="none" stroke="#52595e" stroke-width="2"/>
    <text x="37" y="267" font-size="22" fill="#353c41">Front</text>
  </svg>`;
}

export function drawSpotModel(svg,states){
  const contacts=[];
  for(const key of ['fr','rr','rl','fl']){
    const {commands,shift:amount}=states[key];
    const joint=joints(key,commands);
    svg.querySelector('[data-drawn-leg="'+key+'"]').innerHTML=leg(joint,amount);
    contacts.push(joint[3]);
  }
  const slab=contacts.map((p,i)=>shift(p,[-50,14,50,-14][i],[-7,-16,7,16][i]));
  const shadows=contacts.map(([x,y])=>`<ellipse cx="${x}" cy="${y+4}" rx="31" ry="11" fill="#334258" opacity=".14"/>`).join('');
  svg.querySelector('[data-ground]').innerHTML=polygon(slab.map(p=>shift(p,0,8)),'#a7b1bc')+polygon(slab,'#d6dde1')+shadows;
}