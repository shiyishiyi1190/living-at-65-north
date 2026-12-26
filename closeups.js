// Share the construction tools, but keep GPU resources local to each renderer.
// The outdoor snow lighting patches its materials independently of the room.
// Baked by desk-review/bake-grain.cjs with the same seed as the procedural fallback.
const bakedOak=new Image();
bakedOak.src='oakgrain.png';
bakedOak.decode?.().catch(()=>{});
function cabinToolkit(T,renderer){
  const V=T.Vector3,half=Math.PI/2,brass=0xc08a47;
  let seed=1704;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const geometry=new Map(),materials=new Map();
  function put(parent,obj,x,y,z){parent.add(obj);obj.position.set(x,y,z);return obj}
  const group=(p,x=0,y=0,z=0)=>put(p,new T.Group(),x,y,z);
  function shape(key,build){
    if(!geometry.has(key))geometry.set(key,build());
    return geometry.get(key);
  }
  function mat(color,roughness=.58,metalness=0,map=null){
    const key=[color,roughness,metalness,map?.uuid].join();
    if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({color,roughness,metalness,map}));
    return materials.get(key);
  }
  const lit=(color,map=null)=>new T.MeshBasicMaterial({color,map,toneMapped:false});
  function mesh(p,g,m,x,y,z){
    const o=put(p,new T.Mesh(g,m.isMaterial?m:mat(m)),x,y,z);
    o.receiveShadow=o.castShadow=!o.material.isMeshBasicMaterial;
    return o;
  }
  // Project a subdivided box onto a rounded cuboid. Planar faces retain flat normals.
  function box(p,x,y,z,w,h,d,m,r=0){
    const geo=shape([w,h,d,r].join(),()=>{
      if(!r)return new T.BoxGeometry(w,h,d);
      const g=new T.BoxGeometry(w,h,d,7,7,7),pos=g.attributes.position,n=g.attributes.normal;
      const v=new V(),inner=new V();
      r=Math.min(w/2,h/2,d/2,r);
      for(let i=0;i<pos.count;i++){
        v.fromBufferAttribute(pos,i);
        for(const [a,size] of [['x',w],['y',h],['z',d]]){
          const sign=Math.sign(v[a]);
          inner[a]=sign*(size/2-r);
          v[a]=sign*Math.max(0,(Math.abs(v[a])/size-1/14)*7/3);
        }
        v.normalize();n.setXYZ(i,v.x,v.y,v.z);v.multiplyScalar(r).add(inner);
        pos.setXYZ(i,v.x,v.y,v.z);
      }
      // Avoid stretching textured wood at the edges.
      const uv=g.attributes.uv;
      for(let i=0;i<pos.count;i++){
        v.fromBufferAttribute(pos,i);
        const axis=Math.floor(i/128);
        uv.setXY(i,.5+(axis===0?v.z/d:v.x/w),.5+(axis===1?v.z/d:v.y/h));
      }
      return g;
    });
    return mesh(p,geo,m,x,y,z);
  }
  const cyl=(p,x,y,z,r,h,m,b=r,n=40)=>mesh(p,shape('c'+[r,h,b,n],()=>new T.CylinderGeometry(r,b,h,n)),m,x,y,z);
  function oval(p,x,y,z,a,b,c,m){
    const o=mesh(p,shape('sphere',()=>new T.SphereGeometry(1,32,20)),m,x,y,z);
    o.scale.set(a,b,c);return o;
  }
  function ring(p,x,y,z,r,b,m){
    return mesh(p,shape('r'+[r,b],()=>new T.TorusGeometry(r,b,10,64)),m,x,y,z);
  }
  function rod(p,a,b,r,m,n=16){
    const u=new V(...a),v=new V(...b),o=cyl(p,0,0,0,r,u.distanceTo(v),m,r,n);
    o.position.lerpVectors(u,v,.5);o.quaternion.setFromUnitVectors(new V(0,1,0),v.sub(u).normalize());return o;
  }
  function lathe(p,x,y,z,points,m){
    const o=mesh(p,shape('l'+points,()=>new T.LatheGeometry(points.map(a=>new T.Vector2(...a)),64)),m,x,y,z);
    return o;
  }
  function plane(p,x,y,z,w,h,m,flat=false){
    const o=mesh(p,shape('plane',()=>new T.PlaneGeometry()),m,x,y,z);
    o.scale.set(w,h,1);if(flat)o.rotation.x=-half;
    o.castShadow=false;return o;
  }
  function texture(canvas){
    const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;
    t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;
  }
  function draw(w,h,paint){
    const el=document.createElement('canvas');el.width=w;el.height=h;
    paint(el.getContext('2d'),w,h);return texture(el);
  }
  let grain,shade,oak,walnut,ebony,gold,copper,led,deskWood,deskFrame;
  function prepare(){
    if(bakedOak.naturalWidth===2048){
      grain=texture(bakedOak);seed=29860365;
    }else if(cabinToolkit.wood){grain=texture(cabinToolkit.wood);seed=cabinToolkit.seed}
    else {grain=draw(2048,1024,(c,w,h)=>{
      // One pale, nearly neutral white-oak grain. Tint it once per piece.
      c.fillStyle='#fff1db';c.fillRect(0,0,w,h);
      // Flow lines bend around the knots. A second scale adds the fine open grain.
      for(let i=0;i<7600;i++){
        const y=random()*h,x0=random()*w-400,t=random()*1550+120;
        c.beginPath();
        for(let x=x0;x<x0+t;x+=9){
          const dy=(y-284)/35,k=Math.exp(-dy*dy-((x-565)**2)/27000);
          const v=(y-777)/50,g=Math.exp(-v*v-((x-1470)**2)/54000);
          c.lineTo(x,y+dy*k*34+v*g*44+6*Math.sin(x*.004+y*.013)+2*Math.cos(x*.013+y*.006)+random()*.65);
        }
        c.lineWidth=random()**4*2.7+.42;
        c.strokeStyle=random()<.65?'rgba(107,69,37,'+random()*.24+')':'rgba(255,251,234,'+random()*.42+')';c.stroke();
      }
      for(let i=0;i<19500;i++){
        c.fillStyle=random()<.5?'#692b131e':'#fff6d524';c.fillRect(random()*w,random()*h,random()*15+.2,random()*1.2);
      }
    });
    cabinToolkit.wood=grain.image;cabinToolkit.seed=seed}
    shade=draw(128,128,c=>{
      const g=c.createRadialGradient(64,64,0,64,64,64);
      for(const [k,col] of [[0,'#ffffff'],[.42,'#ffffffaf'],[.75,'#ffffff40'],[1,'#ffffff00']])g.addColorStop(k,col);
      c.fillStyle=g;c.fillRect(0,0,128,128);
    });
    oak=mat(0xf1c991,.54,0,grain);walnut=mat(0xd4a373,.57,0,grain);ebony=mat(0x553c2f,.61,0,grain);
    // The two tables share a dark walnut finish, separate from the room's oak.
    deskWood=mat(0x905e40,.46,0,grain);
    deskFrame=mat(0x72472e,.55,0,grain);
    gold=mat(brass,.27,.66);copper=mat(0xaa552c,.29,.61);led=lit(0xffe3a6);
    // A small studio reflection map gives the metals a window and warm lamp reflection.
    const env=draw(512,256,c=>{
      c.fillStyle='#4f3731';c.fillRect(0,0,512,256);
      c.fillStyle='#454757';c.fillRect(0,0,512,112);
      c.fillStyle='#e2edff';for(let i=0;i<5;i++)c.fillRect(20+24*i,52,21,84);
      c.fillStyle='#fff2cb';c.fillRect(335,80,42,60);c.fillRect(260,50,6,120);
      c.fillStyle='#deb288';c.fillRect(0,159,512,6);
    });
    env.mapping=T.EquirectangularReflectionMapping;prepare.env=env;
  }
  function shadow(p,x,z,w,d,y=.002,opacity=.65){
    const m=new T.MeshBasicMaterial({map:shade,color:0x210e09,transparent:true,depthWrite:false,opacity});
    return plane(p,x,y,z,w,d,m,true);
  }
  function halo(p,x,y,z,size,color,opacity){
    const s=put(p,new T.Sprite(new T.SpriteMaterial({map:shade,color,depthWrite:false,transparent:true,blending:T.AdditiveBlending,opacity})),x,y,z);
    s.scale.setScalar(size);return s;
  }
  function batchDetails(parent){
    const sets=new Map();
    for(const o of parent.children){
      if(o.isGroup){batchDetails(o);continue}
      if(!o.isMesh||o.isInstancedMesh||o.children.length||o.material.transparent||
         o.userData.action||!o.material.isMeshStandardMaterial)continue;
      const geo=o.geometry,p=geo.parameters;
      let base=geo,scale;
      if(geo.type==='BoxGeometry'&&p.widthSegments===1){
        base=shape('unit-box',()=>new T.BoxGeometry());
        scale=new V(p.width,p.height,p.depth);
      }else if(geo.type==='CylinderGeometry'&&p.radiusTop===p.radiusBottom){
        base=shape('tube'+p.radialSegments,()=>new T.CylinderGeometry(1,1,1,p.radialSegments));
        scale=new V(p.radiusTop,p.height,p.radiusTop);
      }
      const key=[base.id,o.material.id,o.castShadow,o.receiveShadow].join();
      if(!sets.has(key))sets.set(key,{base,items:[]});
      sets.get(key).items.push({o,scale});
    }
    for(const {base,items} of sets.values()){
      if(items.length<5)continue;
      const first=items[0].o,instances=new T.InstancedMesh(base,first.material,items.length);
      instances.castShadow=first.castShadow;instances.receiveShadow=first.receiveShadow;
      items.forEach(({o,scale},i)=>{
        o.updateMatrix();
        instances.setMatrixAt(i,scale?o.matrix.clone().scale(scale):o.matrix);
        parent.remove(o);
      });
      parent.add(instances);
    }
  }
  prepare();
  return {env:prepare.env,group,box,rod,cyl,ring,oval,plane,put,mesh,mat,lit,draw,halo,shadow,batchDetails,grain,shade,oak,walnut,ebony,gold,copper,led,deskWood,deskFrame,shape,lathe,texture,random};
}

