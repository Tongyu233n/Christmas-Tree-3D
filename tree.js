import * as T from 'three';
import { randomSource } from './winter.js';

const TAU=Math.PI*2, up=new T.Vector3(0,1,0);
const rand=randomSource(20261225);
const xyz=(a,y,r)=>new T.Vector3(Math.sin(a)*r,y,Math.cos(a)*r);
const standard=(color,metalness=0,roughness=.65,extra={})=>
  new T.MeshStandardMaterial({color,metalness,roughness,...extra});
function attach(parent,geo,mat,x=0,y=0,z=0){
  const mesh=new T.Mesh(geo,mat);
  parent.add(mesh);mesh.position.set(x,y,z);
  return mesh;
}
function canvasTexture(w,h,draw){
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  draw(canvas.getContext('2d'),w,h);
  const tex=new T.CanvasTexture(canvas);
  tex.colorSpace=T.SRGBColorSpace;
  return tex;
}

export function studioLights(scene) {
  // A tiny generated studio reflection gives the glass ornaments window highlights.
  const env=canvasTexture(512,256,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);
    for(const [pos,col] of [[0,'#9abdd9'],[.41,'#486580'],[.5,'#0b1522'],[.67,'#121b23'],[.95,'#ceb591']])g.addColorStop(pos,col);
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<16;i++){
      c.fillStyle=i%3===0?'#fff5e2':'#ffcf77';
      c.fillRect(rand()*w,68+rand()*73,2+rand()*9,4+rand()*17);
    }
    c.fillStyle='#fffcf2';c.fillRect(313,48,63,45);c.fillRect(145,62,34,51);
    c.fillRect(45,50,25,36);
  });
  env.mapping=T.EquirectangularReflectionMapping;scene.environment=env;
  scene.environmentIntensity=.66;
  scene.add(new T.HemisphereLight(0xcdeaff,0x657990,.91));
  for(const [color,power,x,y,z] of [[0xffe7c3,2.34,-5,10,5],[0x98cfff,2.9,4,8,-4],[0xffc480,.76,4,3,6]]){
    const sun=new T.DirectionalLight(color,power);sun.position.set(x,y,z);scene.add(sun);
  }
}

export function softTexture(spikes=false) {
  return canvasTexture(128,128,(c)=>{
    const g=c.createRadialGradient(64,64,0,64,64,64);
    for(const [n,color] of [[0,'#ffffff'],[.055,'#ffffffcc'],[.20,'#ffffff56'],[.5,'#ffffff16'],[1,'#ffffff00']])g.addColorStop(n,color);
    c.fillStyle=g;c.fillRect(0,0,128,128);
    if(!spikes)return;
    c.translate(64,64);
    const ray=c.createRadialGradient(0,0,2,0,0,62);
    ray.addColorStop(0,'#fffbeadc');ray.addColorStop(1,'#ffda8900');c.fillStyle=ray;
    for(let i=0;i<8;i++){
      c.rotate(Math.PI/4);c.beginPath();c.moveTo(-1.7,0);
      c.lineTo(0,i%2?62:37);c.lineTo(1.7,0);c.fill();
    }
  });
}

function glassPattern(){
  return canvasTexture(512,256,c=>{
    c.fillStyle='#bd001e';c.fillRect(0,0,512,256);
    c.strokeStyle='#ffdf91';c.lineWidth=3;
    for(const x of [0,128,256,384,512]){
      c.save();c.translate(x,128);
      for(let i=0;i<6;i++){
        c.rotate(TAU/6);c.beginPath();c.moveTo(0,0);c.lineTo(0,31);
        c.moveTo(-9,15);c.lineTo(0,23);c.lineTo(9,15);c.stroke();
      }
      c.restore();
    }
    for(let i=0;i<210;i++){
      const x=rand()*512,y=rand()*256;
      c.fillStyle='#ffdc86';c.fillRect(x,y,1.7,1.7);
    }
  });
}

