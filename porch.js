// Both views build this cottage in metres. Only the miniature owns an orbit camera and a plinth.
function cabinPorch(T,renderer,kit,api){
  const {group,box,rod,cyl,ring,oval,plane,put,mesh,mat,lit,draw,halo,shadow,batchDetails,env,grain}=kit;
  const {clamp,smoothstep,lerp}=T.MathUtils,pi=Math.PI,half=pi/2,TAU=pi*2,V=T.Vector3;
  const walking=!!api.walking;
  const stage=new T.Scene(),cam=walking?null:new T.PerspectiveCamera(30,1,.05,100);
  const canvas=renderer.domElement,root=group(stage),jobs=[],windows=[],bulbs=[],flakes=[];
  root.name='winter-cottage';
  const red=mat(0xc72f37,.42),berry=0x821f2b,cream=0xffe5bb,ink=0x1a2832;
  const pine=mat(0xeeb070,.65,0,grain),wood=mat(0x784133,.66,0,grain);
  const brass=mat(0xffbc58,.28,.54),mint=0x298987,teal=0x164349,snow=0xf0f9ff;
  const butter=lit(0xffeab1),ice=lit(0x78ffef);
  let time=0,yaw=.305,pitch=.273,zoom=1,inertia=0,hover,spin,wind=0,aurora=0;
  let seed=6315;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const ping=(freq,kind='cup')=>api.sound(freq,kind,.64);
  const tap=(o,fn)=>{o.userData.press=fn;return o};
  function spring(apply){
    let x=0,v=0;
    jobs.push(dt=>{
      if(!v&&!x)return;
      const n=Math.ceil(dt/.012)||1,h=dt/n;
      for(let i=0;i<n;i++){v-=(130*x+7.4*v)*h;x+=h*v}
      if(Math.abs(v)+Math.abs(x)<.002)x=v=0;
      apply(x);
    });
    return strength=>{v=clamp(v+strength,-14,14)};
  }
  function plaque(p,points,depth,m,z=0){
    const s=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
    return mesh(p,new T.ExtrudeGeometry(s,{depth,bevelEnabled:false}),m,0,0,z-depth/2);
  }
  function lettering(p,text,x,y,z,w,h,color,font='Georgia'){
    const map=draw(512,144,(c,W,H)=>{
      c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';
      c.font='bold 110px '+font;c.fillText(text,W/2,H*.53,W-18);
    });
    return plane(p,x,y,z,w,h,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false}));
  }
  function star(p,x,y,z,r,m){
    const points=Array.from({length:10},(_,i)=>[Math.sin(i*pi/5)*r*(i%2 ? .48:1),Math.cos(i*pi/5)*r*(i%2 ? .48:1)]);
    const g=group(p,x,y,z);plaque(g,points,.04,m);return g;
  }
  function disc(p,x,y,z,r,d,m){
    const o=cyl(p,x,y,z,r,d,m,r,56);o.rotation.x=half;return o;
  }
  function wire(p,coords,bulbCount){
    const path=new T.CatmullRomCurve3(coords.map(a=>new V(...a)));
    mesh(p,new T.TubeGeometry(path,32,.015,6,false),ink,0,0,0);
    for(let i=0;i<bulbCount;i++){
      const pt=path.getPointAt((i+.5)/bulbCount);
      const b=group(p,pt.x,pt.y,pt.z);
      cyl(b,0,-.04,0,.032,.08,brass,.032,8);
      const lamp=oval(b,0,-.119,0,.05,.068,.05,butter);
      const glow=halo(b,0,-.12,0,.58,0xffac46,.59);
      bulbs.push({lamp,glow});
      tap(b,()=>{chase=2;ping(493+i*29);clonk(1.5)});
    }
  }
  let signature,weatherStage;
  if(!walking){
    stage.environment=env;
    stage.background=draw(1024,1024,(c,w,h)=>{
      c.fillStyle='#030610';c.fillRect(0,0,w,h);
      for(const [x,y,r,col] of [[500,460,525,'#131c39'],[715,552,305,'#104554'],[323,660,302,'#472641']]){
        const g=c.createRadialGradient(x,y,0,x,y,r);
        g.addColorStop(0,col);g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(0,0,w,h);
      }
      for(let i=0;i<260;i++){
        c.fillStyle='rgba(203,243,255,'+(.08+rnd()**4*.48)+')';
        c.beginPath();c.arc(rnd()*w,rnd()*h,.3+rnd()**4,0,TAU);c.fill();
      }
    });
    const fill=new T.HemisphereLight(0x99baff,0x825e93,.57);
    stage.add(fill);
    const night=stage.background;
    const backgrounds=[night,...[['#334f79','#96b5cf'],['#1f6093','#8ec8db'],['#35264e','#d48583']].map(([top,horizon])=>
      draw(16,256,c=>{
        const g=c.createLinearGradient(0,0,0,256);
        g.addColorStop(0,top);g.addColorStop(.53,horizon);g.addColorStop(1,'#101c38');
        c.fillStyle=g;c.fillRect(0,0,16,256);
      }))];
    const geo=new T.BufferGeometry(),points=new Float32Array(900*3);
    for(let i=0;i<points.length;i+=3){
      points[i]=Math.random()*15-7.5;points[i+1]=Math.random()*7;points[i+2]=Math.random()*11-5.5;
    }
    const pos=new T.BufferAttribute(points,3);geo.setAttribute('position',pos);
    const dust=new T.Points(geo,new T.PointsMaterial({size:.034,color:0xeaf9ff,transparent:true,opacity:.77,depthWrite:false}));
    stage.add(dust);
    stage.fog=new T.FogExp2(0x92a4c2,0);
    weatherStage=dt=>{
      const {phase,haze,snow,wind}=house.weather();
      stage.background=backgrounds[phase];
      fill.intensity=[.57,1.3,1.9,.93][phase];
      moon.color.setHex([0xffd4bd,0xcfe5ff,0xfff6da,0xffae89][phase]);
      stage.fog.density=haze*.51/Math.max(14,cam.position.length());
      const count=Math.round(900*snow);
      geo.setDrawRange(0,count);
      if(api.reduced||!count)return;
      for(let i=0;i<count*3;i+=3){
        points[i]+=dt*wind*2.8;if(points[i]>7.5)points[i]-=15;
        points[i+1]-=dt*(.48+i%7*.06+wind*1.45);if(points[i+1]<0)points[i+1]+=7;
      }
      pos.needsUpdate=true;
    };
    const moon=put(stage,new T.DirectionalLight(0xffd4bd,1.22),-6,12,8);
    moon.castShadow=true;
    Object.assign(moon.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.1,far:22});
    moon.shadow.mapSize.set(1024,1024);
    moon.shadow.normalBias=.022;moon.shadow.bias=-.0003;moon.shadow.radius=3;
    put(stage,new T.DirectionalLight(0x49dfff,1.92),4,4,-5);
    put(stage,new T.DirectionalLight(0xcf90ff,1.2),-4,2,-3);
    plane(stage,0,-.64,0,29,24,new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:draw(512,512,c=>{
      const g=c.createRadialGradient(256,256,0,256,256,256);
      for(const [k,col] of [[0,'#010214'],[.37,'#04041c'],[.44,'#151738e0'],[.59,'#438ec44d'],[1,'#28106700']])g.addColorStop(k,col);
      c.fillStyle=g;c.fillRect(0,0,512,512);
    })}),true);

    // Ground lettering stays in world space as the viewer orbits the cottage.
    signature=group(stage);
    signature.rotation.y=.62;
    for(const title of [true,false]){
      const map=draw(1024,1024,c=>{
        if(title){
          c.fillStyle='#fff1d9';c.font='italic bold 255px Georgia, serif';
          c.fillText('Shiyi',48,290,710);
          const measureName=c.measureText('Shiyi').width;
          c.font='84px Georgia, serif';c.fillStyle='#ffd18d';
          c.fillText('✦',65+Math.min(710,measureName),166);
        }else{
          c.fillStyle='#fff6ed';c.font='94px Georgia, serif';
          ['Drawing on paper','Chasing light','Humming off the clock'].forEach((line,i)=>c.fillText(line,55,478+i*156,930));
        }
      });
      for(const shade of [true,false]){
        const material=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,
          toneMapped:false,color:shade?0x05071b:0xffffff});
        const layer=plane(signature,shade ? .026 : 0,shade ? .01 : title ? .10 : .04,shade ? .04 : 0,3.55,4.35,material,true);
        layer.renderOrder=shade?1:2;
      }
    }
  }
  put(root,new T.PointLight(0xff9a39,3.87,4),1.69,2.17,3.05);
  // The sky's stars must not change the placement of the snow and props.
  seed=6315;
  const oak=mat(0xbe8750,.62,0,grain),honey=mat(0xe3ae70,.58,0,grain),slate=mat(0x202f39,.53,.134);
  // Snow shelf over a fractured basalt edge. All strata follow one closed contour.
  const base=group(root);
  const edge=[];
  for(let i=0;i<104;i++){
    const a=TAU*i/104;
    edge.push({a,r:1+.017*Math.sin(a*7)+.009*Math.cos(a*17)+rnd()*.025,f:rnd()});
  }
  function crust(levels,m){
    const positions=[],indices=[];
    for(const [j,[y,r,noise]] of levels.entries())edge.forEach(({a,r:rim,f},i)=>{
      const d=r*(rim+noise*.08*f);
      positions.push(6.76*Math.sin(a)*d,y+noise*f,5.36*Math.cos(a)*d);
      if(j){
        const u=(j-1)*edge.length+i,v=(j-1)*edge.length+(i+1)%edge.length;
        indices.push(u,v,v+edge.length,u,v+edge.length,u+edge.length);
      }
    });
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setIndex(indices);geo.computeVertexNormals();
    return mesh(base,geo,m,0,0,0);
  }
  const basalt=mat(0x344257,.92);basalt.flatShading=true;
  if(!walking){
    crust([[-.74,.01,0],[-.69,.78,.11],[-.49,.93,.19],[-.29,.981,.17],[-.065,.996,0]],basalt);
    crust([[-.211,.994,.078],[-.12,1,.065],[-.022,.997,.015],[.01,.975,0],[.01,0,0]],snow);
  }
  const deck=group(root,0,0,0);
  box(deck,-.062,.131,2.786,7.78,.232,1.234,wood,.025);
  for(let i=0;i<10;i++)box(deck,-.062,.26,2.22+i*.13,7.843,.077,.125,i%2?oak:honey,.009);
  box(deck,-.062,.207,3.44,7.854,.144,.087,oak);
  const steps=group(root,1.372,0,2.158);
  for(let i=0;i<3;i++){
    box(steps,0,.046+i*.043,1.92-i*.258,1.63-i*.08,.084+i*.084,.281,wood,.013);
    box(steps,0,.09+i*.088,1.92-i*.258,1.666-i*.08,.051,.3,honey,.012);
    box(steps,0,.064+i*.087,2.064-i*.258,.76,.012,.012,butter);
  }
  for(const [x,z,w,d] of [[0,-.28,12.61,8.62],[0,2.795,11.22,2.99],[1.37,3.863,2.72,1.29],[-5.12,3.06,1.55,.92],[-2.513,3.91,1.41,1.07]]){
    shadow(root,x,z,w,d,.013,.54);
  }
  // The original floor measures 7.52 by 4.96. An offset glazed gable and a
  // lower entrance wing share its footprint, with a narrow deck along the front.
  const hallX=-1.59,halfHall=2.17,eave=2.96,peak=5.075;
  const walls=group(root),hall=group(walls,hallX,0,0);
  const boards=[0x23303a,0x263643,0x293843,0x223340,0x29323a].map(color=>mat(color,.72,0,grain));
  box(walls,0,.149,-.28,7.65,.292,5.075,ink,.035);
  box(hall,0,1.591,-.798,4.34,2.722,3.937,ink);
  box(walls,2.17,1.335,-.28,3.18,2.258,4.96,ink);
  for(const s of [-1,1]){
    for(let j=0;j<32;j++){
      const h=s===1?2.166:2.683;
      box(walls,s*3.767,h/2+.271,-2.69+j*.155,.09,h,.145,boards[j%5],.004);
      if(j%2===0)box(walls,s*3.827,h/2+.271,-2.69+j*.155,.048,h,.029,ink);
    }
    for(let j=0;j<20;j++){
      const h=2.57-j*.021;
      box(walls,.66+j*.159,.279+h/2,-.28+s*2.48,.148,h,.076,boards[j%5],.004);
    }
    for(const x of [-3.755,.557,3.747]){
      const h=x>1?2.183:2.729;
      box(walls,x,.25+h/2,-.28+s*2.48,.133,h,.152,slate,.012);
    }
  }
  for(let i=-13;i<=13;i++){
    const h=peak-.248-Math.abs(i*.16)*.975;
    box(hall,i*.16,.25+h/2,-2.769,.151,h,.072,boards[(i+15)%5]);
  }
  function warmWindow(){
    return lit(0xffffff,draw(128,256,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,0,h);
      g.addColorStop(0,'#805033');g.addColorStop(.27,'#e99449');
      g.addColorStop(.68,'#ffcf79');g.addColorStop(1,'#ffebbb');
      c.fillStyle=g;c.fillRect(0,0,w,h);
      for(let x=0;x<w;x++){
        c.fillStyle='rgba(107,46,22,'+(.041+.027*Math.sin(x*.36))+')';c.fillRect(x,0,1,h);
      }
    }));
  }
  const glass=warmWindow(),darkGlass=mat(0x172334,.29,.23),melody=[];
  function tune(g,change){
    const n=windows.length;
    let on=true,flash=0;
    function play(save){
      const dt=api.windowTone(n,save);
      if(save){
        on=!on;melody.push({n,dt});if(melody.length>12)melody.shift();
      }
      flash=save?0:.31;change(on||!save,true);
    }
    jobs.push(dt=>{if(flash>0&&(flash-=dt)<=0)change(on,false)});
    windows.push(play);tap(g,()=>play(true));
  }
  function windowAt(x,z,angle,w=.82,h=1.35,y=1.391){
    const g=group(root,x,y,z);
    g.rotation.y=angle;
    box(g,0,0,.012,w+.193,h+.211,.114,oak,.011);
    box(g,0,0,.059,w+.103,h+.126,.074,ink,.012);
    const pane=box(g,0,0,.094,w,h,.027,glass);
    box(g,0,0,.131,.042,h,.049,slate);
    box(g,0,h*.183,.131,w,.044,.054,slate);
    for(const a of [-1,1]){
      box(g,0,a*(h/2+.094),.096,w+.279,.07,.255,oak,.01);
      box(g,0,a*(h/2+.094)+.048,.146,w+.256,.047,.171,snow,.022);
    }
    const glow=halo(g,0,0,.194,1.89,0xff992b,.22);
    const kick=spring(a=>{g.scale.set(1-a*.21,1+a*.125,1);glow.scale.setScalar(1.93+a*.84)});
    tune(g,(on,bump)=>{pane.material=on?glass:darkGlass;glow.visible=on;if(bump)kick(4)});
  }
  windowAt(2.904,2.27,0,1.11,1.508);
  for(const s of [-1,1])windowAt(s*3.845,-2.071,s*half,.749,1.45);
  for(const x of [-3.114,1.81,3.041])windowAt(x,-2.817,pi,.753,1.454);
  // True depth behind the glazing: oak fins, a reading seat, lamp, books and a plant.
  const loft=group(root,hallX,0,0);
  const glowWood=mat(0xb07042,.67,0,grain);
  plaque(hall,[[-halfHall,eave],[halfHall,eave],[0,peak]],.086,ink,-2.687);
  const truss=[[-halfHall,0],[halfHall,0],[0,peak-eave]];
  const liner=group(loft,0,eave,1.168);
  plaque(liner,truss,.06,glowWood);
  for(let j=-13;j<=13;j++){
    const h=4.712-Math.abs(j*.155)*.975;
    box(loft,j*.155,.268+h/2,1.216,.146,h,.065,j%2?honey:glowWood);
  }
  for(const s of [-1,1]){
    box(loft,2.081*s,1.606,1.722,.118,2.69,1.075,oak);
    box(loft,2.085*s,1.631,2.326,.166,2.748,.169,slate);
    for(let j=0;j<5;j++)box(loft,2.006*s,1.617,1.35+j*.186,.052,2.69,.145,honey);
  }
  box(loft,0,.329,1.823,4.315,.115,1.273,oak);
  const upholstery=mat(0xc48b60,.91);
  box(loft,-.481,.542,1.677,2.482,.295,.769,wood,.031);
  box(loft,-.481,.754,1.677,2.461,.195,.782,upholstery,.081);
  box(loft,-.481,1.004,1.397,2.458,.537,.211,upholstery,.094).rotation.x=-.12;
  for(const [x,c,rot] of [[-1.305,0x466766,.224],[-.927,0xf6d6a0,-.177],[.345,0x864b33,.219]]){
    const cushion=box(loft,x,1.03,1.644,.495,.474,.206,c,.092);
    cushion.rotation.set(-.31,rot,rot);
  }
  const table=group(loft,.902,.38,1.918);
  cyl(table,0,.235,0,.048,.456,slate);cyl(table,0,.464,0,.411,.061,honey);
  for(let j=0;j<3;j++)box(table,.06,.516+j*.049,0,.298,.042,.204,[0x313e4b,cream,0x9a4331][j]).rotation.y=.2*j;
  cyl(table,-.208,.58,.044,.073,.158,cream);
  ring(table,-.288,.587,.048,.049,.014,cream);

  const plant=group(loft,1.655,.388,1.64);
  cyl(plant,0,.195,0,.226,.401,0x9d5739,.169);
  for(let i=0;i<17;i++){
    const a=i*2.4,r=.141+rnd()*.139,h=.58+rnd()*.755;
    rod(plant,[0,.345,0],[r*Math.sin(a),h,r*Math.cos(a)],.008,0x59643c,5);
    oval(plant,r*Math.sin(a),h,r*Math.cos(a),.117,.248,.039,i%2?0x466641:0x5e824f).rotation.set(.493,a,.57);
  }
  const ambient=put(loft,new T.PointLight(0xffad53,3.68,3.7),-.079,2.305,1.831);
  const lanterns=[];
  for(const [i,x,y] of [[0,-1.341,2.12],[1,.522,2.531]]){
    const lamp=group(loft,x,peak-Math.abs(x)*.975,1.897),drop=y-lamp.position.y;
    rod(lamp,[0,0,0],[0,drop,0],.014,ink);
    cyl(lamp,0,drop,0,.085,.186,brass,.247);
    const bulb=oval(lamp,0,drop-.113,0,.149,.11,.149,butter);
    const light=halo(lamp,0,drop-.079,.13,1.25,0xffb24c,.58);
    const sway=spring(a=>lamp.rotation.z=a*.247);
    lanterns[i]={sway,on:true};
    const pane=group(loft,(i-.5)*2.03,0,2.305);
    const glaze=box(pane,0,1.658,0,2.021,2.577,.026,new T.MeshBasicMaterial({color:0xffc679,transparent:true,opacity:.074,depthWrite:false}));
    glaze.userData.glass=true;
    tune(pane,(on,bump)=>{
      bulb.material=on?butter:brass;light.visible=on;lanterns[i].on=on;
      glaze.material.color.setHex(on?0xffc679:0x08172e);glaze.material.opacity=on ? .074:.77;
      ambient.intensity=.25+1.715*lanterns.filter(l=>l.on).length;
      if(bump)sway(6);
    });
  }
  for(let j=-2;j<=2;j++){
    const x=j*1.034,h=peak-.344-Math.abs(x)*.975;
    box(loft,x,.34+h/2,2.355,j===0 ? .114:.075,h,.108,slate,.008);
  }
  for(const y of [.391,1.694,2.932])box(loft,0,y,2.352,4.24,.097,.122,slate,.008);
  for(const s of [-1,1]){
    rod(loft,[0,3.022,2.315],[s*.947,4.086,2.315],.049,honey,8);
    const a=group(loft,s*1.09,3.91,2.421);
    a.rotation.z=-s*Math.atan(.975);
    box(a,0,0,0,3.15,.14,.173,oak);
  }
  tap(loft,()=>{for(const l of lanterns)l.sway(5);switchSky()});
  // Fluted oak entrance and the low edge of the canopy.
  const door=group(root,1.372,.308,2.258);door.name='front-door';
  box(door,0,1,0,1.142,2.127,.142,oak,.018);
  box(door,0,1,.078,.934,1.952,.024,butter);
  const hinge=group(door,-.462,.042,.119);
  box(hinge,.455,.959,0,.921,1.939,.097,wood,.013);
  for(let i=0;i<9;i++)box(hinge,.054+i*.101,.959,.057,.095,1.917,.042,i%2?honey:oak);
  box(hinge,.298,1.277,.088,.326,.899,.066,ink);
  box(hinge,.298,1.277,.126,.255,.836,.019,glass);
  rod(hinge,[.784,.674,.138],[.784,1.151,.138],.026,brass);
  for(const y of [.69,1.136])rod(hinge,[.784,y,.079],[.784,y,.14],.021,brass);
  const inside=halo(door,0,.96,.26,3.5,0xffcc73,0);
  tap(steps,knock);tap(deck,knock);tap(door,()=>api.enter());
  const sign=group(root,2.128,1.666,2.338);
  box(sign,0,0,0,.314,.458,.047,ink,.018);
  lettering(sign,'65°',0,0,.033,.44,.194,'#ffe7bc');
  box(sign,0,.273,.034,.357,.066,.19,brass);
  box(sign,0,.235,.049,.336,.023,.161,butter);
  halo(sign,0,.184,.127,.561,0xffb348,.39);
  const attic=group(loft,0,3.737,2.485);
  ring(attic,0,0,0,.247,.018,brass);
  const compass=star(attic,0,0,.035,.193,butter);
  const beacon=halo(attic,0,0,.083,1.143,0xffa338,.41);

  // The lantern sends a little tune through the glass. Tap the windows first
  // to replace the tune, without spinning the whole island like the rear key.
  const lantern=group(root,.123,.298,3.072);
  lantern.name='porch-lantern';
  shadow(root,.123,3.072,.89,.68,.3,.62);
  cyl(lantern,0,.047,0,.202,.094,slate,.229,12);
  const flame=cyl(lantern,0,.26,0,.145,.361,butter,.16,12);
  for(const x of [-.13,.13])for(const z of [-.11,.11])
    rod(lantern,[x,.087,z],[x,.454,z],.017,brass);
  cyl(lantern,0,.449,0,.205,.051,slate,.205,12);
  cyl(lantern,0,.521,0,.074,.105,slate,.196,12);
  ring(lantern,0,.639,0,.086,.015,brass);
  const fire=halo(lantern,0,.264,.171,1.17,0xffaa4d,.49);
  const bob=spring(a=>lantern.rotation.z=a*.23);
  let echo=[],delay=0;
  tap(lantern,()=>{
    echo=melody.length?melody.slice(-6):[6,7,0,7,6].map(n=>({n,dt:.245}));
    delay=0;bob(6);chase=1.8;
  });
  jobs.push(dt=>{
    if(echo.length&&(delay-=dt)<=0){
      windows[echo.shift().n](false);bob(2.3);
      if(echo.length)delay=echo[0].dt;
    }
    fire.material.opacity=echo.length ? .84:.5+Math.sin(time*4.2)*.054;
    flame.material=echo.length?ice:butter;
  });
  const key=group(root,-1.848,.997,-2.819);
  key.rotation.set(0,half,0,'YXZ');key.name='music-key';
  rod(key,[0,0,0],[.68,0,0],.084,brass);
  for(const [x,r,m] of [[.044,.257,teal],[.112,.2,brass],[.187,.13,wood]])rod(key,[x-.045,0,0],[x+.045,0,0],r,m,32);
  const bow=group(key,.716,0,0);
  bow.rotation.set(-.66,-half,0);
  for(const y of [-.221,.221])ring(bow,0,y,0,.217,.065,brass);
  function rewind(){
    if(station>=0){visit(-1);return}
    const notes=melody.length?[...melody]:[0,2,4,3,6,5,4,7].map(n=>({n,dt:.34}));
    const duration=notes.slice(1).reduce((sum,event)=>sum+event.dt,0);
    spin={age:0,index:0,next:.25,notes,start:yaw,length:Math.max(2.45,duration+1.1)};
    inertia=0;wind=2.5;ping(240,'wood');
  }
  tap(key,()=>{if(station===0){cable();wind=1.5}else rewind()});tap(sign,rewind);
  // Snow slides off the eaves. The chimney changes steam into rising stars.
  // Folded, standing-seam metal over a cedar soffit. Snow gathers along
  // the downhill edges, leaving the two roof profiles legible in moonlight.
  const roof=group(root,0,0,-.28);
  const shake=spring(a=>{roof.rotation.z=a*.016;roof.position.y=Math.abs(a)*.108});
  roof.name='red-roof';
  const roofSnow=group(roof),tile=mat(0xcb3028,.51,.14),rib=mat(0x94211d,.46,.17);
  const fascia=mat(0x841f1d,.57,.09);
  function roofPlane(x1,y1,x2,y2,d,z){
    const w=Math.hypot(x2-x1,y2-y1),angle=Math.atan2(y2-y1,x2-x1);
    const panel=group(roof,(x1+x2)/2,(y1+y2)/2,z);
    panel.rotation.z=angle;
    box(panel,0,-.078,0,w,.127,d,oak,.013);
    box(panel,0,.026,0,w+.036,.113,d+.077,tile,.016);
    for(let i=-7;i<=7;i++)box(panel,0,.101,i*d/15,w+.017,.059,.034,rib,.009);
    for(const s of [-1,1]){
      box(panel,0,-.054,s*(d/2+.038),w+.035,.204,.137,fascia,.012);
      box(panel,0,-.177,s*(d/2-.033),w-.086,.074,.162,honey,.006);
      box(panel,0,-.226,s*(d/2-.083),w-.142,.017,.064,lit(0xffcb82));
    }
    const side=Math.sign(y1-y2);
    const bank=group(roofSnow,panel.position.x,panel.position.y,z);
    bank.rotation.z=angle;
    box(bank,side*(w*.5-.128),.117,0,.312,.098,d+.072,snow,.044);
    for(let i=0;i<16;i++){
      const width=.081+.248*(Math.sin(i*.52)**2)+rnd()*.101;
      oval(bank,side*(w*.5-.147-width*.5),.13,(i-7.5)*d/16,width,.043+rnd()*.034,.281,snow);
    }
    box(bank,-side*(w*.5-.046),.145,0,.161,.086,d+.058,snow,.042);
    for(const zp of [-2.56,-2.35,-2.22,.92,1.03,1.229,2.116,2.269]){
      const h=.098+rnd()*.222;
      cyl(bank,side*(w*.5+.04),-.081-h*.5,zp,.036,h,0xc7eafa,.003,6);
    }
  }
  roofPlane(-4.02,2.754,hallX,peak+.05,5.95,0);
  roofPlane(hallX,peak+.05,.833,2.76,5.95,0);
  roofPlane(.436,2.955,4.156,2.444,6.052,.153);
  for(const s of [-1,1]){
    wire(roof,[[-4.055,2.682,s*2.896],[-4.212,2.564,0],[-4.055,2.682,-s*2.896]].map(([x,y,z])=>s<0?[4.217,y-.28,z]:[x,y,z]),9);
  }
  const chimney=group(root,1.398,2.841,-1.276);
  cyl(chimney,0,.821,0,.157,1.738,slate);
  for(const y of [.246,1.225,1.681])cyl(chimney,0,y,0,.181,.056,rib);
  for(const x of [-.131,.131])rod(chimney,[x,1.687,0],[x,1.867,0],.024,brass);
  cyl(chimney,0,1.868,0,.124,.124,slate,.269);
  oval(chimney,0,1.925,0,.205,.056,.205,snow);

  const clonk=spring(a=>chimney.rotation.z=.125*a);
  let sparks=0;
  const smoke=Array.from({length:8},(_,i)=>{
    const puff=halo(chimney,0,1.55,0,.38,0x9ddbef,.3);
    const spark=star(chimney,0,0,0,.16,i%2?butter:ice);
    return {puff,spark};
  });
  function stoke(){sparks=5;clonk(5);ping(1046);wind=1}
  tap(chimney,stoke);
  let shower=0;
  function snowFall(x,y,z){
    for(let i=0;i<42;i++){
      const flake=flakes.find(f=>!f.o.visible);
      if(!flake)break;
      flake.o.visible=true;flake.o.position.set(x+rnd()-.5,y+rnd()*.42,z+rnd()-.5);
      flake.v.set(rnd()*2-1,rnd()*2,rnd()*2-1);
    }
  }
  const snowGeo=new T.IcosahedronGeometry(.039,0),powder=group(root);
  for(let i=0;i<168;i++){
    const o=mesh(powder,snowGeo,snow,0,0,0);o.visible=false;
    flakes.push({o,v:new V()});
  }
  function avalanche(){
    shake(5);shower=1;ping(138,'wood');
    for(const s of [-1,1])for(const z of [-1.81,1.16])snowFall(s*4.11,2.32,z);
  }
  tap(roof,avalanche);
  tap(walls,()=>{shake(2);ping(164,'wood');wind=.84});
  // Wind-cut firs, with a dark layer visible under each skirt of snow.
  function firLayer(g,y,r,h,a,m){
    const v=[],ix=[];
    for(let j=0;j<3;j++)for(let i=0;i<18;i++){
      const t=i*TAU/18+a,rr=r*(j===0?(i%2 ? .69:.93+rnd()*.17):j===1 ? .58:0);
      v.push(Math.cos(t)*rr,y+h*(j===0?(i%2 ? .107:rnd()*.067):j===1 ? .319:1),Math.sin(t)*rr);
      if(j<2){
        const k=j*18+i,n=j*18+(i+1)%18;ix.push(k,k+18,n,n,k+18,n+18);
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(ix);geo.computeVertexNormals();
    mesh(g,geo,m,0,0,0);
  }
  const firs=[];
  const firBough=mat(0x164445,.94),powderCap=mat(0xc3dce3,.92);
  for(const [x,z,h] of [[-4.832,-2.16,3.38],[-5.53,-1.51,2.546],[-4.882,1.41,2.195],[4.557,-2.329,3.97],[5.232,-1.847,2.167],[3.871,-3.172,2.966]]){
    shadow(root,x,z,2,1.61,.014);
    firs.push({x,z,r:.27+h*.1});
    const tree=group(root,x,0,z);cyl(tree,0,h*.146,0,h*.024,h*.27,wood);
    for(let j=0;j<6;j++){
      const r=h*(.166-j*.017),y=h*(.107+j*.118),a=rnd()*2;
      firLayer(tree,y,r,h*.303,a,firBough);
      firLayer(tree,y+h*.06,r*.84,h*.253,a,powderCap);
    }
    const sway=spring(a=>{tree.rotation.z=a*.198;tree.rotation.x=a*.086});
    tap(tree,()=>{sway(9);snowFall(x,h*.735,z);ping(129*h,'wood');wind=1.4});
  }
  for(let i=0;i<59;i++){
    const a=.86+rnd()*(TAU-1.72),r=.834+rnd()*.077;
    const drift=group(root,Math.sin(a)*6.67*r,0,Math.cos(a)*5.28*r);
    const size=.071+rnd()**2*.197;
    if(i%3===0){
      const rock=mesh(drift,new T.DodecahedronGeometry(size,0),basalt,0,.018,0);
      rock.scale.set(1.2,.791,1);
    }
    oval(drift,0,size*(i%3===0 ? .575:.088),0,size*1.18,size*.429,size,snow);
    tap(drift,()=>{snowFall(drift.position.x,.22,drift.position.z);fetch()});
  }

  // Wall-mounted record player.
  const recordCase=group(root,3.834,1.222,-.35);recordCase.name="wall-vinyl";recordCase.rotation.y=half;
  const discPlayer=group(recordCase,-.21,0,.168);
  disc(discPlayer,0,0,0,.671,.106,ink);
  for(let i=0;i<6;i++)ring(discPlayer,0,0,.057,.321+i*.058,.008,0x485062);
  disc(discPlayer,0,0,.065,.235,.018,red);
  disc(discPlayer,0,0,.082,.06,.024,brass);
  star(discPlayer,0,.135,.086,.064,butter);

  const rear=group(root,-1.59,3.81,-2.9);rear.rotation.y=pi;

  star(rear,0,0,0,.386,butter);halo(rear,0,0,.15,1.32,0xffaf46,.4);
  let night=false;
  function switchSky(){night=!night;wind=2;ping(night?880:659)}
  tap(rear,switchSky);tap(attic,switchSky);
  // A moving cable under the rear ridge, like the little one beside the studio window.
  const bay=group(root,0,1.36,-2.845);bay.rotation.y=pi;
  box(bay,0,0,0,2.14,1.98,.132,wood,.044);
  const fjord=lit(0xffffff,draw(768,658,(c,w,h)=>{
    const sky=c.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#181d42');sky.addColorStop(.53,'#596492');
    sky.addColorStop(.74,'#fa9d69');sky.addColorStop(1,'#342643');
    c.fillStyle=sky;c.fillRect(0,0,w,h);
    c.fillStyle='#fff9d7';
    for(let j=0;j<90;j++)c.fillRect(rnd()*w,rnd()*h*.54,rnd()*3+1,2);
    c.beginPath();c.arc(519,187,68,0,TAU);c.fill();
    for(let j=0;j<4;j++){
      c.beginPath();c.moveTo(0,h);
      for(let x=0;x<w+38;x+=36)c.lineTo(x,365+j*62+77*Math.sin(.009*x-j*2)-rnd()*45);
      c.lineTo(w,h);c.fillStyle=['#f0ced0','#66597a','#32395c','#182940'][j];c.fill();
    }
  }));
  plane(bay,0,0,.076,1.921,1.783,fjord);
  for(const x of [-.955,.008,.955])box(bay,x,0,.092,.044,1.83,.042,pine);
  for(const y of [-.902,.23,.902])box(bay,0,y,.091,1.98,.046,.048,pine);
  box(bay,0,-1,.132,2.29,.106,.392,pine,.024);
  const cablePath=new T.CatmullRomCurve3([new V(-2.067,1.085,.322),new V(.03,.601,.322),new V(2.054,.983,.322)]);
  mesh(bay,new T.TubeGeometry(cablePath,38,.018,6,false),ink,0,0,0);
  for(const s of [-1,1])rod(bay,[s*2.054,1.02,-.024],[s*2.054,1.02,.33],.049,brass);
  const car=group(bay);car.name='tram-car';
  disc(car,0,0,0,.071,.082,brass);
  rod(car,[0,0,0],[0,-.281,0],.034,ink);
  box(car,0,-.516,0,.652,.517,.4,red,.059);
  box(car,0,-.257,0,.713,.068,.45,snow,.024);
  for(const x of [-.153,.153])box(car,x,-.45,.206,.242,.204,.018,glass);
  box(car,0,-.665,.203,.619,.046,.022,cream);
  for(const x of [-.239,.239])disc(car,x,-.671,.224,.041,.032,butter);
  const swing=spring(v=>car.rotation.z=v*.53);
  let ride=.18,stop=.18,velocity=0;
  function cable(){
    stop=stop>.5 ? .075:.925;
    swing(stop>.5?5:-5);ping(622);
  }
  tap(bay,cable);
  jobs.push(dt=>{
    if(ride!==stop){
      velocity=lerp(velocity,Math.sign(stop-ride)*.422,1-Math.exp(-dt*4));
      const old=ride;ride=clamp(ride+velocity*dt,0,1);
      if((old-stop)*(ride-stop)<=0){
        ride=stop;swing(-velocity*14);velocity=0;ping(932);chase=1.61;
      }
    }
    cablePath.getPointAt(ride,car.position);
  });
  // A hinged postbox. One tap offers a letter, a second sends it up the chimney.
  const mail=group(root,-2.513,0,3.91);mail.rotation.y=.405;mail.scale.setScalar(.94);
  box(mail,0,.578,0,.159,1.18,.157,wood);
  box(mail,0,1.06,0,.79,.104,.795,pine,.028);
  box(mail,0,1.279,0,.685,.323,.841,red,.022);
  disc(mail,0,1.426,0,.344,.846,red);
  disc(mail,0,1.426,.431,.292,.025,ink);
  box(mail,0,1.314,.433,.583,.269,.022,ink);
  const hatch=group(mail,0,1.148,.466);
  disc(hatch,0,.271,0,.322,.057,red);
  box(hatch,0,.135,0,.644,.28,.054,red);
  box(hatch,0,.333,.05,.44,.239,.053,cream,.016);
  for(const s of [-1,1])rod(hatch,[s*.208,.445,.081],[0,.31,.081],.012,berry);
  mail.name='red-mailbox';
  const seal=disc(hatch,0,.307,.09,.032,.01,lit(berry));
  const privateSeal=box(hatch,.241,.157,.045,.065,.065,.018,cream);
  privateSeal.rotation.z=pi/4;
  const flag=group(mail,.366,1.359,.092);
  box(flag,0,.236,0,.055,.52,.062,brass);
  box(flag,0,.489,.119,.055,.162,.29,0xf65e34,.016);
  oval(mail,0,1.761,-.045,.303,.072,.406,snow);
  const letter=group(root);
  box(letter,0,0,0,.559,.342,.028,cream,.01);
  for(const s of [-1,1])rod(letter,[s*.27,.162,.02],[0,-.046,.02],.009,berry);
  disc(letter,0,-.042,.037,.057,.021,red);
  let mailState=0,flap=0,flight=0;
  const bounce=spring(a=>mail.rotation.z=a*.141);
  function post(){
    if(mailState===2)return;
    if(mailState===1&&flap<.8)return;
    mailState++;bounce(4);ping(mailState===1?390:782,'wood');
  }
  tap(mail,walking?()=>{bounce(4);api.mail()}:post);tap(letter,post);
  const route=new T.CatmullRomCurve3([[-2.25,1.88,4.56],[-1.83,3.44,4.07],[-1.75,5.63,2.8],[.49,5.91,.1],[1.398,4.815,-1.276]].map(a=>new V(...a)));
  jobs.push(dt=>{
    flap=clamp(flap+dt*(mailState===1?3:-3),0,1);
    const f=smoothstep(flap,0,1);
    const state=document.body.dataset.post||'waiting';
    const arrived=state==='waiting'||state==='sent';
    seal.visible=arrived;seal.material.color.setHex(state==='sent'?0xd4a044:berry);
    privateSeal.visible=document.body.classList.contains('mail-sealed');
    hatch.rotation.x=f*1.8;flag.rotation.x=arrived?f*1.56:1.56;
    letter.visible=!!mailState;
    if(mailState===1){
      letter.position.set(-2.25,1.32+.56*f+.034*Math.sin(time*4),4.38+.18*f);
      letter.rotation.set(-.21,.47,.09);letter.scale.setScalar(f);
    }else if(mailState===2){
      flight=Math.min(1,flight+dt*.46);
      route.getPoint(flight,letter.position);
      letter.rotation.set(-.21+flight*TAU,.47+flight*4,.09+Math.sin(flight*TAU)*.4);
      letter.scale.setScalar(1-smoothstep(flight,.9,1));
      if(flight===1){mailState=flight=0;stoke();night=true}
    }
  });
  // The signpost indexes real positions on the facade. None of them opens a room.
  let station=-1,focusAmount=0,fromAmount=0,turn=0,flightTime=1,fromYaw=0,fromPitch=0;
  // Keep the camera radius continuous when switching between objects of different sizes.
  let previousStation=-1;
  function distanceTo(i){
    if(i===3)return Math.max(3.76,4.22/cam.aspect);
    if(i===0)return Math.max(7.42,9/cam.aspect);
    return Math.max(5.64,5.49/cam.aspect);
  }
  const look=new V(0,1.77,0),fromLook=look.clone();
  const exhibits=[
    ['Tram',0,1.42,-3.132,pi,'点缆车，让它沿着山窗往返'],
    ['Vinyl',4.02,1.211,-.37,half-.045,'拨动唱片，点唱针换速度'],
    ['Books',-4.04,1.29,-.43,-half+.04,'按下书脊，弹起一座山'],
    ['About me',3.924,1.335,3.625,.256,'点屏幕暂停 · 上下拖动 · 旋钮换台']
  ];
  const postPole=group(root,-5.12,0,3.06);
  postPole.name='directions';postPole.rotation.y=.322;
  box(postPole,0,1.55,0,.153,3.1,.157,wood,.018);
  box(postPole,0,3.04,0,.292,.105,.28,brass,.022);
  cyl(postPole,0,3.246,0,.132,.32,butter);
  cyl(postPole,0,3.463,0,.036,.142,teal,.239,7);
  halo(postPole,0,3.235,0,1.14,0xffb24b,.73);
  const wobble=spring(a=>postPole.rotation.z=.16*a);
  tap(postPole,()=>{wobble(7);ping(690);chase=2});
  function type(p,text,x,y,z,w,h,style,color='#fff1c8'){
    const map=draw(896,Math.round(896*h/w),(c,W,H)=>{
      c.font=style.replace('SIZE',Math.round(H*.78)+'px');
      c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';
      c.fillText(text,W/2,H*.524,W*.98);
    });
    return plane(p,x,y,z,w,h,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false}));
  }
  const serif='italic bold SIZE Georgia, "Times New Roman", serif';
  const han='bold SIZE "STKaiti", "KaiTi", serif';
  const arrows=[];
  exhibits.forEach(([label],i)=>{
    const s=i%2?-1:1,m=[0x824635,0x215657,0x35465e,0x814852][i];
    const board=group(postPole,s*.068,2.626-i*.576,.134);
    board.name='arrow-'+label;arrows.push(board);
    const path=[[-1.081*s,-.256],[.797*s,-.256],[1.111*s,0],[.797*s,.256],[-1.081*s,.256]];
    plaque(board,path,.133,brass);
    plaque(board,path.map(([x,y])=>[x*.975,y*.89]),.147,m);
    const text=type(board,label,-.098*s,0,.078,1.55,.449,serif);
    const back=text.clone();back.position.z=-.078;back.rotation.y=pi;
    board.add(back);
    for(const y of [-.124,.124])disc(board,-s*.943,y,0,.027,.176,brass);
    const press=spring(a=>board.rotation.x=a*.54);
    board.rotation.z=s*.04;
    tap(board,()=>{press(8);wobble(3);visit(i)});
  });
  // Make the sign a larger touch target in portrait mode. It folds edge-on
  // during inspections so its enlarged lettering never crowds the lens.
  function arrangeSign(aspect){
    const narrow=1-smoothstep(aspect,.59,1.04);
    const folded=smoothstep(focusAmount,.09,.82);
    postPole.rotation.y=.322+folded*1.248;
    postPole.scale.set(1+narrow*.26,1+narrow*.42,1);
    postPole.position.set(-5.12+narrow*.445,-folded*(1.56+narrow*1.75),3.06+.279*narrow);
    arrows.forEach((board,i)=>{
      board.scale.y=1+.122*narrow;
      board.position.y=2.626-i*.576*board.scale.y;
    });
  }
  function knock(){
    ping(195,'wood');chase=1.8;
    stairHop.forEach((hop,i)=>hop(3+Math.floor(i/2)*1.8));
  }
  const stairHop=steps.children.map(b=>{
    const y=b.position.y;
    return spring(a=>{b.position.y=y+Math.abs(a)*.086});
  });
  const cabinet=(x,y,z,a,w,h)=>{
    const g=group(root,x,y,z);g.rotation.y=a;
    box(g,0,0,0,w,h,.146,wood,.044);
    box(g,0,0,.049,w-.07,h-.081,.106,brass,.024);

    box(g,0,0,.084,w-.136,h-.148,.079,teal,.021);
    for(const s of [-1,1]){
      box(g,0,s*h/2,.078,w+.14,.081,.348,pine,.022);
      box(g,s*(w/2-.045),0,.095,.069,h,.12,wood);
    }
    box(g,0,h/2+.062,.096,w+.09,.079,.33,snow,.036);
    return g;
  };
  // A small walnut television sits on its own stand at the end of the deck.
  // Draw the broadcast locally. There is no link to the mirror or the portfolio.
  const tv=group(root,3.826,1.315,3.186);
  tv.scale.setScalar(.86);
  tv.rotation.y=.256;tv.name='shiyi-receiver';
  const casing=mat(0x8c4b2e,.47,0,grain),trim=mat(0xe4b879,.31,.42),bakelite=mat(0x302726,.36);
  const stand=group(root,3.842,.066,3.219);
  stand.rotation.y=tv.rotation.y;stand.scale.setScalar(.86);
  box(stand,0,.092,0,2.222,.333,1.186,wood,.041);
  for(let i=0;i<10;i++)box(stand,0,.264,0.57-i*.125,2.247,.074,.117,oak,.012);
  tap(stand,()=>visit(3));
  shadow(root,3.826,3.219,2.93,1.656,.015,.62);
  for(const s of [-1,1])for(const t of [-1,1]){
    rod(tv,[s*.932,-1.15,t*.291],[s*.786,-.635,t*.231],.055,wood);
    rod(tv,[s*.932,-1.15,t*.291],[s*.904,-1.052,t*.28],.061,trim);
  }
  box(tv,0,0,0,2.267,1.52,.731,casing,.125);
  box(tv,0,0,.327,2.196,1.448,.142,trim,.065);
  box(tv,0,0,.36,2.139,1.386,.141,bakelite,.064);
  box(tv,-.198,0,.404,1.687,1.318,.159,trim,.074);
  box(tv,-.198,0,.437,1.648,1.268,.165,ink,.079);
  const stations=[
    // 《今天没有极光，但你依然觉得很幸福》
    {sky:['#112034','#125759','#31a693'],copy:[
      '窗外是漫长的冬季、','沉默的山脉','和偶尔出现的极光。','',
      '而无论去往哪里，','我都希望有一个','可以回来的地方。','']},
    {sky:['#1c1d40','#724960','#de8461'],copy:[
      '一个普通的冬日下午，','天已经快黑了。','窗外是灰蓝色的雪山，','远处有一点薄雾。','',
      '屋里开着一盏灯，','桌上放着没喝完的咖啡，','小狗在地毯上睡觉。','',
      '今天没有极光，','但你依然觉得很幸福。','']},
    // 《致另一位时间旅行者》
    {sky:['#112138','#324f7a','#888dd1'],copy:[
      '也许在某件物品里，','你也会偶然遇见','曾经的自己。','',
      '窗外的雪还在下，','时间也依然向前流动。','',
      '等你准备好了，','就继续出发吧。','']}
  ];
  const lineHeight=66;
  let channel=0,scroll=0,tuning=0,paused=api.reduced,refresh=0,channelTurn=0,manual=false;
  const scrollPeriod=()=>stations[channel].copy.length*lineHeight;
  const screen=draw(768,548,()=>{}),context=screen.image.getContext('2d');
  screen.generateMipmaps=false;screen.minFilter=T.LinearFilter;screen.anisotropy=1;
  const facePlate=plane(tv,-.198,0,.522,1.525,1.119,lit(0xffffff,screen));
  facePlate.name='tv-screen';
  // Rounded phosphor edges, scan lines and the fine reflection in the CRT glass.
  const border=draw(768,548,(c,w,h)=>{
    c.fillStyle='#132029';c.fillRect(0,0,w,h);
    c.beginPath();c.roundRect(2,2,w-4,h-4,67);

    c.globalCompositeOperation='destination-out';c.fill();c.globalCompositeOperation='source-over';
    c.clip();
    const shade=c.createRadialGradient(384,242,201,384,242,452);
    shade.addColorStop(0,'#00000000');shade.addColorStop(.84,'#00061821');shade.addColorStop(1,'#000611b3');
    c.fillStyle=shade;c.fillRect(0,0,w,h);
    c.fillStyle='rgba(2,11,15,.085)';for(let j=0;j<h;j+=4)c.fillRect(0,j,w,1);
    c.strokeStyle='#e2faff47';c.lineWidth=5;c.beginPath();c.moveTo(24,145);c.quadraticCurveTo(11,11,116,21);c.stroke();
    c.strokeStyle='#d9fff52e';c.lineWidth=7;c.beginPath();c.moveTo(747,402);c.quadraticCurveTo(765,529,657,526);c.stroke();
  });
  function broadcast(){
    const {sky,copy}=stations[channel],c=context;
    const g=c.createLinearGradient(0,0,0,548);
    g.addColorStop(0,sky[0]);g.addColorStop(.78,sky[1]);g.addColorStop(1,sky[2]);
    c.fillStyle=g;c.fillRect(0,0,768,548);
    // A sliver of moon and a moving horizon under the type.
    c.fillStyle='#ffdb9e';c.beginPath();c.arc(645,442,46,0,TAU);c.fill();
    for(let j=0;j<3;j++){
      c.fillStyle=[sky[1],sky[0],'#0a1f2f'][j];c.beginPath();c.moveTo(0,548);
      for(let x=0;x<=772;x+=4){
        const y=461+j*29+Math.sin(x*.012+time*.25+j*2)*22+Math.sin(x*.029+time*.19+j)*5;
        c.lineTo(x,y);
      }
      c.lineTo(768,548);c.fill();
    }
    for(let i=0;i<35;i++){
      const x=(i*233)%739+12,y=(i*631)%408+29;
      if(x>127&&x<641)continue;
      c.fillStyle='rgba(255,239,190,'+(.32+.24*Math.sin(time+i))+')';
      c.fillRect(x,y,3,3);
    }
    c.textAlign='center';c.fillStyle='#ffedc8';c.shadowColor='#ffc88166';c.shadowBlur=13;
    c.font='italic bold 94px Georgia, "Times New Roman", serif';
    c.fillText('About me',384,136,476);
    c.shadowBlur=0;c.fillStyle='#f6c778';
    for(const x of [105,663]){
      c.beginPath();c.moveTo(x,81);c.lineTo(x+4,99);c.lineTo(x+17,103);c.lineTo(x+4,107);c.lineTo(x,125);c.lineTo(x-4,107);c.lineTo(x-17,103);c.lineTo(x-4,99);c.fill();
    }
    for(let j=0;j<stations.length;j++){
      c.fillStyle=j===channel?'#ffdbad':'#ffdbad55';
      c.beginPath();c.arc(384+(j-1)*24,173,j===channel?5:3,0,TAU);c.fill();
    }
    c.save();c.beginPath();c.rect(0,192,768,238);c.clip();
    c.font='bold 48px "STKaiti","KaiTi","Kaiti SC","Songti SC",serif';
    c.textBaseline='middle';c.fillStyle='#fff9e6';
    const offset=scroll/lineHeight;
    for(let i=Math.floor(offset)-1;i<Math.floor(offset)+5;i++){
      const y=246+(i-offset)*lineHeight;
      c.globalAlpha=smoothstep(y,192,233)*(1-smoothstep(y,382,429));
      c.fillText(copy[(i%copy.length+copy.length)%copy.length],384,y,657);
    }
    c.restore();c.fillStyle='#ffefd4';
    if(paused||manual){c.fillRect(62,475,8,25);c.fillRect(77,475,8,25)}
    else for(let i=0;i<9;i++){
      const h=6+17*(.5+.5*Math.cos(i*5.4+time*4));c.fillRect(59+i*7,496-h,4,h);
    }
    if(tuning>.04){
      for(let y=0;y<548;y+=6){
        c.fillStyle='rgba(201,239,255,'+(Math.random()*tuning*.8)+')';c.fillRect(0,y,768,5);
      }
    }
    c.drawImage(border.image,0,0);screen.needsUpdate=true;
  }
  const setLight=halo(tv,-.14,.06,.577,2.146,0x84fbec,.095);
  const tuner=group(tv,.827,.348,.468);
  tuner.name='tv-tuner';
  disc(tuner,0,0,0,.176,.093,trim);
  disc(tuner,0,0,.057,.142,.101,bakelite);
  box(tuner,0,.017,.123,.043,.224,.044,trim,.014);
  for(let i=0;i<=10;i++){
    const a=(i-5)*.388;box(tv,.827+.215*Math.sin(a),.348+.215*Math.cos(a),.449,.013,.038,.018,trim).rotation.z=-a;
  }
  const toggle=group(tv,.823,-.049,.466);
  disc(toggle,0,0,0,.099,.076,trim);
  const status=disc(toggle,0,0,.039,.065,.022,ice);
  for(let i=0;i<9;i++)box(tv,.826,-.244-i*.044,.442,.32,.015,.021,trim,.006);
  for(const x of [-.42,.42])cyl(tv,x,.816,0,.029,.156,brass);
  box(tv,0,.896,0,.898,.058,.089,wood,.025);
  const antenna=group(tv,.74,.754,-.241);
  oval(antenna,0,0,0,.161,.101,.122,bakelite);
  for(const s of [-1,1]){
    const h=s>0 ? .663:.496;rod(antenna,[0,0,0],[s*.386,h,0],.013,trim);
    oval(antenna,s*.386,h,0,.036,.036,.036,trim);
  }
  const twang=spring(a=>antenna.rotation.z=.314*a);
  function tuneTV(){
    channel=(channel+1)%stations.length;channelTurn+=TAU/3;scroll=0;
    tuning=1;refresh=0;twang(5);chase=.74;ping(233+channel*53,'wood');
    setLight.material.color.setHex([0x84fbec,0xff9583,0x91a1fe][channel]);
    if(channel===2)night=true;
  }
  function pauseTV(){
    paused=!paused;refresh=0;ping(paused?186:284,'wood');
  }
  tap(tv,()=>(walking||station===3)?tuneTV():visit(3));
  tap(facePlate,()=>(walking||station===3)?pauseTV():visit(3));
  tap(toggle,()=>(walking||station===3)?pauseTV():visit(3));
  tap(antenna,()=>{twang(9);tuneTV()});tap(tuner,tuneTV);
  jobs.push(dt=>{
    tuning=Math.max(0,tuning-3.2*dt);
    tuner.rotation.z=lerp(tuner.rotation.z,-channelTurn,1-Math.exp(-dt*12));
    status.material=paused?butter:ice;
    if(!paused&&!manual)scroll=(scroll+dt*20)%scrollPeriod();
    refresh-=dt;
    if(refresh<=0 && (station===3 || station<0 || flightTime<1)){
      broadcast();
      refresh=station===3||tuning||manual?1/30:.16;
    }
  });

  // A row of spring-loaded books. Their bookmarks rise into a tiny paper theatre.
  const shelf=cabinet(-3.84,1.319,-.45,-half,2.31,1.893);shelf.name="wall-books";
  const titles=['种种可能','高窗','放学后','三个最奇怪的词','沉沦','个人摄影集'];
  const colors=[0x237368,0x354762,0xb74b3a,0x2e7182,0x687749,0x8f5133];
  let chosen=-1;
  box(shelf,0,.465,.153,2.067,.741,.036,0x112036);
  const sun=disc(shelf,.7,.59,.203,.144,.018,butter);
  const gleam=halo(shelf,.7,.59,.227,.897,0xff983a,.44);
  const volumes=titles.map((title,i)=>{
    const x=(i-2.5)*.325,h=.731+.062*(i%3),g=group(shelf,x,-.879,.26);
    box(g,0,h/2,0,.303,h,.234,colors[i],.021);
    for(const y of [.045,h-.046])box(g,0,y,.121,.283,.023,.015,brass);
    box(g,0,h+.004,0,.234,.02,.176,cream);
    title.split('').forEach((ch,j)=>type(g,ch,0,h-.143-j*Math.min(.123,(h-.254)/(title.length-1)),.121,.161,title.length>5 ? .095:.119,han));
    const mountain=group(shelf,x,.058,.224+i*.011);
    const height=[.36,.52,.66,.47,.36,.24][i];
    plaque(mountain,[[-.335,0],[.33,0],[0,height]],.009,colors[i]);
    plaque(mountain,[[-.132,height*.606],[0,height],[.131,height*.606],[.018,height*.666],[-.052,height*.541]],.012,cream,.012);
    const pop=spring(a=>{g.rotation.x=a*.47});
    function select(){
      chosen=i;pop(6);api.windowTone(i+1,false);
      if(i===5){night=!night;chase=2}
    }
    tap(g,()=>(walking||station===2)?select():visit(2));
    tap(mountain,()=>(walking||station===2)?select():visit(2));
    let up=.1;
    jobs.push(dt=>{
      const k=1-Math.exp(-dt*8);
      up=lerp(up,chosen===i?1:chosen<0 ? .63:.32,k);
      mountain.scale.y=up;
      g.position.z=.26+.21*up;g.position.y=-.879+.103*up;
    });
    return select;
  });
  jobs.push(dt=>{
    sun.position.x=lerp(sun.position.x,chosen<0 ? .71:(chosen-2.5)*.307,1-Math.exp(-dt*7));
    gleam.position.x=sun.position.x;
  });
  tap(shelf,()=>(walking||station===2)?volumes[(chosen+1)%6]():visit(2));

  // Needle, two-speed motor and hand-scratching on the right wall.
  box(recordCase,0,0,.015,2.079,1.716,.157,wood,.04);
  box(recordCase,0,0,.081,1.964,1.602,.062,pine,.026);
  const needle=group(recordCase,.695,.493,.298);
  disc(needle,0,0,0,.146,.085,teal);disc(needle,0,0,.055,.098,.066,brass);
  rod(needle,[0,0,0],[0,-.818,0],.034,ink);
  rod(needle,[0,-.818,0],[-.142,-.912,0],.033,brass);
  box(needle,-.146,-.908,0,.159,.14,.112,berry,.018).rotation.z=.462;
  const wheels=[0,1,2].map((n)=>{
    const b=group(recordCase,.376+n*.218,-.647,.168);
    disc(b,0,0,0,.086,.083,teal);const light=disc(b,0,0,.05,.061,.016,ice);
    tap(b,()=>(walking||station===1)?motor(n):visit(1));return light;
  });
  let rate=0,rpm=0,beat=0,count=0,scratching=false;
  function motor(n){
    rate=n;beat=0;count=0;ping(178+rate*50,'wood');chase=1.5;
  }
  const nextSpeed=()=>(walking||station===1)?motor((rate+1)%3):visit(1);
  tap(needle,nextSpeed);tap(recordCase,nextSpeed);tap(discPlayer,nextSpeed);
  jobs.push(dt=>{
    if(!scratching)rpm=lerp(rpm,rate*3.45,1-Math.exp(-dt*6));
    needle.rotation.z=lerp(needle.rotation.z,rate?-.437-.073*Math.sin(time*2):.04,1-Math.exp(-dt*7));
    wheels.forEach((o,i)=>o.material=i===rate?butter:mat(ink));
    if(!scratching)discPlayer.rotation.z-=dt*rpm;
    if(rate&&!scratching&&(beat-=dt)<=0){
      beat=rate===1 ? .418:.252;
      windows[melody.length?melody[count%melody.length].n:[2,4,1,0,3,1,2,4][count%8]](false);
      if(++count>=Math.max(8,melody.length))rate=0;
    }
  });
  let chase=0;
  function visit(i){
    if(api.locked())return;
    if(station===i)return;
    if(walking){
      api.focus(i,exhibits[i]);
    }else{
      echo=[];
      manual=false;
      clear();scratching=false;spin=null;rate=0;zoom=1;
      fromYaw=yaw;fromPitch=pitch;fromLook.copy(look);
      fromAmount=focusAmount;flightTime=0;previousStation=station;station=i;
      const dest=i<0 ? .305:exhibits[i][4],diff=dest-yaw;
      turn=Math.atan2(Math.sin(diff),Math.cos(diff));
      api.navigation(i,exhibits[i]);
    }
    ping(i<0?180:392+i*82,i<0?'wood':'cup');
    if(i===3){
      channelTurn=0;channel=0;scroll=api.reduced?0:-41;paused=api.reduced;refresh=0;twang(4);
      setLight.material.color.setHex(0x84fbec);
    }
    if(i===0)cable();
    if(i===1)motor(1);
    if(i===2)volumes[2]();
  }
  // Pawprints go round the plinth, just outside the steps. Follow them to the red ball.
  const trail=group(root),traces=[],ball=group(root);
  const pathRadius=.966;
  oval(ball,0,0,0,.172,.172,.172,red);
  ring(ball,0,0,0,.171,.012,cream);
  ring(ball,0,0,0,.171,.012,cream).rotation.y=half;
  const contact=shadow(root,0,0,.65,.54,.024,.57);
  let trackAngle=.39,bounds=0;
  const stride=TAU/72;
  for(let i=0;i<14;i++){
    const mark=group(trail);
    const toes=mat(0x7795b4);
    oval(mark,0,0,0,.072,.007,.078,toes);
    for(let j=-1;j<=1;j++)oval(mark,.089-.022*Math.abs(j),0,j*.061,.035,.009,.027,toes);
    traces.push(mark);
  }
  function fetch(){
    if(bounds<.001)ping(213,'wood');
    bounds=Math.min(72,bounds+18);
  }
  tap(ball,fetch);tap(trail,fetch);
  jobs.push(dt=>{
    if(bounds>0){
      const d=Math.min(dt*12,bounds),was=Math.ceil(bounds/3);
      trackAngle+=stride*d;bounds-=d;
      if(Math.ceil(bounds/3)<was)ping(162+was*14,'wood');
    }
    const h=Math.abs(Math.sin(pi*bounds/3));
    const r=pathRadius+.016*h;
    ball.position.set(Math.sin(trackAngle)*r*6.67,.187+h*.51,Math.cos(trackAngle)*r*5.28);
    ball.rotation.set(trackAngle*8,0,trackAngle*-12);
    contact.position.set(ball.position.x,.024,ball.position.z);
    contact.material.opacity=.57-.44*h;
    traces.forEach((o,i)=>{
      const a=trackAngle+(bounds%1-1-i)*stride,r=pathRadius+.014*(i%2?1:-1);

      o.position.set(Math.sin(a)*r*6.67,.017,Math.cos(a)*r*5.28);
      o.rotation.y=a;o.scale.setScalar(1-i*.045);
    });
  });
  tap(base,fetch);
  // Moving curtains of light behind the model. No postprocessing or second canvas.
  const silk=walking?null:new T.ShaderMaterial({
    uniforms:{now:{value:0},strength:{value:0}},
    transparent:true,depthWrite:false,depthTest:true,blending:T.AdditiveBlending,
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy*2.,.99999,1.);}',
    fragmentShader:[
      'uniform float now,strength;varying vec2 v;',
      'void main(){float x=v.x,y=v.y,t=now*.44;',
      'float u=x+.055*sin(x*11.+t)+.014*sin(x*32.-t);',
      'float h=y-.46-.092*sin(9.*u+t)-.09*sin(4.*x-t);',
      'float k=exp(-abs(h)*(h<0.?60.:8.))*(.8+.13*cos(110.*u+t)+.07*sin(320.*u));',
      'k*=smoothstep(0.,.28,x)*smoothstep(0.,.23,1.-x)*smoothstep(0.,.19,1.-y);',
      'gl_FragColor=vec4(mix(vec3(.04,.92,.72),vec3(.56,.26,1.),smoothstep(-.02,.19,h)),k*strength);}'

    ].join('\n')
  });
  if(!walking){
    const sky=plane(stage,0,0,0,1,1,silk);sky.frustumCulled=false;sky.renderOrder=-100;
  }
  // Prevent picking through solid geometry but ignore glows and contact decals.
  batchDetails(root);
  const ray=new T.Raycaster(),uv=new T.Vector2(),touches=new Map();
  for(const obj of [hinge,mail,letter,chimney,discPlayer,bow,roofSnow,powder,trail,ball,car,needle,antenna,tuner,postPole])obj.traverse(o=>o.castShadow=false);
  const highlight=put(stage,new T.PointLight(0xffcd82,0,1.78),0,0,0);
  const pickables=[];
  root.traverse(o=>{if(o.isMesh&&(!o.material.transparent||o.userData.glass)&&o.parent!==powder)pickables.push(o)});
  function pick(e){
    const r=canvas.getBoundingClientRect();
    uv.set(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height);
    ray.setFromCamera(uv,cam);
    const hit=ray.intersectObjects(pickables,false).find(h=>{
      for(let o=h.object;o;o=o.parent)if(!o.visible)return false;
      return true;
    });
    if(!hit)return;
    highlight.position.copy(hit.point).addScaledVector(ray.ray.direction,-.48);
    for(let o=hit.object;o;o=o.parent)if(o.userData.press)return o;
  }
  let drag,pinch=0;
  function spacing(){
    const [a,b]=touches.values();return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
  }
  function clear(){
    for(const key of touches.keys())if(canvas.hasPointerCapture(key))canvas.releasePointerCapture(key);
    touches.clear();drag=hover=null;canvas.style.cursor='';inertia=0;
  }
  function input(e){
    if(!api.active())return;
    e.stopPropagation();
    if(e.type==='wheel')e.preventDefault();
    if(api.locked()||flightTime<1)return;
    const x=e.clientX,y=e.clientY,id=e.pointerId;
    if(e.type==='pointerdown'){
      if(e.button!==0)return;
      canvas.setPointerCapture(id);touches.set(id,{x,y});inertia=0;
      if(touches.size===1){
        const item=pick(e);
        const gesture=station===1&&item===discPlayer?'scratch':station===3&&item===facePlate?'scroll':null;
        drag={x,y,moved:false,gesture,distance:0};
      }
      else{manual=false;drag.moved=true;drag.gesture=null;scratching=false;pinch=spacing()}
      hover=null;canvas.style.cursor='grabbing';
    }else if(e.type==='wheel'){
      zoom=clamp(zoom*Math.exp(-clamp(e.deltaY*(e.deltaMode?18:1),-180,180)*.0014),.72,2.1);
      hover=null;
    }else if(e.type==='pointermove'){
      const prev=touches.get(id);
      if(!prev){
        if(!drag){hover=pick(e);canvas.style.cursor=hover?'pointer':'grab'}
        return;
      }
      touches.set(id,{x,y});
      if(touches.size>1){
        const d=spacing();zoom=clamp(zoom*d/pinch,.72,2.1);pinch=d;
      }else if(drag.moved||Math.hypot(x-drag.x,y-drag.y)>5){
        drag.moved=true;spin=null;
        const delta=(prev.x-x)*5.6/Math.min(950,canvas.clientWidth);
        if(drag.gesture==='scratch'){
          scratching=true;
          const shift=(x-prev.x+y-prev.y)*.019;
          discPlayer.rotation.z-=shift;drag.distance+=Math.abs(shift);
          if(drag.distance>.35){
            drag.distance=0;
            api.windowTone(Math.abs(Math.round(discPlayer.rotation.z*2))%8,false);chase=.52;
          }
        }else if(drag.gesture==='scroll'){
          manual=true;
          scroll=(scroll+(prev.y-y)*1.55)%scrollPeriod();refresh=0;
        }else if(station>=0){
          const d=yaw-exhibits[station][4];
          yaw+=clamp(Math.atan2(Math.sin(d),Math.cos(d))+delta,-.31,.31)-Math.atan2(Math.sin(d),Math.cos(d));
          pitch=clamp(pitch+(y-prev.y)*.004,-.11,.24);
        }else{
          yaw+=delta;pitch=clamp(pitch+(y-prev.y)*.004,.047,1.16);
          inertia=api.reduced?0:clamp(delta*22,-2.1,2.1);
        }
      }
    }else if(e.type==='pointerleave'){hover=null}
    else if(touches.delete(id)&&!touches.size){
      const o=e.type==='pointerup'&&!drag.moved?pick(e):null;
      manual=false;
      scratching=false;drag=null;canvas.style.cursor='grab';
      if(station>=0&&o===door)visit(-1);
      else o?.userData.press();
    }
  }
  if(walking){
    // The walk already owns the canvas, pointer input and render loop.
    root.traverse(o=>{if(o.material?.isMeshStandardMaterial)o.material.envMap=env});
    update(0);
    // All walk distances are local to this level patch of snow.
    function open({x,z}){
      if(Math.abs(x)>6.4||Math.abs(z)>5)return true;
      if(Math.abs(x)<4.45&&z>-3.76&&z<2.78)return false;
      if(Math.abs(x-stand.position.x)<1.28&&Math.abs(z-stand.position.z)<1)return false;
      if(Math.abs(x-postPole.position.x)<1.32&&Math.abs(z-postPole.position.z)<.72)return false;
      if(Math.hypot(x-mail.position.x,z-mail.position.z)<.71)return false;
      return !firs.some(f=>Math.hypot(x-f.x,z-f.z)<f.r);
    }
    function floor(x,z){
      if(z<2.25||z>4.25)return 0;
      if(z<3.49&&Math.abs(x)<3.96)return .3;
      return Math.abs(x-steps.position.x)<.81 ? .3*smoothstep(4.25-z,0,.78):0;
    }
    return {root,update,open,floor,door:door.position,mail:mail.position};
  }
  for(const name of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture','pointerleave','wheel']){
    canvas.addEventListener(name,input,{passive:false});
  }
  let approach=1,approachStart;
  function reset(on){
    approach=on&&!api.reduced?0:1;approachStart=null;
    station=-1;flightTime=1;focusAmount=0;look.set(0,1.77,0);
    rate=0;scratching=false;manual=false;chase=0;
    clear();spin=null;wind=0;highlight.intensity=0;
    if(on){yaw=.305;pitch=.273;zoom=1;echo=[]}
    renderer.shadowMap.needsUpdate=true;
  }
  function update(dt,travel=0){
    time+=dt;
    if(flightTime<1){
      flightTime=api.reduced?1:Math.min(1,flightTime+dt/1.08);
      const i=exhibits[station],u=smoothstep(flightTime,0,1),away=station<0;
      yaw=fromYaw+u*turn;
      pitch=lerp(fromPitch,away ? .273:.054,u);
      const k=away?smoothstep(flightTime,0,.64):smoothstep(flightTime,.31,1);
      focusAmount=lerp(fromAmount,away?0:1,k);
      look.copy(fromLook).lerp(away?new V(0,1.77,0):new V(i[1],i[2],i[3]),k);
    }
    chase=Math.max(0,chase-dt);
    const phase=api.reduced?0:time;
    if(spin){
      spin.age+=dt;
      const f=clamp(spin.age/spin.length,0,1);
      if(!api.reduced&&!api.locked())yaw=spin.start+TAU*smoothstep(f,0,1);
      if(spin.index<spin.notes.length&&spin.age>=spin.next){
        windows[spin.notes[spin.index++].n](false);
        spin.next+=spin.notes[spin.index]?.dt||0;
      }
      if(f===1)spin=null;
    }else if(!drag){
      yaw+=inertia*dt;inertia*=Math.exp(-4*dt);
    }
    wind=Math.max(0,wind-dt);shower=Math.max(0,shower-dt);
    aurora=lerp(aurora,night?1:0,1-Math.exp(-dt*2.7));
    if(silk){silk.uniforms.now.value=phase;silk.uniforms.strength.value=.26+aurora*.55}
    for(const job of jobs)job(dt);
    for(const f of flakes)if(f.o.visible){
      f.v.y-=6.4*dt;f.o.position.addScaledVector(f.v,dt);
      if(f.o.position.y<0)f.o.visible=false;
    }
    roofSnow.position.y=.06*Math.sin(pi*shower);
    key.rotation.x+=dt*(spin?5:wind*2);
    compass.rotation.z+=dt*(spin?3:wind);
    discPlayer.rotation.z-=dt*(spin?5:wind);
    beacon.material.opacity=.41+.095*Math.sin(phase*2);
    sparks=Math.max(0,sparks-dt);
    smoke.forEach(({puff,spark},i)=>{
      const f=(phase*.292+i/smoke.length)%1;
      puff.visible=!sparks;spark.visible=!!sparks;
      const o=sparks?spark:puff;
      o.position.set((.61+wind*.28)*f+Math.sin(phase*1.7+i)*(sparks ? .36:.14)*f,1.935+f*1.31,0);
      puff.scale.setScalar(.25+f*.96);puff.material.opacity=.38*(1-f);
      spark.rotation.set(0,yaw,phase+i);spark.scale.setScalar(.74*Math.sin(pi*f));
    });
    bulbs.forEach(({lamp,glow},i)=>{
      const active=(spin||night||chase>0||rate)&&Math.sin(i*.53+phase*5)>.05;
      lamp.material=active?ice:butter;
      glow.material.color.setHex(active?0x42f4ec:0xffa341);
      glow.material.opacity= .56+.13*Math.sin(phase*2.5+i);
    });
    highlight.intensity=lerp(highlight.intensity,hover ? .68 : 0,1-Math.exp(-dt*11));
    const f=smoothstep(travel,.08,1);
    hinge.rotation.y=-1.74*smoothstep(travel,.06,.69);
    inside.material.opacity=.93*smoothstep(travel,.13,.9);
    inside.scale.setScalar(2+f*5);
  }
  function render(dt,travel){
    update(dt,travel);
    const f=smoothstep(travel,.08,1);
    cam.aspect=canvas.clientWidth ? canvas.clientWidth/Math.max(1,canvas.clientHeight) : innerWidth/innerHeight;
    arrangeSign(cam.aspect);
    // Sweep down from above the ridge and ease out just past the resting radius.
    if(travel||flightTime<1||drag||zoom!==1)approach=1;
    if(approach<1&&approachStart!==null)approach=Math.min(1,(performance.now()-approachStart)/1720);
    const u=smoothstep(approach,0,1),sweep=(1-u)**2;
    const a=lerp(yaw-Math.round(yaw/TAU)*TAU,0,smoothstep(travel,0,.79))+.92*(1-u);
    const el=lerp(pitch,.022,f)+.33*sweep;
    const far=Math.max(24.9,lerp(28.1,35,smoothstep(cam.aspect,.6,1.45))/cam.aspect);
    const near=lerp(distanceTo(previousStation),distanceTo(station),smoothstep(flightTime,0,1));
    const arc=flightTime===1?0:Math.sin(pi*flightTime)*Math.abs(turn)*fromAmount*3.64;
    const distance=lerp(lerp(far,near,focusAmount)/zoom+arc,1.17,f)
      *(1+1.65*sweep-.042*Math.sin(pi*u)**2);
    const target=look.clone().lerp(new V(1.372,1.32,2.38),f);
    const portrait=1-smoothstep(cam.aspect,.55,1.48);
    signature.position.set(6.65-3.3*portrait,-.64,4.29+4.95*portrait);
    signature.scale.setScalar(1+.55*portrait);
    const opacity=smoothstep(approach,.36,.92)*(1-smoothstep(focusAmount,0,.45))*(1-smoothstep(travel,0,.2));
    signature.visible=opacity>0;
    for(const layer of signature.children)layer.material.opacity=opacity*(layer.renderOrder===1 ? .56 : 1);
    target.y-=.61*(1-focusAmount)*(1-f);
    cam.fov=30+9*sweep;
    cam.position.set(Math.sin(a)*Math.cos(el),Math.sin(el),Math.cos(a)*Math.cos(el)).multiplyScalar(distance).add(target);
    cam.lookAt(target);cam.updateProjectionMatrix();cam.updateMatrixWorld();
    weatherStage(dt);
    renderer.toneMappingExposure=.84;
    renderer.render(stage,cam);
    if(!approach&&approachStart===null)approachStart=performance.now();
  }
  function prime(){
    if(renderer.extensions.has('KHR_parallel_shader_compile')){
      renderer.compileAsync(stage,cam).catch(err=>console.warn('Porch shaders',err));
    }
  }
  return {reset,prime,render,visit,step(d){visit((station+4+d)%4)},back(){
    if(station<0)return false;
    visit(-1);return true;
  },get played(){return !!melody.length},keys(e){
    if(!api.active()||api.locked()||station>=0||flightTime<1)return;
    if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
      e.preventDefault();spin=null;inertia=0;
      if(e.key==='ArrowLeft'||e.key==='ArrowRight')yaw+=e.key==='ArrowLeft'?-.24:.24;
      else zoom=clamp(zoom+(e.key==='ArrowUp'?.1:-.1),.72,2.1);
    }
  }};
}





