// The counter faces across the foot of the ridge, away from the boathouse.
function buildFestivalCart({T,ground,footprints,contact,group,box,egg,cyl,beam,mesh,light,halo,lantern,amber}){
  const cart=ground(22.45,24.78),angle=-1.56;
  cart.rotation.y=angle;
  cart.userData.visit='meadow';
  const sin=Math.sin(angle),cos=Math.cos(angle);
  function footprint(x,z,width,depth,round=false){
    const u=cart.position.x+x*cos+z*sin,v=cart.position.z-x*sin+z*cos;
    contact(u,v,width,depth,angle,round);
    footprints.push({x:u,z:v,sin,cos,halfWidth:width/2+.2,back:depth/2+.2,front:depth/2+.2});
  }
  footprint(0,0,1.84,.94);
  footprint(0,-.77,.88,.77,true);
  footprint(1.13,-.04,.56,.65);

  // Bake the rigid pieces of each joint into a single draw, sharing the
  // scene's moon and local light shader. Keep glass and lights separate.
  const finish=new T.MeshStandardMaterial({vertexColors:true,roughness:.76});
  function bake(part){
    part.updateMatrixWorld(true);
    const vertices=[],colors=[],indices=[],normals=[];
    const inverse=part.matrixWorld.clone().invert(),v=new T.Vector3();
    part.traverse(o=>{
      if(!o.isMesh)return;
      const transform=new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld);
      const normal=new T.Matrix3().getNormalMatrix(transform);
      const {attributes:{position,normal:n},index}=o.geometry;
      const base=vertices.length/3,c=o.material.color;
      for(let i=0;i<position.count;i++){
        v.fromBufferAttribute(position,i).applyMatrix4(transform).toArray(vertices,vertices.length);
        v.fromBufferAttribute(n,i).applyMatrix3(normal).normalize().toArray(normals,normals.length);
        colors.push(c.r,c.g,c.b);
      }
      for(let i=0;i<(index?index.count:position.count);i++)indices.push(base+(index?index.getX(i):i));
    });
    const geometry=new T.BufferGeometry();
    geometry.setIndex(indices);
    for(const [key,array] of [['position',vertices],['normal',normals],['color',colors]])
      geometry.setAttribute(key,new T.Float32BufferAttribute(array,3));
    part.clear();
    part.add(new T.Mesh(geometry,finish));
  }
  const cream=0xffefd3,white=0xfff8e8,red=0xc32126,wine=0x851c28,leather=0x38222a;
  const gold=0xeda64a,bronze=0xb97938,pine=0x195242;
  const ring=(p,x,y,z,r,w,c)=>mesh(new T.TorusGeometry(r,w,8,36),p,x,y,z,1,1,1,c);
  function turned(p,y,profile,c,depth=1){
    const geo=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),32);
    return mesh(geo,p,0,y,0,1,1,depth,c);
  }
  // Vary the radius along the centreline for curved folds, whiskers and the hat.
  function curl(p,path,c){
    const curve=new T.CatmullRomCurve3(path.map(([x,y,z])=>new T.Vector3(x,y,z)));
    const segments=24,sides=12,geo=new T.TubeGeometry(curve,segments,1,sides,false);
    const pos=geo.attributes.position,v=new T.Vector3();
    for(let i=0;i<=segments;i++){
      const u=curve.getUtoTmapping(i/segments),point=curve.getPoint(u);
      const k=u*(path.length-1),j=Math.min(Math.floor(k),path.length-2);
      const radius=T.MathUtils.lerp(path[j][3],path[j+1][3],k-j);
      for(let a=0;a<=sides;a++){
        const id=i*(sides+1)+a;
        v.fromBufferAttribute(pos,id).sub(point).multiplyScalar(radius).add(point);
        pos.setXYZ(id,v.x,v.y,v.z);
      }
    }
    geo.computeVertexNormals();
    mesh(geo,p,0,0,0,1,1,1,c);
  }

  const wagon=group(cart);
  box(wagon,0,.56,0,1.68,.63,.74,wine);
  for(const y of [.26,.865])box(wagon,0,y,0,1.76,.062,.8,bronze);
  for(const side of [-1,1]){
    for(let i=-5;i<=5;i++)box(wagon,i*.147,.56,side*.375,.142,.54,.018,i%2?0x9a2632:0xa32a33);
    for(const y of [.338,.785])box(wagon,0,y,side*.389,1.58,.013,.015,gold);
    for(const end of [-1,1]){
      box(wagon,side*.827,.56,end*.36,.052,.58,.07,bronze);
      const wheel=group(wagon,side*.61,.247,end*.441);
      ring(wheel,0,0,0,.222,.031,leather);
      ring(wheel,0,0,0,.201,.012,bronze);
      for(let j=0;j<6;j++)box(wheel,0,0,0,.021,.405,.024,bronze).rotation.z=j*Math.PI/6;
      egg(wheel,0,0,0,.065,.065,.057,gold);
    }
    ring(wagon,0,.56,side*.401,.18,.013,gold);
  }
  box(wagon,0,.922,0,1.87,.074,.9,0x623426);
  box(wagon,0,.962,0,1.89,.034,.92,0xeff6ff);
  // Leave the sightline above the counter clear. The glowing sign is on the apron.
  const star=new T.Shape();
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5,r=i%2?.069:.147;
    const x=r*Math.sin(a),y=r*Math.cos(a);
    if(i===0)star.moveTo(x,y);else star.lineTo(x,y);
  }
  const starGeo=new T.ExtrudeGeometry(star,{depth:.022,bevelEnabled:false});
  mesh(starGeo,cart,0,.56,.401,1,1,1,amber);
  halo(cart,0,.56,.443,.86,0xff9f37,.39);
  // Recess the original wishing star in a miniature glass globe below his beard.
  const globe=group(wagon,0,.98,.085);
  turned(globe,0,[[.148,0],[.148,.021],[.13,.03],[.12,.067],[0,.067]],bronze);
  cyl(globe,0,.042,0,.133,.031,wine);
  cyl(globe,0,.07,0,.127,.017,gold);
  const glass=new T.MeshStandardMaterial({color:0x9ddcff,transparent:true,opacity:.18,roughness:.17,depthWrite:false});
  egg(cart,0,1.15,.085,.142,.142,.142,glass);
  mesh(starGeo,cart,0,1.154,.085,.58,.58,.55,amber);
  halo(cart,0,1.15,.17,.48,0xffaa42,.43);
  egg(globe,-.074,.251,.09,.014,.027,.009,white).rotation.z=-.64;
  egg(globe,-.094,.212,.098,.009,.009,.005,white);
  for(let j=0;j<16;j++){
    const a=j*2.4,y=.176+.094*Math.sin(j*3.73);
    const r=Math.sqrt(.119**2-(y-.176)**2);
    egg(globe,r*Math.cos(a),y,r*Math.sin(a),.006,.006,.006,white);
  }
  const sprig=new T.SphereGeometry(1,8,6);
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      const size=.026-.005*j;
      box(wagon,s*(.29+j*.092),.56,.4,size*1.55,size*1.55,.023,gold).rotation.z=Math.PI/4;
    }
    lantern(cart,s*.774,.98,.2).scale.setScalar(.78);
    for(let j=0;j<20;j++){
      const x=s*(.024+j*.043),y=.891-.08*Math.sin(j*.164);
      for(const dir of [-1,1]){
        const leaf=mesh(sprig,wagon,x,y+.012*dir,.45,.063,.016,.033,j%2?pine:0x26604c);
        leaf.rotation.z=s*(dir*.59-.25*Math.cos(j*.164));
      }
      if(j%4===1){
        egg(cart,x,y-.014,.486,.016,.016,.016,amber);
        halo(cart,x,y-.014,.496,.155,0xffcb78,.65);
      }
      if(j%4===3)egg(wagon,x,y,.478,.021,.021,.021,red);
    }
  }
  function parcel(x,y,z,w,h,d,color,turn){
    const gift=group(wagon,x,y,z);gift.rotation.y=turn;
    box(gift,0,h/2,0,w,h,d,color);
    box(gift,0,h-.03,0,w+.024,.06,d+.024,color);
    box(gift,0,h/2,0,.056,h+.01,d+.03,gold);
    box(gift,0,h/2,0,w+.03,h+.012,.055,gold);
    for(const s of [-1,1]){
      const bow=ring(gift,.042*s,h+.032,0,.04,.008,gold);
      bow.scale.set(1.25,.54,1);bow.rotation.z=s*.46;
    }
  }
  parcel(1.18,0,-.12,.43,.41,.43,pine,-.16);
  parcel(1.12,.414,-.1,.29,.2,.27,wine,.12);
  parcel(1.08,0,.29,.28,.21,.28,0xbf462a,.22);
  bake(wagon);
  light(cart,-.18,1.76,.86,2.55,3.9);

  const base=group(cart,0,0,-.77);
  for(const s of [-1,1]){
    cyl(base,s*.178,.37,0,.135,.51,red);
    cyl(base,s*.178,.185,0,.148,.31,leather);
    cyl(base,s*.178,.325,0,.16,.064,0x553427);
    egg(base,s*.178,.097,.062,.154,.108,.227,leather);
  }
  bake(base);
  const coat=group(base);
  turned(coat,0,[[0,.39],[.396,.39],[.427,.45],[.409,.63],[.386,.83],[.396,.98],[.358,1.16],[.33,1.29],[.225,1.35],[0,1.37]],red,.84);
  turned(coat,.38,[[.39,0],[.431,.015],[.442,.065],[.434,.11],[.404,.13]],cream,.84);
  turned(coat,.738,[[.382,0],[.409,.01],[.408,.132],[.374,.143]],leather,.85);
  box(coat,0,.81,.35,.195,.134,.033,gold);
  box(coat,0,.81,.37,.132,.077,.02,leather);
  for(const y of [.58,.973,1.1])egg(coat,0,y,.338,.035,.035,.022,gold);
  egg(coat,0,1.307,0,.347,.103,.286,cream);
  bake(coat);

  const head=group(coat,0,1.54,.014);
  const skin=0xffba87,blush=0xf58264;
  egg(head,0,.021,-.053,.332,.32,.297,cream);
  egg(head,0,.038,.054,.285,.286,.246,skin);
  egg(head,0,-.158,.045,.294,.253,.251,white);
  for(const s of [-1,1]){
    egg(head,s*.27,.013,.036,.067,.086,.052,skin);
    egg(head,s*.242,-.066,.156,.067,.148,.065,cream).rotation.z=-s*.28;
    egg(head,s*.166,-.009,.228,.085,.065,.038,0xff9972).rotation.y=s*.57;
    egg(head,s*.189,-.012,.25,.044,.029,.015,blush).rotation.y=s*.57;
    for(let i=1;i<=3;i++){
      const x=i*.067;
      curl(head,[[s*x,-.111,.225,.079],[s*(x+.018),-.21,.27-i*.021,.087],
        [s*x*.78,-.386+i*.035,.263-i*.027,.072],[s*(x*.5-.03),-.491+i*.048,.221,.002]],i%2?white:cream);
    }
    curl(head,[[s*.049,.15,.274,.006],[s*.095,.165,.26,.029],
      [s*.14,.157,.236,.027],[s*.189,.144,.211,.002]],white);
    const glasses=ring(head,s*.12,.056,.309,.073,.0065,bronze);
    glasses.rotation.y=s*.22;glasses.scale.y=.91;
    beam(head,[s*.19,.058,.294],[s*.29,.057,.082],.0055,bronze);
  }
  curl(head,[[0,-.196,.242,.071],[.012,-.29,.249,.085],
    [-.023,-.402,.217,.066],[.012,-.478,.204,.006]],white);
  egg(head,0,-.119,.302,.08,.064,.023,0x652629);
  egg(head,0,-.15,.316,.048,.018,.012,0xd85449);
  for(const s of [-1,1]){
    curl(head,[[s*.009,-.047,.314,.033],[s*.07,-.078,.329,.054],
      [s*.139,-.108,.31,.044],[s*.188,-.11,.288,.023],[s*.224,-.087,.271,.002]],white);
  }
  beam(head,[-.052,.061,.329],[.052,.061,.329],.006,bronze);
  egg(head,0,-.009,.329,.078,.061,.061,0xff9261);
  // Crooked stocking cap and a turned-back fleece brim.
  curl(head,[[0,.191,-.018,.296],[0,.28,-.02,.279],[.042,.415,-.038,.213],
    [.151,.519,-.04,.142],[.289,.518,-.043,.085],[.386,.428,-.04,.04],[.41,.321,-.037,.009]],red);
  const brim=ring(head,0,.237,-.005,.292,.063,white);
  brim.rotation.set(Math.PI/2,0,0);brim.scale.y=.93;
  egg(head,.415,.294,-.032,.087,.089,.088,white);
  bake(head);
  const eyes=group(head,0,.078,0);
  for(const s of [-1,1]){
    egg(eyes,s*.111,0,.281,.021,.031,.013,0x321e21);
    egg(eyes,s*.111-.006,.009,.293,.006,.007,.004,white);
  }
  bake(eyes);

  // Elbow and wrist rotate independently so the mitten stays above the counter.
  const arms=[];
  for(const s of [-1,1]){
    const upper=group(coat,s*.3,1.248,.025);
    egg(upper,0,-.117,0,.128,.217,.129,red);
    bake(upper);
    const forearm=group(upper,0,-.296,0);
    egg(forearm,0,0,.111,.113,.115,.218,red);
    cyl(forearm,0,0,.26,.119,.096,cream).rotation.x=Math.PI/2;
    bake(forearm);
    const glove=group(forearm,0,0,.3);
    egg(glove,0,0,.082,.086,.063,.126,0xab1f29);
    egg(glove,-s*.072,0,.064,.044,.048,.067,0xab1f29).rotation.y=-s*.56;
    bake(glove);
    arms.push({upper,forearm,glove,s});
  }

  let previous=0,greeting=-10,near=false,lookUp=0,turn=0;
  const smooth=T.MathUtils.smoothstep;
  function animate(t,player,playing){
    const dt=Math.min(.1,t-previous);previous=t;
    const dx=player.x-cart.position.x,dz=player.z-cart.position.z;
    const across=dx*cos-dz*sin,front=dx*sin+dz*cos;
    const distance=Math.hypot(dx,dz);
    const welcome=front>.1&&distance<(near?5.5:4.9)&&!playing;
    if(welcome&&(!near||t-greeting>8.5))greeting=t;
    near=welcome;
    lookUp=T.MathUtils.damp(lookUp,playing?1:0,3.6,dt);
    const face=front>-.2&&distance<7?T.MathUtils.clamp(Math.atan2(across,front+.77),-.59,.59):0;
    turn=T.MathUtils.damp(turn,face,4.5,dt);
    const beat=t-greeting;
    const lift=smooth(beat,0,.56)*(1-smooth(beat,2.23,2.82))*(1-lookUp);
    const wave=lift*Math.sin(7.8*(beat-.52));
    coat.position.y=.007*Math.sin(t*2.1);
    coat.rotation.y=lookUp*.24;
    head.rotation.set(.034*Math.sin(2.1*t+.8)-.53*lookUp,turn*(1-lookUp)+.95*lookUp,-.058*lift+.022*Math.sin(t*1.4),'YXZ');
    eyes.scale.y=1-.96*(1-smooth(Math.abs(t%4.3-2.44),.015,.108));
    for(const {upper,forearm,glove,s} of arms){
      const raise=s<0?lift:0;
      upper.rotation.set(-.82,s*-.14,s*(.34+1.59*raise),'YXZ');
      forearm.rotation.set(.82-1.61*raise,0,-s*(.34+1.59*raise),'ZXY');
      glove.rotation.set(.235*(1-raise),0,0);
      if(s<0){
        forearm.rotation.z+=.23*wave;
        glove.rotation.y=.36*wave;
      }
    }
  }
  animate(0,cart.position,false);
  return {animate,position:cart.position};
}