function makeStar(parent){
  const positions=[],colors=[];
  for(const side of [-1,1]){
    for(let i=0;i<10;i++){
      const a=i*TAU/10, b=a+TAU/10,r=i%2?.284:.648, s=i%2?.648:.284;
      positions.push(0,0,.20*side, Math.sin(a)*r,Math.cos(a)*r,0,Math.sin(b)*s,Math.cos(b)*s,0);
      const c=new T.Color(i%2===0?0xffc248:0xffef9c).multiplyScalar(i%2===0?1.2:2.85);
      for(let j=0;j<3;j++) colors.push(...c.toArray());
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const star=attach(parent,geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}),0,7.99,0);
  const glow=new T.Sprite(new T.SpriteMaterial({map:softTexture(true),color:0xffbe43,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));
  star.add(glow);glow.position.z=-.04;glow.scale.setScalar(2.47);
  const light=new T.PointLight(0xffb637,2,2.9);light.position.set(0,7.89,.3);parent.add(light);
  return star;
}

function pineSprays(tiers) {
  // Each spray is a stem with drooping lateral shoots and paired, pointed needles.
  // Build a single vertex buffer for the whole canopy.
  const pos=[],cols=[];
  const tri=(a,b,d,col,m)=>{
    pos.push(a.x,a.y,a.z,b.x,b.y,b.z,d.x,d.y,d.z);
    for(const f of [.62,.87,m])cols.push(col.r*f,col.g*f,col.b*f);
  };
  const greens=[0x12493a,0x13604b,0x195640,0x0b4334,0x215743,0x236451];
  for(const layer of tiers){
    const {a,y,limit}=layer;
    const rows=Math.ceil((limit-y)/.215);
    for(let j=0;j<rows;j++){
      const height=y+(limit-y)*j/rows;
      const radius=layer.radius(height);
      const count=Math.max(9,Math.floor(TAU*radius/.30));
      for(let i=0;i<count;i++){
        const angle=a+(i+j*.51+rand()*.52)*TAU/count;
        const normal=xyz(angle,0,1),side=xyz(angle+Math.PI/2,0,1);
        const s=(.64+rand()*.52)*Math.min(1,.48+radius*.67);
        const tip=xyz(angle,height-(.10+rand()*.16)*s,radius+(.12+rand()*.18)*s);
        const root=tip.clone().addScaledVector(normal,-.53*s).addScaledVector(up,.46*s);
        const color=new T.Color(greens[Math.floor(rand()*greens.length)]).multiplyScalar((.32+.61*rand())*(.84+.25*Math.sin(angle+1.5)));
        const frost=rand()<.087 && j<rows-1;
        for(let k=0;k<=10;k++) {
          const f=(k>>1)/5;
          const origin=root.clone().lerp(tip,f*.92);
          const v=k%2?1:-1;
          const end=origin.clone().addScaledVector(side,v*(.24-.16*f)*s)
            .addScaledVector(normal,(.21-.065*f)*s).addScaledVector(up,(-.16+rand()*.1)*s);
          if(k===10)end.copy(tip).addScaledVector(normal,.10*s);
          const shade=frost?color.clone().lerp(new T.Color(0x7ca8ad),.24+rand()*.28):color;
          tri(origin,origin.clone().addScaledVector(side,.08*s*v),end,shade,1.1);
          for(let l=0;l<10;l++){
            const t=(l>>1)*.17;
            const base=origin.clone().lerp(end,t);
            const fork=base.clone().lerp(end,.52).addScaledVector(side,(l%2?1:-1)*s*(.075-.045*t))
              .addScaledVector(normal,.068*s).addScaledVector(up,(rand()-.48)*.102*s);
            tri(base,base.clone().lerp(end,.32),fork,shade,1.2+rand()*.72);
          }
        }
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));
  return new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
}

const boxGeo=new T.BoxGeometry(1,1,1);
const ribbonGeo=new T.TorusGeometry(.162,.031,6,24);
const gold=standard(0xf9ba52,.63,.27,{emissive:0x502400});
const pale=standard(0xffe1ae,.35,.32);
export function gift(color,size,detail=true){
  const paper=standard(color,.18,.47);
  if(detail){
    paper.map=canvasTexture(256,256,c=>{
      c.fillStyle='white';c.fillRect(0,0,256,256);
      for(let i=0;i<6;i++)for(let j=0;j<6;j++) {
        const x=(i+(j%2)*.5)*42.6,y=j*42.6;
        c.fillStyle='#c7b39e';c.beginPath();c.moveTo(x,y-8);
        c.lineTo(x+4,y);c.lineTo(x,y+8);c.lineTo(x-4,y);c.fill();
      }
    });
  }
  const trim=color===0xffe6b2?standard(0xb80823,.26,.32):gold;
  const group=new T.Group();
  const box=(mat,w,h,d,y)=>attach(group,boxGeo,mat,0,y).scale.set(w,h,d);
  box(paper,1,.87,.95,0);box(paper,1.06,.18,1.01,.393);
  box(trim,.145,.928,1.025,.025);box(trim,1.075,.93,.142,.025);
  if(detail){
    for(const s of [-1,1]){
      const loop=attach(group,ribbonGeo,trim,s*.14,.574);
      loop.scale.set(1,.49,1.3);loop.rotation.set(-.39,.17,s*.49);
    }
    attach(group,new T.SphereGeometry(.087,12,8),trim,0,.56,0);
  }
  group.scale.setScalar(size);
  return group;
}

export function makeShadow(){
  return canvasTexture(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,'#ffffff');g.addColorStop(.38,'#ffffffba');
    g.addColorStop(.65,'#ffffff68');g.addColorStop(1,'#ffffff00');
    c.fillStyle=g;c.fillRect(0,0,128,128);
  });
}

