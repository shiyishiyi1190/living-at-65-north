// Start decoding the drawing at the desk, before the first pull of the lamp.
function plasterStudy(kit){
  if(!kit.plasterStudy){
    kit.plasterStudy=new Image();
    kit.plasterStudy.src=openExhibit.preview('石膏胸像');
  }
  return kit.plasterStudy;
}
function buildClassroom({T,kit,root,scene,bind,tube,animate,frames,focus,next,chime,pattern,repeat,pool,lights,tileFloor,air,strip,laptop,screen,dirty,reduced,milk,steel,navy,ink,ash,maple},key){
  const art=key==='studio';
  const {group,box,rod,plane,oval,ring,cyl,mat,lit,draw,put,mesh,grain,halo}=kit;
  const pi=Math.PI,half=pi/2,wall=mat(art?0xd8cdb5:0xe2dfd9);
  const trim=mat(art?0x678789:0xa5b6bf),wood=mat(0xa86337,.66,0,grain);
  const windowLight=lights(false,art?[5.48,5.37,4.24]:[-5.8,6.2,2.1],art?[1.92,3.08,3.19]:[-3.45,2.86,4.4],art?[0,1.21,2.85]:[-2.3,.83,4.4]);
  put(scene,new T.PointLight(0xbbe3ff,3.5,6.8),2.64,2.53,1.14);
  put(scene,new T.PointLight(0xffeccb,2.4,5.5),-2.36,2.64,1.09);
  put(scene,new T.PointLight(0xd4e1ff,2.75,5.8),2.1,2.94,5.063);
  const depth=art?10.73:10.42; // Keep the panoramic camera just inside the rear wall.
  tileFloor(9,depth,.72,art?'#b5a695':'#c5c7c4');
  const obstacles=[];
  box(root,0,1.79,depth,9,3.6,.09,wall).castShadow=false;
  box(root,0,.085,depth-.05,9,.17,.03,trim);
  const roam=start=>roomWalker([-4.04,4.1,.44,depth-.42],obstacles,start);
  const doorZ=.96,clearWidth=1.054,lintel=2.328;
  box(root,0,1.792,0,9.1,3.59,.123,wall);
  box(root,0,.085,.085,8.997,.17,.036,trim);
  for(const side of [-1,1]){
    if(!art&&side===1){
      // Entrance cut into the right wall, just beyond the teaching wall.
      for(const [start,end] of [[0,doorZ-clearWidth/2],[doorZ+clearWidth/2,depth]]){
        const z=(start+end)/2;
        box(root,4.53,1.789,z,.116,3.59,end-start,wall).castShadow=false;
        box(root,4.461,.088,z,.032,.176,end-start,trim);
      }
      box(root,4.53,(3.59+lintel)/2,doorZ,.116,3.59-lintel,clearWidth,wall).castShadow=false;
      continue;
    }
    const a=box(root,side*4.53,1.789,depth/2,.116,3.59,depth,wall);
    a.castShadow=false;
    box(root,side*4.461,.088,depth/2,.032,.176,depth,trim);
    if(art)box(root,side*4.45,.495,5.32,.028,.727,10.66,trim);
  }
  if(art){
    box(root,0,.493,.083,8.96,.748,.033,trim);
    box(root,0,.876,.089,8.97,.047,.067,0x47686f);
  }
  box(root,0,3.61,depth/2,9.02,.091,depth,wall).castShadow=false;
  for(const z of [1.29,4.01,6.617]){
    box(root,0,3.476,z,9.06,.213,.245,milk).castShadow=false;
    for(const x of [-2.56,0,2.56]){
      const bar=strip(root,x,3.288,z+.428,1.361);
      bar.traverse(o=>o.castShadow=false);
      for(const s of [-1,1])rod(root,[x+s*.43,3.308,z+.428],[x+s*.43,3.563,z+.428],.006,steel).castShadow=false;
    }
  }
  // Hazy sky, tree crowns and blocks beyond the mullions. No identifiable buildings.
  const glass=index=>lit(0xffffff,draw(1280,700,(c,w,h)=>{
    const grad=c.createLinearGradient(0,0,0,h);
    ['#8db7d2','#fdf0d5','#fee8b7'].forEach((s,i)=>grad.addColorStop(i/2,s));
    c.fillStyle=grad;c.fillRect(0,0,w,h);
    for(let j=0;j<9;j++){
      const x=161*j-48,y=342+83*Math.sin(4*j+index*11);
      c.fillStyle=j%2?'#c2c5c4':'#decfbd';c.fillRect(x,y,158,501);
      c.fillStyle='#859ba766';for(let s=0;s<9;s++)for(let k=0;k<6;k++)c.fillRect(x+k*25+7,y+s*55+15,16,31);
      c.fillStyle='#fff6e7';c.fillRect(x-2,y-4,164,7);
    }
    for(let i=0;i<2300;i++){
      const x=(i*79)%1291,y=524+129*Math.sin(x*.011+index*13.4)+Math.sin(i*143)*78+(i%31)*4;
      c.fillStyle=['#96a28877','#ebc6806b','#d69b5a75','#587d7e77','#f7e2a275'][i%5];
      c.beginPath();c.arc(x,y,7+i%17,0,2*pi);c.fill();
    }
    c.fillStyle='#fff4dc44';c.fillRect(0,0,w,h);
  }));

  function windowBay(x,z,yaw,w,shade,index){
    const f=group(root,x,.997,z);f.rotation.y=yaw;
    plane(f,0,1,.021,w,2,glass(index));
    box(f,0,-.022,.051,w+.195,.081,.246,milk,.012);
    for(let j=0;j<=4;j++)box(f,w*(j/4-.5),1,.063,j===2?.066:.039,2.039,.062,art?navy:steel);
    for(const y of [0,1.48,2])box(f,0,y,.064,w+.069,.042,.066,art?navy:steel);
    const slat=group(f,0,2.037,.146);
    box(slat,0,-.945,0,w+.038,1.891,.011,art?0xd8c49e:0x929faa);
    rod(f,[-w/2,2.03,.112],[w/2,2.03,.112],.037,milk);
    box(slat,0,-1.897,.009,w+.074,.036,.041,steel);
    slat.scale.y=shade;
    const chain=group(f,w*.48,2,.173);
    for(let j=0;j<2;j++)rod(chain,[j*.022,0,0],[j*.022,-1.346,0],.003,steel);
    oval(chain,.011,-1.35,0,.021,.044,.014,ink);
    let up=shade<.48;
    const change=()=>{
      const a=slat.scale.y;
      up=!up;chime(2);
      animate(slat,.97,k=>slat.scale.y=a+((up?.058:.895)-a)*k);
    };
    bind(f,'拉卷帘',change,index===0?[x,2.69,z+.14]:index===3?[x+.18,2.71,z]:null);
    if(!art){
      const r=group(f,0,-.52,.124);
      for(let j=0;j<25;j++)box(r,(j-12)*.085,0,0,.047,.701,.098,milk,.009);
      for(const h of [-.295,.295])rod(r,[-1.117,h,.02],[1.117,h,.02],.028,steel);
    }
    const sun=halo(f,0,.963,.158,1.92,0xffedc0,.19);sun.scale.x=w*1.41;
  }
  if(art)for(const side of [-1,1])windowBay(side*2.042,.071,0,3.219,side<0?.084:.177,side<0?0:1);
  if(!art){
    windowBay(-4.445,1.53,half,2.737,.735,2);
    windowBay(-4.445,5.124,half,2.959,.308,3);
    const ac=group(root,-4.306,2.856,3.273);ac.rotation.y=half;air(ac,0,0,0);
  }
  // Soft stripes of low sun on the floor, with a feathered edge.
  const sunbeam=draw(1024,768,(c,w,h)=>{
    c.filter='blur(13px)';c.fillStyle='#fff2b1';
    for(let i=0;i<4;i++)c.fillRect(91+i*213,86,183,h-189);
    c.globalCompositeOperation='destination-in';
    const fade=c.createLinearGradient(0,0,0,h);
    fade.addColorStop(0,'#ffffff00');fade.addColorStop(.29,'#ffffff');fade.addColorStop(1,'#ffffff00');
    c.fillStyle=fade;c.fillRect(0,0,w,h);
  });
  for(const x of [-2.05,2.05]){
    const beam=art?group(root,x+.6,0,2.21):group(root,-2.061,0,3.74+x*.89);beam.rotation.y=art?.318:half-.18;
    plane(beam,0,.001,0,3.71,5.06,new T.MeshBasicMaterial({map:sunbeam,transparent:true,opacity:art?.27:.12,depthWrite:false,blending:T.AdditiveBlending}),true).raycast=()=>{};
  }
  if(!art)return mediaRoom();
  windowLight.intensity=4.37;
  windowLight.angle=.55;
  windowLight.color.setHex(0xfff9ef);
  const fill=scene.children.find(o=>o.isHemisphereLight);fill.intensity=.61;
  // A plaster cast on a cloth-covered block, surrounded by a horseshoe of
  // working positions. Only the front pair show the paper from the doorway.
  const block=group(root,0,0,2.615);
  memoryPart(block,4,5);
  pool(block,0,0,2.1,1.72);
  box(block,0,.412,0,.757,.824,.716,wood,.015);
  // Wrap the table and skirt in a single continuous cloth. Folds gather
  // towards the four corners and taper out below the base of the cast.
  function drape(){
    const verts=[],index=[],n=192;
    const rows=[[0,.875],[.94,.875],[.98,.873],[.998,.865],[1,.851]];
    for(let j=1;j<=14;j++)rows.push([1,.851-.667*j/14]);
    rows.forEach(([r,y],j)=>{
      for(let i=0;i<n;i++){
        const a=i*2*pi/n,u=Math.sin(a),v=Math.cos(a);
        const drop=Math.max(0,(.875-y)/.691);
        const corner=Math.sin(2*a)**6;
        const wave=Math.sin(19*a+Math.sin(a*6)-drop*.96)+.39*Math.sin(31*a+drop);
        const radius=r/Math.pow(u**14+v**14,1/14)+drop*(.022+.085*corner)
          +(.007+.034*Math.sqrt(drop))*(.59+corner)*wave*r;
        verts.push(.45*radius*u,y+drop*(.017*wave-.091*corner),.433*radius*v);
        if(j){
          const m=j*n+i,b=j*n+(i+1)%n;
          index.push(m-n,m,b);
          if(j>1)index.push(m-n,b,b-n);
        }
      }
    });
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    geo.setIndex(index);geo.computeVertexNormals();
    mesh(block,geo,mat(0x496963,.95),0,0,0);
  }
  drape();
  const bust=group(block,0,.876,0);
  pool(bust,0,.024,1.001,.711,0,.98);
  memoryPart(bust,5,4);
  // The KAS105 scan includes its plinth. Centre the plinth on the turntable
  // and let the cast look towards the daylight, as on the drawing board.
  const plaster=new T.MeshStandardMaterial({
    color:0xf1f0ee,roughness:.94,metalness:0,envMapIntensity:.095,vertexColors:true
  });
  const sculpture=mesh(bust,brutusGeometry(T),plaster,-.024,0,.004);
  sculpture.scale.setScalar(1.17);
  sculpture.receiveShadow=false;
  sculpture.name='Brutus · SMK KAS105';
  bust.rotation.y=-.262;
  function turnCast(){
    chime(0);
    const angle=bust.rotation.y% (2*pi);
    animate(bust,1.03,k=>bust.rotation.y=angle+k*pi/4);
  }
  bind(bust,'转动《布鲁特斯》',turnCast,[0,1.787,2.68]);
  bind(block,'到写生台前',()=>focus(1));
  const pageMap=draw(512,674,(c,w,h)=>{c.fillStyle='#f4ebd9';c.fillRect(0,0,w,h)});
  const study=plasterStudy(kit);
  function drawStudy(){
    // Use only the centre of the existing proof, above its paper label.
    pageMap.image.getContext('2d').drawImage(study,study.width*.028,study.height*.015,study.width*.944,study.height*.887,0,0,512,674);
    pageMap.needsUpdate=true;dirty();
  }
  if(study.naturalWidth)drawStudy();
  else study.addEventListener('load',drawStudy,{once:true});
  const graphite=pattern(480,646,(c,w,h)=>{
    c.fillStyle='#f0e3ce';c.fillRect(0,0,w,h);
    c.strokeStyle='#5b514559';c.lineWidth=1.7;
    const lines=[[[249,33],[251,603]],[[143,176],[339,151]],[[65,541],[415,534]],
      [[140,170],[132,108],[163,60],[253,41],[308,58],[324,139],[345,173],[325,181],[315,222],[273,245],[234,236],[150,184],[140,170]],
      [[169,207],[150,252],[56,282],[24,354],[81,438],[177,536],[170,577],[316,573],[311,531],[417,451],[451,346],[424,285],[305,236]],
      [[89,265],[228,407],[321,423],[429,373]],[[119,281],[173,374],[294,443],[380,453]],[[333,251],[287,312],[218,343],[147,314]]];
    for(const line of lines){
      for(let i=0;i<3;i++){
        c.beginPath();for(const [x,y] of line)c.lineTo(x+Math.sin(x+i*6.56)*5,y+Math.cos(y+i*3)*3);c.stroke();
      }
    }
    for(let j=0;j<57;j++){c.beginPath();c.moveTo(74+j*2,291+j*2);c.lineTo(44+j*3,355+j*3);c.stroke()}
  });
  const sketch=mat(0xffffff,.94,0,pageMap);
  // Sit a little to the right of the paper, leaving an unobstructed sight
  // line to the cast. The camera anchor belongs to the stool, not the aisle.
  const drawingEye=new T.Vector3();
  function stool(p,mine){
    const s=mine?group(p,-.177,0,-1.062):group(p,0,0,-.627);
    const foot=s.getWorldPosition(new T.Vector3());
    obstacles.push([foot.x,foot.z,.21]);
    if(mine)s.localToWorld(drawingEye.set(0,1.228,0));
    pool(s,0,0,.922,.709);
    cyl(s,0,.456,0,.198,.057,maple);
    ring(s,0,.179,0,.179,.012,navy).rotation.x=half;
    for(let j=0;j<4;j++){
      const a=j*half+.47;
      rod(s,[.213*Math.cos(a),0,.213*Math.sin(a)],[.127*Math.cos(a),.432,.127*Math.sin(a)],.021,wood);
    }
    bind(s,'坐到画架前',()=>focus(2));
  }
  function brassClip(sheet){
    // The warm brass loop echoes the pull on the lamp in the cabin.
    const clip=group(sheet,-.2,.405,.006);
    const brass=mat(0xebac53,.3,.55);
    const wire=mat(0xffce72,.24,.42);
    const enamel=mat(0x24514d,.45);
    box(clip,0,-.009,0,.103,.057,.024,brass,.006);
    box(clip,0,-.008,-.013,.093,.041,.004,enamel,.003);
    rod(clip,[-.053,.017,-.008],[.053,.017,-.008],.008,wire);
    for(const side of [-1,1]){
      tube(clip,[[side*.042,.017,-.01],[side*.04,.013,-.025],
        [side*.016,-.012,-.032],[side*.011,-.041,-.036]],.0034,wire);
    }
    const loop=ring(clip,0,-.069,-.036,.03,.0045,wire);
    loop.userData.memoryLight=true;
    loop.material.emissive.setHex(0x894505);
    box(clip,0,-.069,-.038,.014,.014,.004,lit(0xffefb6),.001).rotation.z=pi/4;
    halo(clip,0,-.069,-.044,.164,0xffbd54,.46);
    // The opening inside the wire loop must respond to a tap too.
    box(clip,0,-.047,-.029,.153,.168,.072,
      new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}));
    const point=clip.localToWorld(new T.Vector3(0,-.069,-.036));
    bind(clip,'拨画夹 · 数媒教室',next,point.toArray());
  }
  function easel(x,z,index){
    obstacles.push([x,z,.43]);
    const g=group(root,x,0,z);
    g.rotation.y=index===1?pi+.327:Math.atan2(-x,2.615-z);
    memoryPart(g,[6,2,6,5,5,4,4][index],[2,6,1,2,3,2,1][index]);
    pool(g,0,0,1.45,.91);
    const frame=group(g,0,0,-.053);frame.rotation.x=.132;
    for(const s of [-1,1]){
      rod(frame,[s*.325,0,0],[s*.147,1.464,0],.028,wood,8);
      rod(frame,[s*.242,.747,0],[0,.24,.329],.005,ink);
    }
    rod(g,[0,.008,.423],[0,1.364,.111],.025,wood,8);
    box(frame,0,.978,0,.065,1.598,.043,maple);
    box(frame,0,.357,0,.517,.072,.05,wood);
    box(frame,0,1.054,-.053,.694,.872,.039,ash,.008);
    box(frame,0,.616,-.054,.828,.049,.196,maple,.009);
    box(frame,0,1.5,-.032,.162,.055,.178,wood,.009);
    cyl(frame,0,1.514,-.133,.018,.056,ink).rotation.x=half;
    const sheet=group(frame,0,1.062,-.093);
    const drawing=plane(sheet,0,0,.019,.572,.763,index===1?sketch:graphite);
    if(index===1){
      // The first lines remain on the page as the charcoal shading lifts away.
      drawing.userData.memorySketch=study.naturalWidth?pageMap:graphite.map;
      if(!study.naturalWidth)study.addEventListener('load',()=>drawing.userData.memorySketch=pageMap,{once:true});
      const guide=plane(sheet,0,0,.02,.572,.763,graphite);
      guide.rotation.y=pi;
      g.userData.memoryEasel=true;
      memoryPart(sheet,2,6);
      memoryPart(drawing,0,3);
    }
    drawing.rotation.y=pi;
    for(const s of [-1,1]){
      if(index===1&&s<0)brassClip(sheet);
      else box(sheet,s*.225,.373,.012,.082,.033,.004,0xcaa77c).rotation.z=-s*.27;
      cyl(sheet,s*.172,-.408,-.009,.005,.293,s===1?navy:clayPencil).rotation.z=half;
    }
    let finished=index===1;
    let revealing=false;
    const stroke=()=>{
      if(revealing)return;revealing=true;
      chime(index%4);finished=!finished;
      const extra=plane(sheet,0,0,.015,.572,.763,finished?sketch:graphite);extra.rotation.y=pi;
      // Sweep down the page, keeping the paper fixed to the board.
      extra.material=extra.material.clone();extra.material.map=extra.material.map.clone();
      extra.material.map.needsUpdate=true;
      animate(extra,1.15,k=>{
        extra.scale.y=.763*k;extra.position.y=.3815*(1-k);
        extra.material.map.repeat.y=k;extra.material.map.offset.y=1-k;
        if(k===1){
          drawing.material=finished?sketch:graphite;
          revealing=false;sheet.remove(extra);extra.material.map.dispose();extra.material.dispose();
        }
      });
    };
    bind(frame,'落笔 · 擦去',stroke,index===1?[x,1.04,z]:null);
    stool(g,index===1);
    return g;
  }
  const clayPencil=mat(0xa34734);
  const easels=[[-2.001,3.204],[-.848,3.889],[1.496,4.184],[2.191,2.627],[1.714,1.248],[-1.72,1.159],[-2.264,2.09]].map(([x,z],i)=>easel(x,z,i));
  frames.push(
    [[0,2.47,8.548],[0,1.203,2.724],46,1.05],
    [[.253,1.587,4.852],[0,1.482,2.615],42,1.06],
    [drawingEye.toArray(),[-.589,1.13,2.86],63,1.356]
  );
  obstacles.push([0,2.615,.72]);
  return {startWalk:i=>roam(i===0?[0,8.1]:[.25,4.98]),adjust(camera,level){
    easels[1].visible=level!==1||camera.position.z>5.74;
    easels[2].visible=level!==1||camera.position.z>5.74;
  }};

  function mediaRoom(){
    const topWood=mat(0xe6b577,.39,0,grain),edge=mat(0xa66a35,.44,0,grain);
    const screens=[],chairs=[];
    // The AIGC demo carries one landscape motif from the TV to the laptops.
    // Only one 16:9 canvas is kept; the desks reuse their existing materials.
    const lesson=draw(1280,720,(ctx,w,h)=>paintLesson(ctx,w,h,0));
    function paintLesson(c,w,h,i){
      const [sky,haze,sun,ridge,base]=[
        ['#11253e','#78adba','#ffcca0','#385478','#142039'],
        ['#2d2144','#dc7174','#ffdb8e','#803e61','#281c38'],
        ['#0b1c32','#4dada0','#c6ffe4','#23496a','#0d253c'],
        ['#342a63','#b5b0eb','#ffe4d9','#585997','#201d4c']
      ][i];
      const wash=c.createRadialGradient(967,398,36,963,309,792);
      wash.addColorStop(0,haze);wash.addColorStop(.74,sky);wash.addColorStop(1,base);
      c.fillStyle=wash;c.fillRect(0,0,w,h);
      const glow=c.createLinearGradient(0,145,0,465);
      glow.addColorStop(0,'#fff4cb');glow.addColorStop(.64,sun);glow.addColorStop(1,sun+'58');
      c.fillStyle=glow;c.beginPath();c.arc(951,307,161,0,2*pi);c.fill();
      // A wireframe landscape becomes a silhouette over successive slides.
      c.lineWidth=2;
      for(let j=0;j<32;j++){
        c.beginPath();c.moveTo(0,h);
        for(let x=0;x<=w;x+=8){
          const wave=53*Math.sin(x*.009+j*.056+i)+19*Math.sin(x*.017-j*.088+i);
          c.lineTo(x,532+j*8+(wave-151)*Math.min(1,(x/w)**2*2.2));
        }
        c.lineTo(w,h);c.closePath();
        c.fillStyle=j<10?ridge:base;c.fill();
        c.strokeStyle=(j<9?sun:haze)+(j%6?'77':'c0');c.stroke();
      }
      c.fillStyle='#fff6e7';c.font='600 33px Arial, sans-serif';
      c.fillText('AIGC     /     0'+(i+1)+'   —   04',81,99);
      c.font=i?'bold 133px "Microsoft YaHei", sans-serif':'bold 202px Arial, sans-serif';
      c.fillText(['AIGC','提示词','图生图','迭代'][i],72,324);
      c.font='600 66px "Microsoft YaHei", sans-serif';
      c.fillStyle=sun;
      c.fillText(['创新应用实践','主体、光线与构图','从线稿到场景','筛选与调整'][i],79,431);
    }
    // A freestanding TV on a wheeled steel frame clear of the front wall.
    const display=group(root,0,0,.793);
    memoryPart(display,3,2);
    pool(display,0,0,3.12,1.35);
    for(const side of [-1,1]){
      const x=side*.637;
      box(display,x,.974,-.084,.111,1.741,.104,ink,.014);
      box(display,x,.603,-.028,.047,.832,.012,steel);
      box(display,x,.14,-.038,.12,.081,.872,ink,.02);
      for(const z of [-.388,.316]){
        cyl(display,x,.101,z,.033,.08,steel);
        cyl(display,x,.051,z,.051,.067,ink).rotation.z=half;
      }
    }
    box(display,0,.286,-.079,1.216,.084,.075,ink,.01);
    box(display,0,.751,.036,1.496,.043,.445,ink,.012);
    box(display,0,.811,.052,.51,.075,.223,navy,.019);
    box(display,.182,.811,.166,.044,.01,.005,lit(0x9afced));
    tube(display,[[.58,1.28,-.148],[.551,.472,-.16],[.539,.04,-.23],[.858,.012,-.478],[1.081,.008,-.712]],.011,ink);
    box(display,0,1.978,0,3.16,1.816,.119,ink,.031);
    box(display,0,1.987,.061,3.122,1.774,.009,0x10131b);
    plane(display,0,1.987,.067,3.071,1.728,lit(0xffffff,lesson));
    box(display,0,1.089,.064,.154,.011,.008,steel);
    box(display,1.45,1.088,.065,.032,.01,.006,lit(0x9afced));
    const lectern=group(root,-2.872,0,1.016);
    memoryPart(lectern,2,3);
    pool(lectern,0,0,2.46,1.56);
    box(lectern,0,.065,0,1.403,.13,.632,ink,.027);
    box(lectern,0,.558,0,1.417,.922,.603,ash,.016);
    box(lectern,0,.584,.311,1.367,.776,.033,navy,.009);
    for(let j=0;j<22;j++){
      box(lectern,(j-10.5)*.06,.583,.344,.044,.76,.042,maple,.005);
    }
    box(lectern,0,.984,0,1.544,.079,.733,ink,.018);
    box(lectern,0,1.037,0,1.574,.059,.748,topWood,.014);
    const consoleScreen=group(lectern,-.108,1.072,.087);
    box(consoleScreen,0,.103,0,.08,.216,.06,ink);
    box(consoleScreen,0,.017,0,.287,.034,.186,ink,.009);
    box(consoleScreen,0,.225,0,.531,.303,.043,ink,.014).rotation.x=.26;
    box(consoleScreen,0,.242,.026,.136,.016,.014,steel);
    cyl(lectern,.491,1.091,.154,.051,.048,ink,.064);
    tube(lectern,[[.491,1.108,.154],[.478,1.368,.141],[.389,1.505,.067],[.343,1.513,-.091]],.011,ink);
    rod(lectern,[.342,1.512,-.074],[.322,1.51,-.176],.026,ink);
    rod(lectern,[.342,1.512,-.074],[.34,1.512,-.086],.027,lit(0xff8d68));
    let current=0;
    function advance(){
      current=(current+1)%4;
      paintLesson(lesson.image.getContext('2d'),1280,720,current);
      lesson.needsUpdate=true;
      chime(current,'cup');
      // The same colour travels from the front of the room to the window seat.
      screens.forEach((row,i)=>{
        let last=-1;
        animate(row,1.21,(_,t)=>{
          const count=Math.min(5,Math.floor(t*10)-i);
          for(let s=last+1;s<=count;s++)row[s].material=screen(current);
          last=Math.max(count,last);
        });
      });
    }
    bind(lectern,'讲台 · 换一页',advance,[-2.86,1.177,1.14]);
    bind(display,'落地电视 · AIGC 课件',advance);

    // The right-hand door has a real hinge, a narrow glass light and a short
    // length of corridor deep enough for parallax from the window workstation.
    const entry=group(root,4.44,0,doorZ),w=clearWidth;
    entry.rotation.y=-half;
    const frame=mat(0x675345,.52,0,grain);
    for(const x of [-w/2,w/2])box(entry,x,lintel/2,-.079,.094,lintel,.211,frame,.008);
    box(entry,0,lintel,-.079,w+.094,.09,.211,frame,.008);
    box(entry,0,.014,0,w,.027,.262,steel);
    const leaf=group(entry,w/2-.044,0,.02);
    const width=w-.088;
    box(leaf,-width/2,1.148,0,width,2.249,.059,topWood,.009);
    const pane=draw(128,256,(c,x,y)=>{
      const glass=c.createLinearGradient(0,0,x*.75,y);
      glass.addColorStop(0,'#d4edf5');glass.addColorStop(.39,'#fff3d0');glass.addColorStop(1,'#c8ad96');
      c.fillStyle=glass;c.fillRect(0,0,x,y);
      for(let i=0;i<x;i+=5){c.fillStyle='#ffffff52';c.fillRect(i,0,2,y)}
    });
    const handle=group(leaf,-width+.12,.973,0);
    const frosted=lit(0xffffff,pane);
    for(const s of [-1,1]){
      box(leaf,-width/2,1.605,s*.033,.48,.822,.042,frame,.009);
      box(leaf,-width/2,1.605,s*.057,.431,.773,.017,steel);
      plane(leaf,-width/2,1.605,s*.068,.393,.735,frosted).rotation.y=s<0?pi:0;
      box(leaf,-width/2,.134,s*.031,width-.016,.172,.008,steel);
      box(handle,0,0,s*.035,.077,.198,.017,ink,.012);
      rod(handle,[0,.037,s*.035],[0,.037,s*.119],.022,steel);
      box(handle,.064,.037,s*.116,.177,.038,.035,steel,.012);
    }
    for(const y of [.253,1.996])cyl(leaf,0,y,.036,.012,.122,steel);
    const hall=group(entry,0,0,-1.26);
    box(hall,0,1.524,-1.297,5,3.1,.09,milk);
    box(hall,0,.461,-1.231,5,.921,.066,trim);
    box(hall,0,-.038,0,5,.075,2.598,milk);
    box(hall,0,3,0,5,.06,2.598,milk);
    for(const x of [-2.465,2.465])box(hall,x,1.526,0,.075,3.11,2.6,milk);
    plane(hall,-.48,1.871,-1.229,3.987,1.785,glass(3));
    for(let j=-2;j<3;j++)box(hall,j*.766,1.871,-1.166,.055,1.806,.077,milk);
    box(hall,-.48,.96,-1.161,4.098,.072,.237,milk);
    const spill=put(scene,new T.PointLight(0xffdc98,0,2.78),4.36,1.1,doorZ);
    let open=false;
    function swing(){
      open=!open;
      const start=leaf.rotation.y,stop=open?1.22:0;
      chime(open?3:1);
      animate(leaf,.94,(k,t)=>{
        leaf.rotation.y=start+(stop-start)*k;
        handle.rotation.z=-Math.sin(t*pi)*.45;
        spill.intensity=leaf.rotation.y*1.62;
      });
    }
    bind(entry,'开关教室门',swing,[4.35,1.605,doorZ]);

    function deskSwitch(desk){
      // A single backlit power key just beyond the mouse pad.
      const base=group(desk,.324,.032,-.047);
      base.rotation.x=.29;
      pool(desk,.324,-.047,.182,.143);
      tube(desk,[[.292,.012,-.064],[.238,.013,-.095],[.2,.011,-.067],[.189,.012,.016]],.004,ink);
      box(base,0,0,0,.112,.04,.095,ink,.014);
      cyl(base,0,.022,0,.039,.009,steel);
      const cap=group(base,0,.032,0);
      cap.userData.memoryLight=true;
      cyl(cap,0,0,0,.034,.014,lit(0xffbe6b));
      const icon=draw(128,128,c=>{
        c.fillStyle='#ffde99';c.beginPath();c.arc(64,64,64,0,pi*2);c.fill();
        c.strokeStyle='#683926';c.lineWidth=10;c.lineCap='round';
        c.beginPath();c.arc(64,68,34,-.32*pi,1.32*pi);c.stroke();
        c.beginPath();c.moveTo(64,23);c.lineTo(64,60);c.stroke();
      });
      plane(cap,0,.0075,0,.068,.068,new T.MeshBasicMaterial({map:icon,transparent:true,toneMapped:false}),true);
      halo(cap,0,.014,0,.18,0xffba4d,.31);
      const point=base.localToWorld(new T.Vector3(0,.04,0));
      bind(base,'按下开关 · 回宿舍',()=>{
        animate(cap,.26,(_,t)=>cap.position.y=.032-.01*Math.sin(pi*t));
        next();
      },point.toArray());
    }

    function table(x,z,index){
      obstacles.push([x,z,1.15]);
      const t=group(root,x,0,z);
      memoryPart(t,[1,2,1,2][index],[5,4,6,5][index]);
      pool(t,0,0,3.745,3.33);
      cyl(t,0,.388,0,.635,.757,ash,.635,48);
      cyl(t,0,.057,0,.673,.089,ink,.673,48);
      cyl(t,0,.706,0,1.113,.146,edge,1.113,80);
      cyl(t,0,.798,0,1.148,.061,topWood,1.148,80);
      cyl(t,0,.828,0,.187,.006,steel);
      cyl(t,0,.832,0,.127,.008,ink);
      const row=[];
      for(let j=0;j<6;j++){
        const a=(j-1)*pi/3+.172;
        const reach=group(t);reach.rotation.y=a;
        const desk=group(reach,0,.829,.697);
        const user=index===2&&j===1;
        memoryPart(desk,user?4:2+(index+j)%4,user?6:1+(5-j+index)%4);
        const pc=laptop(desk,0,0,0,.421,0,(index+j*3)%4);
        if(user)pc.face.userData.memoryScreen=true;
        row.push(pc.face);
        box(desk,.321,.004,.142,.178,.006,.211,navy,.002);
        oval(desk,.318,.027,.146,.031,.027,.057,milk);
        box(desk,.318,.054,.127,.007,.005,.024,ink);
        const c=group(reach,.014,0,1.348);chairs.push(c);
        const foot=c.getWorldPosition(new T.Vector3());
        obstacles.push([foot.x,foot.z,.26]);
        c.rotation.y=.115*Math.sin(index*247+j*81);
        pool(c,0,0,.832,.774);
        for(const side of [-1,1]){
          for(const dir of [-1,1])rod(c,[side*.19,0,dir*.19],[side*.166,.427,dir*.148],.016,ink,8);
          rod(c,[side*.166,.427,.148],[side*.166,.856,.209],.018,ink,8);
        }
        box(c,0,.449,0,.435,.063,.423,navy,.031);
        box(c,0,.776,.196,.443,.249,.047,navy,.022).rotation.x=.142;
        if(user){
          // The near chair on the left rear table, facing the lectern.
          bind(c,'坐回我的位置',()=>focus(1),c.localToWorld(new T.Vector3(0,.782,.194)).toArray());
          bind(desk,'我的电脑',()=>{focus(1);cascade(index,j)});
          deskSwitch(desk);
        }else{
          bind(desk,'点亮同桌的屏幕',()=>cascade(index,j));
          bind(c,'转动椅子',()=>{
            const initial=c.rotation.y;chime(1);
            animate(c,1,(_,t)=>c.rotation.y=initial+.45*Math.sin(2*pi*t)*(1-t));
          });
        }
      }
      screens.push(row);
      bind(t,'一圈电脑',()=>cascade(index,0));
    }
    let seq=0;
    function cascade(index,j){
      const order=++seq;
      chime(order%5,'cup');
      let last=-1;
      animate(screens[index],1.38,(_,t)=>{
        const upto=Math.min(5,Math.floor(t*6));
        for(let s=last+1;s<=upto;s++)screens[index][(s+j)%6].material=screen((order+s)%4);
        last=upto;
      });
    }
    for(let i=0;i<4;i++)table(i%2?2.194:-2.194,i<2?3.04:6.058,i);
    frames.push(
      [[0,3.039,9.971],[0,1.015,4.848],54,1.29],
      [[-1.965,1.34,7.515],[-1.2,.215,3.145],68,1.07]
    );
    obstacles.push([-2.872,1.016,.74,.38],[0,.793,1.62,.38]);
    return {startWalk:i=>roam(i===0?[0,9.65]:[-1.24,7.83]),adjust(camera,level){chairs[13].visible=level!==1}};
  }
}