// Exterior and interior share the same renderer and animation loop.
function cabinCloseups(room,dock,tray,node,callbacks){
  const T=THREE,V=T.Vector3,pi=Math.PI,half=pi/2;
  const layer=node(room,'div','still-life');
  const angle=action(dock,'俯视',toggleAngle),menu=action(dock,'作品',toggleTray);
  angle.className=menu.className='still-control';
  const entry=node(room,'button','room-entry');
  node(entry,'span','','拖动旋转　·　点门进屋  ↗');
  entry.setAttribute('aria-label','走进小屋，方向键左右旋转、上下缩放，回车进屋');
  entry.addEventListener('keydown',e=>porch?.keys(e));
  const unfold=action(room,'展开地图',()=>startEntry(unfold,'walk',true),'compass');
  unfold.className='unfold-map';
  let porch,vitrine,westSide;
  const exterior=node(room,'div','exterior-nav');
  exterior.hidden=true;
  const prev=action(exterior,'‹',()=>porch.step(-1));
  const back=action(exterior,'看全屋',()=>porch.back());
  const next=action(exterior,'›',()=>porch.step(1));
  const hintOutside=node(exterior,'span','');
  prev.setAttribute('aria-label','上一处');next.setAttribute('aria-label','下一处');
  hintOutside.setAttribute('aria-live','polite');
  for(const name of ['pointerdown','pointerup','pointermove','wheel'])exterior.addEventListener(name,e=>e.stopPropagation());
  function navigation(i,item){
    exterior.hidden=i<0;entry.hidden=!opening||i>=0;
    if(item)hintOutside.textContent=item[0]+'  ·  '+item[5];
    if(i<0&&exterior.contains(document.activeElement))entry.focus({preventScroll:true});
  }
  entry.hidden=true;
  let opening=false,descent=0,startedAt=0;
  function cutaway(on){
    space.ceiling.position.y=0;
    space.ceiling.visible=!on;
    desk.cutaway(on);
    scene.background.setHex(on?0x142338:0x130f18);
  }
  function entryMode(on){
    const wasOpen=opening;
    opening=on;entry.hidden=!on;exterior.hidden=true;
    room.classList.toggle('arriving',on);
    if(space)cutaway(false);
    if(on||wasOpen)porch?.reset(on);
    if(renderer)renderer.domElement.style.opacity='';
    if(on&&document.activeElement?.matches(":focus-visible"))entry.focus({preventScroll:true});
  }
  entry.onclick=e=>{e.stopPropagation();enterHouse()};
  function enterHouse(){
    if(!opening||descent)return;
    entry.blur();play.wake();play.sound(203,'wood',.65);
    startedAt=performance.now();descent=.001;moving=true;entry.classList.add('descending');
  }
  function arrive(){
    descent=0;entryMode(false);entry.classList.remove('descending');
    curios.home();vitrine.sync();
    pose(0,true);dirty=true;
    if(curios.fresh.length)curios.seen();
    if(!reduced)renderer.domElement.animate([{opacity:0},{opacity:1}],{duration:375});
  }
  const ray=new T.Raycaster(),pointer=new T.Vector2(),eye=new V(),focus=new V();
  let renderer,camera,scene,id,failed=false,frame,top=false,space,desk,record;
  let last=0,dirty=true,grab,zoom=1,yaw=0,tilt=0,moving=false;
  let play,portrait=false;
  let kit,group,box,rod,cyl,ring,oval,plane,put,mesh,mat,lit,draw,halo,shadow,batchDetails,grain,shade,oak,walnut,ebony,gold,copper,led,deskWood,deskFrame,shape,lathe,texture,random;
  let framing=-1,page=0,playing=false,side=0;
  const clamp=T.MathUtils.clamp;
  const black=0x201d21,iron=0x373032,brass=0xc08a47,linen=0xf9ead1;
  const hit=(obj,title,select,key)=>{obj.userData.action={title,select,key};return obj};
  const visit=(o,k)=>hit(o,callbacks.names[k],()=>callbacks.open(k),k);
  function lights(scene,pos,power){
    scene.environment=kit.env;
    scene.add(new T.HemisphereLight(0xb1caff,0xad7979,.32));
    put(scene,new T.DirectionalLight(0x7cbfff,1.06),1.1,1.85,-3);
    put(scene,new T.DirectionalLight(0xffdbbb,.26),-1.5,1,2);
    const l=put(scene,new T.SpotLight(0xffc488,power,2.45,1.08,.78,1.8),...pos);
    l.castShadow=true;l.shadow.mapSize.set(1536,1536);l.shadow.camera.near=.04;l.shadow.camera.far=3;
    l.shadow.bias=-.00035;l.shadow.normalBias=.0012;l.shadow.radius=3;
    l.target.position.set(pos[0]+.05,0,.13);scene.add(l.target);
    return l;
  }
  function table(s,width,depth,topWood,baseWood){
    box(s,0,-.042,0,width,.08,depth,topWood,.011);
    box(s,0,-.118,-.012,width-.04,.08,depth-.05,baseWood,.008);
    box(s,0,-.16,0,width-.03,.012,depth-.034,ebony,.003);
    for(const i of [-1,1])box(s,i*(width/2-.09),-.445,0,.102,.72,depth-.14,baseWood,.006);

  }
  function speaker(s,x,z,scale=1,yaw=0){
    const g=group(s,x,0,z);g.scale.setScalar(scale);g.rotation.y=yaw;
    shadow(g,0,.01,.38,.34);
    box(g,0,.151,0,.184,.302,.18,walnut,.019);
    box(g,0,.151,.09,.171,.29,.016,oak,.008);
    for(const [y,r] of [[.101,.066],[.234,.036]]){
      const k=group(g,0,y,.098);
      play.cone(k,r,(x<0?0:x>.8?2:4)+(y>.2?5:0));
      cyl(k,0,0,.004,r,.01,black).rotation.x=half;
      ring(k,0,0,.009,r*.96,.002,mat(0x877568,.36,.65));
      ring(k,0,0,.01,r*.76,r*.119,mat(0x28252a,.68));
      cyl(k,0,0,.012,r*.63,.009,0x403938).rotation.x=half;
      oval(k,0,0,.016,r*.34,r*.34,r*.25,mat(0x201f26,.29,.18));
      for(let i=0;i<4;i++)oval(k,Math.cos(i*half+.78)*r*.89,Math.sin(i*half+.78)*r*.89,.011,.002,.002,.001,iron);
    }
    box(g,0,.022,.099,.04,.006,.002,gold);
    return g;
  }

  function wallpaper(){
    const map=new T.TextureLoader().load('work-cq2.webp',()=>{dirty=true});
    map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    return map;
  }
  function computer(s){
    const desktopImage=wallpaper();
    const {g:portable,face:display}=personalNotebook(kit,s,lit(0xffffff,desktopImage));
    portable.position.z=-.025;
    hit(portable,'打开电脑',callbacks.desk,'desk');
    memoryPart(portable,3,4);
    const keys=group(s,0,0,.248);
    keys.scale.setScalar(.84);
    memoryPart(keys,4,2);
    keys.rotation.y=-.025;
    shadow(keys,0,.005,.656,.285);
    box(keys,0,.014,0,.495,.024,.17,0xd4c6b7,.01);
    box(keys,0,.026,0,.48,.006,.154,0x665651,.002);
    const rows=['ESC 1 2 3 4 5 6 7 8 9 0 - + DEL','TAB Q W E R T Y U I O P [ ] \\','CAP A S D F G H J K L : ; RET','SHIFT Z X C V B N M , . / SHIFT','FN OPT CMD SPACE CMD OPT ← ↑ →'];
    const map=draw(1980,680,(c,w,h)=>{
      c.textBaseline='middle';c.textAlign='center';c.fillStyle='#433738';
      const keyGeo=box(keys,0,0,0,1,1,1,linen,.116).geometry;keys.remove(keys.children.at(-1));
      const caps=new T.InstancedMesh(keyGeo,mat(0xffefda),rows.map(l=>l.split(' ').length).reduce((a,b)=>a+b));
      const stamp=new T.Object3D();let count=0;
      rows.forEach((row,i)=>{
        const names=row.split(' '),weights=names.map(k=>k==='SPACE'?6:k.length>1?1.45:1);
        const unit=.47/weights.reduce((a,b)=>a+b);let x=-.235;
        names.forEach((name,j)=>{
          const size=unit*weights[j],cx=x+size/2,z=(i-2)*.0296;
          stamp.position.set(cx,.034,z);stamp.scale.set(size-.0028,.013,.027);
          stamp.updateMatrix();caps.setMatrixAt(count,stamp.matrix);
          caps.setColorAt(count++,new T.Color(i+j===0?0xc16f52:name.length>1?0xdecec0:0xfffbf2));
          c.font=(name.length>1?'23':'34')+'px sans-serif';
          if(name!=='SPACE')c.fillText(name,w/2+cx*4000,h/2+z*4000);
          x+=size;
        });
      });
      caps.receiveShadow=true;keys.add(caps);
    });
    const ink=lit(0xffffff,map);ink.transparent=true;ink.depthWrite=false;
    plane(keys,0,.041,0,.495,.17,ink,true);
    play.keyboard(display,keys);
    const mouse=hit(group(s,.341,0,.204),'打开电脑',callbacks.desk,'desk');
    memoryPart(mouse,5,1);
    mouse.rotation.y=-.16;shadow(mouse,0,0,.166,.232);
    const shell=mat(0xf7ebd8,.36);
    box(mouse,0,.009,0,.087,.018,.142,0x524646,.009);
    box(mouse,0,.023,0,.09,.029,.15,shell,.014);
    oval(mouse,0,.029,.013,.044,.016,.064,shell);
    cyl(mouse,0,.039,-.035,.012,.009,iron).rotation.z=half;
    rod(mouse,[0,.0375,-.047],[0,.0375,-.063],.001,iron);
    mouse.scale.setScalar(.83);
    return {
      dock(source){
        const mapped=p=>portable.localToWorld(source.worldToLocal(p.clone()));
        return {eye:mapped(eye),aim:mapped(focus),fov:camera.fov,desktopImage};
      }
    };
  }
  function lamp(s,light){
    const g=group(s,-.765,0,-.262);
    g.scale.setScalar(.79);
    memoryPart(g,1,6);
    shadow(g,0,0,.355,.327);
    cyl(g,0,.018,0,.102,.03,copper,.114);
    cyl(g,0,.035,0,.085,.007,gold,.104);
    cyl(g,0,.067,0,.027,.07,copper);
    const joints=[[0,.08,0],[-.109,.439,0],[.186,.684,.095]];
    for(let i=0;i<2;i++){
      for(const d of [-.012,.012]){
        const ends=joints.slice(i,i+2).map(([x,y,z])=>[x+d,y,z]);
        rod(g,...ends,.007,gold);
      }
    }
    for(const [x,y,z] of joints){
      cyl(g,x,y,z,.022,.046,copper).rotation.x=half;
      cyl(g,x,y,z+.025,.013,.008,gold).rotation.x=half;
    }
    const head=group(g,...joints[2]);head.rotation.z=.27;head.rotation.x=-.23;
    cyl(head,0,-.035,0,.028,.085,gold,.036);
    lathe(head,0,-.182,0,[[.149,0],[.149,.008],[.134,.052],[.1,.089],[.065,.107],[.036,.112],[0,.114]],copper);
    ring(head,0,-.18,0,.149,.0047,gold).rotation.x=half;
    cyl(head,0,-.182,0,.145,.002,led).castShadow=false;
    oval(head,0,-.179,0,.044,.024,.044,lit(0xfff6c9));
    halo(head,0,-.201,0,.49,0xffae58,.52);
    cyl(head,0,-.184,0,.144,.002,lit(0xffe4a9));
    const layers=deskLayers(T,kit,{room,s,head,play,sit,blocked:()=>!!veil||opening||framing>=0,dirty:()=>{dirty=true},reduced});
    hit(g,'拉灯换景',layers.turn,'desk');
    return layers;
  }
  function stationery(s){
    const pot=group(s,-.451,0,-.205);pot.scale.setScalar(.82);play.sway(pot,'拨一拨笔筒');
    memoryPart(pot,3,5);
    shadow(pot,0,0,.202,.18);
    cyl(pot,0,.064,0,.069,.128,mat(0xdca475),.057);
    ring(pot,0,.127,0,.069,.003,gold).rotation.x=half;
    cyl(pot,0,.129,0,.066,.002,0x533324);
    for(let i=0;i<10;i++){
      const x=Math.sin(i*2.4),z=Math.cos(i*2.4),t=.24+random()*.082;
      const end=[x*.08,t,z*.083];
      rod(pot,[x*.028,.089,z*.028],end,.008,[0xdf9026,0x484940,0xe3ae61,0xb2502f][i%4],6);
      rod(pot,end,[end[0]+x*.003,t+.015,end[2]+z*.004],.006,linen,6);
    }
    const cup=group(s,-.386,0,-.01);cup.scale.setScalar(.76);cup.rotation.y=Math.PI;
    memoryPart(cup,5,3);
    shadow(cup,0,.011,.237,.225);
    play.cup(cup,6);
    const glaze=mat(0xedd3b1,.22);
    lathe(cup,0,0,0,[[0,.003],[.053,.003],[.061,.008],[.069,.023],[.073,.134],[.071,.139],[.066,.138],[.063,.1],[0,.1]],glaze);
    ring(cup,.069,.073,0,.04,.009,glaze);
    cyl(cup,0,.124,0,.067,.002,mat(0x32160b,.24));
    ring(cup,0,.126,0,.064,.0016,0xbd8756).rotation.x=half;
    const g=hit(group(s,-.604,0,.16),'翻看手稿',callbacks.paper,'drafts');
    g.scale.setScalar(.73);
    memoryPart(g,6,2);
    g.rotation.y=.125;
    shadow(g,0,.018,.68,.387);
    for(let i=0;i<4;i++)box(g,0,.005+i*.002,0,.451,.0019,.231,i%2?0xf2d6a1:linen).rotation.y=[-.066,.05,-.026,0][i];
    const map=texture(sketch(page));
    const sheet=plane(g,0,.0125,0,.451,.2255,mat(0xefebdf,.98,0,map),true);
    sheet.material.emissiveMap=map;
    sheet.material.emissive.set(0x63503b);
    sheet.material.toneMapped=false;
    const pencil=group(g,.244,.019,.029);pencil.rotation.y=.18;
    rod(pencil,[0,0,-.104],[0,0,.105],.007,0xe0a131,6);
    rod(pencil,[0,0,-.112],[0,0,-.093],.007,gold);
    cyl(pencil,0,0,.116,.007,.021,linen,.0006,6).rotation.x=-half;
    // Only show a study after the visitor has opened that page.
    const studies=[0,1,2].map(()=>group(s,-.705,0,-.045));
    const [trail,bell,sky]=studies;
    play.cup(bell,8,'敲响铃铛');play.sway(pencil,'拨铅笔');
    box(trail,0,.012,0,.19,.024,.113,linen,.009);
    for(let i=0;i<4;i++){
      const x=i*.04-.06,z=i%2 ? .017:-.017;
      oval(trail,x,.024,z,.011,.002,.009,0x885a45);
      for(let k=-1;k<=1;k++)oval(trail,x+.013,.024,z+k*.008,.004,.002,.003,0x885a45);
    }
    oval(bell,0,.058,0,.054,.057,.054,gold);
    ring(bell,0,.058,0,.054,.004,copper).rotation.x=half;
    ring(bell,0,.123,0,.016,.004,gold);
    box(bell,0,.049,.053,.06,.004,.003,ebony);
    box(sky,0,.012,0,.176,.024,.078,walnut,.004);
    box(sky,0,.073,0,.164,.114,.013,oak,.004);
    box(sky,0,.073,.007,.15,.10,.002,lit(0x182b49));
    for(let i=0;i<36;i++){
      const h=.034+.016*Math.sin(i*.21);
      box(sky,(i-17.5)*.004,.06+h*.44,.009,.004,h,.001,lit(i<18?0x75d3bc:0x67aac8));
    }
    return (i,opened=false)=>{
      studies.forEach((m,j)=>m.visible=opened&&i===j);
      map.image=sketch(i);map.needsUpdate=true;dirty=true;
    };
  }
  function books(s,x,z){
    let base=.003;
    shadow(s,x,z,.52,.426);
    for(const [i,color] of [0x254840,0x783528,0x26354a].entries()){
      const h=[.061,.047,.052][i],w=.326-i*.026,d=.243-i*.014;
      const book=group(s,x,base,z);
      book.rotation.y=[-.11,.05,-.18][i];
      box(book,0,h/2,0,w-.01,h-.004,d-.008,linen);
      for(const y of [0,h])box(book,0,y,0,w,.005,d,color,.002);
      box(book,0,h/2,d/2,w,h+.004,.011,color,.004);
      for(const v of [-.43,-.39,.39,.43])box(book,v*w,h/2,d/2+.006,.004,h,.001,gold);
      box(book,0,h/2,d/2+.006,w*.35,.003,.001,gold);
      base+=h+.006;
    }
  }

  // The trailing plant on the left breaks up the straight window and lamp edges.
  function plant(s,x,y,z,size=1){
    const pot=group(s,x,y,z);play.sway(pot,'碰一碰叶子',.52);
    pot.scale.setScalar(size);
    memoryPart(pot,2,1);
    shadow(pot,0,.018,.391,.352);
    const clay=mat(0xa86b4b,.83);
    cyl(pot,0,.091,0,.119,.182,clay,.084);
    cyl(pot,0,.168,0,.126,.036,clay,.122);
    cyl(pot,0,.186,0,.117,.003,0x412c23);
    for(let i=0;i<23;i++){
      const a=i*2.4,x=Math.cos(a),z=Math.sin(a),r=.06+.143*random();
      const tip=[r*x,.441-r+random()*.08,r*z];
      rod(pot,[x*.028,.18,z*.028],tip,.0027,0x4d5528,7);
      const leaf=oval(pot,...tip,.046,.014,.084,[0x4c6632,0x727a30,0x315333,0x878834][i%4]);
      leaf.rotation.set(.25+(r-.139)*11,half-a,.34*Math.sin(a),'YXZ');
    }
  }

  function windowLetter(s){
    const set=hit(group(s),'窗边的时光信',()=>house.post.resume(),'desk');
    const card=group(set,.524,.602,-.438);card.rotation.z=-.065;
    const map=draw(384,512,()=>{});
    plane(card,0,0,0,.233,.311,lit(0xffffff,map));
    box(card,0,.154,.005,.039,.066,.016,oak,.003);
    box(card,0,.152,.014,.041,.01,.005,gold);
    const cup=group(set,.351,0,-.026);cup.scale.setScalar(.94);
    const blue=mat(0x437894,.25);
    lathe(cup,0,0,0,[[0,.003],[.047,.003],[.06,.012],[.065,.122],[.062,.128],[.058,.125],[.051,.024],[0,.024]],blue);
    ring(cup,.065,.065,0,.035,.008,blue);
    cyl(cup,0,.109,0,.058,.002,mat(0x392316,.22));
    shadow(cup,0,0,.184,.16);
    const lantern=group(set,.351,0,-.026);lantern.scale.setScalar(.83);
    shadow(lantern,0,0,.226,.204);
    cyl(lantern,0,.015,0,.067,.029,gold);
    cyl(lantern,0,.04,0,.048,.03,copper);
    oval(lantern,0,.106,0,.071,.076,.071,lit(0xffe4a1));
    halo(lantern,0,.113,.087,.39,0xffb553,.61);
    const ctx=map.image.getContext('2d');
    let version=0;
    function refresh(){
      const n=++version,letter=house.post.card();
      dirty=true;set.visible=!!letter;
      if(!letter)return;
      cup.visible=letter.keepsake===1;lantern.visible=letter.keepsake===0;
      ctx.fillStyle='#fff1d6';ctx.fillRect(0,0,384,512);
      ctx.fillStyle='#873828';ctx.font='bold 33px Georgia,serif';
      ctx.fillText('65° N',26,480);ctx.fillText(letter.stamp,173,480);
      ctx.strokeStyle='#a44635';ctx.lineWidth=3;ctx.strokeRect(159,442,209,53);
      map.needsUpdate=true;
      const img=new Image();
      img.onload=()=>{
        if(n!==version)return;
        const k=Math.min(350/img.width,400/img.height);
        ctx.drawImage(img,(384-img.width*k)/2,(444-img.height*k)/2,img.width*k,img.height*k);
        map.needsUpdate=true;dirty=true;
      };
      img.src=letter.url;
    }
    set.visible=false;
    window.addEventListener('timepost',refresh);
    if(document.body.dataset.post)refresh();
  }
  function studio(){
    const s=visit(group(scene),'desk');
    const light=lights(scene,[-.58,.368,-.152],.72);
    light.color.set(0xffd09a);
    light.target.position.set(-.53,0,.065);
    light.penumbra=1;
    const amber=new T.Color(0xffac61),bounceTint=new T.Color(0xffbb79);
    // Keep the window reflection broad on this desk's satin finish.
    const desktop=deskWood.clone();
    desktop.roughness=.82;
    desktop.color.set(0x996643);
    table(s,2.58,1.01,desktop,deskFrame);
    const view=hit(group(scene),'靠窗看雪',callbacks.window,'window');
    const sash=hit(group(view,.968,.798,-.438),'推拉窗扇',callbacks.sash,'window');
    for(const y of [0,.795])box(sash,-.476,y,0,.964,.022,.028,oak);
    for(const x of [0,-.95])box(sash,x,.398,0,.023,.806,.028,oak);
    box(sash,-.95,.38,.03,.016,.108,.022,0xb59157,.005);
    for(const y of [.335,.425])box(sash,-.95,y,.017,.012,.011,.025,gold);
    const gauze=new T.MeshStandardMaterial({color:0xffe6bd,transparent:true,opacity:.56,side:T.DoubleSide,depthWrite:false});
    const curtains=[-1,1].map(sign=>{
      const cloth=mesh(view,new T.PlaneGeometry(.25,1.44,24,18),gauze,sign*.966,1.19,-.395);
      cloth.castShadow=false;
      return cloth.geometry;
    });
    let gust=0,windTime=0;
    function breeze(dt,wind){
      const open=room.classList.contains('breeze')?1:0;
      if(!open&&gust===0&&windTime)return;
      gust+=(open-gust)*(reduced?1:1-Math.exp(-dt*3.3));
      if(gust<.001&&!open)gust=0;
      windTime=reduced ? .001 : windTime+dt*(1+wind*1.8);
      sash.rotation.y=.56*gust;
      curtains.forEach(({attributes:{position:p,uv}},i)=>{
        for(let j=0;j<p.count;j++){
          const u=uv.getX(j),v=1-uv.getY(j);
          const billow=gust*v*v*(.74+.82*wind),phase=windTime*2.3+v*4+i;
          p.setX(j,(u-.5)*(.125+.085*v)+billow*.086*Math.sin(phase));
          p.setZ(j,.019*Math.cos(u*pi*8+v)+billow*(.145+.067*Math.cos(phase+u)));
        }
        p.needsUpdate=true;
        curtains[i].computeVertexNormals();
      });
    }
    const fjord=fjordSky(T,new T.TextureLoader(),true,()=>{dirty=true});
    put(view,fjord,0,.298,-1.28);
    const daylight=put(s,new T.DirectionalLight(0xffe9d1,0),-1,2,-3);
    // A broad, cool bounce at the window complements the local reading lights.
    const spill=put(s,new T.SpotLight(0x70daff,2.8,4.8,1.31,.73,1.6),.17,1.17,-.38);
    spill.target=group(s,.05,.08,1.36);
    // Diffuse mullion shadows carried by the existing window light.
    spill.map=draw(512,512,c=>{
      c.fillStyle='white';c.fillRect(0,0,512,512);
      c.filter='blur(6px)';c.fillStyle='#888';
      for(let x=40;x<512;x+=72)c.fillRect(x,-10,9,532);
      c.fillRect(-10,247,532,10);
    });
    const mist=draw(64,64,c=>{
      const g=c.createRadialGradient(32,32,0,32,32,32);
      g.addColorStop(0,'white');g.addColorStop(1,'transparent');
      c.fillStyle=g;c.fillRect(0,0,64,64);
    });
    const steam=Array.from({length:9},()=>put(s,new T.Sprite(
      new T.SpriteMaterial({map:mist,transparent:true,depthWrite:false,opacity:0})
    ),-.386,.11,-.01));
    let seconds=0;
    const updateSky=()=>{
      const phase=({dawn:1,noon:2,dusk:3})[document.body.dataset.light]||0;
      fjord.material.uniforms.dayPhase.value=phase;
      daylight.color.set(phase===2?0xfff7ec:phase===1?0xbcdfff:0xff9969);
      daylight.position.x=phase===3?1.6:-1;

      
    };
    // Less window light reaches the panelling between the desktop and the floor.
    const recess=walnut.clone();
    recess.aoMap=draw(512,128,(c,w,h)=>{
      c.fillStyle='white';c.fillRect(0,0,w,h);
      const fade=c.createLinearGradient(0,0,0,h);
      for(const [at,shade] of [[0,'#eee'],[.09,'#fff'],[.21,'#333'],[.65,'#555'],[1,'#222']])
        fade.addColorStop(at,shade);
      c.fillStyle=fade;c.fillRect(0,0,w,h);
      const side=c.createLinearGradient(0,0,w,0);
      for(const [at,col] of [[0,'white'],[.13,'white'],[.24,'#fff0'],[.76,'#fff0'],[.87,'white'],[1,'white']])
        side.addColorStop(at,col);
      c.fillStyle=side;c.fillRect(0,0,w,h);
    });
    recess.aoMap.colorSpace=T.NoColorSpace;
    box(view,0,-.315,-.611,3.95,.92,.11,recess);
    box(view,0,.141,-.532,3.95,.059,.16,oak,.006);
    for(let i=-2;i<=2;i++){
      const x=i*.973,h=2.515-Math.abs(x)*.286;
      box(view,x,h/2+.128,-.61,.064,h,.144,walnut,.006);
      box(view,x,h/2+.128,-.538,.079,h,.021,oak,.004);
    }
    for(const h of [.778,1.62]){
      box(view,0,h,-.612,3.9,.047,.114,walnut,.004);
      box(view,0,h-.021,-.566,3.9,.011,.034,oak);
    }
    const snowGeo=new T.BufferGeometry(),dots=[];
    for(let i=0;i<1200;i++)dots.push((random()-.5)*5,random()*2.5-.5,-.71-random()*.53);
    snowGeo.setAttribute('position',new T.Float32BufferAttribute(dots,3));
    const snow=new T.Points(snowGeo,new T.PointsMaterial({map:shade,opacity:.82,color:0xe5fcff,transparent:true,depthWrite:false,size:.017}));
    snow.renderOrder=-2;
    s.add(snow);
    const machine=computer(s),layers=lamp(s,light);
    const turn=stationery(s);
    windowLetter(s);
    memoryPart(hit(speaker(s,.504,-.177,.81,-.16),'黑胶唱片',callbacks.vinyl,'vinyl'),2,3);
    hit(booksGroup(),'翻开画册',callbacks.books,'books');
    function booksGroup(){const g=group(s);memoryPart(g,1,2);books(g,.815,.106);return g}
    play.mirror(s);play.windowGlass(view);play.chimes(view);
    const vase=group(s,1.054,0,-.288);play.sway(vase,'摇摇小灯枝');
    memoryPart(vase,2,1);
    shadow(vase,0,0,.29,.23);
    lathe(vase,0,0,0,[[.001,0],[.072,0],[.085,.022],[.092,.083],[.083,.136],[.048,.18],[.037,.241],[.045,.248],[.035,.25],[.03,.216]],mat(0xf0c6a1,.32));
    for(let i=0;i<7;i++){
      const x=.21*Math.cos(i*2.65),y=.39+random()*.26,z=.068*Math.sin(i*2.65);
      rod(vase,[0,.211,0],[x*.59,y-.055,z],.003,walnut);
      for(let j=-1;j<=1;j++){
        const tip=[x+.034*j,y+random()*.08,z+j*.048];
        rod(vase,[x*.59,y-.055,z],tip,.002,walnut);
        oval(vase,...tip,.008,.011,.008,led);
        halo(vase,...tip,.074,0xffab61,.56);
      }
    }
    plant(s,-1.078,0,-.184,.68);
    // Fit the night sky to the gable while the roof is removed.
    const full=fjord.geometry,glass=new T.BufferGeometry();
    glass.setAttribute('position',new T.Float32BufferAttribute([-1.96,-.3,0,1.96,-.3,0,1.96,1.8,0,0,2.36,0,-1.96,1.8,0],3));
    glass.setIndex([0,1,2,0,2,3,0,3,4]);
    return {scene:s,turn,toggleLamp:layers.turn,home:layers.home,seat:layers.seat,artworkAt:layers.artworkAt,
      machine,aurora:fjord.material.uniforms.auroraGain,recall(){
        layers.recall();house.recallNight();updateSky();
        fjord.material.uniforms.haze.value=0;
        fjord.material.uniforms.auroraGain.value=2.35;
        snowGeo.setDrawRange(0,0);
      },change:updateSky,cutaway(on){
      fjord.geometry=on?glass:full;fjord.position.z=on?-.695:-1.28;snow.visible=!on;
    },tick(dt){
      const {phase,snow:amount,haze,wind}=house.weather();
      // Weather already blends between forecasts. Let the lamp and its
      // reflected light grow together without tinting the sky or display.
      const warmth=clamp(.55*amount+.25*wind+.2*haze,0,1);
      light.color.set(0xffd09a).lerp(amber,warmth);
      light.intensity=.72+.36*warmth;
      fjord.material.uniforms.haze.value=haze;
      snowGeo.setDrawRange(0,Math.round(1200*amount));
      snow.material.size=.028+.049*wind;
      daylight.intensity=[0,1.1,2,1.25][phase]*(1-.87*haze);
      spill.intensity=[1.35,1.55,2.45,1.55][phase]*(1-.54*haze);
      spill.color.set([0xa6c7e6,0xd5e2ed,0xfff4e5,0xffb180][phase]);
      if(!reduced){
        seconds+=dt;
        const drift=Math.sin(seconds*.28),wave=Math.sin(seconds*.53+1.7);
        spill.target.position.x=.05+drift*(phase?.23:.53);
        spill.intensity*=1+wave*(phase?.055:.17);
        if(!phase)spill.color.lerp(new T.Color(0x84e3cb),(.32+.24*drift)*(1-haze));
        steam.forEach((p,i)=>{
          const u=(seconds*.39+i/steam.length)%1;
          p.position.set(-.386+u*(.02*Math.sin(5*u+seconds*2)+.036*wind),.108+.16*u,-.01);
          p.scale.set(.021+.052*u,.064+.058*u,1);
          p.material.opacity=.093*Math.sin(Math.PI*u);
        });
      }
      spill.color.lerp(bounceTint,.92*warmth);
      spill.intensity+=1.15*warmth;
      const layering=layers.tick(dt);
      const gain=fjord.material.uniforms.auroraGain;
      const target=sitting?1.52:2.35;
      gain.value+=(target-gain.value)*(reduced?1:1-Math.exp(-3*dt));
      breeze(dt,wind);
      if(reduced||top&&tilt>-.33)return layering;
      fjord.material.uniforms.seconds.value+=dt;
      const a=snowGeo.attributes.position;
      for(let i=0;i<a.count;i++){
        const y=a.getY(i)-dt*(.095+(i%4)*.044+.64*wind);
        const x=a.getX(i)+dt*wind*(1.3+.16*(i%5));
        a.setX(i,x>2.5?x-5:x);
        a.setY(i,y<-.5?2:y);
      }
      a.needsUpdate=true;
      return true;
    }};
  }

  const shelfAngle=1.35, shelfDepth=.18*.79, rowCapacity=16;
  const rowOrder=[4,3,5,2,1,0];
  const filledRows=rowOrder.slice(0,Math.ceil(cabinLibrary.books.length/rowCapacity));
  const rowCenter=(Math.min(...filledRows)+Math.max(...filledRows))/2;
  const shelfWidth=1.498/rowCapacity*Math.min(rowCapacity,cabinLibrary.books.length+cabinLibrary.books.length%2);
  const shelfDistance=Math.max(.86,.51+.42*(Math.max(...filledRows)-Math.min(...filledRows)));
  const shelfFocus=[-3.41+Math.sin(shelfAngle)*shelfDepth,-.78+(.17+.445*rowCenter+.023+.18)*.60,1.47+Math.cos(shelfAngle)*shelfDepth];
  function takeBook(spine,volume,h){
    if(id!=='books'){callbacks.open('books');return}
    cabinLibrary.open(volume,{
      position(){
        const rect=layer.getBoundingClientRect();
        const project=y=>spine.localToWorld(new V(0,y,.144)).project(camera);
        const mid=project(0);
        return {x:rect.left+(1+mid.x)*rect.width/2,y:rect.top+(1-mid.y)*rect.height/2,
          height:Math.abs(project(h/2).y-project(-h/2).y)*rect.height/2};
      },
      hide(){spine.visible=false;renderer.render(scene,camera)},
      restore(){spine.visible=true;dirty=true}
    });
  }
  function lounge(s){
    const shelf=group(s,-3.41,-.78,1.47);
    shelf.rotation.y=shelfAngle;shelf.scale.set(.999,.60,.79);
    box(shelf,0,3,0,1.65,.066,.52,oak,.01);
    plant(s,-3.355,1.041,1.485);
    for(let i=-1;i<=1;i+=2)box(shelf,i*.784,1.5,0,.054,3,.48,oak,.006);
    box(shelf,0,1.5,-.216,1.56,3,.048,ebony);
    const covers=[0x51403b,0x363c3a,0x66513d,0x713e2c,0x35333a,0x8b6748,0x797062];
    for(let j=0;j<6;j++){
      const y=.17+.445*j;
      box(shelf,0,y,0,1.56,.046,.48,oak,.007);
      // Fill the eye-level row first, then extend onto adjacent shelves.
      const capacity=rowCapacity,first=rowOrder.indexOf(j)*capacity;
      const count=clamp(cabinLibrary.books.length-first,0,capacity);
      const offset=Math.floor((capacity-count)/2);
      let x=-.749,slot=0;
      while(count?slot<capacity:x<.69){
        const index=slot-offset;
        const volume=index>=0&&index<count?first+index:null;
        const w=count?1.498/capacity:.043+random()*.052;
        const h=volume==null ? .26+random()*.136 : .392*cabinLibrary.books[volume][3];
        const spine=group(shelf,x+w/2,y+.023+h/2,.036);
        slot++;
        const hue=covers[Math.floor(random()*covers.length)];
        box(spine,0,0,0,w-.004,h,.285,volume==null?hue:parseInt(cabinLibrary.books[volume][2].slice(1),16));
        play.shelf(spine,j*2+Math.floor((x+.75)*12),volume,volume==null?undefined:()=>takeBook(spine,volume,h));
        const trim=random()>.63;
        if(volume!=null){
          const [title,,color]=cabinLibrary.books[volume];
          const width=Math.round(640*(w-.005)*.999/(h*.98*.60));
          const stamp=draw(width,640,c=>{
            c.fillStyle=color;c.fillRect(0,0,width,640);
            const edge=c.createLinearGradient(0,0,width,0);
            for(const [u,tint] of [[0,'#16090299'],[.07,'#fff2cf29'],[.24,'#fff6eb0b'],[.82,'#00000008'],[1,'#16070088']])edge.addColorStop(u,tint);
            c.fillStyle=edge;c.fillRect(0,0,width,640);
            c.fillStyle='#ffffff0b';
            for(let x=0;x<width;x+=4)c.fillRect(x,0,1,640);
            for(let y=0;y<640;y+=4)c.fillRect(0,y,width,1);
            c.fillStyle='#f3ca88';
            for(const y of [24,34,604,614])c.fillRect(16,y,width-32,3);
            const chars=Array.from(title),step=Math.min(72,525/chars.length);
            c.font='bold '+Math.min(62,step*.93)+'px SimSun';c.textAlign='center';c.textBaseline='middle';
            c.shadowColor='#230f08aa';c.shadowOffsetY=2;
            chars.forEach((a,i)=>c.fillText(a,width/2,320+(i-(chars.length-1)/2)*step));
          });
          plane(spine,0,0,.144,w-.005,h*.98,lit(0xffffff,stamp));
        }else if(trim)box(spine,0,.029+h*.19,.144,w*.8,.01,.004,brass);
        x+=w;
      }
    }
    const chair=group(s,-2.456,-.78,.767);
    chair.rotation.y=.456;chair.scale.setScalar(.845);
    for(const a of [-1,1])for(const b of [-1,1])cyl(chair,a*.43,.16,b*.326,.047,.32,walnut,.036);
    const weave=draw(512,512,(c,w,h)=>{
      c.fillStyle='#e5d8c2';c.fillRect(0,0,w,h);
      for(let j=0;j<h;j+=3)for(let i=0;i<w;i+=4){
        c.fillStyle=random()<.5?'#fff7de7d':'#76513f52';
        c.fillRect(i+(j%2)*2,j,2,2);
      }
    });
    const fabric=mat(0xdfb78d,.98,0,weave);
    box(chair,0,.422,0,1.27,.366,.93,fabric,.168);
    box(chair,0,.89,-.343,1.23,1.018,.376,fabric,.187).rotation.x=-.179;
    for(const a of [-1,1])box(chair,a*.537,.73,.035,.246,.51,.935,fabric,.114);
    box(chair,0,.647,.072,.912,.19,.81,mat(0xffd19f,.94),.09);
    const cushion=box(chair,.01,.948,-.016,.58,.45,.196,mat(0x397479,.94,0,weave),.09);
    cushion.rotation.set(-.255,.05,-.11);
    play.bounce(cushion,'拍抱枕');
    const floor=group(s,-3.004,-.78,.253);floor.scale.setScalar(.863);
    cyl(floor,0,.025,0,.17,.05,copper);
    rod(floor,[0,.036,0],[0,1.76,0],.014,gold);
    rod(floor,[0,1.76,0],[.304,1.86,0],.018,gold);
    cyl(floor,.302,1.72,0,.105,.23,copper,.216);
    cyl(floor,.302,1.6,0,.205,.01,led);
    halo(floor,.302,1.579,.05,.682,0xffae62,.62);
  }
  function records(){
    const s=visit(group(westSide,-1.691,-.164,2.754),'vinyl');
    s.scale.setScalar(.79);
    const light=put(s,new T.SpotLight(0xffb670,1.23,2.25,1.04,.78,1.7),.5,.956,.533);
    s.add(light.target);
    const cabinetTop=mat(0xbe8c62,.54,0,grain),cabinetWood=mat(0xaa7852,.57,0,grain);
    table(s,2.17,.83,cabinetTop,cabinetWood);
    box(s,1.224,-.044,0,.31,.08,.83,cabinetTop,.011);
    box(s,1.19,-.42,-.014,.339,.722,.696,cabinetWood,.009);
    shadow(westSide,-1.568,2.766,2.78,1.33,-.773,.94);
    box(s,0,-.456,-.126,2.025,.6,.3,ebony);
    box(s,0,-.717,.09,2.03,.074,.582,cabinetWood,.006);
    for(let i=0;i<43;i++){
      const h=.42+random()*.071;
      box(s,i*.025-.93,h/2-.68,.144,.023,h,.42+random()*.055,
        [0x6a4640,0x443333,0x415055,0x795843,0x9c7764][i%5],.003);
    }
    play.drawers(s,cabinetWood);
    put(scene,new T.PointLight(0xffaf5a,1.015,2.36),-2.754,.566,.312);
    const dark=mat(0x222024,.36,.24),chrome=mat(0xa69886,.26,.71);
    const unit=hit(group(s,-.167,0,.045),'放上或收起唱片',callbacks.toggle,'vinyl');
    shadow(unit,0,.016,1.14,.896);
    for(const a of [-1,1])for(const b of [-1,1])cyl(unit,a*.304,.021,b*.215,.039,.04,black);
    box(unit,0,.053,0,.779,.042,.595,dark,.011);
    box(unit,0,.103,0,.794,.089,.604,walnut,.014);
    box(unit,0,.152,0,.78,.018,.586,iron,.006);
    box(unit,-.251,.098,.302,.184,.035,.006,black,.002);
    const brand=draw(512,96,c=>{
      c.fillStyle='#e9c697';c.font='italic 56px Georgia';c.fillText('65° N    /    Stereo',31,68);
    });
    const letters=lit(0xffffff,brand);letters.transparent=true;
    plane(unit,-.251,.098,.306,.173,.032,letters);
    for(let i=0;i<2;i++){
      const x=.234+i*.087;
      cyl(unit,x,.102,.311,.029,.026,chrome).rotation.x=half;
      cyl(unit,x,.102,.325,.02,.002,dark).rotation.x=half;
    }
    const platter=group(unit,-.069,.161,0);
    cyl(platter,0,.016,0,.264,.032,chrome);
    cyl(platter,0,.033,0,.259,.013,0x322e2c);
    cyl(platter,0,.043,0,.009,.042,chrome);
    for(const y of [.009,.023])ring(platter,0,y,0,.264,.0025,black).rotation.x=half;
    const arm=group(unit,.297,.19,-.169);
    cyl(arm,0,.008,0,.053,.081,black);
    cyl(arm,0,.065,0,.039,.046,chrome);
    rod(arm,[0,.075,-.08],[0,.067,.27],.008,chrome);
    rod(arm,[0,.067,.27],[-.04,.061,.334],.009,chrome);
    rod(arm,[0,.076,-.09],[0,.074,-.043],.023,iron);
    box(arm,-.044,.047,.341,.038,.033,.066,black,.005).rotation.y=-.48;
    box(arm,-.044,.026,.341,.023,.013,.037,0xc2763f);
    const disc=hit(group(s),'抽出唱片',callbacks.toggle,'vinyl');
    disc.userData.action.pull=true;
    cyl(disc,0,0,0,.25,.008,mat(0x18171e,.22,.13),.25,96);
    const vinyl=draw(1024,1024,c=>{
      c.translate(512,512);
      const shine=c.createConicGradient(0,0,0);
      ['#13131b','#494047','#16151c','#0c0b10','#36313a','#101018','#252433','#121217','#796459','#16161f','#191821','#282633','#13131b'].forEach((col,i)=>shine.addColorStop(i/12,col));
      c.fillStyle=shine;c.beginPath();c.arc(0,0,512,0,2*pi);c.fill();
      for(let i=182;i<506;i+=2){
        c.strokeStyle=i%78<5?'#070708':'#ffffff2a';c.beginPath();c.arc(0,0,i,0,2*pi);c.stroke();
      }
    });
    const grooves=mat(0xffffff,.315,.13,vinyl);
    const grooveFace=cyl(disc,0,.0045,0,.249,.001,grooves,.249,96);
    const sticker=draw(512,512,c=>{
      c.fillStyle='#fff1c3';c.fillRect(0,0,512,512);
      c.strokeStyle='#874633';c.lineWidth=4;c.beginPath();c.arc(256,256,236,0,2*pi);c.stroke();
      c.fillStyle='#431f13';c.textAlign='center';c.font='bold italic 89px Georgia';c.fillText('65° N',256,188);
      c.font='28px Georgia';c.fillText('YOUNGCAPTAIN',256,353);
    });
    const center=mat(0xf48b54,.7,0,sticker);
    const hub=cyl(disc,0,.0058,0,.082,.001,center,.082,64);
    cyl(disc,0,.0066,0,.009,.001,black);
    const cover=hit(group(s,.473,.265,-.104),'抽出唱片',callbacks.toggle,'vinyl');
    cover.userData.action.pull=true;
    cover.rotation.y=-.22;cover.rotation.x=-.19;
    box(cover,0,0,0,.532,.536,.019,0x5a2f21,.004);
    const coverMap=texture(callbacks.cover);
    callbacks.cover.addEventListener('artworkready',()=>{coverMap.needsUpdate=true;dirty=true},{once:true});
    const sleeve=plane(cover,0,0,.0105,.526,.53,mat(0xffffff,.59,0,coverMap));
    play.deck(disc,sleeve,center,grooveFace,hub);
    shadow(s,.473,-.064,.81,.19);
    speaker(s,-.795,-.092,1.55,.23);
    speaker(s,.887,-.097,1.45,-.26);
    const candle=group(s,.77,0,.214);
    shadow(candle,0,0,.268,.258);
    cyl(candle,0,.076,0,.078,.137,mat(0xbd6229,.31),.084);
    const wax=cyl(candle,0,.145,0,.074,.003,led);
    ring(candle,0,.148,0,.076,.003,gold).rotation.x=half;
    const flame=oval(candle,0,.176,0,.012,.034,.012,lit(0xffecab));
    const aura=halo(candle,0,.197,0,.306,0xffa857,.74);
    play.candle(candle,wax,flame,aura,put(candle,new T.PointLight(0xff9335,.149,.72),0,.204,0));
    const switchDisc=hit(group(s,.436,0,.235),'胶片相机',callbacks.camera,'camera');
    shadow(switchDisc,0,.022,.37,.287);
    const cameraBody=group(switchDisc);
    cameraBody.rotation.y=-.213;
    box(cameraBody,0,.081,0,.238,.149,.098,black,.014);
    box(cameraBody,0,.135,0,.239,.046,.101,chrome,.008);
    box(cameraBody,0,.171,0,.081,.039,.071,black,.007);
    cyl(cameraBody,-.083,.165,.012,.018,.014,chrome);
    for(const [z,r,m] of [[.075,.072,black],[.101,.068,chrome],[.113,.062,black],[.129,.042,mat(0x162031,.17,.58)]])
      cyl(cameraBody,0,.078,z,r,.03,m).rotation.x=half;
    let t=playing?1:0;
    const ease=(a,b)=>T.MathUtils.smoothstep(t,a,b);
    return {root:s,change(){
      if(play.spinning)return;
      center.color.set(side>=5?0x6cabb9:0xf48b54);
      disc.userData.action.title=cover.userData.action.title=playing?'收回唱片':'抽出唱片';
    },tick(dt){
      const dest=playing?1:0;

      t=reduced?dest:t+clamp(dest-t,-dt*1.13,dt*1.13);
      // Clear the sleeve and the tonearm before lowering the record onto the spindle.
      disc.position.set(.36-.596*ease(.02,.72),.323+.248*ease(0,.39)-.365*ease(.55,.92),-.21+.255*ease(.45,.86));
      const lift=1-ease(.47,.76);
      disc.rotation.set(lift*(half-.19),-lift*.22,0,'YXZ');
      if(!reduced&&t>.94&&!play.scratching){
        grooveFace.rotation.y=(grooveFace.rotation.y+dt*2.84)%(2*pi);
        hub.rotation.y=grooveFace.rotation.y;
      }
      arm.rotation.y=-.47*ease(.86,.98);
      arm.rotation.x=-.12*(1-ease(.94,1));
      return t!==dest||playing&&!reduced;
    }};
  }

  // Each stop describes a point in the room and the direction and length of its camera arm.
  const stops={
    curios:[2.753,.567,-.436,-.07,.069,1.825],
    books:[...shelfFocus,shelfAngle,0,shelfDistance], frame:[-3.132,1.093,-.48,.13,.04,1.49],
    board:[-2.389,.928,-.48,.14,.06,1.95], art:[-1.58,.14,.17,.18,.12,1.45],
    window:[0,1.035,-.58,0,.025,2.33], drafts:[-.58,.048,.17,-.01,.62,1.04],
    desk:[.012,.412,-.014,.012,.248,2.255], wall:[2.77,1.188,-.48,-.24,.02,2.08],
    lamp:[1.5,.054,-.03,.075,.26,1.63], pup:[.877,-.58,1.85,-.045,.43,1.54],
    film:[3.383,.69,1.57,-1.22,.035,2.98], model:[-.74,-.004,2.77,.15,.36,.79],
    camera:[-1.35,-.1,2.97,-.1,.48,.71], vinyl:[-1.73,.007,2.748,-.21,.398,1.327]
  };
  const pins=Object.entries(stops).map(([key,pos])=>{
    const b=node(layer,'button','space-pin');
    b.setAttribute('aria-label',callbacks.names[key]);
    b.dataset.place=key;b.onclick=()=>callbacks.open(key);
    return {b,where:new V(...pos.slice(0,3))};
  });
  function seatPin(title,point,select,inside){
    const b=node(layer,'button','space-pin');
    b.setAttribute('aria-label',title);b.onclick=select;
    pins.push({b,where:new V(...point),inside});
  }
  seatPin('坐到窗前',[.14,-.078,1.152],sit,false);
  seatPin('拉灯 · 写生画室',[-.464,.291,-.098],()=>desk.toggleLamp(),true);
  function projectPins(){
    if(id!=='overview')return;
    for(const {b,where,inside,campusMark} of [...pins,...campusPins]){
      const p=where.clone().project(camera);
      const off=walking()|| (campus ? !campusMark||level!==0&&level!==campusPlaces[place].seat
        : b.dataset.place ? sitting : inside!==sitting);
      b.hidden=off||Math.abs(p.x)>(room.clientWidth<540 ? .89:1)||Math.abs(p.y)>1||Math.abs(p.z)>1;
      if(!b.hidden){
        b.style.left=clamp(50+50*p.x,5,95)+'%';
        b.style.top=clamp(50-50*p.y,6,94)+'%';
      }
    }
  }
  const hint=()=>{layer.style.cursor=grab?'grabbing':'grab'};
  function pick(e){
    const r=layer.getBoundingClientRect();
    pointer.set(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height);
    ray.setFromCamera(pointer,camera);
    for(const {object,uv,point} of ray.intersectObjects((campus?.scene||scene).children,true)){
      if(!object.isMesh||object.material.map===shade)continue;
      let action,visible=true;
      for(let o=object;o;o=o.parent){
        if(!o.visible){visible=false;break}
        action??=o.userData.action;
      }
      if(visible&&!campus&&object.userData.memoryScreen){
        const work=desk.artworkAt(object.material.map,uv);
        if(work)action={title:'去画架看《'+work.title+'》',select:()=>callbacks.toEasel(work)};
      }
      if(visible)return {action,point,uv,ink:object.userData.paint&&uv};
    }
    return {};
  }
  const fingers=new Map();
  function span(){
    const [a,b]=fingers.values();
    return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
  }
  let anchor='desk',progress=0,pan=0;
  function approach(e,amount){
    if(campus||sitting){
      if(walking())return;
      zoom=clamp(zoom*Math.exp(-amount),.58,1.18);
      moving=true;return;
    }
    if(framing>=0){
      zoom=clamp(zoom*Math.exp(-amount*.76),.32,1.65);
      moving=true;return;
    }
    hint('');
    if(id==='overview'){
      if(!progress&&amount>0){
        const {action,point}=pick(e);
        anchor=action?.key;
        // The entire work surface forms a single approach, even over the speaker and books.
        if(point&&Math.abs(point.x)<1.31&&point.z<.53&&point.y<.86&&point.y>-.1)anchor='desk';
        if(!anchor){
          anchor='desk';
          if(point&&Math.abs(point.x)>1.35){
            let best=Infinity;
            for(const [key,pos] of Object.entries(stops)){
              const d=point.distanceToSquared(new V(...pos));
              if(d<best){best=d;anchor=key}
            }
          }
        }
        yaw=tilt=0;
      }
      progress=clamp(progress+amount,0,1.36);
      if(progress<1e-6)progress=0;
      if(!progress)yaw=tilt=0;
    }else{
      const next=zoom*Math.exp(-amount*.76);
      if(amount<0&&next>1.12&&portrait){mirrorView(false);return}
      if(amount<0&&next>1.12){
        // Leave the detail UI, then keep retreating on the same object's camera path.
        const stop=id;
        callbacks.reset();
        anchor=stop;
        progress=clamp(1-Math.log(next)/.76,0,1);
      }else zoom=Math.max(.68,next);
    }
    moving=true;
  }
  layer.onwheel=e=>{
    e.preventDefault();
    approach(e,-clamp(e.deltaY*(e.deltaMode?16:1),-240,240)/720);
  };
  tray.addEventListener('wheel',e=>{
    if(id&&!opening&&!e.defaultPrevented&&tray.scrollHeight<=tray.clientHeight&&
       !e.target.closest('textarea,input,select,iframe'))layer.onwheel(e);
  },{passive:false});
  function cancelToy(){
    if(grab?.toy)grab.toy.up?.({moved:grab.moved,cancel:true});
    if(grab?.drawing)callbacks.brush('end');
    grab=null;
  }
  function touchToy(e,info){
    const s={...info,dx:e.clientX-grab.x,dy:e.clientY-grab.y,nx:pointer.x,ny:pointer.y,
      moved:grab.moved,changed:info.action!==grab.over};
    grab.over=info.action;dirty=true;
    return s;
  }
  layer.onpointerdown=e=>{
    if(e.button||!id||fingers.size>=2||e.target?.closest('button'))return;
    if(veil){clearVeil();return}
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    layer.setPointerCapture(e.pointerId);hint('');
    if(fingers.size===2){
      cancelToy();
      grab={pinch:span(),moved:true};return;
    }
    const info=framing>=0?{}:pick(e),{action,ink}=info;
    grab={x:e.clientX,y:e.clientY,yaw,tilt,pan,action,pid:e.pointerId,toy:walking()?null:action?.toy};
    if(grab.toy){
      play.wake();grab.toy.down?.(touchToy(e,info));return;
    }
    if(id==='art'&&ink&&!callbacks.art.hidden){grab.drawing=true;callbacks.brush('start',ink)}
  };
  let hoveredSpine;
  layer.onpointermove=e=>{
    if(!id)return;
    if(grab){
      if(!fingers.has(e.pointerId))return;
      fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(grab.pinch){
        const [a,b]=fingers.values(),d=span();
        approach({clientX:(a.x+b.x)/2,clientY:(a.y+b.y)/2},Math.log(d/grab.pinch)*.69);
        grab.pinch=d;return;
      }
      if(e.pointerId!==grab.pid)return;
      if(grab.drawing){
        const {ink}=pick(e);if(ink)callbacks.brush('move',ink);return;
      }
      const u=e.clientX-grab.x,v=e.clientY-grab.y;
      if(Math.hypot(u,v)<5&&!grab.moved)return;
      grab.moved=true;
      if(grab.toy?.drag){grab.toy.drag(touchToy(e,pick(e)));return}
      if(grab.action?.pull&&id==='vinyl')return;
      if(id==='pup'&&grab.action?.key==='pup'){
        if(!grab.pet){grab.pet=true;callbacks.open('pup')}return;
      }
      if(walking()){
        stepInput.dx+=(e.clientX-grab.x)*.0035;stepInput.dy+=(e.clientY-grab.y)*.0035;
        grab.x=e.clientX;grab.y=e.clientY;
        moving=true;return;
      }
      if(campus ? !level : !sitting&&id==='overview'&&progress<.36){
        pan=clamp(grab.pan+u*6/room.clientHeight,-2.68,2.68);
      }else yaw=framing>=0?grab.yaw-u*.004:clamp(grab.yaw-u*.003,-.57,.57);
      tilt=clamp(grab.tilt+v*.0035,-1.14,1.08);
      moving=true;return;
    }
    if(framing>=0||e.pointerType==='touch')return;
    // The marker already identifies its object. Don't pick a second one behind it.
    if(e.target.closest('.space-pin')){hoveredSpine=null;hint('');return}
    const {action:a,ink,uv}=pick(e);
    if(hoveredSpine!==a){hoveredSpine=a;a?.hover?.();a?.toy?.hover?.()}
    hint('');
    layer.style.cursor=a?'pointer':'grab';
    if(a?.toy?.face)play.gaze(uv);
    if(id==='art'&&ink&&!callbacks.art.hidden){hint('');layer.style.cursor='crosshair'}
  };
  layer.onpointerup=layer.onlostpointercapture=layer.onpointercancel=e=>{
    if(!fingers.delete(e.pointerId)||!grab)return;
    if(fingers.size){
      const [[pid,point]]=fingers;
      grab={...point,pid,yaw,tilt,pan,moved:true};return;
    }
    const {action,moved,drawing,toy}=grab;grab=null;hint('');
    if(toy){
      const cancel=e.type!=='pointerup'||framing>=0;
      toy.up?.({moved,cancel});
      if(!moved&&!cancel)toy.tap?.();
      dirty=true;return;
    }
    if(drawing){callbacks.brush('end');return}
    if(framing>=0||e.type!=='pointerup')return;
    if(action&&(!moved||action.pull&&id==='vinyl')){
      if((action.key==='vinyl'||action.key==='wall')&&action.key!==id)callbacks.open(action.key);
      else if(action.toy){
        play.wake();
        action.toy.down?.({...pick(e),dx:0,dy:0,moved:false,changed:true,nx:pointer.x,ny:pointer.y});
        action.toy.up?.({moved:false,cancel:false});
        action.toy.tap?.();
        dirty=true;
      }
      else action.select();
    }
    if(!action&&!moved&&id!=='overview'&&!tray.hidden)toggleTray();
  };
  layer.onpointerleave=()=>{hoveredSpine=null;hint('')};
  function toggleTray(){
    if(portrait&&tray.hidden)mirrorView(false);
    tray.hidden=!tray.hidden;moving=true;
    menu.setAttribute('aria-expanded',String(!tray.hidden));
  }
  function mirrorView(on){
    portrait=on;
    const mirrorButton=dock.querySelector('.playstrip button');
    if(mirrorButton)mirrorButton.textContent=portrait?'回书桌':'照镜子';
    top=false;angle.textContent='俯视';
    if(!tray.hidden)toggleTray();
    tilt=yaw=0;zoom=1;moving=true;
  }
  function toggleAngle(){
    if(portrait)mirrorView(false);
    top=!top;tilt=yaw=0;zoom=1;moving=true;
    angle.textContent=top?'斜视':'俯视';
    if(!tray.hidden&&id!=='drafts')toggleTray();
  }
  function resize(){
    clearVeil();if(!id)return;
    const w=room.clientWidth,h=room.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio,Math.sqrt(5900000/(w*h))));
    renderer.setSize(w,h,false);
    camera.aspect=w/h;camera.updateProjectionMatrix();moving=true;
  }
  let shift=0,lift=0;
  // Campus rooms have their own bounds, sightlines and interactions. They
  // share this WebGL context, the lamp, the camera and the album shutter.
  const campusRooms=new Map(),campusPins=[];
  let campus=null,level=0;
  const route=node(room,'div','campus-path');
  route.setAttribute('role','group');route.setAttribute('aria-label','校园视角');
  // Sitting is independent of looking at a particular room object. In every
  // room the eyes stay at the chair and drags only turn the line of sight.
  let sitting=false,approachSeat=null,carriedDesk=null;
  function seatRoute(){
    route.replaceChildren();
    if(!sitting)return;
    node(route,'span','','想象 · 冰岛');
    action(route,'全景',callbacks.reset);
    action(route,'窗前',sit);
  }
  const thought=node(room,'div','flow-thought');
  thought.setAttribute('role','status');
  const thoughts={
    seat:['已进入心流模式','安心学一会儿吧。','就从眼前这一笔开始。'],
    studio:['大一 · 写生画室','好多年以后，我大概还会想起那个午后。','对着这尊石膏像，琢磨了好久，下一笔该落在哪儿。'],
    media:['大二 · 数媒教室','我们各自抱着电脑，围坐在一起。','我喜欢和同学们一起做作品的日子。'],
    dorm:['今晚 · 四人寝','每天回来，往床下的小桌前一坐，','就觉得，拥有这么一个小窝真幸福。'],
    fjord:['想象 · 冰岛','大一那年，我把极光画进了《色彩研究》。','一抬头，它已经飘到窗外了。']
  };
  let lineTimer,edgeTimer;
  let lastGesture=0,nextListen=0;
  function markGesture(){lastGesture=performance.now();room.classList.remove("daydream")}
  for(const event of ['pointerdown','pointermove','keydown','wheel'])
    window.addEventListener(event,markGesture,{passive:true});
  function listenAtDesk(now){
    if(now<nextListen)return;
    nextListen=now+100;
    if(!sitting||walking()||playing||framing>=0||document.querySelector('dialog[open]')){
      cabinAudio.silence();markGesture();return;
    }
    const idle=!veil&&now-lastGesture>12000;
    room.classList.toggle('daydream',idle);
    cabinAudio.listen(place,house.weather(),idle);
  }
  function hush(){
    clearTimeout(lineTimer);
    thought.classList.remove('aside');thought.replaceChildren();
  }
  function narrate(key,delay=0){
    hush();
    markGesture();
    room.classList.remove('flow-tools');
    lineTimer=setTimeout(()=>{
      if(!sitting||walking()||veil)return;
      const [title,...lines]=thoughts[key];
      node(thought,'small','',title);
      for(const line of lines)node(thought,'span','',line);
      lineTimer=setTimeout(hush,8500);
    },delay);
  }
  function revealTools(e){
    if(!sitting||veil||walking())return;
    if(e.type==='pointermove'&&(e.pointerType==='touch'||e.buttons||
      (e.clientY>innerHeight*.12&&e.clientY<innerHeight*.8)))return;
    clearTimeout(edgeTimer);
    room.classList.add('flow-tools');
    edgeTimer=setTimeout(()=>room.classList.remove('flow-tools'),3800);
  }
  window.addEventListener('pointermove',revealTools);
  window.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')revealTools(e)});
  function sit(){
    if(walking()&&!campus){endWalk();moving=true}
    if(sitting&&!campus){yaw=tilt=0;zoom=1;moving=true;return}
    if(!id||opening||campus||sitting||framing>=0)return;
    if(id!=='overview')callbacks.reset();
    cancelToy();fingers.clear();
    sitting=true;top=portrait=false;

    play.play('faceDesk');play.sound(167,'wood',.36);
    pan=yaw=tilt=shift=lift=progress=0;zoom=1;
    space.office.position.z=.902;
    room.classList.add('in-seat');
    narrate('seat',reduced?0:1570);
    desk.seat(true);seatRoute();
    approachSeat=reduced?null:{from:eye.clone(),aim:focus.clone(),deg:camera.fov,start:performance.now()};
    renderer.shadowMap.needsUpdate=true;
    dirty=moving=true;
  }
  function stand(){
    if(!sitting)return;
    sitting=false;approachSeat=null;
    cabinAudio.silence();
    carriedDesk=null;
    hush();clearTimeout(edgeTimer);
    room.classList.remove('in-seat','flow-tools','daydream');
    desk.seat(false);seatRoute();
    renderer.shadowMap.needsUpdate=true;
  }
  function seatedPose(dt,snap){
    // Same local eye and lens as the seat beneath the bunk.
    const narrow=clamp((1.05-camera.aspect)/.59,0,1);
    const a=new V(-.001,.558,1.273+.21*narrow),b=new V(-.001,.336,.033);
    const fov=2*Math.atan(Math.tan(23*pi/180)*clamp(1.08/camera.aspect,1,1.63))*180/pi;
    if(carriedDesk){a.copy(carriedDesk.eye);b.copy(carriedDesk.aim)}
    const arc=a.clone().sub(b).applyAxisAngle(new V(0,1,0),yaw);
    b.copy(a).sub(arc);b.y-=tilt*.51;
    const deg=clamp((carriedDesk?.fov??fov)*zoom,16,87);
    if(approachSeat&&!snap){
      const t=clamp((performance.now()-approachSeat.start)/1570,0,1);
      const smooth=t*t*(3-2*t),d=(1-Math.pow(.125,smooth))/.875;
      eye.lerpVectors(approachSeat.from,a,d);
      eye.y+=.17*Math.sin(d*pi);
      focus.lerpVectors(approachSeat.aim,b,d);
      camera.fov=T.MathUtils.lerp(approachSeat.deg,deg,d);
      moving=t<1;
      if(!moving)approachSeat=null;
    }else{
      approachSeat=null;
      const k=snap||reduced?1:1-Math.exp(-dt*11);
      eye.copy(a);focus.lerp(b,k);camera.fov+=(deg-camera.fov)*k;
      moving=focus.distanceTo(b)+Math.abs(deg-camera.fov)>.0004;
    }
    camera.clearViewOffset();camera.position.copy(eye);camera.lookAt(focus);
    camera.updateMatrixWorld();projectPins();
  }

  // A thumb stick works independently of the drag-to-look pointer.
  const stepInput={held:new Set(),dx:0,dy:0,x:0,y:0,pointer:null};
  const controls=node(room,'div','dorm-controls');
  const stick=node(controls,'button','dorm-stick');
  stick.setAttribute('aria-label','按住拖动走路，也可用 WASD 或方向键');
  const thumb=node(stick,'i','');
  let walker=null,rising=0;
  const walking=()=>!!walker;
  function endWalk(){
    stopWalk();
    walker=null;
    room.classList.remove('roaming');
    if(space)space.rear.visible=false;
  }
  function beginWalk(){
    if(!id||opening||framing>=0)return false;
    if(veil)clearVeil();
    if(walker)return true;
    if(id!=='overview')callbacks.reset();
    approachSeat=null;
    cancelToy();fingers.clear();
    walker=campus?campus.startWalk(level):space.startWalk(sitting);
    rising=reduced?0:.48;
    if(campus){
      room.dataset.campusView='walk';
      for(const b of route.querySelectorAll('[data-sight]'))b.setAttribute('aria-pressed','false');
    }else{
      space.office.position.z=.902;space.rear.visible=true;
    }
    room.classList.add('roaming');
    hush();
    moving=true;
    return true;
  }
  function releaseStick(){
    stepInput.pointer=null;
    stepInput.x=stepInput.y=0;
    thumb.style.transform='';
  }
  function stopWalk(){
    walker?.stop();
    releaseStick();stepInput.held.clear();stepInput.dx=stepInput.dy=0;
  }
  function steer(e){
    if(e.pointerId!==stepInput.pointer)return;
    const r=stick.getBoundingClientRect();
    const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
    const radius=Math.max(r.width*.34,Math.hypot(x,y));
    stepInput.x=x/radius;stepInput.y=y/radius;moving=true;
    thumb.style.transform='translate('+stepInput.x*92+'%,'+stepInput.y*92+'%)';
  }
  stick.onpointerdown=e=>{
    if(stepInput.pointer!==null||e.button||!beginWalk())return;
    e.preventDefault();stepInput.pointer=e.pointerId;
    stick.setPointerCapture(e.pointerId);steer(e);
  };
  stick.onpointermove=steer;
  stick.onlostpointercapture=stick.onpointercancel=stick.onpointerup=e=>{
    if(e.pointerId===stepInput.pointer)releaseStick();
  };
  function walkKey(e){
    if(!id||opening||framing>=0||e.ctrlKey||e.altKey||e.metaKey||e.target.closest?.('input,textarea,select,[contenteditable=true]')||document.querySelector('dialog[open]'))return false;
    if(walking()&&e.key==='Escape'){
      if(campus)chooseView(campusPlaces[place].seat);
      else if(sitting)sit();
      else callbacks.reset();
      return true;
    }
    if(!['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))return false;
    e.preventDefault();
    if(beginWalk()){stepInput.held.add(e.code);moving=true}
    return true;
  }
  window.addEventListener('keyup',e=>stepInput.held.delete(e.code));
  window.addEventListener('blur',stopWalk);
  document.addEventListener('visibilitychange',stopWalk);
  function walkPose(dt,snap){
    const {held,x,y,dx,dy}=stepInput;
    const down=(code,arrow)=>Number(held.has(code)||held.has(arrow));
    const f=down('KeyW','ArrowUp')-down('KeyS','ArrowDown')-y;
    const r=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')+x;
    const mag=Math.max(1,Math.hypot(f,r));
    const [pos,aim,deg,fit,settling]=walker(dt,f/mag,r/mag,dx,dy,reduced);
    stepInput.dx=stepInput.dy=0;
    const a=new V(...pos),b=new V(...aim);
    rising=snap?0:Math.max(0,rising-dt);
    const k=rising?1-Math.exp(-dt*12):1;
    eye.lerp(a,k);focus.lerp(b,k);
    const target=clamp(deg*clamp(fit/camera.aspect,1,1.35),45,85);
    camera.fov+=(target-camera.fov)*k;
    camera.clearViewOffset();camera.position.copy(eye);camera.lookAt(focus);
    camera.updateMatrixWorld();campus?.adjust(camera,-1);
    moving=!!(f||r||settling||rising);
    projectPins();
  }
  function chooseView(n){
    if(!campus)return;
    endWalk();
    level=n;yaw=pan=tilt=0;zoom=1;moving=true;
    room.dataset.campusView=String(n);
    for(const b of route.querySelectorAll('[data-sight]'))b.setAttribute('aria-pressed',String(+b.dataset.sight===n));
  }
  function enterCampus(key){
    for(const {b} of campusPins)b.remove();
    campusPins.length=0;
    route.replaceChildren();
    if(!campusRooms.has(key))campusRooms.set(key,makeCampus(T,kit,key,{
      play,reduced,focus:chooseView,next:()=>desk.toggleLamp(),dirty:()=>{dirty=true}
    }));
    campus=campusRooms.get(key);
    const {views,name}=campusPlaces[key];
    node(route,'span','',name);
    views.forEach((label,j)=>{
      const b=action(route,label,()=>chooseView(j));b.dataset.sight=j;
    });
    action(route,'回小屋',()=>desk.home()).className='back-cabin';
    for(const mark of campus.marks){
      const b=node(layer,'button','space-pin');
      b.setAttribute('aria-label',mark.title);b.onclick=mark.select;
      campusPins.push({b,where:mark.point,campusMark:true});
    }
    chooseView(campusPlaces[key].seat);
    tray.hidden=true;portrait=top=false;
    angle.textContent='俯视';menu.setAttribute('aria-expanded','false');
    room.classList.add('on-campus');
  }
  function leaveCampus(){
    endWalk();room.classList.remove('on-campus');
    delete room.dataset.campusView;
    for(const {b} of campusPins)b.remove();
    campusPins.length=0;route.replaceChildren();
    level=0;campus=null;zoom=1;pan=tilt=yaw=0;
    seatRoute();
  }
  function campusPose(dt,snap){
    const [pos,aim,deg,fit]=campus.frames[level];
    const ratio=camera.aspect;
    const a=new V(...pos),b=new V(...aim);
    const narrow=clamp((1.05-ratio)/.59,0,1);
    if(place==='media'){
      if(!level){a.z+=4.7*narrow;a.y+=.14*narrow}
      else b.x-=.23*narrow;
    }
    if(place==='studio'){
      if(!level)a.z+=1.08*narrow;
      if(level===2){a.z+=.68*narrow*narrow;b.x-=.02*narrow}
    }
    if(place==='dorm'){
      if(level===1)a.x-=.435*narrow;
      if(level===2)a.x-=.21*narrow;
    }
    const arc=a.clone().sub(b);
    const angle=clamp(yaw,-.34,.34);
    // Turn in the seat, never orbit through the neighbouring bed or tabletop.
    b.copy(a).sub(arc.applyAxisAngle(new V(0,1,0),angle));
    b.y-=clamp(tilt,-.34,.34)*arc.length()*.64;
    const slide=pan*clamp(1.46-ratio,.08,1)*(place==='dorm'?.36:.96);
    if(!level){a.x+=slide*.31;b.x+=slide}
    else if(place==='dorm'&&level===2&&ratio<1)b.z-=yaw*.32;
    const fov=clamp(2*Math.atan(Math.tan(deg*pi/360)*clamp(fit/ratio,1,level?1.63:1.5)*zoom)*180/pi,16,87);
    const k=snap||reduced?1:1-Math.exp(-dt*6.8);
    eye.lerp(a,k);focus.lerp(b,k);camera.fov+=(fov-camera.fov)*k;
    camera.clearViewOffset();camera.position.copy(eye);camera.lookAt(focus);camera.updateMatrixWorld();
    campus.adjust(camera,level);
    moving=eye.distanceTo(a)+focus.distanceTo(b)+Math.abs(camera.fov-fov)>.0004;
    projectPins();
  }
  function pose(dt,snap=false){
    if(walking())return walkPose(dt,snap);
    if(campus)return campusPose(dt,snap);
    if(sitting)return seatedPose(dt,snap);
    if(framing>=0){
      const [x,y,z,az,el,fov]=[[.477,1.136,-.09,0,-.085,42],[0,1.29,9.37,0,-.10,36],[1.14,-.24,2.82,.08,-.35,39]][framing];
      camera.clearViewOffset();
      camera.fov=fov*zoom;
      camera.updateProjectionMatrix();
      camera.position.set(x,y,z);
      camera.rotation.set(el+tilt,az+yaw,0,'YXZ');
      camera.updateMatrixWorld();
      space.office.position.z=framing===0?2.38:.902;
      moving=false;return;
    }
    const wide=id==='overview',key=wide?anchor:id;
    const [x,y,z,azimuth,pitch,distance]=portrait?[.827,.3174,.107,-.21,.123,.486]:stops[key];
    const ratio=camera.aspect,small=ratio<1&&room.clientWidth<=700;
    const paper=key==='drafts',open=!wide&&!tray.hidden&&!document.querySelector('#exhibit[open]');
    const covered=open&&!small ? .05+tray.offsetWidth/room.clientWidth : 0;
    const theta=(top?-.01:azimuth)+yaw;
    const elevation=clamp((top?1.315:pitch)+tilt,paper ? .37:key==='pup' ? .23:-.1,1.505);
    const subject=new V(x,top?(paper?0:key==='desk' ? .091:y):y,top&&key==='desk' ? .044:z);
    let fit=1.42;
    if(portrait)fit=.82;
    else if(key==='books')fit=(shelfWidth+.07)/(.708*shelfDistance);
    else if(key==='curios')fit=1.42;
    else if(key==='frame'&&!open)fit=.49;
    else if(key==='desk'&&!top)fit=1.49;
    else if(paper)fit=small?1.18:.955/(1-covered);
    else if(key==='vinyl'&&open)fit=1.24/(1-covered);
    else if(['wall','film','pup'].includes(key))fit=1.03/(1-covered);
    const base=top?(paper ? .885:key==='desk'?1.938:1.6):distance;
    const radius=base*zoom*clamp(fit/ratio,1,key==='books'?4:key==='curios'?3.42:paper?3.4:key==='vinyl'&&open?3.05:key==='pup'?2.56:key==='desk'&&!portrait&&!top?3.32:2.25)*Math.exp(-Math.max(0,progress-1));
    if(!portrait&&!open&&!top&&key==='vinyl'&&small)subject.x+=.104;
    if(!portrait&&!open&&!top&&key==='desk'&&small)subject.x-=clamp(.99-1.65*ratio,0,.032);
    const targetEye=new V(Math.sin(theta)*Math.cos(elevation),Math.sin(elevation),Math.cos(theta)*Math.cos(elevation));
    // Keep the close-up in front of the projector on narrow screens.
    const dolly=key==='curios'?Math.min(radius,1.99):radius;
    targetEye.multiplyScalar(dolly).add(subject);
    targetEye.x=clamp(targetEye.x,-3.54,3.54);
    targetEye.y=Math.min(targetEye.y,2.37-Math.abs(targetEye.x)*.282);
    targetEye.z=Math.max(-.34,targetEye.z);
    // Move the camera through space. A logarithmic dolly gives evenly spaced zoom steps.
    const t=clamp(progress,0,1),mix=(1-Math.pow(.21,t))/.79;
    const homeX=pan*clamp(1.7-ratio,.16,1);
    subject.lerp(new V(homeX,.426,1.48),1-mix);
    targetEye.lerp(new V(homeX*.67,1.52+clamp(tilt,-.54,.64),9.53),1-mix);
    const fov=T.MathUtils.lerp(T.MathUtils.radToDeg(2*Math.atan(Math.max(.269,.455/Math.max(1.41,ratio)))),T.MathUtils.radToDeg(2*Math.atan(Math.tan(39*pi/360)*radius/dolly)),mix);
    const offset=(tray.classList.contains('left')?-.5:.5)*covered;
    const above=open&&small ? Math.min(.205,(tray.offsetHeight+32)/room.clientHeight*.5) : 0;
    const k=reduced||snap ? 1 : 1-Math.exp(-dt*(wide?10:7.65));
    eye.lerp(targetEye,k);focus.lerp(subject,k);shift+=(offset-shift)*k;lift+=(above-lift)*k;
    camera.fov+=(fov-camera.fov)*k;
    camera.setViewOffset(room.clientWidth,room.clientHeight,shift*room.clientWidth,lift*room.clientHeight,room.clientWidth,room.clientHeight);
    camera.position.copy(eye);camera.lookAt(focus);camera.updateMatrixWorld();
    space.office.position.z=.902+1.48*(1-T.MathUtils.smoothstep(eye.z,1.94,3.82))*(1-T.MathUtils.smoothstep(Math.abs(eye.x),.57,1.36));
    moving=eye.distanceTo(targetEye)+focus.distanceTo(subject)+Math.abs(shift-offset)+Math.abs(lift-above)+Math.abs(camera.fov-fov)>.0003;
    if(opening){moving=false;return}
    projectPins();
  }
  let running=false,exhibiting=false;
  let place='fjord',veil;
  function clearVeil(){
    if(!veil)return;
    veil.dispose();veil=null;dirty=true;
    room.classList.remove('remembering');
    if(sitting)narrate(place);
  }
  function beginReverie(){
    clearVeil();
    if(reduced||framing>=0)return;
    veil=roomReverie(T,renderer,campus?.scene||scene,camera,
      place==='dorm'&&room.dataset.deskTime==='fjord'&&carriedDesk?
        {wallpaper:carriedDesk.desktopImage,gain:desk.aurora}:null);
    room.classList.add('remembering');
  }
  function changeSpace(){
    const next=room.dataset.deskTime;
    if(!next||next===place)return;
    if(place==='dorm'&&next==='fjord'){
      desk.recall();
      if(level===2&&!walking())carriedDesk=desk.machine.dock(campus.notebook);
      else {carriedDesk=null}
    }
    beginReverie();
    endWalk();
    approachSeat=null;
    cancelToy();fingers.clear();
    place=next;
    hush();
    if(!veil&&sitting)narrate(next);
    if(campusPlaces[next])enterCampus(next);
    else if(campus)leaveCampus();
    renderer.shadowMap.needsUpdate=true;
    pose(0,true);
    projectPins();
  }
  // Group repeated static parts locally so that moving the parent and picking
  // its action work just like the original meshes.
  function drawRoom(dt){
    if(opening){
      if(descent&&!insideReady){
        try{
          if(!warmInside())startedAt=Math.max(startedAt,performance.now()-860);
          else {desk.change();record.change()}
        }catch(err){console.warn(err);failed=true;hide();callbacks.fallback();return}
      }
      const t=descent&&!insideReady ? clamp((performance.now()-startedAt)/1170,0,.74) : descent?(reduced?1:clamp((performance.now()-startedAt)/1170,0,1)):0;
      if(t<1){
        if(t>.81)renderer.domElement.style.opacity=1-T.MathUtils.smoothstep(t,.81,1);
        porch.render(dt,t);running=true;dirty=false;return;
      }
      arrive();
    }
    changeSpace();
    // Hold moving props still between successive passes, including the pulled cord.
    if(veil){
      try{
        if(veil.draw(campus?.scene||scene,camera)){running=true;dirty=false;return}
      }catch(err){console.warn('Room transition interrupted',err)}
      clearVeil();
    }
    const toys=play.tick(dt),sky=desk.tick(dt),music=record.tick(dt),pet=!campus&&space.tick(dt,camera,playing);
    const activeCampus=campus?.tick(dt);
    if(campus?.lightingChanged())renderer.shadowMap.needsUpdate=true;
    // The projected slide has its own unlit material. Lower the surrounding light only.
    const exposure=campus ? 1.02 : id==='film' ? .35 : playing ? .7 : .87;
    renderer.toneMappingExposure+=(exposure-renderer.toneMappingExposure)*(reduced?1:1-Math.exp(-dt*2.3));
    running=activeCampus||vitrine.tick(dt)||toys||sky||music||pet||Math.abs(exposure-renderer.toneMappingExposure)>.001;
    renderer.render(campus?.scene||scene,camera);dirty=false;
  }
  function paint(now){
    if(!id)return;
    frame=requestAnimationFrame(paint);
    if(pendingEntry===unfold)return;
    const modal=document.querySelector('dialog[open]');
    if(sitting)listenAtDesk(now);
    const gallery=modal?.id==='exhibit';
    if(exhibiting!==gallery){exhibiting=gallery;space?.showExhibit(gallery);moving=true}
    // Finish the camera move and pending textures behind the transparent art gallery.
    if(document.hidden||(modal&&(modal.id!=='exhibit'||(!moving&&!dirty)))){stopWalk();last=now;return}
    if(!veil&&!moving&&!dirty&&(!running||now-last<(playing||grab?.toy?28:40)))return;
    const dt=clamp((now-last)/1000,.001,.09);last=now;
    if(moving&&!opening)pose(dt);else if(opening)moving=false;
    drawRoom(dt);
  }
  let building,ready=false;
  function warm(){
    if(ready||failed)return true;
    try{
      building??=init();
      ready=building.next().done;
      return ready;
    }catch(err){failed=true;throw err}
  }
  function* init(){
    renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
    renderer.toneMapping=T.ACESFilmicToneMapping;
    renderer.toneMappingExposure=.93;
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate=false;
    camera=new T.PerspectiveCamera(39,1,.027,24);
    layer.prepend(renderer.domElement);
    renderer.domElement.addEventListener('webglcontextlost',()=>{
      failed=true;if(id){hide();callbacks.fallback();toast('三维视图已切换为插画模式')}
    });
    yield;kit=cabinToolkit(T,renderer);
    ({group,box,rod,cyl,ring,oval,plane,put,mesh,mat,lit,draw,halo,shadow,batchDetails,grain,shade,oak,walnut,ebony,gold,copper,led,deskWood,deskFrame,shape,lathe,texture,random}=kit);yield;
    scene=new T.Scene();scene.background=new T.Color(0x130f18);
    play=cabinPlay(T,room,{group,box,mesh,lathe,oval,ring,rod,cyl,plane,lit,mat,draw,shadow,halo,put,gold,walnut,linen,ebony},{
      id:()=>id,inside:()=>!!id&&!opening,portrait:()=>portrait,dirty:()=>{dirty=true},open:callbacks.open,eject:callbacks.eject,shut:()=>callbacks.shut(),sit,
      focusMirror:()=>{if(id!=='desk')callbacks.open('desk');mirrorView(true)},
      pixels:(parent,width)=>{
        const x=a=>parent.localToWorld(new V(a,0,0)).project(camera).x;
        return Math.max(40,(x(width/2)-x(-width/2))*layer.clientWidth/2);
      },
      floor:(s,y)=>{
        ray.setFromCamera(new T.Vector2(s.nx,s.ny),camera);
        return ray.ray.intersectPlane(new T.Plane(new V(0,1,0),-y),new V());
      }
    });
    porch=cabinPorch(T,renderer,kit,{
      active:()=>opening,locked:()=>!!descent,navigation,enter:enterHouse,reduced,windowTone:play.windowTone,
      sound(...args){play.wake();play.sound(...args)}
    });
    if(room.hidden)porch.prime();
  }
  // The inside is a separate scene. Build it during the doorway move, never on the exterior click.
  let insideBuild,insideReady=false;
  function warmInside(){
    if(!insideReady){
      insideBuild??=interior();
      insideReady=insideBuild.next().done;
    }
    return insideReady;
  }
  function* interior(){
    desk=studio();yield;westSide=group(scene);lounge(visit(group(westSide),'books'));yield;record=records();yield;
    space=cabinSpace(T,scene,record.root,{group,box,rod,cyl,ring,oval,plane,put,mesh,hit,mat,lit,draw,texture,halo,shadow,
      random,oak,walnut,ebony,deskWood,deskFrame,gold,copper,black,linen,led,grain,books,play},callbacks);
    hit(space.office,'在窗前坐下',sit,'desk');
    yield;space.update('pin');desk.turn(page);
    vitrine=buildCurioCabinet(T,scene,kit,hit,()=>callbacks.open('curios'),()=>id==='curios',()=>{dirty=true});
    vitrine.sync();
    batchDetails(scene);
    yield;
    // The room and the porch share this renderer. Refresh shadows on entry.
    renderer.shadowMap.needsUpdate=true;
  }
  const asides={
    curios:'有些东西舍不得扔。看见它，就想起捡到它时走过的路。',
    window:'说好只看一眼窗外，又发了好一会儿呆。',
    lamp:'窗外的风雪越大，我越舍不得关这盏灯。'
  };
  const heard=new Set();
  function aside(key){
    hush();
    if(!asides[key]||heard.has(key))return;
    lineTimer=setTimeout(()=>{
      if(id!==key||sitting||walking()||!tray.hidden||document.querySelector('dialog[open]'))return;
      heard.add(key);thought.classList.add('aside');
      node(thought,'span','',asides[key]);
      lineTimer=setTimeout(hush,5700);
    },800);
  }
  function show(key,intro=false){
    endWalk();
    clearVeil();cancelToy();portrait=false;framing=-1;
    if(failed)return;
    try{
      while(!warm()){}
      if(!intro)while(!warmInside()){}
      const entering=!id,fromCampus=!!campus;
      if(fromCampus&&!intro)beginReverie();
      id=key;
      if(sitting){
        desk.home(false);
        if(campus){leaveCampus();place='fjord'}
        stand();
      }
      aside(key);
      vitrine?.sync();
      descent=0;entry.classList.remove('descending');entryMode(intro);
      const vinyl=key==='vinyl',paper=key==='drafts',wide=key==='overview';
      tray.hidden=true;play.enter(key);
      menu.textContent=({curios:'藏品簿',vinyl:'选曲',drafts:'手稿',desk:'作品',pup:'日记',art:'画笔',board:'便签',books:'书目',window:'窗景',wall:'相册',film:'片单',lamp:'灯光',frame:'作品',model:'模型'})[key]||'详情';
      menu.setAttribute('aria-expanded',String(!tray.hidden));
      angle.hidden=!paper&&key!=='desk'&&!vinyl;
      top=paper;angle.textContent=top?'斜视':'俯视';
      yaw=tilt=pan=0;
      if(wide&&entering&&!intro&&curios.fresh.length)pan=2.28;
      zoom=1;progress=wide?0:1;anchor='desk';
      hint('');room.classList.add('has-still');
      if(entering){
        resize();desk?.change();record?.change();
        last=performance.now();frame=requestAnimationFrame(paint);
      }
      if(entering||fromCampus||reduced||intro){if(!intro)pose(0,true);drawRoom(0)}
      else moving=true;
    }catch(err){
      console.warn('Cabin perspective unavailable',err);
      failed=true;hide();tray.hidden=key==='overview';
    }
  }
  new MutationObserver(()=>{
    if(id){desk?.change();dirty=true}
  }).observe(document.body,{attributes:true,attributeFilter:['data-light','data-weather']});
  function hide(){
    hush();
    endWalk();
    desk?.home(false);
    if(campus){leaveCampus();place='fjord'}
    stand();
    clearVeil();cancelToy();play?.stop();framing=-1;entryMode(false);descent=0;
    cancelAnimationFrame(frame);id=null;grab=null;fingers.clear();
    room.classList.remove('has-still');hint('');
  }
  return {warm,show,hide,resize,walkKey,get seated(){return sitting},browse:dir=>vitrine.step(dir),backOutside:()=>porch?.back(),menu(on){if(tray.hidden===on)toggleTray()},
    get spinning(){return play?.spinning},key(n){play.key(n)},get pair(){return play.pair()},get portrait(){return portrait},play(name){
      if(name==='mirror')mirrorView(!portrait);
      else if(name==='eject'){if(play?.spinning)play.play(name)}
      else if(name==='mute')return play?.mute();
      else play?.play(name);
    },lamp(){desk?.toggleLamp()},wind(){dirty=true},get intro(){return opening},get active(){return !!id},get zoomed(){return !!(sitting||level||progress||pan||tilt||yaw||zoom!==1)},
    frame(n){
      framing=n;zoom=1;yaw=tilt=0;
      hint('');pose(0,true);dirty=true;
    },
    revealMusic(){if(id==='vinyl'&&tray.hidden)toggleTray()},
    printRect(index){
      const sheet=space?.frames[index];
      if(!id||!sheet)return;
      const r=layer.getBoundingClientRect();
      const points=[];
      for(const x of [-.134,.134])for(const y of [-.156,.156]){
        const v=sheet.localToWorld(new V(x,y,.006)).project(camera);
        if(Math.abs(v.z)>1)return;
        points.push(new T.Vector2(r.left+(1+v.x)*r.width/2,r.top+(1-v.y)*r.height/2));
      }
      const {min,max}=new T.Box2().setFromPoints(points);
      return new DOMRect(min.x,min.y,max.x-min.x,max.y-min.y);
    },
    update(key){
      if(key==='pet')space?.pet();
      else space?.update(key);
      dirty=true;
    },
    capture(ctx){
      if(!id)return false;
      const canvas=renderer.domElement,scale=Math.min(1,2056/Math.max(canvas.width,canvas.height));
      ctx.canvas.width=Math.round(canvas.width*scale);
      ctx.canvas.height=Math.round(canvas.height*scale);
      ctx.imageSmoothingQuality='high';
      if(framing>=0)pose(0,true);
      if(opening)porch.render(0,0);else renderer.render(campus?.scene||scene,camera);
      ctx.drawImage(canvas,0,0,ctx.canvas.width,ctx.canvas.height);return true;
    },
    music(on,n){playing=on;side=n;record?.change();dirty=true},
    paper(n){page=n;desk?.turn(page,true)}
  };
}

