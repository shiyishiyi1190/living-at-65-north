const $=id=>document.getElementById(id), panel=$('panel'),bar=$('bar'),painting=$('painting'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const paths={
  sled:'M2 18q1 2 4 2h11q5 0 5-5M7 19l1-5m8 5-1-5M4 6l3 8h11l2-3M6 10h9',
  ball:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM4 8c6 1 10 6 11 12M9 4c1 5 5 10 11 12',
  sky:'M2 16C8 3 15 18 22 6M2 20C10 9 15 22 22 11M8 4v5M5.5 6.5h5M17 4h.1',
  reset:'M4 10a8 8 0 1 1 1.4 7M4 5v5h5',
  house:'M3 11 12 3l9 8v10h-6v-7H9v7H3z',trail:'M2 19 9 6l4 7 3-5 6 11H2Zm4-7 3 1 2-2M16 3h.1',photo:'M3 4h18v16H3zM3 17l6-6 5 5 3-3 4 4M16 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',compass:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M16 8l-2 6-6 2 2-6z',snow:'M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3M9 20l3-3 3 3M3 10l4-1-1-4m12 14-1-4 4-1M6 19l1-4-4-1M21 10l-4-1 1-4',cam:'M2 7h5l2-3h6l2 3h5v13H2zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',box:'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5m-9 5v10'};
const icon=n=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[n]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
let mode='home',engine,notice,snowing=!reduced,photos=[],photoAt=0;
try{photos=JSON.parse(localStorage.n65||'[]').filter(x=>/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(x.url))}catch{}
function toast(t,d=3800){clearTimeout(notice);$('hint').textContent=t;if(d)notice=setTimeout(()=>$('hint').textContent='',d)}
function action(parent,label,fn,image,light){const b=document.createElement('button');if(image)b.innerHTML='<i>'+icon(image)+'</i>';b.append(label);if(light)b.className='cream';b.onclick=fn;parent.append(b);return b}
function show(title,body,actions=[]){const c=$('content');c.innerHTML='<h2>'+title+'</h2><p>'+body+'</p><div class="row"></div>';for(const [name,fn] of actions)action(c.lastChild,name,()=>{panel.close();fn()});if(!panel.open)panel.showModal()}
$('close').onclick=()=>panel.close();panel.onclick=e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()}};
function album(i=0){house.album(i)}
$('album').onclick=()=>album();$('help').onclick=()=>show('小屋游览指南','<b>01　从掌心到屋里</b><br>拖动微缩小屋，找一找亮着灯的窗。进屋后，拖动环顾，滚轮靠近，手机上用双指缩放。点「显示物件」找机关，按 I 切换沉浸模式。<br><br><b>02　床边的电脑</b><br>点开电脑，按学期翻看个人和团队作品。画架上是我的大一画展，台灯下的手稿里藏着三次修改。<br><br><b>03　让小屋唱首歌</b><br>划过书脊，敲敲杯沿，或在书桌前按 A S D F G H J K L。镜子会哼出最近的 12 个音，点「压成黑胶」就能做成唱片。试试揉揉镜子里的头发，在窗上哈气画画，把红球滚给小狗，等它弹回来。拖动画框上的缆车，重庆原片会变成蓝晒。<br><br><b>04　时间旅行者的座位</b><br>点窗前的椅子，坐下来。拉一下台灯，跟着素描纸回到大一画室。拨画夹去数媒教室，按开关回四人寝，再拉灯回到冰岛。按 WASD 或方向键就能起身走走。也可以什么都不做，静静看一会儿窗外。<br><br><b>05　从窗边到星空</b><br>从照片墙把拍下的风景投到幕布上。照片墙和观星窗还能翻开时间簿。去小镇红邮箱拆开大一的信，替时宜捎句话给 2035 年。夜里点「看极光」，或点「星图」抬头，沿着双鱼座找我的书页、照片和电影。按 Esc 低头。<br><br><b>06　出门散步</b><br>在户外点小地图上的地点就能过去，按 M 收起或打开地图。点「狗拉雪橇」或按 E 上下雪橇。四只雪橇犬在前面领路，向右下方看，小狗就坐在身边。蓝冰湖上可以步行，也能乘雪橇滑行。前进时用左右键转弯，后退键减速倒滑，按住 Shift 加速，按空格跳跃。沿金色雪橇道找小狗发现的亮光，绕一圈回来，雪里又会有新的亮光。晴天、暴雪和极光夜各有特别的瓶罐。回到照片墙下的收藏柜，点一下看看捡了多少，还有没有藏着的纸条。拖动可看四周，双击画面看回前方。<br><br>出门后，用方向键、WASD 或左下角按键散步，按空格键跳跃，拖动画面环顾四周。点「抛球」和小狗玩，再到海边拍张照。<br><br>随时点左上角的山峰回首页。按 Esc 可以关闭窗口或返回。',[['进入小屋',()=>go('room')],['出门散步',()=>go('walk')]]);
const room=$('room'),cabin=createCabin(room);
function reset(){if(mode==='room')cabin.reset();else engine.reset()}
function snap(){let c=document.createElement('canvas'),ctx=c.getContext('2d'),src=mode==='room'?painting.querySelector('img'):engine.canvas;
try{
  if(mode==='room'){
    if(!cabin.captureCloseup(ctx)){
      const r=src.getBoundingClientRect(),w=Math.min(r.width,innerWidth),h=Math.min(r.height,innerHeight);
      c.width=1000;c.height=1000*h/w;
      ctx.filter=getComputedStyle(src).filter;
      ctx.drawImage(src,Math.min(0,r.left)*1000/w,Math.min(0,r.top)*1000/w,r.width*1000/w,r.height*1000/w);
      ctx.filter='none';cabin.capture(ctx,1000/w);
    }
  }else{
    engine.render();c.width=Math.min(1100,src.width);c.height=c.width*src.height/src.width;
    ctx.drawImage(src,0,0,c.width,c.height)
  }
const url=c.toDataURL('image/jpeg',.86);photos.unshift({url,at:Date.now(),date:new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10),place:mode==='walk'?house.weatherLabel():'北纬 65° 的小屋'});photos=photos.slice(0,8);if(mode==='room')cabin.refreshWall(true);$('flash').animate([{opacity:.8},{opacity:0}],300);try{localStorage.n65=JSON.stringify(photos);toast('已存入相册',1700)}catch{toast('照片暂存在本页，请到相册保存到设备')}}catch{toast('请在网站预览中拍照，或使用设备截屏')}}
const prepared=new Set(),skipWarm=new Set();
let preferred='room',pendingEntry=null;
function world(){return engine??=createWorld($('world'),toast,go,openMail)}
function go(next,miniature=mode==='home',map=false){
  if(pendingEntry){pendingEntry.removeAttribute('aria-busy');pendingEntry=null}
  panel.close();if(mode==='room')cabin.leave();toast('');mode=next;document.body.dataset.mode=mode;house.modeChange();$('home').hidden=$('foot').hidden=mode!=='home';room.hidden=mode!=='room';$('world').hidden=!['walk','model'].includes(mode);$('pad').hidden=mode!=='walk';bar.hidden=mode==='home';bar.replaceChildren();engine?.pause();
snow.hidden=mode!=='home';
if(mode==='home'){startCover();scheduleWarm();return}
cancelAnimationFrame(coverFrame);
const add=(...args)=>action(bar,...args);
if(mode==='room'){cabin.enter(miniature);if(miniature)scheduleWarm();prepared.add('room');if(!cabin.spatial)add('三维漫游',()=>go('model'),'box',true);
if(!cabin.spatial&&innerWidth<=700&&innerHeight>innerWidth)toast('左右拖动环顾小屋，轻触物件走近',3200)}
else{try{world().enter(mode,map);prepared.add(mode)}catch(err){console.warn(err);go('room');toast('此设备无法启动三维场景，已切换到全景图。可从首页查看屋外风景。');return}
if(mode==='walk'){add('回小屋',()=>go('room'),'house',true);add('抛球',()=>engine.toss(),'ball');add('逛小镇',openVillage,'compass');add('看极光',()=>engine.sky(),'sky');if(!map)toast('点右上角地图去别处　·　按 E 坐雪橇',4000)}
else {add('看全景',()=>go('room'),'photo');toast('拖动旋转，滚轮缩放，点家具拉近查看')}}
add('拍照',snap,'cam');add('复位',reset,'reset');if(mode!=='walk')add('出门',()=>go('walk'),'trail')}
// Only advance one construction stage at a time while the cover is idle.
const lowMemory=navigator.deviceMemory<=4||navigator.connection?.saveData;
let idleQueued=false;
function warmStep(next){
  if(prepared.has(next)||skipWarm.has(next))return true;
  try{
    if(next==='walk'&&!engine){world();return false}
    if(next==='room'?cabin.warm():world().warm())prepared.add(next);
  }catch(err){skipWarm.add(next);console.warn('Scene preload',err)}
  return prepared.has(next)||skipWarm.has(next);
}
function scheduleWarm(){
  if(idleQueued||document.hidden||pendingEntry||panel.open)return;
  const home=mode==='home',outside=mode==='room'&&room.classList.contains('arriving');
  if(!home&&!outside)return;
  const next=(home?[preferred,'room','walk']:['walk']).find(k=>!prepared.has(k)&&!skipWarm.has(k));
  if(!next||(lowMemory&&home&&next!==preferred))return;
  idleQueued=true;
  const step=()=>{
    idleQueued=false;
    if(document.hidden||pendingEntry||panel.open)return;
    if(mode!=='home'&&!(mode==='room'&&room.classList.contains('arriving')&&next==='walk'))return;
    warmStep(next);
    requestAnimationFrame(scheduleWarm);
  };
  if(window.requestIdleCallback)requestIdleCallback(step,{timeout:150});
  else setTimeout(step,32);
}
// Let the browser paint between preparation steps. A new navigation cancels this request.
function startEntry(b,next,map=false){
  if(pendingEntry)return;
  if(prepared.has(next))return go(next,next==='room',map);
  pendingEntry=b;
  b.setAttribute('aria-busy','true');
  const step=()=>{
    if(pendingEntry!==b)return;
    if(panel.open){b.removeAttribute('aria-busy');pendingEntry=null;return}
    const deadline=performance.now()+12;
    do{
      if(warmStep(next))return go(next,next==='room',map);
    }while(performance.now()<deadline);
    setTimeout(step,0);
  };
  requestAnimationFrame(()=>setTimeout(step,0));
}
document.addEventListener('visibilitychange',scheduleWarm);
panel.addEventListener('close',scheduleWarm);
// Begin as soon as the page is interactive, independently of portfolio images.
document.addEventListener('DOMContentLoaded',scheduleWarm,{once:true});
window.addEventListener('load',scheduleWarm,{once:true});
document.querySelectorAll('[data-go]').forEach(b=>{
  const next=b.dataset.go;
  if(next==='room'||next==='walk'){
    const prefer=()=>{preferred=next;scheduleWarm()};
    b.addEventListener('pointerenter',prefer);b.addEventListener('focus',prefer);
  }
  b.onclick=()=>{
    if(mode!=='home'||next==='home')return go(next,next==='room');
    startEntry(b,next);
  };
});
document.addEventListener('keydown',e=>{if(panel.open||e.isComposing)return;if(mode==='room'&&cabin.key(e))return;if(e.key==='Escape'&&mode==='walk'&&engine.gazing()){engine.lower();return}if(e.key==='Escape')go(mode==='home'||mode==='room'?'home':'room')});
function coverSource(){
  const backgrounds=getComputedStyle($('home')).backgroundImage;
  const start=backgrounds.lastIndexOf('url("');
  return start<0?'':backgrounds.slice(start+5,backgrounds.lastIndexOf('")'));
}
function animateHomeSky(){
  if(reduced)return null;
  const home=$('home');
  const source=coverSource();
  if(!source)return null;
  let renderer;
  try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:false})}catch{return null}
  const layer=document.createElement('div');layer.className='home-sky';
  layer.setAttribute('aria-hidden','true');
  const scene=new THREE.Scene(),camera=new THREE.Camera();
  const uniforms={photo:{value:null},crop:{value:new THREE.Vector2(1,1)},anchor:{value:.5},seconds:{value:0}};
  const material=new THREE.ShaderMaterial({uniforms,
    vertexShader:`varying vec2 screenUV;void main(){screenUV=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
      uniform sampler2D photo;uniform vec2 crop;uniform float anchor,seconds;varying vec2 screenUV;
      ${auroraMotionGLSL}
      // Isolate the green emission. Neutral stars and the blue sky stay in place.
      float emission(vec2 p){
        vec3 c=texture2D(photo,p,1.).rgb;
        return max(0.,c.g-dot(c.rb,vec2(.32,.68)))*1.95;
      }
      void main(){
        vec2 uv=screenUV*crop+(1.-crop)*vec2(anchor,.5);
        vec3 base=texture2D(photo,uv).rgb;
        float x=uv.x;
        // Lower edge of the open sky, in the photograph's own coordinates.
        float floorY=.665+.079*smoothstep(.74,.86,x)+.139*smoothstep(.875,.961,x);
        floorY+=.076*(1.-smoothstep(.006,.031,abs(x-.681)));
        float sky=smoothstep(floorY,floorY+.045,uv.y)*smoothstep(.25,.42,x);
        if(sky<=0.){gl_FragColor=vec4(base,1.);return;}
        AuroraFlow flow=auroraFlow((x-.62)*3.45,(uv.y-.65)*1.92,seconds);
        vec2 band=uv+flow.offset*vec2(.21,.54)*sky;
        float original=emission(uv);
        float green=emission(band);
        float violet=max(0.,emission(band-flow.violetLag*vec2(.68,.56))-green);
        float gain=mix(1.,flow.rays*flow.pulse,.68);
        vec3 light=vec3(.51,1.,.56)*(green*gain-original);
        light+=vec3(.32,.09,.41)*violet*flow.rays*flow.violet;
        gl_FragColor=vec4(base+sky*light,1.);
      }`});
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),material));
  let ready=false;
  const texture=new THREE.TextureLoader().load(source,()=>{
    uniforms.photo.value=texture;ready=true;resize();draw(0);
    layer.append(renderer.domElement);home.prepend(layer);
  },undefined,()=>renderer.dispose());
  function resize(){
    if(!ready)return;
    const w=innerWidth,h=innerHeight,aspect=texture.image.width/texture.image.height;
    uniforms.crop.value.set(Math.min(1,w/h/aspect),Math.min(1,aspect*h/w));
    uniforms.anchor.value=w<=650?.72:.5;
    renderer.setPixelRatio(Math.min(1.5,devicePixelRatio));
    renderer.setSize(w,h,false);
  }
  function draw(t){if(ready){uniforms.seconds.value=t;renderer.render(scene,camera)}}
  return {resize,draw};
}
const homeSky=animateHomeSky();
const snow=$('snow'),s=snow.getContext('2d');
let dots=[],previousFrame=0,lastSkyFrame=0,coverFrame=0;
// A shallow height field keeps the imprint of each flake without retaining particles.
let bank=new Float32Array(0),snowLimit=0;
function fitBank(){
  const old=bank,limit=snowLimit;
  const foot=$('foot').getBoundingClientRect();
  snowLimit=Math.max(2,Math.min(48,snow.height*.055,foot.height?snow.height-foot.bottom-4:48));
  bank=new Float32Array(Math.ceil(snow.width/2)+1);
  if(limit)for(let i=0;i<bank.length;i++){
    bank[i]=old[Math.round(i*(old.length-1)/(bank.length-1))]*snowLimit/limit;
  }
}
function settleFlake(i,r){
  const width=2+r*1.7;
  for(let j=Math.max(0,Math.floor(i-width));j<=Math.min(bank.length-1,i+width);j++){
    const drift=.81+.11*Math.cos(j*.036)+.07*Math.sin(j*.085);
    const load=r*1.24*(1-((j-i)/width)**2)**2;
    bank[j]+=load*Math.max(0,1-bank[j]/(snowLimit*drift));
    bank[j]=Math.min(bank[j],snowLimit*drift);
  }
}
function drawBank(){
  const h=snow.height;
  const shade=s.createLinearGradient(0,h-snowLimit,0,h);
  shade.addColorStop(0,'#f3faff');shade.addColorStop(.72,'#c3dcf6');shade.addColorStop(1,'#91b3da');
  s.beginPath();s.moveTo(0,h);
  for(let j=0;j<bank.length;j++)s.lineTo(j*2,h-bank[j]);
  s.lineTo(snow.width,h);s.fillStyle=shade;s.fill();
  s.beginPath();
  for(let j=0;j<bank.length;j++)s.lineTo(j*2,h-bank[j]+.9);
  s.strokeStyle='#eef8ff';s.lineWidth=1.8;s.stroke();
}
function size(){
  snow.width=innerWidth;snow.height=innerHeight;fitBank();
  const count=Math.round(Math.max(100,Math.min(460,innerWidth*innerHeight/4500)));
  dots=Array.from({length:count},()=>{
    const depth=Math.random()**1.45;
    return {x:Math.random(),y:Math.random(),r:.65+3.1*depth,depth,phase:Math.random()*6.28};
  });
  cabin.resize();engine?.resize();homeSky?.resize();
}
window.addEventListener('resize',size);size();
function startCover(){
  cancelAnimationFrame(coverFrame);
  fitBank();previousFrame=lastSkyFrame=0;
  coverFrame=requestAnimationFrame(flakes);
}
function flakes(now){
  if(mode!=='home')return;
  const dt=Math.min(.06,(now-previousFrame)/1000);previousFrame=now;
  s.clearRect(0,0,snow.width,snow.height);
  if(mode==='home'){
    if(now-lastSkyFrame>=33){homeSky?.draw(now/1000);lastSkyFrame=now}
    if(snowing)for(const p of dots){
      p.y+=dt*(18+p.depth*57)/snow.height;
      p.x=(1+p.x+dt*(7+p.depth*15+12*Math.sin(now*.00066+p.phase))/snow.width)%1;
      const column=Math.round(p.x*snow.width/2);
      if(p.y*snow.height+p.r>=snow.height-bank[column]){
        settleFlake(column,p.r);
        p.y=-p.r/snow.height;p.x=Math.random();continue;
      }
      s.fillStyle='rgba(245,250,255,'+(.25+p.depth*.45)+')';
      s.beginPath();s.arc(p.x*snow.width,p.y*snow.height,p.r,0,Math.PI*2);s.fill();
    }
  }
  if(snowing)drawBank();
  if(snowing||homeSky)coverFrame=requestAnimationFrame(flakes);
}
function snowLabel(){$('flakes').lastElementChild.textContent=snowing?'飘雪中':'开启飘雪'}$('flakes').onclick=()=>{snowing=!snowing;snowLabel();startCover()};snowLabel();startCover();

