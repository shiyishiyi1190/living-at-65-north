// Coordinates are shared with the walker. +Z on the model is the curved nose.
function createSled(T,scene,kit,companion,player,ground,passable,keys,reduced,actors,footprint,logs){
  const {box,cyl,rod,ring,group,mesh,mat,lit,shadow,halo,walnut,oak,gold}=kit;
  const {clamp,damp}=T.MathUtils, V=T.Vector3,pi=Math.PI;
  const dog=companion.root,normalScale=dog.scale.x;
  const sled=group(scene),team=group(actors),lines=group(scene);
  const dogs=Array.from({length:4},(_,i)=>{
    const canine=makeHusky(T,i,ground,footprint);
    team.add(canine.root);return canine;
  });
  const red=mat(0xc82e35),leather=mat(0x622522),steel=mat(0x52677b,.34,.63),wool=mat(0xffebc1);
  const deck=group(sled),glow=lit(0xffdf92);
  function tube(p,points,r,m){
    const path=new T.CatmullRomCurve3(points.map(a=>new V(...a)));
    return mesh(p,new T.TubeGeometry(path,24,r,8),m,0,0,0);
  }
  for(const s of [-1,1]){
    const x=s*.527;
    const runner=[[-1,.065],[-.74,.058],[.48,.058],[.83,.13],[1.02,.32],[1,.47],[.87,.53],[.72,.46]];
    tube(sled,runner.map(([z,y])=>[x,y,z]),.052,walnut);
    tube(sled,runner.slice(0,5).map(([z,y])=>[x,y-.044,z]),.018,steel);
    for(const z of [-.6,-.1,.5]){
      rod(sled,[x,.09,z-.08],[x,.36,z],.043,oak);
      cyl(sled,x,.295,z,.056,.064,gold);
    }
    tube(sled,[[x,.34,.61],[x,.55,.36],[x,.62,-.43],[x,.89,-.86],[x,.93,-.93]],.033,oak);
    rod(sled,[x,.31,-.6],[x,.91,-.92],.035,walnut);
    rod(sled,[x,.33,-.25],[x,.615,-.35],.022,gold);
  }
  for(let i=-3;i<=3;i++)box(deck,i*.16,.342,-.045,.154,.065,1.38,oak,.018);
  for(const z of [-.61,.5])box(sled,0,.29,z,1.1,.07,.077,walnut,.014);
  rod(sled,[-.527,.925,-.93],[.527,.925,-.93],.042,walnut);
  rod(sled,[-.24,.925,-.93],[.24,.925,-.93],.048,leather);
  box(sled,0,.45,-.725,.76,.22,.052,walnut,.024);
  // A rolled, stitched blanket, two leather straps and a brass storm lamp.
  box(deck,0,.435,-.02,1.06,.14,1.05,red,.066);
  for(const s of [-1,1]){
    box(deck,s*.459,.506,.09,.025,.007,.7,wool);
    box(deck,s*.421,.507,.09,.009,.007,.7,wool);
  }
  for(let i=-2;i<=2;i++)box(deck,0,.506,.15+i*.114,.084,.008,.084,wool).rotation.y=pi/4;
  const roll=group(deck,0,.605,-.689);roll.rotation.z=pi/2;
  cyl(roll,0,0,0,.144,.63,red);
  for(const s of [-1,1]){
    cyl(roll,0,s*.22,0,.15,.056,leather);
    cyl(roll,0,s*.29,0,.146,.021,wool);
    box(roll,0,s*.22,-.15,.055,.063,.013,gold);
  }
  rod(sled,[.51,.348,.38],[.589,.845,.375],.022,walnut);
  for(const s of [-1,1])rod(sled,[s*.527,.435,.911],[0,.618,.87],.024,leather);
  const lamp=group(sled,.589,.797,.375);
  ring(lamp,0,.035,0,.053,.009,gold);
  cyl(lamp,0,-.108,0,.069,.151,glow,.069,12);
  cyl(lamp,0,-.2,0,.087,.044,steel);
  cyl(lamp,0,-.012,0,.045,.064,steel,.091,12);
  for(const s of [-1,1])cyl(lamp,s*.073,-.104,0,.008,.15,gold);
  halo(lamp,0,-.11,-.05,.65,0xffae47,.68);
  const runnerShadow=shadow(sled,0,-.03,1.61,2.45,.045,.54);
  // One gangline with two paired tug lines and short neckline couplers.
  const ropeSet=Array.from({length:11},(_,j)=>rod(lines,[0,0,0],[0,1,0],
    j<3?.015:.011,mat(j<3?0xae3431:j<7?0xd79a46:0x313b50),8));
  const delta=new V(),gang=[new V(),new V(),new V(),new V()],collar=new V();
  function link(i,p,q){
    const rope=ropeSet[i];
    rope.position.lerpVectors(p,q,.5);delta.subVectors(q,p);rope.scale.y=delta.length();
    rope.quaternion.setFromUnitVectors(up,delta.normalize());
  }
  for(const parent of [sled,lines,team]){
    parent.visible=false;
    parent.traverse(o=>{o.castShadow=false;o.raycast=()=>{}});
  }
  // A pair of grooves pressed into the actual terrain, with a fixed memory budget.
  const capacity=520,geometry=new T.PlaneGeometry(.054,.24);
  geometry.rotateX(-pi/2);
  const tracks=new T.InstancedMesh(geometry,new T.MeshBasicMaterial({
    color:0x536486,transparent:true,opacity:.47,polygonOffset:true,polygonOffsetFactor:-2,
    polygonOffsetUnits:-1,depthWrite:false
  }),capacity);
  tracks.count=0;tracks.frustumCulled=false;tracks.raycast=()=>{};scene.add(tracks);
  const pose=new T.Object3D(),up=new V(0,1,0),normal=new V();
  let cursor=0;
  // A small pool of flecks lifts off the outside runner in a turn.
  const snow=new T.InstancedMesh(new T.OctahedronGeometry(1),lit(0xd3e9ff),64);
  snow.count=0;snow.frustumCulled=false;snow.raycast=()=>{};scene.add(snow);
  const flakes=Array.from({length:64},()=>({p:new V(),v:new V(),life:0}));
  let flakeIndex=0;
  function spray(dt,travel){
    if(reduced)return;
    for(let n=0;n<Math.round(travel*(14+Math.abs(steer)*13));n++){
      const f=flakes[flakeIndex++%64],side=flakeIndex%2?1:-1;
      f.p.set(.527*side,.13,-.74).applyQuaternion(sled.quaternion).add(sled.position);
      f.v.set(side*(.24+Math.random()*.94),.82+Math.random()*1.05,-.74-Math.random()).applyQuaternion(sled.quaternion);
      f.life=.32;
    }
    snow.count=0;
    for(const f of flakes){
      if(f.life<=0)continue;
      f.life-=dt;f.p.addScaledVector(f.v,dt);f.v.y-=dt*6;
      pose.position.copy(f.p);pose.scale.setScalar(.012+Math.max(0,f.life)*.047);
      pose.updateMatrix();snow.setMatrixAt(snow.count++,pose.matrix);
    }
    snow.instanceMatrix.needsUpdate=true;
  }
  function stamp(x,z,angle){
    pose.scale.setScalar(1);
    for(const sign of [-1,1]){
      const u=x+sign*.527*Math.cos(angle),v=z+sign*.527*Math.sin(angle);
      normal.set(ground(u-.07,v)-ground(u+.07,v),.14,ground(u,v-.07)-ground(u,v+.07)).normalize();
      pose.position.set(u,ground(u,v)+.019,v);
      pose.quaternion.setFromUnitVectors(up,normal);pose.rotateY(-angle);
      pose.updateMatrix();tracks.setMatrixAt(cursor,pose.matrix);
      cursor=(cursor+1)%capacity;tracks.count=Math.min(capacity,tracks.count+1);
    }
    tracks.instanceMatrix.needsUpdate=true;
  }
  let riding=false,heading=0,speed=0,steer=0,camYaw=0,orbit=0,lift=0,zoom=1,trail=0,clock=0;
  let tilt=0,glide=0,air=0,flight=0,kick=0;
  const heightAt=t=>t>0&&t<1?4*t*(1-t):0;
  function jump(){
    if(!riding||air>0)return;
    flight=.83;air=flight;speed=Math.max(0,speed);
  }
  const eye=new V(),aim=new V();
  function fits(x,z,h){
    const dx=Math.sin(h),dz=-Math.cos(h);
    for(const d of [-.89,-.36,.25,.88,1.42,1.98,2.51,3.08,3.64,4.19,4.73]){
      const u=x+dx*d,v=z+dz*d,w=d<=1?.55:d<=1.5?.74:.93;
      if(!passable(u,v)||!passable(u+dz*w,v-dx*w)||!passable(u-dz*w,v+dx*w))return false;
      if(d>1&&(!passable(u+dz*.5,v-dx*.5)||!passable(u-dz*.5,v+dx*.5)))return false;
    }
    return true;
  }
  function setActive(on){
    riding=sled.visible=lines.visible=team.visible=on;
    dog.scale.setScalar(on?1.12:normalScale);
    document.body.classList.toggle('sledding',on);
    air=kick=speed=steer=orbit=lift=trail=0;zoom=1;
    if(!on){
      companion.stand();dog.rotation.x=dog.rotation.z=0;snow.count=0;
      for(const f of flakes)f.life=0;
    }
    tilt=0;glide=heading;
  }
  function board(x,z,angle){
    // Find the nearest heading with room for the entire four-dog team and the runners.
    for(let radius=0;radius<=6;radius+=.65){
      for(let i=0;i<(radius?12:1);i++){
        const u=x+radius*Math.sin(i*pi/6),v=z+radius*Math.cos(i*pi/6);
        for(let j=0;j<16;j++){
          const h=angle+Math.ceil(j/2)*(j%2?-1:1)*pi/8;
          if(!fits(u,v,h))continue;
          heading=camYaw=h;player.set(u,ground(u,v)+1.62,v);
          setActive(true);position(0);return true;
        }
      }
    }
    return false;
  }
  function position(dt){
    const {x,z}=player,dx=Math.sin(heading),dz=-Math.cos(heading);
    const slope=(ground(x+dx*.74,z+dz*.74)-ground(x-dx*.74,z-dz*.74))/1.48;
    const cross=ground(x+dz*.5,z-dx*.5)-ground(x-dz*.5,z+dx*.5);
    const grade=Math.atan(slope);
    player.y=ground(x,z)+1.62;
    const t=air?1-air/flight:1;
    const rise=heightAt((t-.14)/.86);
    runnerShadow.visible=rise<.05&&kick<.03;
    sled.position.set(x,player.y-1.62+.02+rise*.77+kick,z);
    sled.rotation.set(-grade-.14*rise*(1-2*t),pi-heading,clamp(Math.atan(cross),-.42,.42),'YXZ');
    // The passenger stays on the right cushion, never connected to the tug lines.
    dog.position.set(-.388,.511,-.022).applyQuaternion(sled.quaternion).add(sled.position);
    dog.quaternion.copy(sled.quaternion);dog.rotateY(.22);
    companion.passenger(dt,steer);
    lamp.rotation.set(-.045*speed+.06*Math.sin(clock*4),0,steer*.15);
    deck.rotation.z=-steer*speed*.004;
    gang[0].set(0,.617,.87).applyQuaternion(sled.quaternion).add(sled.position);
    function hop(d){
      let up=.77*heightAt((t-(d>3?0:.07))/.86);
      for(const p of logs){
        const u=x+dx*d-p.x,v=z+dz*d-p.z;
        if(Math.abs(u*Math.cos(p.angle)+v*Math.sin(p.angle))<1.8){
          const dist=(u*Math.sin(p.angle)-v*Math.cos(p.angle))/1.04;
          up=Math.max(up,.32*(1-dist*dist));
        }
      }
      return up;
    }
    for(let i=1;i<4;i++){
      const d=[0,1.97,2.75,4.18][i];
      gang[i].set(x+dx*d,0,z+dz*d);
      gang[i].y=ground(gang[i].x,gang[i].z)+.55+hop(d);
      link(i-1,gang[i-1],gang[i]);
    }
    for(let i=0;i<4;i++){
      const canine=dogs[i],side=i%2?-1:1;
      const d=i<2?2.04:4.03,w=i<2?.709:.626;
      const u=x+dx*d+side*dz*w,v=z+dz*d-side*dx*w;
      const bound=hop(d)/.77;
      canine.root.position.set(u,ground(u,v)+.77*bound,v);
      const rotation=pi-heading-steer*(i<2?.16:.29);
      const sin=Math.sin(rotation),cos=Math.cos(rotation);
      const grade=ground(u+sin*.5,v+cos*.5)-ground(u-sin*.5,v-cos*.5);
      canine.root.rotation.set(-Math.atan(grade),rotation,0,'YXZ');
      canine.run(dt,speed,steer,bound);
      link(3+i,gang[i<2?0:2],canine.hitch);
      collar.set(0,.598,.201).applyQuaternion(canine.root.quaternion).add(canine.root.position);
      link(7+i,gang[i<2?1:3],collar);
    }
    camYaw=damp(camYaw,heading,reduced?100:13,dt);
    // Smooth the pitch over the full team length, not just the front of the runners.
    const horizon=Math.atan((ground(x+dx*3.4,z+dz*3.4)-ground(x,z))/3.4);
    tilt=dt?damp(tilt,horizon,9,dt):horizon;
  }
  function leave(){
    if(!riding)return;
    setActive(false);
    const x=player.x+Math.sin(heading)*2,z=player.z-Math.cos(heading)*2;
    dog.position.set(x,ground(x,z),z);dog.rotation.set(0,pi-heading,0);
  }
  function tick(dt){
    clock+=dt;
    if(air>0)air=Math.max(0,air-dt);
    kick=damp(kick,0,10,dt);
    const drive=keys.has('w'),brake=keys.has('s'),reverse=keys.has('s')&&!drive;
    const turn=Number(keys.has('d'))-Number(keys.has('a'));
    const grade=Math.sin(sled.rotation.x);
    const ice=blueLake.on(player.x,player.z);
    const pace=(keys.has('shift')?6.3:4.25)*(1+.21*grade)*(ice?1.37:1);
    const target=brake?(reverse?-1.85:0):drive?pace:0;
    speed=damp(speed,target,brake?5.8:drive?2.9:ice?.53:1.9,dt);
    glide=ice?damp(glide,heading,4,dt):heading;
    if(Math.abs(speed)<.028)speed=0;
    steer=damp(steer,turn,10,dt);
    const assist=drive&&!turn&&Math.abs(steer)<.12?sledRoad.follow(player.x,player.z,heading):0;
    const da=(steer*(1.97-.115*Math.abs(speed))+clamp(assist*Math.abs(speed)*.72,-1.68,1.68))*dt;
    let travel=0;
    // Integrate short steps so even a sprint cannot skip a tree trunk.
    const count=Math.max(1,Math.ceil((Math.abs(speed*dt)+Math.abs(da)*4.8)/.17));
    for(let i=0;i<count;i++){
      const h=heading+da/count,d=speed*dt/count;
      const course=ice?glide:h;
      let x=player.x+Math.sin(course)*d,z=player.z-Math.cos(course)*d;
      if(fits(x,z,h)){heading=h}
      else if(da&&fits(player.x,player.z,h)){heading=h;speed=0;break}
      else if(da&&fits(player.x+Math.sin(heading)*d,player.z-Math.cos(heading)*d,heading)){
        x=player.x+Math.sin(heading)*d;z=player.z-Math.cos(heading)*d;
      }else{speed=0;break}
      player.x=x;player.z=z;travel+=Math.abs(d);trail+=Math.abs(d);
      if(trail>=.15){if(!ice&&!air)stamp(x-.7*Math.sin(heading),z+.7*Math.cos(heading),heading);trail-=.15}
    }
    for(const p of logs){
      const u=player.x-p.x,v=player.z-p.z;
      if(!air&&Math.abs(u*Math.cos(p.angle)+v*Math.sin(p.angle))<1.6&&
         Math.abs(u*Math.sin(p.angle)-v*Math.cos(p.angle))<.24){
        kick=.14;speed*=Math.exp(-5*dt);
      }
    }
    position(dt);spray(dt,ice||air?0:travel);
  }
  function view(camera){
    // First-person seat, with free look independent of steering.
    const angle=camYaw+orbit,portrait=Math.max(0,1-camera.aspect);
    const bob=reduced?0:Math.min(1,Math.abs(speed)/4)*Math.sin(clock*9)*.009;
    const vertical=clamp(tilt-.183+lift,-1.24,1.19);
    eye.set(.068,1.491+bob,-.718-portrait*.32).applyQuaternion(sled.quaternion).add(sled.position);
    aim.set(Math.sin(angle),Math.tan(vertical),-Math.cos(angle)).add(eye);
    camera.position.copy(eye);camera.lookAt(aim);camera.rotateZ(-sled.rotation.z*.54);
    camera.fov=clamp((63+portrait*55+Math.abs(speed)*.46)*zoom,42,106);
    camera.updateProjectionMatrix();
  }
  return {board,view,tick,leave,jump,clear(){tracks.count=cursor=0},
    orbit(dx,dy){orbit+=dx*.0048;lift=clamp(lift-dy*.0043,-.99,1.26)},
    zoom(d){zoom=clamp(zoom*Math.exp(d*.001),.74,1.28)},
    center(){orbit=lift=0;zoom=1},
    get speed(){return Math.abs(speed)},
    stop(){speed=steer=0},
    get active(){return riding},get yaw(){return heading}};
}


