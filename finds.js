// Pocket and shelf are separate: going back indoors is what puts finds on display.
const curios=(()=>{
  const names=['极光汽水瓶','云莓糖罐','雪兔纸袋','月牙香水瓶','松针茶罐','灯塔邮袋',
    '蓝冰药瓶','星屑曲奇盒','条纹面包袋','晚霞花露瓶','小狗饼干罐','山雀手提袋','日光玻璃瓶','暴雪冰晶罐','极光许愿瓶'];
  const colors=[0x21c8ab,0xe46937,0xe9a5af,0x9790ff,0x386f5a,0xb7483a,
    0x56b6ee,0x295090,0xe3af57,0xe281b0,0xce8839,0x58b7b1,0xf1aa46,0x98dcff,0x45dfc1];
  const regions=['雪松林','蓝冰湖','灯塔下','小屋前','小镇旁','南坡'];
  const letters=['今天的雪，和昨天的不太一样。所以我又带了一点回来。','我把窗边的光分了一点，装进了口袋。','一路上，小狗的脚印总在我前面。','风停了，听见雪从树枝上落下来。'];
  const key='north65.found.v1';
  let data={shelf:[],pocket:[]},fresh=[],saved=true;
  try{
    const raw=JSON.parse(localStorage.getItem(key));
    for(const k of ['shelf','pocket'])for(const item of raw?.[k]||[]){
      if(!Number.isInteger(item?.id)||!names[item.id]||!Number.isInteger(item.place)||!regions[item.place]||data[k].some(a=>a.id===item.id))continue;
      data[k].push({...item,count:Number.isSafeInteger(item.count)&&item.count>0?item.count:1});
    }
  }catch{}
  function save(){
    try{localStorage.setItem(key,JSON.stringify(data));saved=true}catch{saved=false}
  }
  function merge(list,item){
    const old=list.find(a=>a.id===item.id);
    if(!old){list.push(item);return item}
    old.count+=item.count;
    old.place=item.place;
    if(item.note)old.note=item.note;
    return old;
  }
  function home(){
    if(!data.pocket.length)return;
    fresh=data.pocket.splice(0).map(item=>merge(data.shelf,item));
    save();
  }
  function add({id,place}){
    const note=(id%3===0||id===14)&&Math.random()<.24?letters[Math.floor(Math.random()*letters.length)]:'';
    merge(data.pocket,{id,place,count:1,note});save();
    return note;
  }
  function describe({id,place,count,note}){
    return names[id]+' × '+count+'　·　最近在'+regions[place]+'捡到'+(note?'　「'+note+'」':'');
  }
  return {names,regions,colors,home,add,describe,get saved(){return saved},get fresh(){return fresh},
    get shelf(){return data.shelf},get pocket(){return data.pocket},seen(){fresh=[]}};
})();

