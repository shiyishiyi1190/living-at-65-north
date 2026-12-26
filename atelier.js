// An imagined school studio in the same coordinates as the cabin.
// Only the architecture and furniture away from the central desk change.
function makeAtelier(T,scene,kit,play,wake){
  const {box,group,mesh,put,rod,cyl,plane,draw,lathe,mat,lit,oak,walnut,ebony,gold,shadow,halo,grain,batchDetails}=kit;
  const shell=group(scene),right=group(scene),left=group(scene),floor=-.78;
  const ink=0x344753,blue=0x487074,white=0xf8e8cd,red=0xa3412d;
  const enamel=mat(0x386065,.38,.18),maple=mat(0xcd9461,.61,0,grain);
  let seed=6511;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const plaster=draw(512,512,(c,w,h)=>{
    c.fillStyle='#fff9eb';c.fillRect(0,0,w,h);
    for(let i=0;i<18000;i++){c.fillStyle=i%2?'#827a6613':'#9076720f';c.fillRect(rand()*w,rand()*h,rand()*4+1,rand()*4+1)}
  });
  const ivory=mat(0xeee3ce,.91,0,plaster),jade=mat(0x79a7a0,.65,0,plaster);
  const stone=draw(768,768,(c,w,h)=>{
    c.fillStyle='#b8b5aa';c.fillRect(0,0,w,h);
    for(let i=0;i<22000;i++){
      const x=rand()*w,y=rand()*h,r=.4+rand()**3*3;
      c.fillStyle=['#49495879','#efefdbbb','#926d5b66','#ece1c680','#70747794'][i%5];
      c.beginPath();c.moveTo(x-r,y);c.lineTo(x,y-r);c.lineTo(x+r,y+rand()*r);c.lineTo(x-r*.6,y+r*.85);c.fill();
    }
    for(let i=0;i<w;i+=256){
      c.fillStyle='#61564e6b';c.fillRect(i,0,2,h);c.fillRect(0,i,w,2);
      c.fillStyle='#efe3c58c';c.fillRect(i+2,0,1,h);c.fillRect(0,i+2,w,1);
    }
  });
  stone.wrapS=stone.wrapT=T.RepeatWrapping;stone.repeat.set(4,3);
  plane(shell,0,floor+.048,2.12,7.53,5.65,mat(0xeee7e2,.74,0,stone),true);
  function pool(p,x,z,w,h){shadow(p,x,z,w,h,floor+.05,.92)}
  for(const a of [-1,1]){
    for(const [y,h,m] of [[1.42,2.18,ivory],[-.218,1.096,jade],[.331,.031,enamel],[-.662,.132,ink]]){
      const trim=h<.2?.018:0;
      box(shell,a*2.81,y,-.656+trim,1.77,h,.133,m);
      box(shell,a*(3.74-trim),y,2.11,.125,h,5.7,m);
    }
    box(shell,a*3.59,.88,-.464,.175,3.26,.25,ivory);
    box(shell,a*3.59,-.2,-.454,.178,1.08,.25,jade);
    box(shell,a*1.97,1.165,-.542,.087,2.57,.148,ink);
    box(shell,a*3.62,2.15,2.1,.19,.39,5.8,ivory);
    pool(shell,a*3.56,1.88,.65,7.4);
  }
  box(shell,0,2.47,2.1,7.54,.15,5.8,ivory);
  box(shell,0,2.262,-.568,7.41,.32,.3,ivory);
  for(const z of [.68,2.57,4.42]){
    box(shell,0,2.303,z,7.41,.2,.241,ivory);
    box(shell,0,2.19,z,7.41,.039,.235,0xa6a295);
  }
  // Painted steel reveals follow the existing glass, handles and hanging chimes.
  for(const x of [-.973,0,.973])box(shell,x,1.264,-.512,.084,2.26,.04,ink);
  for(const y of [.778,1.62])box(shell,0,y,-.528,3.89,.059,.057,ink);
  box(shell,0,.139,-.477,3.97,.06,.102,ivory);
  box(shell,0,-.308,-.528,3.906,.844,.048,jade);
  pool(shell,0,0,3.68,1.8);
  for(const side of [-1,1]){
    pool(shell,1.2*side,0,.57,1.41);
    pool(shell,1.2*side,.385,.32,.33);
  }
  pool(shell,-1.57,.183,1.24,1.24);
  // Match the point/spot lights of the furniture being put away so the
  // existing room shaders remain usable on the first change of surroundings.
  put(right,new T.PointLight(0xffc499,.81,2.55),2.38,1.13,1.88);
  const banks=[[],[],[]];
  const sources=[
    put(shell,new T.PointLight(0xfff4e2,1.82,4.8),-2.36,1.78,1.12),
    put(shell,new T.SpotLight(0xf0f7ff,2.55,5,1.18,.77,1.65),0,1.81,1.04),
    put(shell,new T.PointLight(0xfaf6ee,1.58,4.8),2.36,1.78,1.12)
  ];
  sources[1].target=group(shell,0,-.23,.33);
  const fill=scene.children.find(o=>o.isHemisphereLight),baseFill=fill.intensity;
  const sun=scene.children.find(o=>o.isDirectionalLight),baseSun=sun.color.clone();
  function balance(){
    const count=sources.filter(o=>o.intensity>0).length;
    fill.intensity=baseFill+.285*count;
  }
  for(const x of [-2.33,0,2.33])for(const z of [.216,1.97]){
    const unit=group(shell,x,1.92,z);
    for(const a of [-1,1]){
      rod(unit,[a*.51,0,0],[a*.51,.48,0],.006,ink);
      box(unit,a*.642,-.034,0,.048,.071,.192,ink,.005);
    }
    box(unit,0,.002,0,1.34,.068,.199,0x617379,.014);
    const lamp=lit(0xfff9e2);
    for(const sign of [-1,1])rod(unit,[-.622,-.054,.056*sign],[.622,-.054,.056*sign],.025,lamp);
    const aura=halo(unit,0,-.061,0,1,0xf7f2dc,.21);
    aura.scale.set(2.05,.28,1);
    const i=Math.sign(x)+1;
    banks[i].push({lamp,aura});
    const src=sources[i],power=src.intensity;
    unit.userData.action={title:'开关这排日光灯',select(){
      const on=src.intensity===0;
      src.intensity=on?power:0;balance();
      for(const tube of banks[i]){
        tube.lamp.color.setHex(on?0xfff9e2:0x817970);tube.aura.visible=on;
      }
      play.wake();play.sound(on?512:192,'wood',.63);wake();
    }};
  }

  const images=new Map();
  function study(title){
    if(!images.has(title)){
      const tex=new T.TextureLoader().load(openExhibit.preview(title),wake);
      tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
      // Use the interior of the work, keeping assignment labels out of view.
      tex.offset.set(.055,.133);tex.repeat.set(.89,.81);
      images.set(title,tex);
    }
    return images.get(title);
  }
  const works=['暮色山谷','婺源篁岭','白墙黛瓦','巷口','树下人家','山间四景'];
  function pin(p,x,y,z,w,h,title,a){
    const q=group(p,x,y,z);q.rotation.z=a;
    box(q,0,0,0,w,h,.009,white);
    plane(q,0,0,.005,w-.041,h-.043,lit(0xffedd9,study(title)));
    box(q,0,h/2,.011,.091,.034,.004,0xd6bc90).rotation.z=.12;
    play.sway(q,'拨动图钉纸',.25);
  }
  // The proof wall turns the corner onto the west wall.
  const rail=group(left,-3.657,.73,1.68);rail.rotation.y=Math.PI/2;
  for(let i=0;i<8;i++)pin(rail,(i%4-1.5)*.73,i<4?.53:0,.014,.65,.462,works[i%6],(rand()-.5)*.08);
  for(const a of [-1,1])for(let i=0;i<3;i++)
    pin(shell,a*(2.25+i*.497),1.796,-.55,.425,.31,works[i+(a>0?3:0)],(rand()-.5)*.085);
  function crock(p,x,y,z,color,n,brushes){
    const jar=group(p,x,y,z);
    shadow(jar,0,0,.262,.246);
    lathe(jar,0,0,0,[[0,.001],[.063,.002],[.075,.037],[.075,.177],[.079,.18],[.079,.196],[.065,.197],[.064,.087],[0,.086]],mat(color,.23));
    cyl(jar,0,.18,0,.066,.014,0x453a35);
    if(brushes)for(let j=0;j<9;j++){
      const a=j*2.4,u=.099*Math.sin(a),v=.087*Math.cos(a),h=.29+rand()*.16;
      rod(jar,[u*.27,.158,v*.27],[u,h,v],.007,[oak,red,ink,gold][j%4],8);
      rod(jar,[u,h,v],[u*1.076,h+.045,v*1.076],.009,gold,8);
      rod(jar,[u*1.076,h+.045,v*1.076],[u*1.12,h+.085,v*1.12],.011,walnut,8);
    }
    play.cup(jar,n,'敲敲洗笔罐');
  }
  function stool(p,x,z,color){
    const q=group(p,x,floor+.049,z);
    pool(p,x,z,.73,.68);
    for(let j=0;j<4;j++){
      const a=j*Math.PI/2+.35,X=Math.sin(a),Z=Math.cos(a);
      rod(q,[X*.197,0,Z*.197],[X*.12,.41,Z*.12],.016,ink);
    }
    kit.ring(q,0,.15,0,.17,.009,enamel).rotation.x=Math.PI/2;
    play.bounce(cyl(q,0,.419,0,.199,.053,color,.191),'拍画凳');
  }
  // Flat files, paper and drying brushes.
  const files=group(left,-2.67,floor+.049,.118);
  pool(left,-2.67,.118,2.51,1.36);
  box(files,0,.414,0,1.49,.813,.695,ink,.017);
  for(let j=0;j<6;j++){
    const drawer=group(files,0,.092+j*.129,.348);
    box(drawer,0,0,0,1.432,.116,.035,j%2?0x688783:0x86a09a,.006);
    for(const x of [-.46,.46])box(drawer,x,0,.03,.177,.02,.029,gold,.003);
    box(drawer,0,0,.02,.15,.047,.008,white);
    play.shelf(drawer,j+1,null);
    drawer.userData.action.title='拨动图纸抽屉';
  }
  box(files,0,.86,0,1.57,.069,.783,maple,.01);
  for(let i=0;i<6;i++)box(files,-.38,.907+i*.012,.06,.564,.012,.369,i%2?white:walnut).rotation.y=rand()*.21;
  crock(files,.32,.9,.09,0x406875,4,true);crock(files,.559,.9,-.08,white,8,false);
  const easels=[];
  function horse(p,x,z,angle,title,index){
    const q=group(p,x,floor+.049,z);q.rotation.y=angle;easels.push(q);
    pool(p,x,z,1.59,1.1);
    for(const a of [-1,1])rod(q,[a*.387,0,.246],[a*.093,1.58,-.108],.031,maple);
    rod(q,[0,0,-.538],[0,1.58,-.116],.03,walnut);
    box(q,0,.964,-.045,.096,1.81,.069,maple).rotation.x=-.145;
    box(q,0,.695,.162,.93,.063,.191,oak,.007);
    const board=group(q,0,1.132,.103);board.rotation.x=-.142;
    box(board,0,0,0,.892,.809,.047,walnut,.006);
    box(board,0,0,.027,.849,.764,.012,white);
    const face=plane(board,0,0,.036,.783,.69,lit(0xfff4df,study(title)));
    box(q,0,1.543,.033,.202,.055,.109,maple,.007);
    box(q,0,1.54,.105,.026,.026,.042,gold);
    let i=index;
    q.userData.action={title:'换一张写生',select(){
      i=(i+1)%works.length;face.material.map=study(works[i]);
      play.wake();play.sound(277+i*38,'wood',.48);wake();
    }};
    for(let j=0;j<4;j++)box(q,-.27+j*.064,.739,.213,.048,.022,.041,[red,white,blue,0xe7a443][j],.004);
  }
  horse(right,2.191,1.02,-.297,'暮色山谷',0);
  horse(left,-2.516,1.71,.41,'巷口',3);
  stool(right,2.739,2.047,red);stool(left,-2.04,2.47,maple);
  // A still life on the high bench. A cluster of jars stays in the half-lit room.
  const bench=group(right,2.886,floor+.049,.02);
  pool(right,2.879,.043,1.866,1.27);
  for(const a of [-1,1])for(const k of [-1,1])box(bench,a*.572,.4,k*.276,.052,.801,.052,enamel);
  box(bench,0,.82,0,1.35,.072,.739,maple,.014);
  box(bench,0,.37,0,1.17,.041,.626,oak);
  for(let i=0;i<5;i++)crock(bench,.13+i*.113,.86,Math.sin(i*2)*.166,[0x416b70,0xcd9061,0x913e2f,0xc8bba6,0x3b514b][i],i+4,i===2);
  const rolls=group(right,3.238,floor+.049,1.195);
  pool(right,3.24,1.2,.82,.76);
  cyl(rolls,0,.26,0,.226,.52,enamel,.192);
  for(let i=0;i<7;i++){
    const a=i*2.39,t=group(rolls,Math.cos(a)*.133,.48,Math.sin(a)*.133);
    t.rotation.z=-Math.cos(a)*.162;
    const h=.315+rand()*.4;
    cyl(t,0,h/2,0,.051,h,i%3?white:0xb98757);
    cyl(t,0,h,0,.046,.003,0x594536);
    play.sway(t,'拨动纸筒',.36);
  }
  const cart=group(right,1.598,floor+.049,2.833);cart.rotation.y=-.23;
  pool(right,1.59,2.83,1.47,.992);
  for(const a of [-1,1])for(const k of [-1,1]){
    const x=a*.353,z=k*.204;
    cyl(cart,x,.061,z,.052,.033,ink).rotation.z=Math.PI/2;
    rod(cart,[x,.075,z],[x,.789,z],.017,enamel);
  }
  for(let j=0;j<3;j++){
    const y=.135+j*.26;
    box(cart,0,y,0,.752,.046,.46,enamel,.016);
    box(cart,0,y+.044,.21,.745,.067,.028,blue,.006);
    if(j<2)for(let i=0;i<6;i++)box(cart,-.04,y+.043+i*.021,0,.545,.02,.289,[oak,white,red,blue][(i+j)%4]).rotation.y=rand()*.14;
  }
  crock(cart,-.207,.68,0,white,5,true);crock(cart,0,.68,.082,red,7,false);crock(cart,.167,.68,-.07,0x82ada2,9,true);
  [shell,right,left].forEach(batchDetails);
  return {focus(key){
    // Move foreground props out of the sightline of existing detail views.
    easels[0].visible=!['curios','wall','pup'].includes(key);
    easels[1].visible=!['frame','board','art'].includes(key);
    cart.visible=key!=='pup';
  },show(full,mixed){
    if(full){balance();sun.color.setHex(0xffddb1)}
    else{fill.intensity=baseFill;sun.color.copy(baseSun)}
    shell.visible=left.visible=full;right.visible=full||mixed;
  }};
}