// North is -Z. Plot the same shoreline, slopes, trees and building footprints as the 3D scene.
function snowGuide(root,village,height,goTo,toggle){
  const panel=document.createElement('aside');
  panel.className='snow-guide';panel.ariaLabel='雪地导航';
  const chart=document.createElement('div');chart.className='snow-chart';
  panel.append(chart);root.append(panel);
  const collapse=action(panel,'',()=>fold());
  collapse.className='map-fold';
  const meter=document.createElement('output');meter.className='ride-pace';root.append(meter);
  meter.setAttribute('aria-live','off');
  meter.innerHTML='<b>0</b> km/h';
  const area=document.createElement('span');area.className='ride-area';meter.append(area);
  const map=document.createElement('canvas');map.width=map.height=540;chart.append(map);
  const c=map.getContext('2d'),X=x=>(x+35)*540/65,Z=z=>(z+21)*9;
  const stops=[
    ['ice','蓝冰湖',-21.5,3.45],['beacon','灯塔',-13,-13],['deck','观景台',0,-13],['home','小屋',0,0],
    ['town','小镇',20.5,8],['wishes','圣诞树',12.65,13.9],['woods','雪松林',-10,23],
    ['meadow','烟花坪',21.8,24.6],['terrace','山脊',18,34.45]
  ];
  function line(pts,color,width,dash=[]){
    c.beginPath();for(const [x,z] of pts)c.lineTo(X(x),Z(z));c.strokeStyle=color;
    c.lineWidth=width;c.setLineDash(dash);c.stroke();c.setLineDash([]);
  }
  c.fillStyle='#123248';c.fillRect(0,0,540,540);
  const coast=Array.from({length:131},(_,i)=>{const x=i*.5-35;return [x,-18+2*Math.sin(x*.22)-Math.cos(x*.55)]});
  for(const d of [1.1,2.3,3.7])line(coast.map(([x,z])=>[x,z-d]),'#a2e6da48',2);
  c.save();c.beginPath();for(const [x,z] of coast)c.lineTo(X(x),Z(z));
  c.lineTo(540,540);c.lineTo(0,540);c.closePath();c.clip();
  const tint=c.createLinearGradient(0,0,490,540);tint.addColorStop(0,'#a3caca');tint.addColorStop(1,'#517587');
  c.fillStyle=tint;c.fillRect(0,0,540,540);
  // Snow contours at half-metre intervals.
  for(let i=0;i<180;i++)for(let j=0;j<180;j++){
    const x=i*65/180-35,z=j/3-21,h=height(x,z);
    if(blueLake.on(x,z)){
      c.fillStyle=blueLake.radius(x,z)>.935?'#cbeaf0':'#4284aa';c.fillRect(i*3,j*3,3,3);continue;
    }
    c.fillStyle='rgba(239,246,226,'+Math.max(0,Math.floor(h*2)*.041)+')';c.fillRect(i*3,j*3,3,3);
  }
  for(let i=0;i<3;i++)line([[-26+i,7+i],[-23+i,6.4+i]],'#b7eef57a',2);
  for(const [x,z,h] of village.pines){
    c.fillStyle='#1a484bc9';
    const w=h*1.45,u=X(x),v=Z(z);
    c.beginPath();c.moveTo(u-w,v+w);c.lineTo(u,v-w*1.5);c.lineTo(u+w,v+w);c.fill();
  }
  for(const {x,z,w,d,angle} of village.houses){
    c.save();c.translate(X(x),Z(z));c.rotate(-angle);c.fillStyle='#34465c';c.fillRect(-4*w,-4*d,8*w,8*d);
    c.fillStyle='#e2ddd0';c.fillRect(-4*w,-4*d,4*w,8*d);c.restore();
  }
  line([[18,34.45],[18,25],[21.8,24.6],[18,20],[14,18],[13,14],[18,10],[21,7]],'#335d68',3,[7,6]);
  line([[0,-13],[-6,-10],[-12,-7],[-13,-13]],'#335d68',3,[7,6]);
  line(sledRoad.points,'#355467',16);
  line(sledRoad.points,'#ffe7ac',10);
  c.restore();line(coast,'#e6f6e3',4);
  const marks=[];
  const expand=action(chart,'',()=>enlarge(!panel.classList.contains('wide')));
  expand.className='nav-size';expand.ariaLabel='放大小地图';
  expand.innerHTML='<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 7V2H7M9 14H14V9M2 2L14 14"/></svg>';
  const north=document.createElement('span');north.className='nav-north';north.textContent='N';chart.append(north);
  const cursor=document.createElement('span');cursor.className='nav-cursor';chart.append(cursor);
  const label=document.createElement('span');label.className='nav-label';chart.append(label);
  function enlarge(on){
    panel.classList.toggle('wide',on);
    expand.ariaLabel=on?'缩小地图':'放大小地图';expand.setAttribute('aria-expanded',String(on));
    label.textContent='';
  }
  function fold(value=!panel.classList.contains('folded')){
    enlarge(false);panel.classList.toggle('folded',value);
    collapse.ariaLabel=collapse.title=value?'打开地图 · M':'收起地图 · M';
    collapse.setAttribute('aria-expanded',String(!value));
    collapse.innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"><path d="'+(value?'M2 5L8 2L16 5L22 2V19L16 22L8 19L2 22Z M8 2V19M16 5V22':'M5 12H19')+'"/></svg>';
    try{sessionStorage.setItem('n65-map-folded',value?'1':'0')}catch{}
  }
  let folded=false;
  try{folded=sessionStorage.getItem('n65-map-folded')==='1'}catch{}
  fold(folded);
  function jump(id){enlarge(false);goTo(id)}
  for(const [id,name,x,z] of stops){
    const btn=action(chart,'',()=>jump(id));
    btn.className='nav-stop';btn.dataset.stop=id;btn.ariaLabel='前往'+name;
    btn.style.left=X(x)/5.4+'%';btn.style.top=Z(z)/5.4+'%';
    const text=document.createElement('span');text.textContent=name;btn.append(text);
    btn.onpointerenter=btn.onfocus=()=>label.textContent=name;
    btn.onpointerleave=btn.onblur=()=>label.textContent='';
    btn.title=name;
    marks.push({id,x,z,name});
  }
  // A tap in the open snow selects the nearest landmark's district.
  map.onclick=e=>{
    const r=map.getBoundingClientRect(),x=65*(e.clientX-r.left)/r.width-35,z=60*(e.clientY-r.top)/r.height-21;
    const dist=m=>Math.hypot(m.x-x,m.z-z);
    jump(marks.reduce((p,q)=>dist(p)<dist(q)?p:q).id);
  };
  const btn=action(panel,'狗拉雪橇',toggle,'sled');
  btn.className='nav-ride';btn.title='E · 上下雪橇';
  let last='';
  function update(p,yaw,riding,speed){
    if(riding){
      const digits=String(Math.round(speed*3.6));
      if(meter.firstChild.textContent!==digits)meter.firstChild.textContent=digits;
      const name=blueLake.on(p.x,p.z)?'蓝冰湖':sledRoad.closest(p.x,p.z).distance<2?'雪橇道':'';
      if(area.textContent!==name)area.textContent=name;
    }
    const key=[p.x.toFixed(2),p.z.toFixed(2),yaw.toFixed(2),riding].join('/');
    if(key===last)return;last=key;
    cursor.style.left=X(p.x)/5.4+'%';cursor.style.top=Z(p.z)/5.4+'%';
    cursor.style.setProperty('--bearing',yaw+'rad');
    if(btn.getAttribute('aria-pressed')!==String(riding)){
      btn.setAttribute('aria-pressed',String(riding));btn.lastChild.textContent=riding?'下雪橇':'狗拉雪橇';
    }
  }
  return {update,fold,collapse(){enlarge(false)},get wide(){return panel.classList.contains('wide')}};
}