// The little objects in the snow and in the room use the same shapes and illustrated labels.
function makeCurio(T,parent,k,id){
  const {group,lathe,box,mesh,ring,cyl,mat,draw,lit,plane,gold,oval}=k;
  const o=group(parent),color=curios.colors[id],body=mat(color,.25,.16);
  const print=draw(256,256,(c,w,h)=>{
    c.fillStyle='#fff1cd';c.beginPath();c.roundRect(4,4,248,248,90);c.fill();
    c.strokeStyle='#94632d';c.lineWidth=6;c.stroke();
    c.fillStyle='#'+color.toString(16).padStart(6,'0');
    c.textAlign='center';c.font='118px Georgia, serif';
    c.fillText(['✧','❀','兔','☽','松','✉','❄','✦','麦','✿','🐾','羽','☀','❄','✧'][id],128,145);
    c.fillStyle='#5e3f35';c.font='bold 29px Georgia';
    c.fillText(['POLAR','BERRY','BUNNY','LUNA','PINE','POST','FROST','STARS','PAIN','ROSE','PUP','BIRD','SUN','ICE','AURORA'][id],128,197);
  });
  const badge=lit(0xfffbf1,print);badge.transparent=true;badge.alphaTest=.3;
  const n=id===14?1:id>=12?0:Math.floor(id/3);
  if(id===14){body.emissive.setHex(0x20aa82);body.emissiveIntensity=.55}
  if(id%3===0||id===14){
    const profiles=[
      [[.05,0],[.055,.018],[.055,.14],[.029,.18],[.023,.22]],
      [[.04,0],[.067,.029],[.081,.085],[.064,.129],[.024,.157]],
      [[.057,0],[.061,.015],[.061,.116],[.048,.143],[.032,.148]],
      [[.037,0],[.062,.018],[.069,.063],[.05,.125],[.025,.184]]
    ];
    const profile=profiles[n], [r,h]=profile.at(-1);
    lathe(o,0,0,0,[[0,0],...profile,[r,h+.019],[0,h+.019]],body);
    for(const dy of [0,.019])cyl(o,0,h+dy,0,r+.007,.009,gold);
    cyl(o,0,h+.03,0,r,.022,n%2?gold:0xbd8656);
    if(n%2)oval(o,0,h+.054,0,.032,.024,.032,mat(0xffd3a1,.15,.36));
    const z=Math.max(profile[1][0],profile[2][0]);
    plane(o,0,.079,z+.005,.074,.074,badge);
    oval(o,-z*.56,.088,z*.81,.004,.039,.004,lit(0xc0f7ff));
  }else if(id%3===1){
    const h=[.139,.189,.094,.155][n],r=[.074,.059,.091,.073][n];
    cyl(o,0,h/2,0,r,h,body);
    for(const y of [.008,h-.009,h+.012])cyl(o,0,y,0,r+.003,.006,gold);
    cyl(o,0,h+.008,0,r+.005,.019,body);
    if(n===0||n===3)oval(o,0,h+.022,0,.016,.014,.016,gold);
    plane(o,0,h*.52,r+.002,.084,.084,badge);
    for(let j=0;j<16;j++){
      const a=j*Math.PI/8;
      for(const y of [.023,h-.023])oval(o,r*Math.sin(a),y,r*Math.cos(a),.003,.003,.003,gold);
    }
  }else{
    const w=[.158,.179,.131,.17][n],h=[.166,.128,.195,.149][n];
    box(o,0,h/2,0,w,h,.074,body,.006);
    box(o,0,h,0,w+.004,.009,.081,0xffe7b8,.003);
    box(o,0,h+.005,0,w-.011,.002,.064,0x4b3031);
    for(const side of [-1,1]){
      const loop=mesh(o,new T.TorusGeometry(w*.226,.004,6,28,Math.PI),gold,0,h,side*.031);
      loop.scale.y=1.43;
      if(n===1||n===2){
        for(let j=-2;j<=2;j++)box(o,j*w*.17,h/2,side*.038,.007,h-.012,.001,0xffdaa5);
      }else{
        for(let j=0;j<5;j++)for(const x of [-1,1]){
          const q=box(o,w*.38*x,.018+j*.031,side*.038,.008,.008,.001,0xfff4dd);
          q.rotation.z=Math.PI/4;
        }
      }
    }
    plane(o,0,h*.5,.04,.089,.089,badge);
  }
  k.batchDetails(o);
  return o;
}