function openVillage(){
  const stops=[['山脚小镇','town'],['圣诞许愿树','wishes'],['星落烟花坪','meadow'],['山脊观烟台','terrace'],['雪松林','woods'],['蓝冰湖','ice'],['篝火边坐坐','fire'],['海角灯塔','beacon'],['观景台落座','deck'],['红邮箱 · 时光信箱','mail']];
  show('雪夜散步','选个落脚点，带小狗一起去。',stops.map(([name,id])=>[name,()=>engine.visit(id)]));
}
function openMail(){house.mail()}
function postcard(){
  show('雪夜明信片','<textarea id="postcard" aria-label="给未来的自己写张明信片" maxlength="360" placeholder="想把今晚的什么留给以后的自己？"></textarea><small id="mailStatus">仅保存在当前浏览器</small>');
  const field=$('postcard');
  try{field.value=localStorage.getItem('north65-letter')||''}catch{}
  action($('content').lastChild,'放进邮箱',()=>{
    try{
      localStorage.setItem('north65-letter',field.value);
      panel.close();toast('明信片已收好，点邮箱可以重读');
    }catch{$('mailStatus').textContent='当前浏览器无法保存，请复制文字留存'}
  });
  field.focus();
}

let musicContext,musicTimer;
function stopMusic(){
  clearInterval(musicTimer);
  if(musicContext)musicContext.close();
  musicContext=null;
  $('deckMusic')?.remove();
}
function offerMusic(){
  const toggle=action(bar,'听音乐',async()=>{
    if(musicContext){stopMusic();offerMusic();return}
    const audio=new AudioContext();
    musicContext=audio;
    await audio.resume();
    if(audio!==musicContext)return;
    const notes=[50,57,62,66,69,64,62,57,47,54,59,62,66,62,59,54,
                 43,50,55,59,62,69,66,62,45,52,57,62,64,62,57,52];
    let index=0;
    function chime(){
      const tone=audio.createOscillator(),volume=audio.createGain(),t=audio.currentTime;
      tone.frequency.value=440*2**((notes[index++%notes.length]-69)/12);
      volume.gain.setValueAtTime(0,t);
      volume.gain.linearRampToValueAtTime(.064,t+.075);
      volume.gain.exponentialRampToValueAtTime(.0001,t+3.4);
      tone.connect(volume).connect(audio.destination);
      tone.start(t);tone.stop(t+3.5);
    }
    chime();musicTimer=setInterval(chime,720);toggle.textContent='关音乐';
  });
  toggle.id='deckMusic';
}
