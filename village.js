function buildVillage({T,scene,height,contact,box,cyl,egg,group,beam,mesh,light,buildShell,glow}){
  const snow=0xe3edf7, timber=0x624439, iron=0x302d38, amber=glow(0xffdb8f);
  const blocks=[], footprints=[], smoke=[], sparks=[];
  const ground=(x,z)=>group(scene,x,height(x,z),z);
  function block(x,z,w,d){blocks.push({x,z,w,d})}
  function open(x,z){
    if(blocks.some(b=>Math.abs(x-b.x)<b.w && Math.abs(z-b.z)<b.d))return false;
    return !footprints.some(h=>{
      const dx=x-h.x,dz=z-h.z;
      const across=h.cos*dx-h.sin*dz,along=h.sin*dx+h.cos*dz;
      return Math.abs(across)<h.halfWidth && along>-h.back && along<h.front;
    });
  }
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=96;
  const ctx=canvas.getContext('2d'),gradient=ctx.createRadialGradient(48,48,0,48,48,48);
  gradient.addColorStop(0,'white');gradient.addColorStop(.28,'rgba(255,255,255,.45)');gradient.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,96,96);
  const soft=new T.CanvasTexture(canvas);
  function halo(parent,x,y,z,size,color,opacity,add=true){
    const sprite=new T.Sprite(new T.SpriteMaterial({map:soft,color,opacity,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending}));
    sprite.position.set(x,y,z);sprite.scale.setScalar(size);parent.add(sprite);return sprite;
  }
  function chimney(parent,x,y,z){
    box(parent,x,y,z,.41,1.25,.45,iron);
    box(parent,x,y+.64,z,.54,.095,.56,snow);
    for(let i=0;i<8;i++)smoke.push({sprite:halo(parent,x,y,z,1,0xb6c7dc,.15,false),x,y:y+.7,z,phase:i/8+x});
  }
  const cream=0xf1dfbc;
  const trim=0x49342b;
  function siding(paint){
    const planks=document.createElement('canvas');
    planks.width=planks.height=256;
    const brush=planks.getContext('2d');
    for(let x=0;x<256;x+=16){
      const shade=brush.createLinearGradient(x,0,x+16,0);
      shade.addColorStop(0,'#766e6b');
      shade.addColorStop(.13,'#fffaf4');
      shade.addColorStop(.87,'#d8d4d0');
      shade.addColorStop(1,'#817671');
      brush.fillStyle=shade;brush.fillRect(x,0,16,256);
    }
    const map=new T.CanvasTexture(planks);
    map.colorSpace=T.SRGBColorSpace;
    return new T.MeshStandardMaterial({map,color:paint,roughness:.92});
  }
  function windowFrame(wall,x,y,w,h){
    box(wall,x,y,.04,w+.16,h+.16,.1,trim);
    box(wall,x,y,.1,w,h,.04,amber);
    box(wall,x,y,.13,w,.057,.05,trim);
    box(wall,x,y,.13,.055,h,.05,trim);
    box(wall,x,y-h/2-.06,.1,w+.23,.082,.22,snow);
    halo(wall,x,y,.17,w*2.2,0xff9d41,.21);
  }
  function attic(wall,y,radius){
    const frame=cyl(wall,0,y,.04,radius+.09,.12,cream);
    frame.rotation.x=Math.PI/2;
    cyl(wall,0,y,.11,radius,.04,amber).rotation.x=Math.PI/2;
    box(wall,0,y,.15,radius*2,.047,.045,trim);
    box(wall,0,y,.15,.047,radius*2,.045,trim);
    halo(wall,0,y,.18,radius*5,0xffa149,.32);
  }
  function roof(house,w,d,eaves,rise,forward,paint,detail){
    // Local ridge runs along Z. The short and long walls swap on side gables.
    const frame=group(house,0,eaves,0);
    if(!forward)frame.rotation.y=Math.PI/2;
    const half=(forward?w:d)/2, length=forward?d:w;
    const slope=Math.atan2(rise,half);
    const run=half+.24;
    const pitch=run/Math.cos(slope);
    const level=rise-run*.5*Math.tan(slope);
    const triangle=new T.Shape();
    // Meet the siding at the eaves without overlapping its top strip.
    triangle.moveTo(-half,0);triangle.lineTo(half,0);triangle.lineTo(0,rise);
    const panel=new T.ShapeGeometry(triangle);
    for(const sign of [-1,1]){
      const end=group(frame,0,0,sign*length/2);
      if(sign<0)end.rotation.y=Math.PI;
      mesh(panel,end,0,0,0,1,1,1,paint);
      if(rise>1.22 && sign===1){
        if(detail==='library')windowFrame(end,0,rise*.34,.64,.68);
        else attic(end,rise*.34,Math.min(.32,rise*.16));
      }
      const plane=group(frame,sign*run*.5,level,0);
      plane.rotation.z=-sign*slope;
      box(plane,0,.02,0,pitch+.05,.17,length+.61,trim);
      box(plane,0,.163,0,pitch+.12,.16,length+.69,snow);
      if(forward)box(plane,0,.013,length/2+.32,pitch+.08,.12,.036,cream);
    }
    box(frame,0,rise+.17,0,.34,.22,length+.68,snow);
  }
  function porch(front,w){
    const width=w*.91;
    box(front,0,.09,.46,width,.18,.94,timber);
    for(const side of [-1,1]){
      const x=side*(width/2-.13);
      box(front,x,1.18,.81,.12,2.23,.12,cream);
      beam(front,[x,1.82,.81],[x-side*.39,2.22,.81],.04,timber);
    }
    const canopy=group(front,0,2.37,.5);
    canopy.rotation.x=.18;
    box(canopy,0,0,0,width+.25,.14,1.15,timber);
    box(canopy,0,.11,0,width+.32,.115,1.17,snow);
  }
  function awning(front,w){
    const shade=group(front,0,2.45,.39);
    shade.rotation.x=.34;
    for(let i=0;i<11;i++){
      const x=(i-5)*w/11,cloth=i%2?0xf3d5a5:0xa52f27;
      box(shade,x,0,0,w/11,.055,.88,cloth);
      box(shade,x,-.078,.43,w/11,.17,.045,cloth);
    }
    box(shade,0,.06,-.26,w+.03,.09,.36,snow);
  }
  function cabin({x,z,angle,w,d,eaves,rise,paint,tile,forward,detail}){
    const house=ground(x,z);house.layers.enable(2);
    house.rotation.y=angle;
    contact(x,z,w+.15,d+.15,angle);
    if(detail==='porch')contact(x+Math.sin(angle)*(d/2+.45),z+Math.cos(angle)*(d/2+.45),w*.93,1,angle);
    const wall=siding(paint);
    buildShell(house,w,d,eaves,tile,wall);
    box(house,0,-.21,0,w+.085,.63,d+.085,iron);
    const front=group(house,0,0,d/2+.01);
    for(const side of [-1,1]){
      const end=group(house,side*w/2,0,0);
      end.rotation.y=side*Math.PI/2;
      for(const edge of [-1,1])box(end,edge*(d/2-.04),eaves/2,.01,.13,eaves,.11,cream);
    }
    roof(house,w,d,eaves,rise,forward,paint,detail);
    if(detail==='porch')porch(front,w);
    if(detail==='bakery')awning(front,w*.95);
    if(detail==='library'){
      box(front,0,3.24,.1,w+.16,.14,.33,cream);
      for(const bx of [-1,1]){
        box(front,bx*(w/2-.11),eaves*.5,.06,.19,eaves,.13,cream);
      }
    }
    if(detail==='shed'){
      for(let i=0;i<3;i++){
        const barrel=group(front,w*.29+i*.27,.26,.28+i*.14);
        cyl(barrel,0,0,0,.195,.51,timber);
        for(const y of [-.15,.15])cyl(barrel,0,y,0,.20,.047,iron);
        cyl(barrel,0,.27,0,.196,.053,snow);
      }
    }
    if(detail==='porch'||detail==='library'||detail==='bakery'){
      const cx=forward?-.56:-w*.31,cz=forward?-d*.23:-.46;
      const top=eaves+rise*(1-2*Math.abs(forward?cx/w:cz/d));
      chimney(house,cx,top+.49,cz);
    }
    halo(front,0,1.42,.09,w*.95,0xffae50,.17);
    if(detail!=='porch'){
      const doorX=[.29,-.35,.28,0,-.32,.13,0,-.29][tile]*w;
      box(front,doorX,.038,.22,tile===5?2.97:1.22,.14,.46,timber);
    }
    house.traverse(part=>part.layers.enable(2));
    const reach=detail==='porch'?1.1:.36;
    const sin=Math.sin(angle),cos=Math.cos(angle);
    footprints.push({x,z,sin,cos,halfWidth:w/2+.2,back:d/2+.2,front:d/2+reach});
  }
  const houses=[
    {x:15,z:7,angle:.28,w:3.75,d:4.25,eaves:2.76,rise:2.43,paint:0xac3c33,tile:0,forward:true,detail:'porch'},
    {x:21.85,z:5,angle:-.22,w:4.7,d:4.1,eaves:5.08,rise:1.68,paint:0x316176,tile:1,forward:true,detail:'library'},
    {x:26.8,z:11,angle:-1.23,w:5.12,d:3.88,eaves:2.96,rise:1.15,paint:0xd0974a,tile:2,forward:false,detail:'bakery'},
    {x:-27,z:18.7,angle:1.91,w:3.88,d:3.54,eaves:2.62,rise:1.24,paint:0x33383e,tile:3,forward:true,detail:'shed'},
    {x:-4.4,z:16.05,angle:-.45,w:4.05,d:3.62,eaves:2.86,rise:1.64,paint:0x697456,tile:4,forward:true},
    {x:-23.8,z:-12.25,angle:.52,w:4.9,d:3.43,eaves:2.49,rise:1.44,paint:0x716357,tile:5,forward:false},
    {x:15.7,z:-7.3,angle:-.58,w:4.32,d:4.05,eaves:4.52,rise:1.5,paint:0xe9dfc6,tile:6,forward:false},
    {x:-15.4,z:30.1,angle:2.83,w:4.7,d:4,eaves:2.73,rise:1.48,paint:0x87492b,tile:7,forward:false}
  ];
  houses.forEach(cabin);

  // Reserve the counter, vendor and parcels before planting winter grass.
  const brass=0xc4873f;
  const cart=buildFestivalCart({T,ground,footprints,contact,group,box,egg,cyl,beam,mesh,light,halo,lantern,amber});
  const winter=buildWinterLandscape({T,scene,height,open,block,contact,houses,group,box,light,halo});
  const lighthouse=ground(-13,-13);
  block(-13,-13,1.48,1.48);
  contact(-13,-13,2.55,2.55,0,true);
  for(let i=0;i<5;i++)mesh(new T.CylinderGeometry(1.26-.11*(i+1),1.26-.11*i,1.54,32),lighthouse,0,i*1.52+.56,0,1,1,1,i%2?0xb4362a:0xfff4dd);
  cyl(lighthouse,0,7.41,0,1.23,.24,iron);
  cyl(lighthouse,0,8,0,.62,1.12,amber);
  for(let i=0;i<10;i++)cyl(lighthouse,.72*Math.cos(i*.628),8,.72*Math.sin(i*.628),.038,1.3,iron);
  mesh(new T.ConeGeometry(1.08,.89,24),lighthouse,0,9,0,1,1,1,0x982822);
  halo(lighthouse,0,8,0,5,0xffcc76,.84);
  lighthouse.traverse(o=>o.layers.enable(2));
  const sweep=group(lighthouse,0,8,0);
  const shaft=new T.Mesh(new T.ConeGeometry(2.1,27,36,1,true),new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`varying float power;void main(){power=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying float power;void main(){gl_FragColor=vec4(1.,.86,.60,.22*power*power);}`
  }));
  shaft.rotation.z=Math.PI/2;shaft.position.x=13.5;sweep.add(shaft);
  const fire=ground(19,14);
  const pennant=group(scene);
  const wire=[];
  for(let i=0;i<=36;i++){
    const u=i/36,x=14+10*u,y=3.48-1.03*Math.sin(u*Math.PI),z=10;
    wire.push(new T.Vector3(x,y,z));
    if(i===0||i===36)cyl(pennant,x,1.72,z,.056,3.62,timber);
    if(i%2===0){
      egg(pennant,x,y-.062,z,.046,.067,.046,amber);
      halo(pennant,x,y-.062,z,.58,0xffb360,.68);
    }
  }
  pennant.add(new T.Line(new T.BufferGeometry().setFromPoints(wire),new T.LineBasicMaterial({color:iron})));
  block(19,14,.72,.72);
  contact(19,14,1.44,1.44,0,true);
  for(let i=0;i<13;i++){
    const a=i*2*Math.PI/13;
    egg(fire,.59*Math.sin(a),.09,.59*Math.cos(a),.17,.13,.17,0x65534b);
    const spark=halo(fire,0,0,0,.087,0xffab43,.9);
    sparks.push(spark);
  }
  for(let i=0;i<5;i++)beam(fire,[.43*Math.sin(i*1.26),.08,.43*Math.cos(i*1.26)],[0,.53,0],.093,0x582a15);
  const flames=Array.from({length:9},(_,i)=>halo(fire,.27*Math.sin(i*2.4),.35,.25*Math.cos(i*2.4),.7,i%2?0xff7516:0xffc357,1));
  const flicker=light(fire,0,.66,0,6,6);
  function bench(x,z,angle){
    const seat=ground(x,z);seat.rotation.y=angle;
    contact(x,z,1.89,.62,angle);
    for(const side of [-1,1])contact(x+side*.71*Math.cos(angle),z-side*.71*Math.sin(angle),.16,.45,angle);
    for(const side of [-1,1])box(seat,side*.71,.22,0,.13,.61,.44,timber);
    box(seat,0,.49,0,1.9,.1,.51,timber);box(seat,0,.55,0,1.92,.045,.52,snow);
    for(const side of [-1,1])box(seat,side*.71,.72,-.19,.09,.58,.08,timber);
    box(seat,0,.92,-.21,1.9,.23,.08,timber);
    return seat;
  }
  bench(16.9,15.32,2.13).userData.visit='fire';
  bench(21.3,14,-1.57);
  contact(0,-13,4.65,3.3);
  const deck=ground(0,-13);
  for(let i=0;i<20;i++)box(deck,0,.01,-1.6+i*.16,4.6,.12,.15,0x73574b);
  for(const side of [-1,1]){
    for(const z of [-1.55,0,1.45])cyl(deck,side*2.21,.5,z,.059,1.08,timber);
    box(deck,side*2.21,1,0,.14,.1,3.25,timber);
    halo(deck,side*2.21,1.18,-1.55,1.04,0xffb654,.7);
    cyl(deck,side*2.21,1.16,-1.55,.084,.24,amber);
  }
  bench(0,-12.35,Math.PI).userData.visit='deck';
  // Open centre on the town side: the player walks straight up onto the planks.
  const ridge=ground(18,34.45);
  ridge.userData.visit='terrace';
  contact(18,34.45,5.8,3.92);
  function lantern(p,x,y,z){
    const s=group(p,x,y,z);
    cyl(s,0,.04,0,.136,.08,iron);
    cyl(s,0,.191,0,.106,.245,amber);
    for(const u of [-1,1])for(const v of [-1,1])cyl(s,u*.075,.196,v*.075,.011,.25,brass);
    mesh(new T.ConeGeometry(.18,.116,8),s,0,.367,0,1,1,1,iron);
    cyl(s,0,.425,0,.029,.06,brass);
    halo(s,0,.2,0,1.06,0xffb960,.57);
    return s;
  }
  for(let j=0;j<22;j++)box(ridge,0,-.032,(j-10.5)*.178,5.82,.14,.17,[0x815543,0x745142,0x89614a][j%3]);
  for(const s of [-1,1]){
    for(const z of [-1.84,0,1.84]){
      box(ridge,s*2.78,.46,z,.17,1.18,.17,timber);
      box(ridge,s*2.78,.99,z,.2,.055,.2,brass);
    }
    box(ridge,s*2.78,.89,0,.19,.13,3.85,timber);
    box(ridge,s*2.78,.97,0,.21,.044,3.86,snow);
    box(ridge,s*2.78,.42,0,.077,.07,3.8,timber);
    box(ridge,s*1.84,.38,-1.84,.16,1.12,.16,timber);
    box(ridge,s*2.31,.76,-1.84,.96,.13,.14,timber);
    box(ridge,s*2.31,.84,-1.84,.98,.044,.17,snow);
    lantern(ridge,s*1.84,.92,-1.84);
    lantern(ridge,s*2.78,1.04,1.84);
    block(18+s*2.35,32.61,.69,.21);
    for(let j=0;j<4;j++){
      const x=18+s*1.87,z=26.75+j*1.52;
      const guide=ground(x,z);
      guide.userData.visit='terrace';
      box(guide,0,.18,0,.136,.65,.136,timber);
      lantern(guide,0,.5,0);
      contact(x,z,.24,.24,0,true);
      block(x,z,.17,.17);
    }
  }
  for(const y of [.35,.87])box(ridge,0,y,1.84,5.7,.12,.14,timber);
  box(ridge,0,.95,1.84,5.74,.045,.16,snow);
  fire.userData.visit='fire';
  lighthouse.userData.visit='beacon';
  function animate(t,player,playing){
    cart.animate(t,player,playing);
    winter.animate(t);
    sweep.rotation.y=t*.29;
    flicker.intensity=6+Math.sin(t*7)+.66*Math.sin(t*17);
    flames.forEach((f,i)=>f.scale.set(.41,.83+.39*Math.sin(t*6+i*7),1));
    sparks.forEach((spark,i)=>{
      const u=(t*.49+i*.37)%1;
      spark.position.set(.21*Math.cos(i*7)+u*.28,.48+u*1.15,.26*Math.sin(i*9+t));
      spark.material.opacity=1-u;
    });
    for(const {sprite,x,y,z,phase} of smoke){
      const u=(t*.128+phase+5)%1;
      sprite.position.set(x+u*u*1.8+.12*Math.sin(6*u+t),y+u*3.5,z);
      sprite.scale.setScalar(.42+u*1.9);sprite.material.opacity=.23*Math.sin(u*Math.PI);
    }
  }
  return {pines:winter.sites,houses,treeRoot:winter.treeRoot,cartPosition:cart.position,animate,open,chimney};
}