function makeTrailFinds(T,scene,k,height,notify,pet){
  const {group,halo,lit,mesh}=k;
  const cache=new Map(),spots=[],shine=lit(0xffeb94);
  let t=0;
  function begin(player){
    for(const {root} of spots)if(root)root.visible=false;
    spots.length=0;
    [0,1+Math.floor(Math.random()*2),3+Math.floor(Math.random()*3)].forEach((place,i)=>spawn(i,place,player));
  }
  function spawn(i,place,p){
      const {phase,key}=house.weather();
      const special=key==='storm'?13:key==='clear'?(phase===0?14:12):null;
      const available=Array.from({length:12},(_,j)=>j).filter(j=>!spots.some(s=>s.id===j));
      const rare=special!==null&&!spots.some(s=>s.id===special)&&Math.random()<.32;
      const id=rare?special:available[Math.floor(Math.random()*available.length)];
      const distance=[7.8,28,42,sledRoad.length*.61,sledRoad.length*.76,sledRoad.length*.91][place];
      const {x,z}=sledRoad.at(distance+(Math.random()-.5)*5,(Math.random()-.5)*1.6);
      if(p&&Math.hypot(x-p.x,z-p.z)<5){
        spots[i]={place,waiting:true};return;
      }
      if(!cache.has(id)){
        const root=group(scene),object=makeCurio(T,root,k,id);
        object.scale.setScalar(2.15);
        const star=group(root,0,.82,0);
        for(const a of [0,Math.PI/2]){
          const ray=mesh(star,new T.OctahedronGeometry(.16),shine,0,0,0);
          ray.scale.set(.26,1,.26);ray.rotation.z=a;
        }
        halo(root,0,.36,0,1.56,0xffd55e,.47);
        halo(star,0,0,0,.77,0xffdf6a,.62);
        root.traverse(m=>{m.castShadow=false;m.raycast=()=>{}});
        cache.set(id,{root,object,star});
      }
      const m=cache.get(id);m.root.scale.setScalar(1);m.root.visible=true;m.root.position.set(x,height(x,z)+.1,z);
      spots[i]={...m,id,place,x,z};
  }
  function update(dt,p,riding,target){
    t+=dt;
    for(const [i,item] of spots.entries()){
      if(item.waiting){
        if(!item.retry||t>=item.retry){
          spawn(i,item.place,p);
          if(spots[i].waiting)spots[i].retry=t+1;
        }
        continue;
      }
      const {x,z,root,star,object,id,place}=item;
      const dist=Math.hypot(x-p.x,z-p.z);
      if(!root.visible){
        if(dist>9)spawn(i,place,p);
        continue;
      }

      if(item.flight!=null){
        item.flight+=dt*3;
        if(item.flight>=1){root.visible=false;root.scale.setScalar(1);continue}
        const a=item.flight;
        root.position.set(x+(p.x-x)*a,height(x,z)+.1+Math.sin(a*2.4)*1.42,z+(p.z-z)*a);
        root.scale.setScalar(1-a*.95);continue;
      }
      star.rotation.y=t*2;star.scale.setScalar(1+.16*Math.sin(t*4));
      object.rotation.y=Math.sin(t)*.68+item.place;root.position.y=height(x,z)+.24+.075*Math.sin(t*2.6);
      if(dist<6.6&&!item.alert){
        item.alert=true;if(riding)pet.greet();
        notify('小狗发现了亮闪闪的东西',1400);
      }
      if(!riding&&target&&dist<5)target.set(x,height(x,z),z);
      if(dist<(riding?2.32:1.66)){
        item.flight=0;const note=curios.add({id,place});
        cabinAudio.pickup(id===14?'glass':['glass','tin','paper'][id%3],id===14?5:Math.floor(id/3));
        notify('捡到了'+curios.names[id]+'　·　'+(curios.saved?(note||'回小屋放进收藏柜'):'本次可用，浏览器未能保存'),note?5200:2500);
      }
    }
  }
  return {begin,update};
}


