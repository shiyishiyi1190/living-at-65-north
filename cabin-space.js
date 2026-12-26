// Shared coordinate system: desktop at y=0, eye looking down -Z into the gable.
function cabinSpace(T,scene,record,kit,live){
  const {group,box,rod,cyl,ring,oval,plane,put,mesh,hit,mat,lit,draw,texture,halo,shadow,
    random,oak,walnut,ebony,deskWood,deskFrame,gold,copper,black,linen,led,grain,books}=kit;
  const pi=Math.PI,half=pi/2,floor=-.78,play=kit.play;
  const visit=(obj,key)=>hit(obj,live.names[key],()=>live.open(key),key);
  const shell=group(scene),common=group(scene),east=group(scene),west=group(scene);
  let room=shell,glow=0xffb963;
  const pool=(x,z,w,d,o=.85)=>shadow(room,x,z,w,d,floor+.005,o);
  const light=(p,x,y,z,intensity,range)=>put(p,new T.PointLight(glow,intensity,range),x,y,z);
  const weave=draw(512,512,(c,w,h)=>{
    c.fillStyle='#ecdfcd';c.fillRect(0,0,w,h);
    for(let j=0;j<h;j+=3)for(let i=0;i<w;i+=3){
      c.fillStyle=random()<.5?'#ffefd95a':'#84644545';
      c.fillRect(i+(j%2),j,2,2);
    }
  });
  weave.wrapS=weave.wrapT=T.RepeatWrapping;weave.repeat.set(2,2);
  const fabric=col=>mat(col,.97,0,weave),cream=fabric(0xfde9d1);
  const moss=fabric(0x376664),rust=fabric(0xa64b2f);
  // Cut separate strips across the grain so each narrow plank shows its own rings.
  function timber(palette,upright,roughness){
    return palette.map((col,i)=>{
      const strip=grain.clone(),n=palette.length;
      strip.repeat.set(1,1/n);
      strip.offset.y=(i+Number(upright))/n;
      if(upright)strip.rotation=half;
      strip.needsUpdate=true;
      // Attenuate indirect light at the eaves, floor seams and side walls.
      const wood=mat(col,roughness,0,strip);
      wood.onBeforeCompile=shader=>{
        shader.vertexShader='varying vec3 vCabin;\n'+shader.vertexShader.replace('#include <project_vertex>', `
          #include <project_vertex>
          vec4 localTimber=vec4(transformed,1.);
          #ifdef USE_INSTANCING
            localTimber=instanceMatrix*localTimber;
          #endif
          vCabin=(modelMatrix*localTimber).xyz;`);
        shader.fragmentShader='varying vec3 vCabin;\n'+shader.fragmentShader.replace('#include <opaque_fragment>', `
          float edge=smoothstep(2.75,3.75,abs(vCabin.x));
          float eave=smoothstep(1.02,1.85,vCabin.y+.24*abs(vCabin.x));
          float feet=1.-smoothstep(-.8,-.24,vCabin.y);
          float seam=feet*(1.-smoothstep(-.59,.27,vCabin.z));
          float shade=max(max(.66*edge,.76*eave),max(seam,feet*smoothstep(2.55,4.12,vCabin.z)));
          outgoingLight*=mix(vec3(1.),vec3(.19,.28,.49),shade);
          #include <opaque_fragment>`);
      };
      return wood;
    });
  }
  const boards=timber([0xe5b981,0xd4a374,0xe2b07c,0xd9ad7b,0xd29e6e],true,.63);
  const flooring=timber([0xbf8e67,0xce9869,0xc69772,0xd0a174,0xc28c64],false,.59);
  const plank=()=>boards[Math.floor(random()*boards.length)];
  // Open front, solid rear wall, sloping rafters. The window occupies an actual opening.
  box(room,0,floor-.073,1.7,7.52,.082,4.96,ebony);
  for(let i=0;i<29;i++){
    const m=flooring[(i*3+Math.floor(i/4))%flooring.length];
    box(room,0,floor-.021,-.59+i*.203,7.48,.042,.202,m,.002);
  }
  const beam=mat(0x95634a,.72,0,grain);
  const slope=.286,ceiling=group(room);
  for(const a of [-1,1]){
    box(room,a*2.82,.395,-.689,1.83,2.55,.13,ebony);
    box(room,a*3.746,.395,1.655,.106,2.46,4.81,ebony);
    for(let i=0;i<13;i++){
      const x=2.002+i*.135;
      const h=3.466-x*slope;
      box(room,x*a,floor+h/2,-.616,.134,h,.056,plank(),.004);
    }
    for(let i=0;i<28;i++)box(room,a*3.69,.41,-.522+i*.167,.064,2.42,.166,plank(),.004);
    box(room,2.809*a,-.699,-.549,1.76,.15,.102,walnut,.009);
    box(room,a*3.64,-.698,1.65,.1,.15,4.63,walnut,.009);
    box(room,a*3.59,.42,-.535,.146,2.48,.157,oak,.009);
    const roof=group(ceiling,1.867*a,2.695-1.867*slope,1.65);
    roof.rotation.z=-a*Math.atan(slope);
    box(roof,0,.026,0,3.96,.09,4.8,walnut);
    for(let i=0;i<14;i++)box(roof,-1.82+i*.28,-.027,0,.278,.042,4.79,plank(),.004);
    for(const z of [-2.14,-.55,1.04,2.27]){
      box(roof,0,-.105,z,3.97,.164,.153,beam,.011);
      box(roof,0,-.192,z+.012,3.96,.022,.13,walnut,.004);
    }
    box(room,a*3.58,1.552,1.63,.169,.185,4.78,walnut,.01);
  }
  box(ceiling,0,2.51,1.6,.183,.223,4.77,walnut,.013);
  for(const x of [-1.95,1.95])box(room,x,.55,-.521,.079,2.82,.139,oak,.009);
  room=common;
  pool(0,0,3.3,1.58);
  for(const x of [-1.204,1.204])pool(x,0,.47,1.24);
  // Tufted wool rug with woven diamonds and a bound edge.
  const rugMap=draw(1536,1024,(c,w,h)=>{
    c.fillStyle='#a77965';c.fillRect(0,0,w,h);
    for(let j=0;j<h;j+=6)for(let i=0;i<w;i+=6){
      const q=Math.abs((i%112)-56)+Math.abs((j%140)-70)*.8;
      const n=(q<10||Math.abs(q-42)<4||Math.abs(q-29)<4)?.26:.08;
      c.fillStyle='rgba(255,247,223,'+(n+random()*.22)+')';
      c.fillRect(i,j,5,4);
      c.fillStyle='#78554a40';c.fillRect(i,j+4,4,1);
    }
    for(const edge of [12,23,44,48]){
      c.strokeStyle='#fce5be';c.lineWidth=3;c.strokeRect(edge,edge,w-edge*2,h-edge*2);
    }
  });
  room=shell;
  const rug=group(room,-.067,floor,1.91);
  box(rug,0,.026,0,2.95,.047,1.952,cream,.021);
  plane(rug,0,.05,0,2.93,1.946,mat(0xffebd4,.96,0,rugMap),true);
  for(let i=0;i<100;i++)rod(rug,[-1.45+.029*i,.022,.955],[-1.446+.029*i,.016,1.012+random()*.021],.007,cream,6);
  pool(-.08,1.97,4.3,2.74);
  // Warm green swivel chair, blanket and castors.
  const office=visit(group(scene,.14,floor+.051,.902),'desk');
  office.rotation.y=-.125;
  shadow(office,0,0,1.07,.88);
  for(let i=0;i<5;i++){
    const a=i*pi*.4,x=.31*Math.cos(a),z=.31*Math.sin(a);
    rod(office,[0,.106,0],[x,.055,z],.023,black);
    oval(office,x,.035,z,.046,.034,.033,black);
  }
  cyl(office,0,.236,0,.04,.303,black);
  const swivel=group(office);play.chair(swivel);
  box(swivel,0,.396,0,.598,.155,.521,moss,.074);
  box(swivel,0,.609,.209,.588,.457,.127,moss,.061).rotation.x=.065;
  for(const a of [-1,1])box(swivel,.272*a,.503,.015,.076,.244,.4,moss,.037);
  const knit=fabric(0xe6c7a6);
  box(swivel,.15,.642,.292,.241,.407,.038,knit,.018).rotation.x=.062;
  box(swivel,.15,.837,.223,.245,.059,.2,knit,.027);
  for(let i=0;i<13;i++){
    const x=.038+i*.018;
    rod(swivel,[x,.45,.28],[x+.006,.36+random()*.02,.289],.005,cream,8);
    if(i%2===0)rod(swivel,[x,.444,.3],[x+.001,.827,.322],.004,cream,8);
  }
  // Framed image, pinned material studies and easel.
  room=common;
  const framed=visit(group(room,-3.132,1.093,-.545),'frame');
  function picture(p,w,h,image,rim=oak){
    box(p,0,0,0,w,h,.046,rim,.006);
    box(p,0,0,.025,w-.046,h-.046,.012,linen,.004);
    return plane(p,0,0,.032,w-.12,h-.12,lit(0xf4ddc2,image));
  }
  // Print and sketch studies stay independent of the user's photo wall.
  const vista=draw(900,1080,(c,w,h)=>{
    const wash=c.createLinearGradient(0,0,0,h);
    for(const [v,color] of [[0,'#353b77'],[.46,'#e48f79'],[.57,'#ffd894'],[1,'#2d3a65']])wash.addColorStop(v,color);
    c.fillStyle=wash;c.fillRect(0,0,w,h);
    c.fillStyle='#fff0bf';c.beginPath();c.arc(582,409,91,0,2*pi);c.fill();
    for(let i=0;i<260;i++){
      c.fillStyle='rgba(255,236,174,'+random()*.44+')';
      c.fillRect(580-(random()-.5)*320,627+random()*391,random()*69,random()*4+1);
    }
    const fill=(d,col)=>{c.fillStyle=col;c.fill(new Path2D(d))};
    fill('M0 464L112 493L244 326L345 437L416 393L574 533L825 457L900 536V614H0Z','#494462');
    fill('M134 466L244 326L345 437L292 409L260 382L275 428L232 384L211 423L206 400Z M363 431L416 393L488 454L419 424L419 437Z','#fbc1a1');
    fill('M0 544L386 600L559 644L0 819Z M900 520L577 649L900 713Z','#32304c');
    fill('M0 715L308 853L693 924L900 829V1080H0Z','#222538');
    for(let i=0;i<9000;i++){
      c.fillStyle=random()>.5?'#ffda970b':'#140e310a';c.fillRect(random()*w,random()*h,6,3);
    }
  });
  play.cable(framed,picture(framed,.465,.564,vista));
  const board=visit(group(room,-2.389,.928,-.527),'board');
  box(board,0,0,0,.755,1.018,.062,oak,.014);
  box(board,0,0,.038,.694,.961,.019,fabric(0x51412b),.004);
  const pin=texture(live.pin);
  for(let i=0;i<4;i++){
    const x=(i%2-.5)*.319,y=i<2?.19:-.18;
    const leaf=group(board,x,y,.061+i*.004);leaf.rotation.z=[.08,-.11,-.079,.054][i];
    play.sway(leaf,'拨动图钉纸',i%2?1:-1);
    box(leaf,0,0,0,.27,.318,.004,linen);
    const image=i===3?vista:texture(sketch(i));
    if(i!==3){image.repeat.x=.45;image.offset.x=i===1 ? .04 : .51}
    plane(leaf,0,0,.003,.253,.303,lit(0xffebd2,image));
    oval(leaf,0,.138,.01,.015,.015,.015,copper);
  }
  const saved=plane(board,.084,.014,.11,.415,.472,lit(0xffffff,pin));
  saved.rotation.z=.08;
  const easel=visit(group(room,-1.586,floor,.066),'art');easel.rotation.y=.19;
  for(const a of [-1,1])rod(easel,[.263*a,0,.11],[.08*a,1.23,-.1],.028,walnut);
  rod(easel,[0,0,-.339],[0,1.36,0],.025,walnut);
  box(easel,0,.745,0,.06,1.477,.059,oak);
  box(easel,0,.564,.12,.626,.043,.138,oak,.006);
  const canvas=group(easel,0,.921,.105);canvas.rotation.x=-.154;
  box(canvas,0,0,0,.55,.654,.055,linen,.003);
  // Preview and brush canvases have different resolutions. Each owns its GPU storage.
  const previewMap=texture(live.sheet),brushMap=texture(live.art);
  const artInk=lit(0xffffff,live.art.hidden?previewMap:brushMap);artInk.transparent=true;
  const landscape=plane(canvas,0,0,.028,.547,.65,lit(0xffe3c5,vista));
  const easelFace=plane(canvas,0,0,.029,.547,.65,artInk);
  easelFace.userData.paint=true;
  box(easel,0,1.263,.074,.155,.048,.078,walnut,.006);
  const stool=group(easel,.193,0,.366);
  cyl(stool,0,.378,0,.142,.055,oak);
  for(let i=0;i<3;i++){
    const a=i*2.094;
    rod(stool,[.158*Math.sin(a),0,.158*Math.cos(a)],[.084*Math.sin(a),.369,.084*Math.cos(a)],.019,walnut);
  }
  cyl(stool,0,.452,0,.046,.099,walnut);
  for(let i=0;i<6;i++)rod(stool,[.003*i,.46,0],[(i-2.5)*.025,.574+random()*.083,.023*Math.sin(i)],.005,oak,6);
  pool(-1.577,.2,1.14,1.35);
  room=west;
  const reading=visit(group(room),'books');
  const foot=group(reading,-1.873,floor,1.49);
  for(const x of [-.17,.17])for(const z of [-.125,.125])cyl(foot,x,.09,z,.022,.18,walnut,.035);
  play.bounce(box(foot,0,.212,0,.548,.21,.453,cream,.099),'按脚凳');
  pool(-2.447,.98,1.98,1.65);pool(-1.873,1.51,.87,.72);
  const end=group(reading,-2.974,floor,1.349);
  cyl(end,0,.177,0,.131,.35,walnut);
  cyl(end,0,.359,0,.177,.036,oak);
  const taper=group(end);
  play.candle(taper,cyl(taper,0,.444,0,.051,.143,linen),
    oval(taper,0,.532,0,.011,.029,.011,led),halo(taper,0,.541,0,.44,0xff8a35,.64),
    light(taper,0,.55,.04,.113,.75));
  pool(-2.968,1.351,.52,.61);
  // Slumped duvet: displace both faces of a rounded volume with broad folds.
  room=east;
  const bed=visit(group(room,2.44,floor,.772),'lamp');
  pool(2.44,.79,2.68,3.34);
  box(bed,0,.201,0,1.634,.282,2.374,walnut,.03);
  box(bed,0,.627,-1.13,1.656,.927,.138,walnut,.043);
  box(bed,0,.386,.018,1.641,.245,2.26,cream,.112);
  const duvetGeo=new T.BoxGeometry(1.777,.47,1.88,76,14,82),points=duvetGeo.attributes.position;
  const inner=new T.Vector3(),v=new T.Vector3();
  for(let i=0;i<points.count;i++){
    v.fromBufferAttribute(points,i);
    inner.copy(v).clamp(new T.Vector3(-.736,-.079,-.787),new T.Vector3(.736,.079,.787));
    v.sub(inner).normalize().multiplyScalar(.153).add(inner);
    const x=v.x,z=v.z;
    const folds=.021*Math.sin(21*x+1.8*Math.cos(3.2*z))+.012*Math.sin(39*x+2*z+Math.sin(10*z))+.014*Math.sin(12*z+x*5);
    v.y+=folds-.18*Math.pow(Math.abs(x)/.889,6)-.182*Math.pow(Math.max(0,z)/.94,7);
    points.setXYZ(i,x+.48*folds,v.y,z+.52*folds);
  }
  duvetGeo.computeVertexNormals();
  const duvet=mesh(bed,duvetGeo,fabric(0xb9c7cf),0,.523,.356);
  play.bounce(duvet,'拍松被子',.64,88);
  box(bed,0,.741,-.432,1.696,.146,.29,fabric(0x779699),.071);
  for(const x of [-.394,.394]){
    box(bed,x,.778,-.902,.775,.53,.233,cream,.114).rotation.set(-.307,x*.21,x*.061);
    box(bed,x,.752,-.67,.684,.39,.234,fabric(0xe6c8a7),.109).rotation.set(-.377,-.1,x*.16);
  }
  const pillow=box(bed,0,.84,-.57,.48,.392,.158,rust,.075);
  pillow.rotation.set(-.27,.054,-.134);play.bounce(pillow,'拍一拍枕头',1.12,151);
  for(const x of [1.457,3.497]){
    const night=visit(group(room,x,floor,-.133),'lamp');
    cyl(night,0,.276,0,.174,.55,walnut);
    cyl(night,0,.563,0,.164,.047,oak);
    pool(x,-.126,.645,.63);
    if(x<2){
      cyl(night,0,.616,0,.112,.056,gold);
      play.lamp(night,oval(night,0,.748,0,.135,.124,.135,led),
        halo(night,0,.77,.042,.695,0xffac4e,.55),light(night,0,.85,.1,.664,1.7));
    }else{
      oval(night,0,.683,0,.086,.112,.086,copper);
      for(let i=0;i<11;i++){
        const x=Math.sin(i*2.4)*.099,y=.848+random()*.112,z=.093*Math.cos(i*2.4);
        rod(night,[0,.694,0],[x,y,z],.003,moss);
        oval(night,x,y,z,.045,.038,.042,fabric(0x957394));
      }
    }
  }
  room=common;
  const photos=visit(group(room,2.77,1.188,-.491),'wall');
  const frames=[];
  const prints=live.prints.map((el,i)=>{
    const x=(i%4-1.5)*.334,y=(i<4?.21:-.17)+.118*x*x;
    const sheet=hit(group(photos,x,y,.025),'取下照片',()=>live.pick(i),'wall');
    frames.push(sheet);
    sheet.rotation.z=Math.sin(3.73*i+.66)*.145;
    const image=texture(el);
    box(sheet,0,0,0,.268,.312,.01,linen);
    plane(sheet,0,0,.006,.261,.308,lit(0xffebc7,image));
    box(sheet,0,.15,.018,.032,.072,.022,oak,.003);
    return image;
  });
  for(const y of [.388,.012]){
    const line=x=>[x,y+.17*x*x,0];
    for(let i=0;i<24;i++){
      const x=-.768+i*.064;
      const bead=group(photos);
      rod(bead,line(x),line(x+.064),.003,ebony,5);
      oval(bead,...line(x),.014,.014,.014,led);
      play.bulb(bead,halo(bead,x,line(x)[1],.026,.141,0xff7b18,.68),Math.floor(i/2));
    }
  }
  light(photos,0,.089,.232,.29,1.48);
  const dog=visit(group(room,1.063,floor+.051,1.755),'pup');
  dog.rotation.y=-.128;
  const pup=sleepingSpaniel(T,dog,kit);
  play.ball(room,pup);
  // Soft reflected lamplight across the rug, below the level of the desktop.
  light(room,.91,.18,1.97,.68,2.19);
  // Side-wall screen, projector, coffee table and books.
  room=east;
  const cinema=visit(group(room,3.383,.695,1.574),'film');cinema.rotation.y=-1.32;
  const slide=texture(live.slide);
  box(cinema,0,0,0,1.93,1.34,.05,black,.014);
  const film=plane(cinema,0,0,.028,1.867,1.292,lit(0xf9ddbd,vista));
  for(const y of [-.657,.667])rod(cinema,[-1.014,y,.031],[1.014,y,.031],.041,walnut);
  shadow(rug,1.09,-.15,1.04,.53,.052,.78);
  shadow(rug,.18,-.84,1.52,.79,.053,.48);
  const table=visit(group(room,1.844,floor,2.848),'film');
  pool(1.844,2.848,1.569,1.426);
  cyl(table,0,.329,0,.56,.065,deskWood,.56,80);
  cyl(table,0,.287,0,.526,.022,deskFrame,.513,80);
  for(let i=0;i<3;i++)cyl(table,.394*Math.cos(i*2.094),.148,.394*Math.sin(i*2.094),.045,.311,deskFrame);
  shadow(table,.105,-.055,.62,.45,.363,.76);
  shadow(table,-.26,.104,.29,.27,.364,.61);
  const stack=group(table,.13,.367,-.076);
  books(stack,0,0);
  const projector=group(stack,0,.251,0);projector.rotation.y=-.07;
  box(projector,0,0,0,.347,.143,.243,linen,.024);
  for(let i=0;i<16;i++)box(projector,-.131+i*.011,0,.122,.005,.059,.005,black);
  cyl(projector,.175,0,0,.054,.059,gold).rotation.z=half;
  cyl(projector,.209,0,0,.042,.014,led).rotation.z=half;
  halo(projector,.222,0,0,.387,0xffaa44,.58);
  const guest=visit(group(table,-.256,.369,.104),'board');
  play.cup(guest,3);
  cyl(guest,0,.061,0,.069,.125,mat(0x6195ad,.26),.057);
  ring(guest,-.069,.064,0,.038,.009,0x6195ad);
  cyl(guest,0,.125,0,.063,.002,ebony);
  const book=group(table,.018,.386,.294);
  book.rotation.y=-.26;hit(book,'翻开阅读角',()=>live.open('books'),'books');
  for(const a of [-1,1])box(book,.071*a,0,0,.145,.028,.19,linen,.005).rotation.z=.138*a;
  const mini=visit(keepsakeMesh(),'model');
  put(record,mini,1.205,.011,.022);mini.scale.setScalar(.094);mini.rotation.y=-.46;
  // The dollhouse is open on the camera side. Close it only when exploring inside.
  const rear=group(scene);
  for(let j=-27;j<=27;j++){
    const h=3.46-Math.abs(j*.136)*slope;
    box(rear,j*.136,floor+h/2,4.01,.135,h,.062,plank()).castShadow=false;
  }
  box(rear,0,floor+.092,3.965,7.48,.184,.055,walnut);
  box(rear,0,.32,3.94,1.24,2.2,.08,walnut);
  box(rear,0,.32,3.884,1.09,2.12,.046,oak);
  oval(rear,.421,.19,3.82,.052,.052,.046,gold);
  rear.visible=false;
  const furniture=[[0,-.06,1.32,.55],[.14,.902,.37],[-2.46,.76,.61],
    [-1.58,.1,.41],[-1.92,1.48,.32],[-1.69,2.75,1.18,.42],
    [2.44,.78,.92,1.21],[1.84,2.85,.64],[.88,1.85,.29]];
  return {
    office,frames,ceiling,rear,
    startWalk:near=>roomWalker([-3.12,3.25,.08,3.69],furniture,near?[-.49,1.42]:[0,3.49],floor+1.61),
    arrange(full,mixed){
      shell.visible=west.visible=!full;
      east.visible=!(full||mixed);
    },
    showExhibit(open){landscape.visible=easelFace.visible=!open},
    pet:pup.pet,
    update(key){
      if(key==='pin'){saved.visible=!live.pin.hidden;pin.needsUpdate=true}
      if(key==='art'){artInk.map=live.art.hidden?previewMap:brushMap;artInk.map.needsUpdate=true}
      if(key==='photos')for(const im of prints)im.needsUpdate=true;
      if(key==='film'){film.material.map=slide;slide.needsUpdate=true}
    },
    tick(dt,camera,playing){
      mini.rotation.y=live.spin();
      return pup.tick(dt,camera,playing);
    }
  };
}
