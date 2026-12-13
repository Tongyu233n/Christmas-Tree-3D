// 所有远景都在本地绘制。固定随机种子让同尺寸、同一机位的雪景保持稳定。
export function randomSource(seed) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
}
const TAU = Math.PI * 2;

export function paintWinter(canvas, w, h, dpr, mobile, baseY, centerX) {
  const rand = randomSource(9278);
  canvas.width = Math.round(w*dpr);
  canvas.height = Math.round(h*dpr);
  const c = canvas.getContext('2d',{willReadFrequently:true});
  c.setTransform(dpr,0,0,dpr,0,0);
  const unit = Math.min(h, w*1.4);
  const horizon = baseY - unit * .145;
  function gradient(y1,y2,stops) {
    const g=c.createLinearGradient(0,y1,0,y2);
    for (const [offset,color] of stops) g.addColorStop(offset,color);
    return g;
  }
  function glow(x,y,rx,ry,color,opacity=1) {
    c.save(); c.translate(x,y); c.scale(rx,ry); c.globalAlpha*=opacity;
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);g.addColorStop(1,color+'00');
    c.fillStyle=g; c.fillRect(-1,-1,2,2);c.restore();
  }
  function dot(x,y,r,color) {
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
  }
  function poly(color,...p) {
    c.fillStyle=color;c.beginPath();c.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
    c.closePath();c.fill();
  }
  function rect(color,...p) { c.fillStyle=color;c.fillRect(...p) }
  const moonX=w*(mobile?.85:.815), moonY=h*(mobile?.17:.244), moonR=unit*(mobile?.035:.038);
  rect(gradient(0,horizon,[[0,'#03091a'],[.39,'#091a34'],[.74,'#163151'],[1,'#486388']]),0,0,w,h);
  glow(centerX,horizon*.85,w*.43,h*.56,'#4c89af',.39);
  glow(moonX,moonY,unit*.46,unit*.43,'#367bc2',.18);
  // Sparse pinpricks, gold scintillation and four-point diffraction spikes.
  for(let i=0;i<w*h/1420;i++){
    const x=rand()*w,y=rand()*horizon,r=(.25+rand()**4*1.2);
    if(Math.hypot(x-moonX,y-moonY)<moonR*1.4)continue;
    const color=rand()<.19?'#ffe4ac':'#cbe6ff';
    c.globalAlpha=.24+rand()*.72;
    if(r>1.04)glow(x,y,r*5,r*5,color,.32);
    dot(x,y,r*.84,color);
    if(r>1.38 || rand()<.018) {
      const a=rand()*4+2;
      poly('#ffebbc',x,y-a*1.37,x+.59,y-.62,x+a,y,x+.59,y+.62,x,y+a*1.37,x-.59,y+.62,x-a,y,x-.59,y-.62);
    }
  }
  c.globalAlpha=1;
  glow(moonX,moonY,moonR*4.8,moonR*4.8,'#b5d8ff',.125);
  glow(moonX,moonY,moonR*1.82,moonR*1.82,'#ffde9c',.20);
  c.save();c.translate(moonX,moonY);c.scale(moonR,moonR);c.rotate(-.35);
  c.shadowColor='#ffe8b7';c.shadowBlur=moonR*.48;
  c.fillStyle='#ffedc3';c.beginPath();c.arc(0,0,1,.43,Math.PI*1.52);
  c.bezierCurveTo(-.37,-.19,.23,.45,Math.cos(.43),Math.sin(.43));c.fill();c.restore();
  // Mountain ridges with lit facets.
  for(let k=0;k<3;k++){
    let y=horizon-unit*(.14-.04*k);
    const path=[0,h];
    for(let x=0;x<=w+12;x+=6){
      const n=Math.sin(x/unit*12+k*2)*.031+Math.sin(x/unit*39+k*3.9)*.012+Math.sin(x/unit*96)*.004;
      path.push(x,y+unit*(n+rand()*.005));
    }
    poly(['#203858','#182f4d','#122a47'][k],...path,w+12,h);
  }
  glow(w*.79,horizon-.085*unit,.37*w,unit*.20,'#7494bb',.22);
  function pine(x,y,height,tone,snow,detail=false){
    c.save();c.translate(x,y);c.scale(height,height);
    rect(tone,-.012,-.99,.024,1.015);
    const layers=detail?15:9;
    const spread=.14+rand()*.115;
    for(let j=0;j<layers;j++){
      const f=(j+1)/layers,level=-1+f*.94;
      const a=.09+.12*f,b=spread*(.14+.86*f);
      for(const s of [-1,1]){
        const tip=b*(.63+rand()*.49)*s;
        const d=level-rand()*.045;
        poly(tone,-s*.01,level-a,tip*.39,level-a*.43,tip*.65,d-.048,tip,d,tip*.62,d-.01,tip*.78,d+.022,tip*.49,d+.009,tip*.32,d+.037,0,d+.035);
        if(snow && rand()>.13){
          poly(snow,0,level-a,tip*.34,level-a*.46,tip*.73,d-.04,tip,d,tip*.65,d-.012,tip*.48,d-.035,tip*.39,d-.028,0,level-a*.53);
        }
        if(detail){
          for(let i=0;i<8;i++){
            const u=rand(),px=tip*u,py=level-a*(1-u)*.7;
            poly(tone,px,py,px+s*.037,py+.052,px+s*.008,py+.04);
          }
        }
      }
    }
    c.restore();
  }
  // Pines follow the banks instead of filling a rectangular strip.
  for(let k=0;k<3;k++) {
    for(let x=-22;x<w+35;x+=unit*(.006+rand()*.018)){
      const y=horizon+unit*(k*.024+.013*Math.sin(10*x/w+k));
      const size=unit*(.018+.026*k+rand()*(.055+k*.025)+Math.abs(x/w-.5)**3*.36);
      pine(x,y,size,['#1e3b58','#132d48','#0e243a'][k],k===2?'#274764':null);
    }
  }
  function bank(y,amplitude,phase,col1,col2){
    const coords=[-5,h+5];
    for(let x=-5;x<w+10;x+=5) coords.push(x,y+Math.sin(x/w*7+phase)*amplitude+Math.sin(x/w*16+phase)*amplitude*.3);
    poly(gradient(y-amplitude,y+unit*.14,[[0,col1],[1,col2]]),...coords,w+10,h+5);
  }
  bank(horizon,.019*unit,2.3,'#627f9e','#193555');
  // Soft lights from the distant village.
  for(let i=0;i<26;i++){
    const x=rand()*w,y=horizon+unit*(.006+rand()*.023);
    glow(x,y,5,4,'#ffab48',.57);dot(x,y,rand()*1.1+.35,'#ffe0a5');
  }
  function cabin(x,y,scale){
    c.save();c.translate(x,y);c.scale(scale,scale);
    glow(0,1,82,13,'#121f34',.83);
    glow(1,-20,66,54,'#ef9e42',.12);
    rect('#192937',17,-51,7,26);rect('#b2cde7',16,-53,9,3);
    poly('#442d29',-39,0,-39,-22,-15,-43,8,-22,8,1);
    poly('#292332',8,-22,40,-25,40,-3,8,1);
    for(let i=0;i<5;i++)rect('#281f28',-38,-22+i*4.5,46,1);
    poly('#192333',-47,-20,-16,-49,19,-49,48,-25,9,-21,-16,-42,-41,-18);
    poly('#66829e',-16,-48,18,-48,47,-26,10,-24);
    poly('#bacfe2',-48,-22,-17,-52,18,-52,48,-28,47,-24,14,-47,-16,-48,-43,-21);
    poly('#dfeafa',-47,-21,-17,-52,13,-24,12,-21,-17,-46,-46,-18);
    for(let j=0;j<6;j++){
      const ax=-42+5*j,ay=-20-j*4.7;dot(ax,ay,.85,'#ffc968');dot(-32-ax,ay,.79,'#ffdd93');
    }
    function windowLight(x,y,s){
      glow(x,y,s*2.4,s*2.4,'#ff9631',.69);
      rect('#261e25',x-s*.6,y-s*.65,s*1.2,s*1.3);
      rect('#ffb343',x-s*.5,y-s*.5,s,s);rect('#ffe294',x-s*.46,y-s*.41,s*.89,s*.6);
      rect('#70392a',x-.46,y-s*.5,.92,s);rect('#70392a',x-s*.5,y-.42,s,.84);
      glow(x,2,s*2.2,s*.56,'#ffc56c',.4);
    }
    windowLight(-16,-32,6);windowLight(-30,-12,9);windowLight(-4,-12,9);
    windowLight(17,-14,7);windowLight(31,-15,7);
    rect('#160f17',-21,-18,9,18);rect('#ffac42',-19,-16,5,8);
    for(let i=0;i<12;i++) glow(20+Math.sin(i*.5)*2+i*1.5,-55-i*3.6,4+i,6+i,'#c2d8f4',.085);
    c.restore();
  }
  const v=unit*(mobile?.00092:.00123);

  cabin(w*.765,horizon+.019*unit,v*.61);
  cabin(w*.846,horizon+.033*unit,v*1.08);
  for(const [x,sz] of [[.035,.31],[.086,.23],[.2,.127],[.23,.16],[.72,.14],[.747,.117],[.793,.115],[.909,.193],[.94,.30],[.977,.24]]) {
    pine(x*w,horizon+.055*unit,sz*unit,'#0b2038','#3f5e7c',true);
  }
  bank(horizon+.046*unit,.017*unit,3.6,'#829fbd','#2c4865');
  bank(horizon+.085*unit,.019*unit,.9,'#94b3ce','#314e72');
  glow(centerX,baseY+.017*unit,.52*unit,.113*unit,'#bdd9f4',.98);
  glow(centerX,baseY,.27*unit,.041*unit,'#122441',.88);
  glow(centerX,baseY,.225*unit,.042*unit,'#071327',.93);
  glow(centerX,baseY+.024*unit,.257*unit,.045*unit,'#ffb259',.47);
  for(let i=0;i<w*1.13;i++){
    const x=rand()*w,y=horizon+unit*.081+rand()*unit*.296;
    c.globalAlpha=rand()*.5;dot(x,y,rand()*.95,'#e7f8ff');
  }
  c.globalAlpha=1;
  for(const [x,sz] of [[-.003,.47],[.065,.252],[.97,.343],[1.023,.52]]) {
    pine(x*w,baseY+unit*.04,sz*unit,'#071628','#314963',true);
  }
  bank(baseY+unit*.077,.018*unit,3.68,'#344f6d','#0a1a31');
  rect(gradient(baseY-.03*unit,h,[[0,'#02091800'],[1,'#020919ed']]),0,baseY-.03*unit,w,h);
  const fade=c.createLinearGradient(0,0,w,0);
  fade.addColorStop(0,'#01081458');fade.addColorStop(.32,'#01081400');fade.addColorStop(.78,'#01081400');fade.addColorStop(1,'#0108144a');
  rect(fade,0,0,w,h);
  // Fine dithering breaks up banding on very dark screens.
  const pixels=c.getImageData(0,0,canvas.width,canvas.height);
  for(let j=0;j<pixels.data.length;j+=4){
    const noise=(rand()-.5)*4;
    for(let k=0;k<3;k++)pixels.data[j+k]+=noise;
  }
  c.putImageData(pixels,0,0);
}
