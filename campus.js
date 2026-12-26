// Three campus interiors. Metres, y = floor height, +z points down the aisle.
// The cabin supplies the renderer, audio and navigation. Build each room once,
// on the first pull of the lamp that visits it.
const campusPlaces={
  dorm:{name:'此刻 · 四人寝',seat:2,views:['过道','我的床位','床下桌']},
  studio:{name:'回忆 · 写生画室',seat:2,views:['全景','看石膏','画板前']},
  media:{name:'此刻 · 数媒教室',seat:1,views:['全景','我的座位']}
};
const lampRoute=['fjord','studio','media','dorm'];
// Radius or half-extents in floor coordinates. Resolve axes separately to slide along furniture.
function roomWalker([left,right,front,back],obstacles,[x,z],eye=1.614){
  let yaw=0,pitch=.14,vx=0,vz=0,phase=0,weight=0;
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  function blocked(px,pz){
    return obstacles.some(([cx,cz,w,d])=>d===undefined
      ? Math.hypot(px-cx,pz-cz)<w+.19
      : Math.abs(px-cx)<w+.19&&Math.abs(pz-cz)<d+.19);
  }
  // Match advancePlayer on snow. Count steps from actual travel, not key time.
  function walk(dt,forward,side,dx,dy,reduced){
    yaw+=dx;pitch=clamp(pitch+dy,-1.14,1.18);
    const s=Math.sin(yaw),c=Math.cos(yaw),speed=forward<0?1.74:2.25;
    const gain=1-Math.exp(-dt*(forward||side?8:15));
    vx+=(speed*(forward*s+side*c)-vx)*gain;
    vz+=(speed*(side*s-forward*c)-vz)*gain;
    if(Math.hypot(vx,vz)<.01)vx=vz=0;
    const beforeX=x,beforeZ=z;
    const nx=clamp(x+vx*dt,left,right),nz=clamp(z+vz*dt,front,back);
    if(!blocked(nx,z))x=nx;else vx=0;
    if(!blocked(x,nz))z=nz;else vz=0;
    const distance=Math.hypot(x-beforeX,z-beforeZ);
    phase+=distance*Math.PI/.90;
    weight+=(Math.min(1,distance/(Math.max(.001,dt)*2.025))-weight)*(1-Math.exp(-13*dt));
    if(weight<.002||reduced)weight=0;
    const sway=.019*Math.sin(phase)*weight,reach=2.7*Math.cos(pitch);
    const px=x+c*sway,py=eye-.025*Math.cos(2*phase)*weight,pz=z+s*sway;
    return [[px,py,pz],[px+reach*s,py-2.7*Math.sin(pitch),pz-reach*c],71,1.01,!!(vx||vz||weight)];
  }
  walk.stop=()=>{vx=vz=weight=0};
  return walk;
}
function lampLabel(place,seated=false){
  if(place==='fjord'&&!seated)return '在窗前坐下';
  return ({fjord:'拉灯 · 写生画室',studio:'拨画夹 · 数媒教室',media:'按开关 · 宿舍',dorm:'拉灯 · 冰岛'})[place]||'在窗前坐下';
}
function makeCampus(T,kit,key,{play,focus,next,dirty,reduced}){
  const {put,box,plane,rod,cyl,oval,group,mat,lit,draw,mesh,shadow,halo,batchDetails,grain}=kit;
  const pi=Math.PI,half=pi/2,scene=new T.Scene(),root=group(scene);
  scene.background=new T.Color(0x262737);
  scene.environment=kit.env;
  const jobs=new Map(),marks=[],frames=[];
  let shadows=false;
  function lightingChanged(){
    const touched=shadows;shadows=false;return touched;
  }
  function animate(target,seconds,fn){
    if(reduced){fn(1,1);shadows=true;dirty();return}
    jobs.set(target,{seconds,fn,age:0});dirty();
  }
  function tick(dt){
    for(const [obj,j] of jobs){
      const t=Math.min(1,(j.age+=dt)/j.seconds);
      j.fn(t*t*(3-2*t),t);
      if(t===1){jobs.delete(obj);shadows=true}
    }
    return jobs.size>0;
  }
  function chime(note=0,kind='wood'){
    play.wake();play.sound([261.63,329.63,392,493.88,523.25,659.25][note],kind,.48);
  }
  function bind(o,title,select,point){
    o.userData.action={title,select};
    if(point)marks.push({point:new T.Vector3(...point),title,select});
    return o;
  }
  function tube(p,points,r,m){
    const curve=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)));
    return mesh(p,new T.TubeGeometry(curve,points.length*4,r,7),m,0,0,0);
  }
  function pattern(w,h,paint,base=0xffffff){
    return mat(base,.84,0,draw(w,h,paint));
  }
  function repeat(w,h,paint,rx,ry){
    const map=draw(w,h,paint);
    map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(rx,ry);
    return mat(0xffffff,.88,0,map);
  }
  function cloth(p,x,y,z,w,h,m,n=7,fold=.026){
    const geo=new T.PlaneGeometry(w,h,n*10,9),pos=geo.attributes.position;
    for(let i=0;i<pos.count;i++){
      const u=pos.getX(i)/w+.5,v=.5-pos.getY(i)/h;
      const a=(u*n+.07*v*Math.sin(u*9))*2*pi;
      pos.setXYZ(i,pos.getX(i)*(1+v*.06),pos.getY(i)-.012*v*Math.cos(a),fold*(Math.sin(a)+.18*Math.sin(2*a)+v*v));
    }
    geo.computeVertexNormals();
    const skin=m.isMaterial?m.clone():mat(m).clone();skin.side=T.DoubleSide;
    return mesh(p,geo,skin,x,y,z);
  }
  function pool(p,x,z,w,d,y=.003,k=.84){shadow(p,x,z,w,d,y,k).raycast=()=>{}}
  const milk=mat(0xe4dfcd,.57),steel=mat(0xc3cbca,.34,.3),navy=mat(0x223044,.61),ink=mat(0x1d202a,.34,.16);
  const ash=mat(0xdbc193,.63,0,grain),maple=mat(0xc78a52,.47,0,grain);
  function lights(warm,dir,spot,aim){
    scene.add(new T.HemisphereLight(warm ? 0xffeee0 : 0xe7f4ff,0xc79982,warm ? .97 : 1.13));
    const keyLight=put(scene,new T.DirectionalLight(warm?0xffdfb1:0xffedd0,warm?1.36:2.05),...dir);
    keyLight.target.position.set(0,.6,2.4);scene.add(keyLight.target);
    keyLight.castShadow=true;
    keyLight.shadow.mapSize.set(1536,1536);
    Object.assign(keyLight.shadow.camera,{near:.1,far:24,left:-5.8,right:5.8,top:5,bottom:-5});
    keyLight.shadow.camera.updateProjectionMatrix();
    keyLight.shadow.bias=-.00035;keyLight.shadow.normalBias=.006;
    const lamp=put(scene,new T.SpotLight(warm?0xffcd8d:0xfff1d7,warm?1.12:7.4,warm?1.6:5,1.08,.81,1.77),...spot);
    lamp.target.position.set(...aim);scene.add(lamp.target);
    return lamp;
  }
  function tileFloor(w,d,size,tint){
    const tile=repeat(256,256,c=>{
      c.fillStyle=tint;c.fillRect(0,0,256,256);
      for(let j=0;j<6200;j++){
        c.fillStyle=j%2?'#3527520c':'#fffbee1d';
        c.fillRect((j*397)%257,(j*173)%251,1+j%3,1+j%2);
      }
      c.strokeStyle='#766d6365';c.lineWidth=3;c.strokeRect(0,0,256,256);
      c.strokeStyle='#fffce860';c.lineWidth=1;c.strokeRect(2,2,252,252);
    },w/size,d/size);
    plane(root,0,0,d/2,w,d,tile,true);
  }
  function strip(p,x,y,z,len,turn=false){
    const g=group(p,x,y,z);
    if(turn)g.rotation.y=half;
    box(g,0,0,0,len,.048,.128,steel,.011);
    box(g,0,-.031,0,len-.049,.02,.095,lit(0xfffae8),.008);
    const glow=halo(g,0,-.061,0,.35,0xfff5cd,.26);
    glow.scale.x=len*1.53;
    return bind(g,'拉灯换景',next);
  }
  function air(p,x,y,z){
    const g=group(p,x,y,z);
    box(g,0,0,0,1.04,.35,.222,milk,.05);
    box(g,0,-.085,.109,.92,.068,.03,0x444952,.011);
    for(let j=0;j<3;j++)box(g,0,-.056-j*.025,.128,.91,.009,.04,steel).rotation.x=-.36;
    box(g,.373,.022,.113,.098,.047,.008,0xa4b9b8);
    box(g,.388,.023,.12,.021,.007,.005,lit(0xdefdec));
    tube(g,[[-.48,0,0],[-.59,-.014,0],[-.68,-.17,0],[-.72,-.21,0],[-.94,-.21,0]],.015,steel);
  }
  const laptopSkin=pattern(512,256,(c,w,h)=>{
    c.fillStyle='#313442';c.fillRect(0,0,w,h);
    for(let j=0;j<6;j++)for(let i=0;i<15;i++){
      c.fillStyle='#a0a6bf';c.fillRect(4+i*34,5+j*28,30,24);
      c.fillStyle='#494e60';c.fillRect(5+i*34,6+j*28,28,22);
      c.fillStyle='#f7efdc';c.fillRect(9+i*34,10+j*28,6,4);
    }
    c.fillStyle='#a6abc1';c.fillRect(164,149,178,16);
    c.fillStyle='#464855';c.fillRect(154,178,195,72);
  });
  // Abstract moving horizons in the screens. No screen grabs or private text.
  const screens=[];
  function screen(i){
    if(!screens[i])screens[i]=lit(0xffffff,draw(600,360,(c,w,h)=>{
      const [a,b,d]=[['#172745','#71bbce','#f3b69a'],['#312851','#e495a1','#ffd695'],['#0d1c32','#307882','#87ffcc'],['#313b69','#8d9ae2','#f6d7d0']][i];
      c.fillStyle='#171e2b';c.fillRect(0,0,w,h);
      const bg=c.createLinearGradient(0,24,0,304);bg.addColorStop(0,a);bg.addColorStop(.82,b);bg.addColorStop(1,d);
      c.fillStyle=bg;c.fillRect(38,34,441,247);
      c.fillStyle=d;c.beginPath();c.arc(160+59*i,140,35,0,pi*2);c.fill();
      for(let j=0;j<3;j++){
        c.fillStyle=['#3b4d71ad','#183355bd','#0e1d32'][j];
        c.beginPath();c.moveTo(38,281);
        for(let x=38;x<=479;x+=3)c.lineTo(x,183+24*j+Math.sin(x*.024+j+i)*21+Math.cos(.057*x+j)*8);
        c.lineTo(479,281);c.fill();
      }
      for(let j=0;j<9;j++){
        c.fillStyle=[b,d,a,'#8b97ae'][j%4];c.fillRect(10,36+j*27,12,12);
        c.fillRect(500,91+j*21,33,14);c.fillStyle='#45536a';c.fillRect(540,94+j*21,41,7);
        c.fillStyle=j===i?d:'#495c75';c.fillRect(41+57*j,309,52,21);
      }
      c.fillStyle='#f4dba4';c.font='12px Georgia';c.fillText('65° N     /     0'+(i+1),40,20);
      c.strokeStyle=b;c.lineWidth=4;c.beginPath();c.arc(538,50,24,0,pi*2);c.stroke();
    }));
    return screens[i];
  }
  function laptop(p,x,y,z,w,angle,i){
    const g=group(p,x,y,z);g.rotation.y=angle;g.scale.setScalar(w);
    pool(g,0,.32,1.44,1.03,.003);
    box(g,0,.026,.306,1,.038,.621,ink,.014);
    plane(g,0,.047,.32,.97,.536,laptopSkin,true);
    const lid=group(g,0,.038,.01);lid.rotation.x=-.153;
    box(lid,0,.311,0,1,.625,.029,ink,.014);
    const face=plane(lid,0,.32,.0155,.95,.57,screen(i%4));
    box(lid,0,.323,-.015,.075,.075,.005,steel).rotation.z=.785;
    box(lid,0,.323,-.02,.054,.054,.005,ink).rotation.z=.785;
    return {g,face};
  }
  const args={T,kit,root,scene,bind,tube,animate,frames,focus,next,chime,pattern,repeat,cloth,pool,lights,tileFloor,air,strip,laptop,screen,dirty,reduced,milk,steel,navy,ink,ash,maple};
  const layout=key==='dorm'?buildLoft(args):buildClassroom(args,key);
  batchDetails(root);
  return {scene,tick,lightingChanged,marks,frames,...layout};
}

