// Winter planting is repeatable, so landmarks and clearings stay put on reload.
function buildWinterLandscape({T,scene,height,open,block,contact,houses,group,box,light,halo}){
  let seed=17893;
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  const range=(a,b)=>a+(b-a)*rand(),pick=list=>list[Math.floor(rand()*list.length)];
  const V=T.Vector3, tau=Math.PI*2,up=new V(0,1,0);
  const spruce=new T.Color(),pose=new T.Object3D();
  const trunks=[],birchWood=[],buds=[],stems=[],baubles=[],hooks=[];
  function instance(list,p,x,y,z,color,q){
    pose.position.copy(p);pose.scale.set(x,y,z);
    if(q)pose.quaternion.copy(q);else pose.quaternion.identity();
    pose.updateMatrix();list.push([pose.matrix.clone(),color]);
  }
  function twig(p,end,r,color,list=stems){
    const dir=end.clone().sub(p),len=dir.length();
    instance(list,p.clone().lerp(end,.5),r,len,r,color,new T.Quaternion().setFromUnitVectors(up,dir.normalize()));
  }
  function batch(list,geo,mat){
    const mesh=new T.InstancedMesh(geo,mat,list.length);
    list.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,spruce.set(c))});
    scene.add(mesh);
    return mesh;
  }
  // Keep each patch independently cullable, including during clicks and lamp passes.
  const cell=(x,z)=>Math.floor(x/9)+','+Math.floor(z/9);
  function patchBuffer(cells,x,z){
    const key=cell(x,z);
    if(!cells.has(key))cells.set(key,buffer());
    return cells.get(key);
  }
  function patchInstances(list,geo,mat){
    const cells=new Map();
    for(const part of list){
      const m=part[0].elements,key=cell(m[12],m[14]);
      if(!cells.has(key))cells.set(key,[]);
      cells.get(key).push(part);
    }
    for(const parts of cells.values())batch(parts,geo,mat);
  }
  function buffer(){
    return {positions:[],colors:[],uv:[],indices:[]};
  }
  function finish(data,material){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(data.positions,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(data.colors,3));
    if(data.uv.length)geo.setAttribute('uv',new T.Float32BufferAttribute(data.uv,2));
    geo.setIndex(data.indices);geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,material);scene.add(mesh);
    return mesh;
  }

  // Paint individual needle sprays, not whole trees. The four tiles range
  // from sheltered dark green to heavily snow-laden outer branches.
  function needleAtlas(){
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=1024;
    const ctx=canvas.getContext('2d');
    ctx.lineCap='round';
    function stroke(x,y,u,v,w,color){
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();
    }
    for(let tile=0;tile<4;tile++){
      ctx.save();ctx.translate(tile%2*512,Math.floor(tile/2)*512);
      ctx.beginPath();ctx.rect(2,2,508,508);ctx.clip();
      stroke(256,509,256,41,12,'#47362b');
      const snow=[];
      for(let i=0;i<21;i++)for(const side of [-1,1]){
        const t=i/21, y=504-421*t+range(-6,6);
        const reach=(173-144*t*t)*range(.7,1.1);
        const dx=side*reach,dy=-range(94,153)*(1-.59*t);
        stroke(256,y,256+dx,y+dy,9,'#1e4136');
        for(let j=0;j<9;j++){
          const u=j/9,x0=256+dx*u,y0=y+dy*u;
          const a=Math.atan2(dy,dx)+range(-.8,.8);
          const length=range(39,74)*(1-.39*t);
          const ax=length*Math.cos(a),ay=length*Math.sin(a);
          stroke(x0,y0,x0+ax,y0+ay,6,'#385d44');
          for(let k=0;k<17;k++){
            const f=k/17,x=x0+ax*f,v=y0+ay*f;
            const dir=a+(k%2?1:-1)*range(.25,1.15),r=range(10,23);
            stroke(x,v,x+r*Math.cos(dir),v+r*Math.sin(dir),range(1.5,3.8),
              pick(['#245142','#416649','#557858','#769064','#305547','#244139']));
          }
          if(rand()<[.023,.21,.54,.82][tile]*(1.2-u*.51))snow.push([x0+ax*.32,y0+ay*.32,a,length]);
        }
      }
      for(const [x,y,a,length] of snow){
        ctx.save();ctx.translate(x,y);ctx.rotate(a);
        const size=length*range(.14,.32);
        const fill=ctx.createLinearGradient(0,-size,0,size);
        fill.addColorStop(0,'#fffefa');fill.addColorStop(.55,'#dbe6ef');fill.addColorStop(1,'#91a9b7');
        ctx.fillStyle=fill;
        ctx.beginPath();
        for(let j=0;j<6;j++){
          const dx=length*(j*.159-.26),r=size*range(.48,1.1);
          ctx.moveTo(dx+r,0);ctx.arc(dx,range(-2,2),r,0,tau);
        }
        ctx.fill();ctx.restore();
      }
      ctx.restore();
    }
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    return map;
  }
  const crowns=new Map();
  function bough(p,angle,len,width,drop,fold,curl,tile,color,bend=range(-.14,.14)*len){
    const fronds=patchBuffer(crowns,p.x,p.z);
    const sin=Math.sin(angle),cos=Math.cos(angle);
    const offset=fronds.positions.length/3;
    for(let j=0;j<=4;j++){
      const t=j*.25;
      for(let k=0;k<=4;k++){
        const u=k*.25,edge=u*2-1;
        const cross=edge*width*(.56+.53*Math.sin(2.75*t))+bend*t*t;
        const y=-drop*t+curl*t*t-fold*edge*edge*(.46+.54*t);
        fronds.positions.push(p.x+sin*len*t+cos*cross,p.y+y,p.z+cos*len*t-sin*cross);
        fronds.uv.push((tile%2+.006+u*.988)/2,(1-Math.floor(tile/2)+.006+t*.988)/2);
        spruce.set(color).multiplyScalar(.46+.58*t-.1*Math.abs(edge));
        fronds.colors.push(spruce.r,spruce.g,spruce.b);
        if(j&&k){
          const i=offset+j*5+k;
          fronds.indices.push(i-6,i-1,i-5,i-1,i,i-5);
        }
      }
    }
  }
  // Shape, live crown base, spread, branch density, sweep and snow load
  // are independent. A sparse pine exposes much more trunk than a fir.
  const forms={
    spire:[.20,.183,14,8,.68,1.8,0xe1efff],
    fir:[.23,.288,11,10,.52,2.3,0xf6fff1],
    pine:[.44,.264,9,7,.18,1.16,0xc7e7d0],
    dwarf:[.26,.371,7,8,.45,2.25,0xf8ffff],
    festive:[.235,.293,16,14,.36,1.25,0xfff5d0]
  };
  const sites=[];
  function tree(x,z,h,kind){
    if(blueLake.bank(x,z)||sledRoad.closest(x,z).distance<3.12||
       houses.some(h=>Math.hypot(x-h.x,z-h.z)<3.6))return;
    const origin=new V(x,height(x,z)-.075,z),festive=kind==='festive';
    const radius=festive ? 1.39 : Math.max(.22,.066*h);
    block(x,z,radius,radius);
    sites.push([x,z,h]);
    contact(x,z,h*.38,h*.38,0,true);
    contact(x,z,h*.095,h*.095,0,true);
    if(kind==='birch'){birch(origin,h);return}
    const [base,spread,tiers,count,sweep,load,tint]=forms[kind];
    const variation=festive?0:1,wind=range(-.07,.07)*variation;
    const start=base+range(-.05,.05)*variation;
    const broad=h*spread*(1+range(-.15,.1)*variation);
    const snow=load+range(-.6,.52)*variation;
    const tip=origin.clone().add(new V(wind*h,h,0));
    twig(origin,tip,Math.min(.145,h*.029),pick([0x775244,0x614637,0x896048]),trunks);
    const phase=rand()*tau;
    for(let j=0;j<tiers;j++){
      const t=j/tiers,level=start+t*(1-start);
      const length=broad*(kind==='pine' ? .18+.85*Math.sin(.95+t*2.09) : Math.pow(1-t,.83));
      const n=Math.max(4,Math.round(count*(1-.45*t)+range(-1,1)));
      for(let i=0;i<n;i++){
        const a=phase+j*2.4+tau*(i+range(-.24,.24))/n;
        const pos=origin.clone().lerp(tip,level+range(-.034,.032));
        const len=length*(festive?range(.97,1.105):range(.74,1.24));
        const droop=len*(sweep+range(-.09,.22))+h*.048;
        const curl=len*range(.06,.32)+h*.055*t;
        const section=T.MathUtils.clamp(Math.round(snow+range(-1.35,1.34)),0,3);
        const wide=len*range(.37,.58)+h*.021;
        bough(pos,a,len,wide,droop,wide*range(.44,.85),curl,section,tint);
      }
    }
    // Short upright leaders bridge the last downward sweeping boughs.
    for(let i=0;i<6;i++){
      const a=phase+i*1.047;
      bough(tip.clone().add(new V(0,-h*.129,0)),a,h*(.018+i*.006),h*.028,-h*(.146-i*.009),h*.018,0,2,tint);
      bough(tip.clone().add(new V(0,-h*.158,0)),a+.48,h*(.065+i*.006),h*.047,-h*.036,h*.026,h*.013,2,tint,0);
      bough(tip.clone().add(new V(0,-h*.089,0)),a,h*(.052-i*.004),h*.028,-h*.018,h*.021,0,1,tint,0);
    }
  }
  function birch(root,h){
    const tilt=range(-.17,.16);
    let p=root;
    for(let i=0;i<7;i++){
      const t=i/7;
      const q=p.clone().add(new V(h*(tilt/7+range(-.02,.02)),h/7,h*range(-.026,.026)));
      const r=h*.021*(1-.92*t);
      const axis=q.clone().sub(p).normalize();
      twig(p.clone().addScaledVector(axis,-r*.28),q.clone().addScaledVector(axis,r*.24),r,
        i<5?0xf1e7d8:0xafa095,birchWood);
      if(i>0)for(let s=0;s<2;s++){
        const a=2.4*i+s*3.14+rand(),size=h*(1-t*.76);
        const base=p.clone().lerp(q,rand());
        fork(base,a,size*.29,3);
      }
      p=q;
    }
    function fork(p,a,r,levels){
      const q=p.clone().add(new V(r*Math.sin(a),r*range(.6,1.45),r*Math.cos(a)));
      twig(p,q,r*.038,levels===3?0xa39686:0x765b4a);
      if(levels===3&&q.y-p.y<r){
        const dust=p.clone().lerp(q,.1).addScaledVector(up,r*.043);
        twig(dust,p.clone().lerp(q,.78).addScaledVector(up,r*.028),r*.021,0xeaf3ff);
      }
      if(levels===1){
        for(const side of [-1,1]){
          const angle=a+side*.65;
          const tip=q.clone().add(new V(r*.44*Math.sin(angle),r*.8,r*.44*Math.cos(angle)));
          twig(q.clone().lerp(p,.17),tip,.0045,0x926e54);
        }
        return;
      }
      for(let j=0;j<3;j++)fork(p.clone().lerp(q,.38+j*.31),a+range(-1.6,1.6),r*range(.41,.67),levels-1);
    }
  }
  const centerX=12.65,centerZ=13.9,treeH=5.3;
  tree(centerX,centerZ,treeH,'festive');
  for(const args of [
    [-29.8,13.5,5.56,'pine'],[-32.85,8.6,4.04,'birch'],[-32.9,2,4.61,'fir'],
    [-31.9,-5.8,5.4,'spire'],[-27.67,-9.3,4.94,'fir'],[-23.5,-11.5,5.3,'birch'],
    [-19.23,-10.2,4.19,'pine'],[-24.54,17.7,3.73,'birch'],[-20.7,18,5.53,'fir'],
    [-6.25,18,4.35,'fir'],[-7,24,3.6,'spire'],[-13,16,5.25,'spire'],
    [-16,20,4.5,'pine'],[-18,13,3.7,'birch'],[-13.16,20.1,3.55,'birch'],
    [-7.86,21,1.45,'dwarf'],[-12.72,18.3,1.48,'dwarf'],[-6.44,12,4.8,'pine'],
    [9,15,3.25,'pine'],[11,20,3.7,'fir'],[18.5,4,4.5,'spire'],
    [25.18,7.6,3.22,'fir'],[8,5,3.9,'birch'],[23.35,17.12,3.3,'spire'],
    [10.35,11.65,2.68,'fir'],[22.96,20.7,1.58,'dwarf']
  ])tree(...args);
  for(let i=0;i<155;i++){
    const x=range(-31,31),z=range(-13.5,33);
    if((x>-18&&x<-1&&z<=-10)||(x>-12&&x<-8&&z>-10)||(z>7&&z<11&&x<8)||Math.abs(x)<6||(x>9&&x<27&&z>2&&z<27)||(z>=27&&Math.abs(x-18)<4.2)||
       (Math.abs(x+13)<4&&z<-6)||!open(x,z))continue;
    const kind=pick(['fir','spire','pine','fir','spire','birch','dwarf']);
    const h=kind==='dwarf'?range(1.1,2.2):range(2.64,5.9);
    if(sites.some(([u,v,k])=>Math.hypot(x-u,z-v)<(k+h)*.25))continue;
    tree(x,z,h,kind);
  }
  const needles=new T.MeshStandardMaterial({map:needleAtlas(),side:T.DoubleSide,vertexColors:true,
    alphaTest:.39,roughness:1,shadowSide:T.DoubleSide});

  // Curved, tapered blades with darker roots and pale winter tips.
  const grass=new Map();
  function tussock(x,z,size,type){
    const blades=patchBuffer(grass,x,z);
    const count=type===0?32:18;
    const shade=pick([[0x786039,0xe4bf78],[0x695337,0xd3a069],[0x656533,0xbfc38d]]);
    for(let i=0;i<count;i++){
      const a=rand()*tau,dx=Math.sin(a),dz=Math.cos(a),spread=size*range(.04,.46);
      const u=x+spread*dx,v=z+spread*dz,y=height(u,v)-.038;
      const length=range(.64,1.27)*size,lean=range(.21,.93)*length;
      const width=range(.019,.042)*size,angle=a+range(-.85,.85);
      const base=blades.positions.length/3;
      let head;
      for(let j=0;j<4;j++){
        const t=j/3,bend=lean*t*t;
        const bx=u+dx*bend+t*t*.19*size,bz=v+dz*bend;
        const by=y+length*t*(1.42-.42*t)-bend*.45*t;
        const w=width*(1-t*.97);
        spruce.set(shade[0]).lerp(new T.Color(shade[1]),t);
        for(const s of [-1,1]){
          blades.positions.push(bx+s*w*Math.cos(angle),by,bz-s*w*Math.sin(angle));
          blades.colors.push(spruce.r,spruce.g,spruce.b);
        }
        if(j){
          const k=base+j*2;
          blades.indices.push(k-2,k-1,k,k,k-1,k+1);
        }
        if(j===3)head=new V(bx,by,bz);
      }
      if(type===1&&i%4===0){
        const tilt=new T.Quaternion().setFromUnitVectors(up,new V(dx*.55+.28,.85,dz*.55).normalize());
        instance(buds,head,size*.047,size*.18,size*.044,pick([0xead49a,0xb58649,0xe6c07b]),tilt);
      }
    }
  }
  function shrub(x,z,h){
    const center=new V(x,height(x,z)-.054,z);
    const berries=rand()>.3;
    for(let j=0;j<13;j++){
      const a=j*2.4,len=h*range(.44,1.14);
      const edge=center.clone().add(new V(len*.55*Math.sin(a),len*range(.56,.91),len*.55*Math.cos(a)));
      twig(center,edge,.017,0x884637);
      for(let k=0;k<3;k++){
        const angle=a+k*2.1,stem=edge.clone().lerp(center,k*.17);
        const point=stem.clone().add(new V(.21*h*Math.sin(angle),.26*h,.21*h*Math.cos(angle)));
        twig(stem,point,.008,0xaa6340);
        if(berries&&rand()<.5){
          for(let b=0;b<3;b++){
            const berry=point.clone().add(new V(.025*Math.sin(2*b),.013*b,.025*Math.cos(2*b)));
            instance(buds,berry,.024,.025,.024,b%2?0xfb5335:0xce1e12);
          }
        }else{
          instance(buds,point,.056,.026,.045,0xdeeaf7);
        }
      }
    }
    contact(x,z,h*1.38,h*1.38,0,true);
  }
  function patch(x,z,size,kind){
    if(blueLake.bank(x,z)||sledRoad.closest(x,z).distance<2.8||!open(x,z))return;
    if(kind===2)shrub(x,z,size);
    for(let i=0;i<4;i++){
      const u=x+range(-.32,.32),v=z+range(-.31,.31);
      if(open(u,v))tussock(u,v,size*range(.52,1.05)*(kind===2 ? .49 : 1),kind===2?0:kind);
    }
    contact(x,z,.49,.48,0,true);
  }
  for(let i=0;i<235;i++){
    const x=range(-29,29),z=range(-13,30);
    if(Math.abs(x)<5.5||(x>10&&z>2&&z<25)||Math.hypot(x+13,z+13)<2)continue;
    const kind=pick([0,1,0,0,1,2]);
    patch(x,z,kind===2?range(.38,.72):range(.18,.41),kind);
  }
  for(const args of [
    [-11.95,21,.42,1],[-12.55,19.8,.64,2],[-8.12,22.3,.33,0],[-7.9,20.2,.55,2],
    [-14.1,16.7,.36,1],[-9,16,.31,1],[-11.75,13,.56,2],
    [12.7,11.56,.46,2],[13,10,.3,1],[24.53,13.6,.4,1],[23.9,15.33,.53,2],
    [17.16,9.67,.55,2],[17.58,9.7,.33,1],[20,8.07,.37,0],
    [22.67,17.7,.59,2],[12.78,21.21,.39,1],[10.76,18.88,.49,2],
    [-4.82,2.9,.54,2],[-4.06,3.24,.33,1],[-2.64,3.01,.18,0],
    [4.95,2.62,.4,1],[5.06,3.67,.59,2],[4.9,6.4,.3,0],
    [-1.3,11.8,.33,1],[.73,17.5,.32,0],[5.6,19.2,.42,1],[.08,24,.34,1],
    [-8.56,23.22,.43,1],[-8.97,22.87,.21,0],[-11.47,20.9,.26,0],[-7.46,17.4,.38,1],
    [-9.27,19.72,.29,0],[-6.97,15.15,.37,1],[-12.3,15.5,.39,1],[-13.2,21.2,.23,0],
    [1.33,8.3,.28,0],[5.38,12.3,.31,1],[1.86,15,.37,1],[5.26,22,.28,0],
    [1.11,23.63,.22,0],[.98,23.11,.36,1],[12.87,17.44,.37,1],[22.55,11.27,.34,1]
  ])patch(...args);
  const grassMaterial=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1});
  for(const patch of grass.values())finish(patch,grassMaterial);
  const matte=new T.MeshStandardMaterial({roughness:1});
  const bark=document.createElement('canvas');
  bark.width=bark.height=128;
  const brush=bark.getContext('2d');
  brush.fillStyle='#f3ebd9';brush.fillRect(0,0,128,128);
  for(let i=0;i<74;i++){
    brush.fillStyle=pick(['#594d43','#8a8074','#e4dace']);
    brush.fillRect(rand()*128,rand()*128,range(2,19),range(.5,3));
  }
  const barkMap=new T.CanvasTexture(bark);barkMap.colorSpace=T.SRGBColorSpace;
  batch(birchWood,new T.CylinderGeometry(.83,1,1,9),new T.MeshStandardMaterial({map:barkMap}));
  batch(trunks,new T.CylinderGeometry(.09,1,1,10),matte).layers.enable(2);
  patchInstances(stems,new T.CylinderGeometry(.47,1,1,5,1,true),matte);
  patchInstances(buds,new T.IcosahedronGeometry(1,0),matte);

  // A single continuous scalloped string around the crown. Use one light
  // for spill on the ground and one batch of individual sparkling bulbs.
  const base=height(centerX,centerZ);
  const treeRoot=group(scene,centerX,base,centerZ);
  const starY=treeH+.23;
  const wire=[],bulbs=[],shine=[];
  function wrap(a,y,offset){
    const radius=.045+1.58*Math.pow(Math.max(0,(treeH-.21-y)/4.23),.815)+offset;
    return new V(radius*Math.sin(a),y,radius*Math.cos(a));
  }
  for(let i=0;i<=480;i++){
    const u=i/480,a=u*tau*5.35;
    const y=.87+4.06*u-.127*Math.sin(3*a)**2*(1-u*.55);
    const point=wrap(a,y,-.044);
    wire.push(point);
    if(i%12===0){
      const radius=Math.hypot(point.x,point.z);
      const stem=new V(centerX,base+y+.19,centerZ);
      bough(stem,a,radius*1.06,.075+.13*radius,.26,.09,.068,1,0xfff9db,0);
    }
    if(i%3===0){
      const color=pick([0xfff1b0,0xffc457,0xffdb84,0xfff1d7]);
      instance(bulbs,point,.03,.037,.03,color);
      shine.push([point,color,range(.31,.52)]);
    }
  }
  const cord=new T.TubeGeometry(new T.CatmullRomCurve3(wire),480,.009,5,false);
  treeRoot.add(new T.Mesh(cord,new T.MeshStandardMaterial({color:0xaa7327,roughness:.4})));
  // Give three of the existing ornaments independent pivots for ringing.
  const wishSlots=new Map([[21,'work'],[29,'study'],[24,'love']]);
  const movingParts=new Map();
  for(let i=0;i<67;i++){
    const y=.83+i*.057+range(-.055,.055),angle=i*2.4;
    const r=range(.061,.105)*(1-.28*i/67);
    const p=wrap(angle,y,-.09);
    const finish=pick([0xf62316,0xbf111c,0xffc045,0xffe3a7,0xffaa28]);
    instance(baubles,p,r,r,r,finish);
    const top=p.clone();top.y+=r;
    instance(hooks,top,r*.28,.034,r*.28,0xffc44e);
    const hanger=p.clone();hanger.y+=r+.089;
    twig(top,hanger,.006,0xffcc77,hooks);
    const radius=Math.hypot(p.x,p.z);
    const stem=new V(centerX,base+hanger.y+.32,centerZ);
    bough(stem,angle,radius*1.09,.12+radius*.14,.44,.108,.098,pick([0,1,2]),0xfff7d6,0);
    twig(hanger,wrap(angle,hanger.y+.11,-.29),.015,0x63502b,hooks);
    const glint=p.clone().add(new V(r*.77*Math.sin(angle),r*.53,r*.77*Math.cos(angle)));
    instance(bulbs,glint,.012,.012,.012,0xffebb7);
    if(wishSlots.has(i)){
      const pivot=group(treeRoot,hanger.x,hanger.y,hanger.z);
      const ball=baubles.at(-1);
      for(const part of [ball,hooks.at(-3),hooks.at(-2),bulbs.at(-1)]){
        movingParts.set(part,{pivot,name:part===ball?'wish-'+wishSlots.get(i):''});
      }
    }
  }
  for(const patch of crowns.values())finish(patch,needles).layers.enable(2);
  function localBatch(list,geo,mat){
    const fixed=[];
    for(const part of list){
      const moving=movingParts.get(part);
      if(!moving){fixed.push(part);continue}
      const mesh=new T.Mesh(geo,mat.clone());
      mesh.name=moving.name;
      mesh.material.color.set(part[1]);
      part[0].decompose(mesh.position,mesh.quaternion,mesh.scale);
      mesh.position.sub(moving.pivot.position);
      moving.pivot.add(mesh);
    }
    treeRoot.add(batch(fixed,geo,mat));
  }
  localBatch(hooks,new T.CylinderGeometry(1,1,1,7),new T.MeshStandardMaterial({roughness:.43}));
  localBatch(baubles,new T.SphereGeometry(1,14,10),
    new T.MeshStandardMaterial({roughness:.19,metalness:.14,emissive:0x310c01}));
  localBatch(bulbs,new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial());
  const star=buffer();
  for(const side of [-1,1])for(let j=0;j<10;j++){
    const index=star.positions.length/3;
    star.positions.push(0,starY,.146*side);
    star.colors.push(1,.92,.46);
    for(const k of [j,j+1]){
      const a=tau*k/10,r=k%2?.167:.373;
      star.positions.push(Math.sin(a)*r,starY+Math.cos(a)*r,0);
      star.colors.push(1,j%2?.70:.32,j%2?.14:.016);
    }
    star.indices.push(index,index+1,index+2);
  }
  const finial=finish(star,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));
  treeRoot.add(finial);finial.rotation.y=-.16;
  const crownGlow=halo(treeRoot,0,starY,.03,1.76,0xffae38,.84);
  light(treeRoot,0,.79,.12,7.8,4.45);
  const geometry=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry());
  geometry.instanceCount=shine.length;
  const attr=(name,n,get)=>geometry.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(shine.flatMap(get)),n));
  attr('center',3,([p])=>p.toArray());
  attr('tint',3,([,color])=>spruce.set(color).toArray());
  attr('span',1,([,,size])=>[size]);
  const gleam=new T.ShaderMaterial({
    uniforms:{seconds:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      attribute vec3 center,tint;
      attribute float span;
      uniform float seconds;
      varying vec2 xy;
      varying vec3 warmth;
      void main(){
        float phase=dot(center,vec3(19.,3.,21.));
        float power=.79+.21*sin(phase+seconds*1.9);
        warmth=tint*power;
        xy=uv*2.-1.;
        vec4 p=modelViewMatrix*vec4(center,1.);
        p.xy+=position.xy*span*power;
        p.z+=.047;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec2 xy;
      varying vec3 warmth;
      void main(){
        float r=length(xy);
        float glow=pow(max(0.,1.-r),3.4);
        gl_FragColor=vec4(warmth+vec3(.9)*exp(-95.*r*r),glow);
      }`
  });
  const sparkle=new T.Mesh(geometry,gleam);
  geometry.boundingSphere=new T.Sphere(new V(0,2.6,0),3.4);
  sparkle.raycast=()=>{};treeRoot.add(sparkle);
  for(const [x,z,w,h,angle,wrapColor] of [
    [-.94,.98,.5,.39,.29,0x9b1621],[-.49,1.26,.36,.49,-.11,0x1e6557],
    [.41,1.28,.56,.32,-.31,0xb52b22],[.96,1.05,.36,.39,.27,0xdd9e4d],
    [1.29,.55,.44,.45,-.08,0x23523e],[-.69,-1.04,.45,.33,.1,0xb52b22]
  ]){
    const gift=group(treeRoot,x,0,z);gift.rotation.y=angle;
    contact(centerX+x,centerZ+z,w,w,angle);
    box(gift,0,h*.5,0,w,h,w,wrapColor);
    box(gift,0,h-.028,0,w+.022,.068,w+.022,wrapColor);
    const ribbon=new T.MeshStandardMaterial({color:0xffcf72,roughness:.38,emissive:0x341602});
    box(gift,0,h*.5,0,.061,h+.028,w+.026,ribbon);
    box(gift,0,h*.5,0,w+.026,h+.03,.061,ribbon);
    for(const sign of [-1,1]){
      const loop=new T.Mesh(new T.TorusGeometry(.055,.012,5,12),ribbon);
      loop.scale.set(1.38,.6,1);loop.rotation.z=sign*.44;
      loop.position.set(sign*.066,h+.054,0);gift.add(loop);
    }
  }
  return {treeRoot,sites,animate(t){
    gleam.uniforms.seconds.value=t;
    crownGlow.material.opacity=.79+.12*Math.sin(t*1.44);
  }};
}