// The photo rail and the finds share the wall above the headboard.
function buildCurioCabinet(T,scene,k,hit,open,focused,wake){
  const {group,box,cyl,oval,rod,mat,gold,grain,shadow,lit,halo}=k;
  const frame=group(scene,2.753,.344,-.475),objects=[];
  hit(frame,'拾物收藏柜',open,'curios');
  const ash=mat(0xe0aa78,.65,0,grain),edge=mat(0xc28c58,.54,0,grain);
  const backing=mat(0x875739,.87,0,grain),glow=lit(0xffdea0);
  const slots=[[-.40,1],[-.245,1],[.052,0],[.283,0],[.414,1],[-.429,0],
    [-.084,1],[.245,1],[-.624,0],[-.107,0],[.453,0],[.63,1],
    [-.285,0],[.052,1],[.626,0]];
  let choice=null;
  // Stagger the dividers and leave the end bay open for a trailing plant.
  box(frame,0,.222,-.086,1.51,.447,.019,backing,.006);
  for(const [y,x,w] of [[0,0,1.56],[.222,0,1.55],[.446,.118,1.315]]){
    box(frame,x,y,0,w,.023,.191,ash,.008);
    if(y>0){
      box(frame,x,y-.014,.056,w-.044,.004,.008,glow);
      for(let i=-2;i<=2;i++)halo(frame,x+i*w*.17,y-.055,-.063,.255,0xffbc68,.195);
    }
  }
  for(const [x,y] of [[-.74,0],[-.201,0],[.74,0],[-.5,.222],[.147,.222],[.74,.222]]){
    box(frame,x,y+.11,0,.023,.211,.17,edge,.005);
    for(const dy of [.033,.184])oval(frame,x,y+dy,.086,.003,.003,.002,gold);
  }
  // Pot with a mottled ceramic lip, runners and paired leaves.
  const pot=group(frame,-.627,.234,.016);
  cyl(pot,0,.051,0,.069,.102,mat(0xf3d7ae),.047);
  cyl(pot,0,.096,0,.071,.014,mat(0x62877b));
  cyl(pot,0,.104,0,.063,.005,0x352823);
  const green=[0x436547,0x829452,0x596e39,0x94ac69];
  for(let i=0;i<15;i++){
    const a=2.4*i;
    oval(pot,.047*Math.cos(a),.129+.014*Math.cos(i*3),.047*Math.sin(a),.028,.012,.063,green[i%4])
      .rotation.set(.57*Math.sin(a),1.57-a,-.51*Math.cos(a),'YXZ');
  }
  for(let j=0;j<3;j++){
    let prev=[0,.119,.015];
    for(let i=0;i<10-j*2;i++){
      const x=(j-1)*.075+.013*Math.sin(i+2*j),y=.118-i*.031;
      const v=[x,y,.105+.007*Math.cos(i)];
      rod(pot,prev,v,.0023,green[0],6);prev=v;
      const sign=i%2?1:-1;
      oval(pot,x+.013*sign,y-.011,v[2],.014,.024,.006,green[(j+i)%4]).rotation.z=.77*sign;
    }
  }
  // A row of brass hooks under the open shelf carries two tiny keepsakes.
  for(const [x,l] of [[-.71,.068],[-.54,.104]]){
    rod(frame,[x,-.01,.059],[x,-l,.059],.0015,gold);
    k.ring(frame,x,-l,.059,.014,.0025,gold);
    box(frame,x,-l-.02,.059,.018,.018,.004,glow,.002).rotation.z=Math.PI/4;
  }
  for(const [x,row] of slots)shadow(frame,x,.021,.189,.119,row*.222+.012,.49);

  function select(i){
    if(!focused())return open();
    choice=choice===i?null:i;
    if(choice!==null){
      toast(curios.describe(curios.shelf[i]),5200);
    }else toast('');
    wake();
  }
  function step(dir){
    if(!objects.length){toast('沿金色雪橇道，看看小狗能找到什么',2400);return}
    const i=choice==null?(dir>0?0:objects.length-1):(choice+dir+objects.length)%objects.length;
    select(i);
  }
  function sync(){
    for(let i=objects.length;i<curios.shelf.length;i++){
      const {id}=curios.shelf[i],o=makeCurio(T,frame,k,id);
      hit(o,curios.names[id],()=>select(i),'curios');
      const [x,row]=slots[id],base=new T.Vector3(x,.013+row*.222,.022);
      o.scale.setScalar(.722);o.position.copy(base);objects.push({o,base,phase:0,arrival:curios.fresh.includes(curios.shelf[i])&&!reduced?1.25+(i%4)*.15:0});
    }
    objects.forEach((part,i)=>{if(!reduced&&curios.fresh.includes(curios.shelf[i]))part.arrival=1.25+(i%4)*.15});
    if(!focused())choice=null;
  }
  function tick(dt){
    let anim=false;
    if(!focused())choice=null;
    const q=reduced?1:1-Math.exp(-9*dt);

    objects.forEach(({o,base},i)=>{
      const part=objects[i],held=choice===i;
      part.phase+=((held?1:0)-part.phase)*q;
      const t=part.phase;
      if(held||t>.0001)anim=true;
      const move=T.MathUtils.smoothstep(t,.32,1);
      o.position.copy(base);o.position.x*=1-move;
      o.position.y+=(.052-base.y)*move;
      o.position.z+=.58*t;
      o.scale.setScalar(.722+.99*move);
      if(part.arrival>0){
        part.arrival=Math.max(0,part.arrival-dt);
        const a=Math.min(1,part.arrival/1.15);
        o.position.z+=.27*a*a;o.scale.multiplyScalar(1-.84*a*a);o.rotation.z=.12*a*Math.sin(a*9);
        anim=true;
      }
      o.rotation.y=held&&!reduced?o.rotation.y+dt*.77:o.rotation.y*(1-q);
    });
    return anim;
  }
  return {tick,sync,step};
}