export function makeTree(scene) {
  const pivot=new T.Group(),tree=new T.Group(),presents=new T.Group();
  scene.add(pivot,presents);pivot.add(tree);
  const star=makeStar(tree);
  const wood=standard(0x53312a,.06,.8);
  attach(tree,new T.CylinderGeometry(.25,.33,1.57,20),wood,0,.81);
  attach(tree,new T.CylinderGeometry(1.12,1.23,.2,64),wood,0,.12);
  attach(tree,new T.CylinderGeometry(1.15,1.15,.062,64),gold,0,.2);
  // r and h are the actual scaled dimensions. All attachments share this exact profile.
  const levels=[[.94,2.64,3.92],[2.39,2.10,3.34],[3.82,1.60,2.98],[5.21,1.106,2.44]];
  const canopy=[],tiers=levels.map(([y,r,h],i)=>{
    const scale=.982+.036*rand(),a=rand()*.32;
    const mat=standard([0x042f24,0x073426,0x08392b,0x0a412e][i],.06,.78,{flatShading:true});
    const cone=attach(tree,new T.ConeGeometry(r,h,96),mat,0,y+h*scale/2);
    cone.scale.setScalar(scale);cone.rotation.y=a;
    canopy.push(cone);
    return { y,a,cone,h:h*scale,r:r*scale,limit:levels[i+1]?.[0]??y+h*scale,
      radius:height=>Math.max(0,r*scale-(height-y)*r/h) };
  });
  const sprays=pineSprays(tiers);
  tree.add(sprays);canopy.push(sprays);

  const ornaments=[],texture=glassPattern(),orbGeo=new T.SphereGeometry(1,40,26);
  const cap=new T.CylinderGeometry(.065,.082,.088,14),ring=new T.TorusGeometry(.067,.014,8,24);
  const aura=softTexture(true);
  // Solve tangency on the actual polygonal surface, including its random rotation.
  // Each horizontal cross section is a regular 96-gon. Its apothem is r*cos(pi/96).
  for(let i=0;i<12;i++){
    const level=Math.floor(i/3), tier=tiers[level];
    const f=(i%3+.44)/3;
    const y=tier.y+f*(tier.limit-tier.y-(level===3?.38:.27));
    const angle=i*2.39996323-.80, size=.207-.012*level;
    const pitch=TAU/tier.cone.geometry.parameters.radialSegments;
    const facet=tier.a+(Math.floor((angle-tier.a)/pitch)+.5)*pitch;
    const k=Math.cos(pitch*.5);
    const anchor=xyz(angle,y,tier.radius(y)*k/Math.cos(angle-facet));
    const normal=xyz(facet,tier.r/tier.h*k,1).normalize();
    const center=anchor.clone().addScaledVector(normal,size);
    const group=new T.Group();group.position.copy(center);group.rotation.y=angle;
    tree.add(group);
    const material=standard(0xffffff,.45,.156,{map:texture,emissive:0xff7e13,emissiveIntensity:0});
    const ball=attach(group,orbGeo,material);ball.scale.setScalar(size);
    ball.rotation.y=-Math.PI/2;
    attach(group,cap,gold,0,size+.012);attach(group,ring,gold,0,size+.105);
    const halo=new T.Sprite(new T.SpriteMaterial({color:0xffbe45,map:aura,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
    halo.scale.setScalar(size*6.3);halo.material.opacity=0;group.add(halo);
    ornaments.push({group,ball,material,halo,anchor,center,angle,size,level});
  }

  // Secondary glass beads and little gold baubles.
  const accents=[standard(0xca0019,.43,.21,{emissive:0x280001}),gold,pale];
  for(let k=0;k<4;k++){
    const t=tiers[k];
    for(let i=0;i<21-2*k;i++){
      const angle=i*2.4+k*.91,y=t.y+.02+rand()*(t.limit-t.y-.32);
      const size=.063+rand()*.078;
      const p=xyz(angle,y,t.radius(y)+size+.105);
      if(ornaments.some(o=>o.center.distanceTo(p)<size+.32)) continue;
      const ball=attach(tree,orbGeo,accents[i%5<2?0:i%5===4?2:1]);
      ball.position.copy(p);ball.scale.setScalar(size);
      const top=attach(tree,cap,gold,p.x,p.y+size,p.z);top.scale.setScalar(.47);
    }
  }

  const lampPositions=[[],[],[]],wires=[];
  let total=0;
  const cord=standard(0xbe7c31,.64,.38,{emissive:0x562d02});
  for(let j=0;j<4;j++){
    const tier=tiers[j],count=[68,54,44,34][j],turns=j===3?2.2:1.63;
    const point=f=>{
      const a=(f*turns+j*1.63)*TAU+.5;
      const y=tier.y+.008+(tier.limit-tier.y-(j===3?.20:.12))*f+.093*Math.sin(3*a+.47);
      const p=xyz(a,y,tier.radius(y)+.193);
      // Lift the cord over bauble caps so a glowing bulb never sits inside a snowflake.
      for(const o of ornaments){
        if(o.level!==j)continue;
        const delta=p.distanceTo(o.center);
        if(delta<.51){
          const side=Math.sin(o.angle*2+j)>0?1:-1;
          p.y+=side*(side>0?.39:.32)*Math.cos(delta/.51*Math.PI*.5)**2;
        }
      }
      return p;
    };
    const curve=new T.CatmullRomCurve3(Array.from({length:180},(_,i)=>point(i/179)));
    wires.push(attach(tree,new T.TubeGeometry(curve,240,.012,5,false),cord));
    for(let i=0;i<count;i++)lampPositions[(total++)%3].push(point((i+.35)/count));
  }
  const lamps=lampPositions.map((list,i)=>{
    const color=[0xffa829,0xff0e06,0xffeac1][i];
    const mat=standard(color,.05,.27,{emissive:color,emissiveIntensity:2});
    const mesh=new T.InstancedMesh(new T.SphereGeometry(1,12,8),mat,list.length);
    list.forEach((p,k)=>{
      const size=(i===1?.057:.044)*(.86+rand()*.46);
      mesh.setMatrixAt(k,new T.Matrix4().makeScale(size,size,size).setPosition(p));
    });
    tree.add(mesh);
    return mesh;
  });

  const gifts=[[-1.61,1.04,.89,0xa90820,.26],[-2.13,1.55,.54,0xffe6b2,-.22],[-1.16,1.84,.52,0x0a524c,-.28],
    [1.36,1.46,.86,0xffe6b2,-.18],[1.99,1.08,.66,0x0b5045,.21],[1.81,1.97,.62,0xb3041d,.28],[.79,1.98,.39,0xa60620,-.25]];
  for(const [x,z,s,color,angle] of gifts) {
    const item=gift(color,s);item.position.set(x,s*.43,z);item.rotation.y=angle;
    presents.add(item);
  }
  return {pivot,tree,star,presents,tiers,canopy,wires,ornaments,lamps};
}
