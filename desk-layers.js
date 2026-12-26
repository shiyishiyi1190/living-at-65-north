// The lamp changes the room around one seated observer. The drawing supplies
// stay on the Iceland side of the transition, with the fjord always intact.
function deskLayers(T,kit,{room,s,sit,blocked,head,play,dirty,reduced}){
  const {group,draw,box,plane,mesh,lit,rod,ring,cyl,oval,gold,ebony,shadow}=kit;
  const clamp=T.MathUtils.clamp;
  const chain=group(head,.103,-.18,.032);
  const pull=group(chain);
  const cord=rod(chain,[0,0,0],[0,-.159,0],.0019,gold);
  for(let i=0;i<12;i++)oval(pull,0,-.012*i,0,.003,.003,.003,gold);
  ring(pull,0,-.177,0,.019,.0035,gold).userData.memoryLight=true;
  oval(pull,0,-.155,0,.009,.013,.009,lit(0xffd287));
  box(pull,0,-.129,0,.072,.18,.044,new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}));

  let stage='fjord',pulling=false,travel=0,angle=0,velocity=0;
  let seated=false,picture=0,studio,views,paint,ink,workstation;
  const tubes=[];
  const studies=[
    ['色彩研究',[378,18,307,423],['#143946','#207e93','#e6b632','#b82e3c','#ea9058']],
    ['暮色山谷',[0,0,700,492],['#536447','#9ba476','#e8bd66','#756883','#b2c9c9']],
    ['婺源篁岭',[0,0,700,494],['#302838','#ab593d','#c1783d','#e7bd95','#5b8476']]
  ];
  function switchLabel(){

    room.dataset.deskTime=stage;
    room.querySelectorAll('[data-pull-lamp],.switch-room').forEach(b=>{
      b.textContent=lampLabel(stage,seated);
      b.setAttribute('aria-label',b.textContent);
    });
  }
  function compose(){
    const [title,crop,colors]=studies[picture],img=views[picture];
    const ready=img.naturalWidth>0;
    const [x,y,w,h]=crop;
    const page=ink.image.getContext('2d');
    page.fillStyle='#f7ebd5';page.fillRect(0,0,960,544);
    const width=Math.floor(477*w/h);
    if(ready)page.drawImage(img,x,y,w,h,29,30,width,477);
    page.fillStyle='#443537';page.font='italic 32px Georgia';page.fillText('Nº 0'+(picture+1),width+63,88);
    page.save();page.translate(width+82,150);
    for(let i=0;i<5;i++){
      page.fillStyle=colors[i];
      for(let j=0;j<20;j++){
        page.fillRect(Math.sin(j*2)*9,66*i+j*2,860-width+Math.sin(38*j)*7,3);
      }
    }
    page.restore();ink.needsUpdate=true;
    const c=paint.image.getContext('2d');
    c.fillStyle='#393841';c.fillRect(0,0,960,600);
    c.fillStyle='#21222b';c.fillRect(0,0,960,45);c.fillRect(783,45,177,555);c.fillRect(0,45,45,556);
    c.font='22px sans-serif';c.fillStyle='#faebd5';c.fillText(title+'    /    0'+(picture+1),60,30);
    c.font='17px Georgia';c.fillText('STUDIO     /    65°',805,30);
    for(let j=0;j<11;j++){
      c.fillStyle=j===2?'#ffc682':'#b3b9bf';c.fillRect(14,74+j*41,14,14);
      c.fillStyle='#242329';if(j%2)c.fillRect(16,76+j*41,10,10);
    }
    for(let j=0;j<5;j++){
      c.fillStyle=colors[j];c.fillRect(795+30*j,72,28,30);
      c.fillStyle=j===2?'#52627a':'#373743';c.fillRect(795,316+53*j,151,48);
      c.fillStyle=colors[4-j];c.fillRect(819,325+53*j,36,30);
      c.fillStyle='#f7eada';c.fillRect(869,338+53*j,50,3);
    }
    const k=Math.min(692/w,498/h),a=w*k,b=h*k;
    c.fillStyle='#f2dfbd';c.fillRect(410-a/2-10,320-b/2-10,a+20,b+20);
    if(ready){
      c.drawImage(img,x,y,w,h,410-a/2,320-b/2,a,b);
      c.drawImage(img,x,y,w,h,795,128,147,154);
    }
    c.strokeStyle='#fffbef';c.lineWidth=2;c.beginPath();c.arc(448,292,28,0,Math.PI*2);c.stroke();
    paint.needsUpdate=true;dirty();
  }
  function supplies(){
    plasterStudy(kit);
    studio=group(s);studio.visible=false;
    memoryPart(studio,6,2);
    paint=draw(960,600,()=>{});ink=draw(960,544,()=>{});
    views=studies.map(([name])=>{
      const img=new Image();
      img.onload=()=>{if(img===views[picture])compose()};
      img.src=openExhibit.preview(name);
      return img;
    });
    compose();
    const paper=group(studio,-.61,.023,.18);
    paper.scale.setScalar(.73);
    paper.userData.action={title:'换一张习作',select:()=>select((picture+1)%3)};
    shadow(paper,0,0,.69,.44);
    for(let j=0;j<3;j++)box(paper,0,j*.002,0,.474,.0018,.274,j===1?0xcbb9ae:0xffeedc).rotation.y=[.11,-.056,0][j];
    plane(paper,0,.0056,0,.468,.268,lit(0xffffff,ink),true);
    // A sprung binder clip on the top edge and a paint-stained eraser.
    box(paper,-.17,.013,-.126,.057,.015,.033,ebony,.003);
    for(let j=-1;j<=1;j+=2)rod(paper,[-.17+.023*j,.018,-.12],[-.17+.011*j,.031,-.084],.0017,gold);
    rod(paper,[-.181,.031,-.084],[-.159,.031,-.084],.0017,gold);
    const eraser=group(paper,.158,.018,.109);eraser.rotation.y=-.21;
    box(eraser,0,0,0,.087,.026,.042,0xf2ddbe,.005);box(eraser,.008,0,0,.052,.027,.043,0x59656a,.002);
    workstation=paper;
    // Three real tubes double as selectors for the three studies.
    const tin=group(studio,.782,0,.355);tin.rotation.y=.055;
    shadow(tin,0,0,.65,.265);
    box(tin,0,.013,0,.481,.022,.159,0x30484b,.011);
    box(tin,0,.023,0,.464,.008,.146,0xe6d6b7,.004);
    for(let i=0;i<3;i++){
      const tube=group(tin,(i-1)*.136,.047,0);tube.rotation.y=[-.45,-.32,-.52][i];tubes.push(tube);
      tube.userData.action={title:studies[i][0],select:()=>select(i)};
      const enamel=[0x2a96bb,0xefbd47,0xcf472f][i];
      const hide=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false});
      box(tube,0,0,0,.103,.064,.143,hide);
      cyl(tube,0,0,.004,.022,.115,0xfff1d8,.017).rotation.x=Math.PI/2;
      cyl(tube,0,0,.012,.023,.046,enamel,.022).rotation.x=Math.PI/2;
      cyl(tube,0,0,.068,.011,.019,ebony).rotation.x=Math.PI/2;
      box(tube,0,0,-.054,.052,.008,.012,0xb49c7d);
      box(tube,0,.021,.012,.025,.002,.008,0xffffea);
    }
    for(let j=0;j<2;j++){
      const brush=group(studio,-.832+j*.028,.011,.18);brush.rotation.y=-.15-j*.15;
      brush.scale.setScalar(.73);
      rod(brush,[0,0,-.134],[0,0,.088],.006,j?0x0c5557:0xac4031);
      rod(brush,[0,0,.089],[0,0,.125],.007,gold);
      oval(brush,0,0,.143,.008,.007,.025,0x553831);
    }
  }
  function artworkAt(map,uv){
    if(!seated||map!==paint||!uv)return;
    const [title,crop]=studies[picture],w=crop[2],h=crop[3];
    const k=Math.min(692/w,498/h),x=uv.x*960,y=(1-uv.y)*600;
    if((Math.abs(x-410)<=w*k/2&&Math.abs(y-320)<=h*k/2)||
       (x>=795&&x<=942&&y>=128&&y<=282))return {title,crop,image:views[picture]};
  }
  let bounce=0;
  function select(i){
    picture=i;bounce=1;compose();
    play.wake();play.sound([392,493.88,587.33][i],'wood',.53);
  }
  function seat(on){
    if(seated===on)return;
    seated=on;
    if(!on)bounce=0;
    if(on&&!studio)supplies();
    if(studio){
      studio.visible=on;
      play.backdrop(on?paint:null);
    }
    switchLabel();dirty();
  }
  function setPlace(name,ring=true){
    if(ring&&blocked())return;
    stage=name;
    if(ring){
      play.wake();play.sound(({fjord:249,dorm:392,studio:766,media:587})[stage],'wood',.68);
      travel=.061;velocity=2.25;
    }
    switchLabel();dirty();
  }
  function turn(){
    if(blocked())return;
    if(!seated){sit();return}
    setPlace(lampRoute[(lampRoute.indexOf(stage)+1)%lampRoute.length]);
  }
  chain.userData.action={title:'拉灯换景',toy:{
    down:()=>{pulling=true;travel=.012;dirty()},
    drag:({dy})=>{travel=clamp(.012+dy/850,0,.1);dirty()},
    up:({cancel,moved})=>{pulling=false;if(!cancel&&moved&&travel>.035)turn();dirty()},
    tap:turn
  }};

  function tick(dt){
    const step=reduced?1:1-Math.exp(-dt*5);
    if(!pulling)travel*=1-step;
    velocity=reduced?0:velocity+(-angle*87-velocity*7)*dt;
    angle=reduced?0:angle+velocity*dt;
    chain.rotation.z=-head.rotation.z+angle;chain.rotation.x=-head.rotation.x;
    pull.position.y=-travel;
    cord.position.y=-(.159+travel)*.5;cord.scale.y=1+travel/.159;

    if(studio?.visible){
      bounce=reduced?0:Math.max(0,bounce-dt*2.3);
      workstation.position.y=.023+.034*Math.sin(Math.PI*bounce);
      workstation.rotation.y=.11+.041*Math.sin(2*Math.PI*bounce);
      tubes.forEach((o,i)=>o.position.y=.047+(i===picture?.012+.041*Math.sin(Math.PI*bounce):0));
    }
    return pulling||travel>.001||bounce>0||Math.abs(angle)+Math.abs(velocity)>.001;
  }
  switchLabel();
  function recall(){
    if(picture!==0){picture=0;compose()}
    play.backdrop(paint,true);
  }
  return {tick,turn,seat,artworkAt,recall,home(ring=true){if(stage!=='fjord')setPlace('fjord',ring)}};
}
