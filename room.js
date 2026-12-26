// Render the visible part of the original illustration at display resolution.
// The ordinary image handles camera motion, unsupported devices and context loss.
function roomDetail(parent){
  const source=parent.querySelector('img');
  let renderer,scene,cam,region,strength,patch,timer,failed=false;
  function init(){
    const T=THREE;
    renderer=new T.WebGLRenderer({antialias:false,depth:false,powerPreference:'low-power'});
    const layer=renderer.domElement;
    layer.className='room-detail';
    layer.setAttribute('aria-hidden','true');
    layer.addEventListener('webglcontextlost',hide);
    layer.addEventListener('webglcontextrestored',move);
    source.after(layer);
    const photo=new T.Texture(source);
    photo.generateMipmaps=false;
    photo.minFilter=photo.magFilter=T.LinearFilter;
    photo.needsUpdate=true;
    region=new T.Vector4();
    strength={value:1};
    const material=new T.ShaderMaterial({
      uniforms:{photo:{value:photo},region:{value:region},strength,
                size:{value:new T.Vector2(source.naturalWidth,source.naturalHeight)}},
      vertexShader:`varying vec2 coords;
        void main(){coords=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader:`
        varying vec2 coords;
        uniform sampler2D photo;
        uniform vec2 size;
        uniform vec4 region;
        uniform float strength;
        vec3 sampleAt(vec2 p){return texture2D(photo,p/size).rgb;}
        // Catmull-Rom interpolation, folding the two inner weights into a
        // single bilinear tap along each axis.
        vec3 reconstruct(vec2 p){
          vec2 a=floor(p-.5)+.5;
          vec2 f=p-a;
          vec2 left=-.5*f*(1.-f)*(1.-f);
          vec2 right=-.5*f*f*(1.-f);
          vec2 mid=1.-left-right;
          vec2 center=a+f*(.5+f*(2.-1.5*f))/mid;
          vec2 lo=a-1.,hi=a+2.;
          vec3 row0=left.x*sampleAt(lo)+mid.x*sampleAt(vec2(center.x,lo.y))+right.x*sampleAt(vec2(hi.x,lo.y));
          vec3 row1=left.x*sampleAt(vec2(lo.x,center.y))+mid.x*sampleAt(center)+right.x*sampleAt(vec2(hi.x,center.y));
          vec3 row2=left.x*sampleAt(vec2(lo.x,hi.y))+mid.x*sampleAt(vec2(center.x,hi.y))+right.x*sampleAt(hi);
          return left.y*row0+mid.y*row1+right.y*row2;
        }
        void main(){
          vec2 p=region.xy+coords*region.zw;
          vec3 base=reconstruct(p);
          vec2 x=vec2(1.32,0.),y=x.yx;
          vec3 a=sampleAt(p-x),b=sampleAt(p+x),c=sampleAt(p-y),d=sampleAt(p+y);
          vec3 soft=.25*(a+b+c+d);
          vec3 wide=.25*(sampleAt(p+x+y)+sampleAt(p+x-y)+sampleAt(p-x+y)+sampleAt(p-x-y));
          // Bound luminance enhancement around bright lamps and dark mullions.
          vec3 lum=vec3(.24,.66,.10);
          float delta=dot(base-mix(soft,wide,.28),lum);
          float amount=strength*delta/(.5+12.*abs(delta));
          float low=dot(min(min(a,b),min(c,d)),lum);
          float high=dot(max(max(a,b),max(c,d)),lum);
          float l=dot(base,lum);
          amount=clamp(amount, min(0.,low-l)-.023,max(0.,high-l)+.023);
          gl_FragColor=vec4(base+amount,1.);
        }`
    });
    cam=new T.Camera();scene=new T.Scene();
    scene.add(new T.Mesh(new T.PlaneGeometry(2,2),material));
  }
  function settle(){
    if(failed||!source.naturalWidth||parent.closest('[hidden]'))return;
    const r=source.getBoundingClientRect();
    const scale=r.width/source.naturalWidth;
    const w=Math.min(r.width,innerWidth),h=Math.min(r.height,innerHeight);
    const density=Math.min(devicePixelRatio,Math.sqrt(5900000/(w*h)));
    if(scale*density<1.08)return;
    try{
      if(!renderer)init();
      if(renderer.getContext().isContextLost())return;
      const left=Math.max(0,-r.left)/scale,top=Math.max(0,-r.top)/scale;
      const width=w/scale,height=h/scale;
      region.set(left,source.naturalHeight-top-height,width,height);
      strength.value=Math.min(1,(scale*density-1)*1.3);
      const layer=renderer.domElement;
      const pw=Math.round(w*density),ph=Math.round(h*density);
      if(layer.width!==pw||layer.height!==ph)renderer.setSize(pw,ph,false);
      Object.assign(layer.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'});
      renderer.render(scene,cam);
      patch=[left,top,width,height];
      layer.style.opacity='1';
    }catch{
      // A directly opened, unbundled file may not be uploadable to WebGL.
      failed=true;hide();renderer?.dispose();
    }
  }
  function hide(){
    clearTimeout(timer);patch=null;
    if(renderer)renderer.domElement.style.opacity='0';
  }
  function move(){
    if(failed)return;
    hide();timer=setTimeout(settle,75);
  }
  function capture(ctx){
    if(!patch)return;
    renderer.render(scene,cam);
    ctx.drawImage(renderer.domElement,...patch);
  }
  source.addEventListener('load',move);
  return {move,hide,capture};
}

// Coordinates in the original room illustration. Keep the UI outside the moving layer.
function createCabin(room){
  const W=1585,H=992, spots=$('spots');
  const stops=[
    ['books','阅读角','Reading nook',215,611,2.15,read, [100,454,128,410],[244,540,274,192]],
    ['frame','墙上画框','Visual works',160,346,3.25,frameArt,[125,293,76,107]],
    ['board','毛毡板','Little notes',295,384,3,write,[232,296,125,176],[1182,840,44,40]],
    ['art','窗边画架 · 大一画展','Atelier',460,473,3.5,paint,[396,398,128,153]],
    ['window','观星窗','Northern lights',856,282,1.85,windowSeat,[393,240,790,165],[601,192,391,48]],
    ['drafts','桌上手稿','Sketchbook',654,504,2.18,drafts,[592,474,128,62]],
    ['desk','桌上电脑','Digital studio',817,462,2.45,desk,[725,407,185,115],[920,437,118,84]],
    ['wall','灯串照片墙','Memories',1271,375,3.1,wall,[1190,294,170,158]],
    ['lamp','床头灯','Night light',1143,486,2.25,lamp,[1102,452,80,77]],
    ['pup','小狗的梦','Sweet dreams',995,721,3,puppy,[916,681,158,85]],
    ['film','放映角','Private cinema',1456,510,2.1,cinema,[1393,336,161,380],[1171,764,117,86]],
    ['model','柜上小屋','Miniature',551,824,3.4,model,[518,779,81,93]],
    ['camera','胶片相机','Camera',475,852,2.65,camera,[436,815,82,75]],
    ['vinyl','黑胶唱片','Vinyl records',312,832,2.85,vinyl,[232,770,199,108]],
    ['curios','拾物收藏柜','Little Finds',1271,501,2.62,curioList,[1160,464,218,74]]
  ];
  function node(parent,tag,cls,text){
    const el=document.createElement(tag);el.className=cls;
    if(text)el.textContent=text;
    parent.append(el);return el;
  }
  function place(el,x,y,w,h){
    Object.assign(el.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
    return el;
  }
  node(painting,'canvas','room-light').id='roomLight';
  const layers=node(painting,'div','room-layers');
  const detail=roomDetail(painting);
  const papers=place(node(layers,'canvas','desk-papers'),598,492,117,29);
  deskPapers(0,papers);
  let display;
  function installModel(){
    if(display!==undefined)return;
    display=turntablePreview();
    if(display){
      const mini=place(display.small,514,791,82,72);
      mini.className='cabinet-house';layers.append(mini);
    }
  }
  const shade=node(painting,'div','room-shade');
  const tray=node(room,'aside','room-tray');
  const dock=node(room,'div','room-dock');
  const motion=cabinMotion(room,layers,tray,node,place);
  tray.hidden=dock.hidden=true;
  tray.setAttribute('aria-label','小屋互动');
  const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
  let active=-1,view,goal,frame,cleanup,primary,small,fit,limit,overview;
  const touches=new Map();
  let gesture,dragged=false;
  function overPup(e){
    const r=painting.getBoundingClientRect();
    return Math.abs((e.clientX-r.left)/view.s-995)<72&&Math.abs((e.clientY-r.top)/view.s-724)<42;
  }
  function bounds(s,x,y){
    s=clamp(s,fit,limit);
    const mx=Math.max(0,(W*s-room.clientWidth)/2),my=Math.max(0,(H*s-room.clientHeight)/2);
    return {s,x:clamp(x,-mx,mx),y:clamp(y,-my,my)};
  }
  function render(v){
    view=v;
    if(!still.active)detail.move();
    painting.style.transform='translate3d(-50%,-50%,0) translate3d('+v.x+'px,'+v.y+'px,0) scale('+v.s+')';
    spots.style.setProperty('--inv',1/v.s);
  }
  function travel(to,duration=680){
    cancelAnimationFrame(frame);
    goal=to;
    if(!view||!duration||reduced){render(to);return}
    const start=performance.now(),from=view;
    // Ease back during long trips, keeping the subject in sight at both ends.
    const distance=Math.hypot(from.x/from.s-to.x/to.s,from.y/from.s-to.y/to.s);
    const pull=duration>=700?clamp((distance-160)/900,0,.55):0;
    duration+=pull*440;
    function tick(now){
      const t=clamp((now-start)/duration,0,1);
      const k=duration<300?1-(1-t)**3:t*t*t*(10+t*(6*t-15));
      const mix=key=>from[key]+(to[key]-from[key])*k;
      const arc=1-pull*4*k*(1-k);
      if(pull)render(bounds(mix('s')*arc,mix('x')*arc,mix('y')*arc));
      else render({x:mix('x'),y:mix('y'),s:mix('s')});
      if(t<1)frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
  }
  function target(){
    if(active<0)return overview;
    const [id,,,x,y,z]=stops[active],w=room.clientWidth,h=room.clientHeight;
    const side=id==='drafts'?-.125:x<W/2?-.16:.16;
    // Keep the paper legible on phones. On larger screens don't stretch a
    // small corner across the entire monitor. Manual zoom is independent.
    let s=small?Math.min(w/(id==='film'?260:195),h/360)*(id==='drafts'?3.75:z)/2.6:
      Math.min(fit*z,Math.max(fit*1.23,id==='art'?2.1:1.75/Math.sqrt(devicePixelRatio)));
    if(small&&y>800)s=Math.max(s,h*.43/(H-y));
    if(small&&id==='art')s=Math.min(s,Math.max(1.1,(h-410)/132));
    // Frame the sleeve AND the platter, keeping the upper edge clear of the header.
    if(id==='vinyl'){
      if(small){
        // Keep the deck above the bottom sheet. Shrink only the loose sleeve
        // and its disc so the fixed turntable always matches the illustration.
        const height=h-tray.offsetHeight-62-h*.04;
        s=Math.max(s,(h-height+46)/(H-y));
        player.fit(Math.min(1,(w-34)/(190*s),Math.max(85,height-108)/(195*s)));
        return bounds(s,(W/2-x)*s,(H/2-y)*s+height-46-h/2);
      }
      player.fit(1);
      s=Math.min(s,h/280);
      return bounds(s,(W/2-x)*s+side*w,(H/2-747)*s+12);
    }
    const top=small?Math.max(.15*h,(tray.offsetHeight+85)*.5-25):id==='drafts'?-.105*h:0;
    return bounds(s,(W/2-x)*s+(small?0:side*w),(H/2-y)*s-top);
  }
  function resize(){
    if(room.hidden)return;
    const w=room.clientWidth,h=room.clientHeight;
    small=w<=700&&h>w;
    fit=Math.min(w/W,h/H);
    limit=Math.max(fit*5,3.8);
    overview=bounds(small?h/H:fit,0,0);
    still.resize();
    if(!still.active)travel(target(),0);
  }
  function close(animated=false){
    finder.hidden=true;room.classList.remove('framing');
    cleanup?.();cleanup=null;primary=null;
    tray.inert=true;
    motion.dismiss(stops[active],animated);
    dock.hidden=true;
    room.classList.remove('closeup');
    spots.inert=false;
    active=-1;bar.hidden=false;
  }
  function reset(){
    const prev=active;
    close(!still.active);if(still.active)still.show('overview');else travel(target());toast('');
    if(prev>=0&&!still.active)spots.querySelector('[data-item="'+stops[prev][0]+'"]').focus({preventScroll:true});
  }
  // Small line drawings belong to the paper, not to the room illustration.
  function curioList(){
    hint('沿雪橇道找发光的小物，带回家就能放上架。');
    for(const item of curios.shelf)hint(curios.describe(item));
    buttons(['出门找找',()=>go('walk')]);
  }
  const margins={
    curios:'M6 4H50V40H6ZM6 16H50M6 28H50M20 4V40M36 4V40',
    books:'M5 10Q17 6 28 14Q40 6 51 10V34Q39 30 28 38Q17 30 5 34ZM28 14V38M10 15Q16 13 23 17M10 20Q16 18 23 22M40 10V23L43 20L46 22V10',
    frame:'M6 6H50V38H6ZM10 10H46V34H10ZM10 28L23 18L37 34M30 26L35 22L46 31M39 16a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    board:'M9 14L41 7L47 33L16 40ZM19 21L36 17M20 26L32 23M26 13L29 6M32 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    art:'M13 30L16 7H43L45 30ZM9 30H48M28 4V7M19 30L14 41M37 30L42 41M17 25L26 15L34 24L38 20L44 26M32 13h2',
    window:'M4 15L28 4L52 15V38H4ZM4 16H52M28 4V38M15 10V38M41 10V38M4 28L13 23L22 28L35 20L50 27M5 32H51',
    drafts:'M7 13L33 6L40 32L14 39ZM14 18L27 14M15 23L32 18M17 28L24 26M36 27L48 9L52 12L40 30L35 32Z',
    desk:'M16 7H50V29H16ZM31 29L30 35M36 29L37 35M25 35H41M5 39H53M4 25H12V34H4ZM12 26Q19 29 12 32M7 21Q5 19 8 17M19 25L29 16L35 21L40 15L47 24',
    wall:'M3 5Q28 17 53 5M7 14L25 18L21 37L3 33ZM31 17L48 12L53 31L36 36ZM16 7L15 16M40 8L42 14M7 28L14 24L17 29M36 28L40 23L48 25',
    lamp:'M15 26L22 9H35L42 26ZM27 26V36M19 38H37M36 27V32M8 14L13 17M45 17L50 13M29 2V5',
    pup:'M17 12Q28 4 39 12L47 22Q51 37 39 32L37 18M17 12L9 22Q4 36 17 32L19 18M17 31Q27 42 39 31M24 21v2M33 21v2M25 27Q28 25 31 27L28 30ZM28 30V32M24 32Q28 34 32 32',
    film:'M7 6H49V33H7ZM4 6H52M28 33V39M24 39H32M24 13L35 20L24 26Z',
    model:'M4 23L18 8L32 23H51L39 8H18M8 20V36H48V23M29 20V36M15 36V25H22V36M35 27H42V32H35ZM35 8V3H39V8',
    camera:'M5 13H16L20 8H34L38 13H51V36H5ZM37 24a9 9 0 1 1-18 0 9 9 0 1 1 18 0M33 24a5 5 0 1 1-10 0 5 5 0 1 1 10 0M10 18H14M41 18H46',
    vinyl:'M40 22a17 17 0 1 1-34 0 17 17 0 1 1 34 0M29 22a6 6 0 1 1-12 0 6 6 0 1 1 12 0M11 21Q12 13 20 10M35 24Q33 32 26 34M48 8V25L38 35M36 34L40 38'
  };
  function visit(i,option){
    const prev=active;
    close();toast('');
    active=(i+stops.length)%stops.length;
    const [id,name,en,x,,,build]=stops[active];
    room.classList.add('closeup');
    bar.hidden=true;
    tray.inert=false;
    tray.hidden=dock.hidden=false;
    tray.dataset.corner=id;
    tray.scrollTop=0;
    tray.classList.toggle('left',x>W/2);
    spots.inert=true;
    const tag=node(tray,'div','room-kicker',en);
    tag.dataset.number=String(active+1).padStart(2,'0');
    const sketchMark=node(tray,'div','room-stamp');
    sketchMark.setAttribute('aria-hidden','true');
    sketchMark.innerHTML='<svg viewBox="0 0 56 44" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round" stroke-linecap="round"><path d="'+margins[id]+'"/></svg>';
    node(tray,'h2','',name);
    build(option);
    if(id!=='curios')house.decorate(id,tray,silence,primary);
    counter.textContent=String(active+1).padStart(2,'0')+' / '+stops.length;
    still.show(id);syncPost();if(still.active)shortcuts(id);
    if(!still.active){
      travel(target(),prev<0?680:790);
      motion.focus(stops[active],prev<0?240:355,goal);
    }else{
      room.dataset.subject=id;
      if(!tray.hidden&&!reduced)tray.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:315,delay:170,fill:'backwards'});
    }
    if(still.active)detail.hide();
    back.focus({preventScroll:true});
    if(id==='camera'&&still.active)composePhoto();
  }
  const back=action(dock,'全景',reset,'house');
  function arrow(step,label){
    const b=action(dock,'',()=>visit(active+step));
    b.innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="'+(step<0?'M15 5l-7 7 7 7':'M9 5l7 7-7 7')+'"/></svg>';
    b.setAttribute('aria-label',label);
  }
  arrow(-1,'上一个角落');
  const counter=node(dock,'span','');
  arrow(1,'下一个角落');
  const shot=action(dock,'',snap,'cam');shot.setAttribute('aria-label','拍照');
  const mailLink=action(dock,'✉ 窗边来信',()=>house.post.resume());
  mailLink.className='window-post';mailLink.hidden=true;
  const strip=node(dock,'div','playstrip');
  const switchRoom=action(room,lampLabel('fjord'),()=>still.lamp());
  switchRoom.className='switch-room';
  switchRoom.setAttribute('aria-label',switchRoom.textContent);
  const audioSwitch=action(document.querySelector('.house-tools'),'机关音效 · 开',()=>{
    const off=still.play('mute');
    audioSwitch.textContent='机关音效 · '+(off?'关':'开');
    audioSwitch.setAttribute('aria-pressed',String(!off));
  });
  audioSwitch.setAttribute('aria-pressed','true');audioSwitch.className='toy-volume';
  function shortcuts(id){
    strip.replaceChildren();
    const add=(title,fn)=>action(strip,title,fn);
    function lampSwitch(){
      const lamp=add('',()=>still.lamp());
      lamp.dataset.pullLamp='';
      lamp.textContent=lampLabel(room.dataset.deskTime);
      lamp.setAttribute('aria-label',lamp.textContent);
    }
    const trigger=()=>primary?.();
    const toy=name=>()=>still.play(name);
    const corner=key=>()=>explore(key);
    const commands=()=>tray.querySelectorAll('.room-actions button');
    if(id==='curios'){
      if(curios.shelf.length){
        add('上一件',()=>still.browse(-1));
        add('下一件',()=>still.browse(1));
      }
      add('出门找找',()=>go('walk'));
    }else if(id==='desk'){
      add('照镜子',toy('mirror'));lampSwitch();
      add('哼回来 ♪',toy('sing'));add('压成黑胶',cutRecord);add('打开电脑',()=>openDesktop());
    }else if(id==='frame'){
      add('开缆车',toy('ride'));add('换一幅',toy('step'));add('看原作',()=>openDesktop('巴渝旧梦',still.pair,true));
    }else if(id==='books'){
      add('正视书架',()=>explore('books'));
      add('哼回来 ♪',toy('sing'));add('去照镜子',()=>{explore('desk');still.play('mirror')});
      add('压成黑胶',cutRecord);add('翻画册',()=>openStudies('study'));
    }else if(id==='window'){
      add('哈气画窗',toy('fog'));add('推拉窗扇',()=>commands()[0].click());
      lampSwitch();add('拿相机',corner('camera'));
    }else if(id==='art'){
      add('大一画展',trigger);add('画一笔',()=>{still.menu(true);if(art.hidden)commands()[0].click()});
    }else if(id==='pup'){
      add('滚球',toy('serve'));add('摸摸头',trigger);add('去散步',()=>go('walk'));
    }else if(id==='wall'){
      add('摘下照片',trigger);add('拿相机',corner('camera'));add('投到幕布',corner('film'));
    }else if(id==='drafts'){
      add('翻一页',trigger);add('去画架',corner('art'));
    }else if(id==='model')add('转一转',trigger);
    else if(id==='lamp')add('调节屋里灯光',trigger);
    else if(id==='board')add('写便签',()=>{still.menu(true);trigger()});
    else if(id==='film'){
      const controls=commands();add(controls[0].textContent,trigger);
      if(!controls[1].hidden)add('下一张',()=>controls[1].click());
    }else if(id==='vinyl'){
      const b=add(still.spinning?'收起小调':'放我的小调',()=>still.spinning?silence():cutRecord());
      b.className='hum-loop';
      add('去窗前',corner('window'));add('拿相机',corner('camera'));add('私人唱片架',()=>tray.querySelector('.story-link').click());
    }
  }
  function syncPost(){
    mailLink.hidden=stops[active]?.[0]!=='desk'||!house.post.card();
    mailLink.textContent=document.body.dataset.post==='home'?'✉ 窗边回执':'✉ 窗边来信';
  }
  window.addEventListener('timepost',syncPost);
  stops.forEach(([id,name,,,,,,...rects],i)=>{
    const b=action(spots,'',()=>visit(i));
    b.dataset.item=id;b.className='room-item';b.setAttribute('aria-label',name);
    rects.forEach((r,j)=>{
      const hit=place(node(b,'span','hit'),...r);
      if(!j){
        const dot=node(hit,'span','beacon');
        node(dot,'span','',name);
      }
    });
  });
  function key(e){
    if(still.intro)return e.key==='Escape'&&still.backOutside();
    if(!finder.hidden&&e.key==='Escape'){putDown();return true}
    if(still.walkKey(e))return true;
    if(e.key==='Escape'&&(active>=0||still.zoomed||Math.abs(goal.s-overview.s)>.001||goal.x||goal.y)){reset();return true}
    if(e.target.matches?.('textarea,input,select')||e.ctrlKey||e.metaKey||e.altKey)return false;
    if(still.active&&room.classList.contains('on-campus'))return false;
    if(still.active&&stops[active]?.[0]==='desk'&&!document.querySelector('dialog[open]')&&!e.target.isContentEditable){
      const n='asdfghjkl'.indexOf(e.key.toLowerCase());
      if(n>=0){if(!e.repeat)still.key(n+1);return true}
    }
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();const step=e.key==='ArrowRight'?1:-1;
      visit(active<0?(step===1?0:-1):active+step);return true;
    }
    return false;
  }
  function pinch(){
    const [a,b]=touches.values();
    return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}:{...a,d:1};
  }
  function anchored(base,s,a,b){
    const k=clamp(s,fit,limit)/base.s;
    return bounds(base.s*k,b.x-innerWidth/2+(base.x+innerWidth/2-a.x)*k,
      b.y-innerHeight/2+(base.y+innerHeight/2-a.y)*k);
  }
  const ui=e=>e.target.closest('.viewfinder,.room-tray,.room-dock,.drawing,.listening-cover,.listening-disc,.still-life,.room-entry,.campus-path,.switch-room,.dorm-controls');
  room.onwheel=e=>{
    if(ui(e))return;
    e.preventDefault();
    const p={x:e.clientX,y:e.clientY};
    travel(anchored(goal,goal.s*Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1),-240,240)*.0015),p,p),160);
  };
  room.onpointerdown=e=>{
    if(ui(e)||e.button!==0)return;
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    dragged=touches.size>1;
    gesture={...pinch(),view,pet:stops[active]?.[0]==='pup'&&overPup(e),last:-500};
    e.target.setPointerCapture(e.pointerId);
  };
  room.onpointermove=e=>{
    if(!touches.has(e.pointerId))return;
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const p=pinch();
    if(!dragged&&Math.hypot(p.x-gesture.x,p.y-gesture.y)<6)return;
    dragged=true;
    if(gesture.pet){
      if(overPup(e)&&e.timeStamp-gesture.last>500){primary?.();gesture.last=e.timeStamp}
      return;
    }
    cancelAnimationFrame(frame);
    goal=anchored(gesture.view,gesture.view.s*p.d/gesture.d,gesture,p);
    render(goal);
  };
  room.onpointerup=room.onpointercancel=room.onlostpointercapture=e=>{
    if(touches.delete(e.pointerId)&&touches.size)gesture={...pinch(),view};
  };
  room.addEventListener('click',e=>{
    if(ui(e))return;
    if(e.detail&&dragged){e.stopPropagation();return}
    if(e.target.closest('.pick-print'))return;
    if(active<0)return;
    const r=painting.getBoundingClientRect(),x=(e.clientX-r.left)/view.s,y=(e.clientY-r.top)/view.s;
    const hit=stops.findIndex(s=>s.slice(7).some(([a,b,w,h])=>x>=a&&x<=a+w&&y>=b&&y<=b+h));
    if(hit===active)primary?.();
    else if(hit>=0)visit(hit);
    else reset();
  },true);

  function hint(text){return node(tray,'p','',text)}
  function buttons(...items){
    const row=node(tray,'div','room-actions');
    return items.map(([label,fn])=>action(row,label,fn));
  }
  function store(key,value){
    try{localStorage.setItem('cabin-'+key,value);return true}
    catch{toast('浏览器无法保存，本次打开期间仍可查看');return false}
  }
  function load(key){
    try{return localStorage.getItem('cabin-'+key)||''}catch{return ''}
  }
  let page=0;
  function read(){
    const pages=[
      ['初雪','炉火把袜子烘得暖暖的。小狗抢先踩过门口的新雪，留下两行歪歪扭扭的小梅花。'],
      ['蓝调时刻','下午四点，海和天成了同一种蓝。对岸亮起第一盏灯时，我也拧亮了书桌上的小灯。'],
      ['晚安，峡湾','合上书，才发现窗上有一道绿光。它静静地游过山尖，像一封没有写完的信。']
    ];
    buttons(...cabinLibrary.books.map(([title],index)=>[title,()=>cabinLibrary.open(index)]));
    const leaf=node(tray,'div','journal');
    function turn(step){
      page=(page+step+pages.length)%pages.length;
      leaf.replaceChildren();
      node(leaf,'b','','0'+(page+1)+'　'+pages[page][0]);
      node(leaf,'p','',pages[page][1]);
      if(step&&!reduced)leaf.animate([{opacity:.3,transform:'perspective(550px) rotateY('+step*45+'deg)'},{opacity:1,transform:'none'}],370);
    }
    primary=()=>turn(1);
    buttons(['夹在书里的诗',()=>northPages('read')],['创作画册',()=>openStudies('study')],['下一页',primary],['上一页',()=>turn(-1)]);turn(0);
  }
  const pin=place(node(layers,'canvas','paper-pin'),252,331,81,92);
  pin.width=243;pin.height=276;
  let saved=load('note').slice(0,60),draft=saved;
  function pinNote(){
    pin.hidden=!saved;
    const ctx=pin.getContext('2d');
    ctx.fillStyle='#ffebbc';ctx.fillRect(0,0,243,276);
    ctx.fillStyle='#a7462c';ctx.beginPath();ctx.arc(122,14,9,0,7);ctx.fill();
    ctx.fillStyle='#563922';ctx.font='18px serif';
    let x=18,y=54;
    for(const ch of saved){
      if(x>211||ch==='\n'){x=18;y+=31}
      if(ch!=='\n'){ctx.fillText(ch,x,y);x+=ctx.measureText(ch).width}
    }
  }
  pinNote();
  function write(){
    hint('蓝色的杯子留给来访的人。你可以在这里钉一张心愿，或者翻开来客簿。');
    const field=node(tray,'textarea','');
    field.maxLength=60;field.rows=3;field.placeholder='想留在这个冬天的一句话…';
    field.setAttribute('aria-label','便签内容');field.value=draft;
    
    const save=()=>{
      saved=draft.trim();pinNote();still.update('pin');
      if(saved&&!reduced&&!still.active){
        const a=field.getBoundingClientRect(),b=pin.getBoundingClientRect();
        const x=(a.left+a.width/2-b.left-b.width/2)/view.s;
        const y=(a.top+a.height/2-b.top-b.height/2)/view.s;
        pin.animate([
          {transform:'translate('+x+'px,'+y+'px) scale(.65) rotate(14deg)',opacity:0},
          {transform:'translate('+(x*.36)+'px,'+(y*.4-38)+'px) rotate(-8deg)',opacity:1,offset:.54},
          {transform:'rotate(3deg) scale(1.04)',offset:.84},{transform:'none'}
        ],{duration:640,easing:'cubic-bezier(.2,.5,.3,1)'});
      }
      if(store('note',saved))toast(saved?'便签已钉好 · 保存在当前浏览器':'已取下便签',1900);
    };
    const [put]=buttons(['钉上便签',save],['取下',()=>{field.value=draft='';save()}]);
    field.oninput=()=>{draft=field.value;put.disabled=!draft.trim()};field.oninput();
    primary=()=>field.focus();
  }
  // Paint on the paper itself. Invert the paper's two sloping edges for the brush.
  const sheet=place(node(layers,'canvas','artwork'),403,420,96,114);
  sheet.width=768;sheet.height=912;
  let latest;
  function refreshEasel(preview,work){
    const img=latest=preview||new Image();
    function paintPreview(){
      if(img!==latest)return;
      const {naturalWidth:width,naturalHeight:height}=img;
      const note=work?.title==='色彩研究';
      const [x,y,sw,sh]=work?.crop||[0,0,width,height];
      const c=sheet.getContext('2d'),scale=Math.min(734/sw,(note?723:878)/sh);
      const w=sw*scale,h=sh*scale;
      c.fillStyle='#fbf2dd';c.fillRect(0,0,768,912);
      c.drawImage(img,x,y,sw,sh,(768-w)/2,note?24:(912-h)/2,w,h);
      if(note){
        c.save();c.textAlign='center';c.fillStyle='#256363';
        c.font='bold 32px serif';c.fillText('大一下  ·  色彩研究',384,794);
        c.fillStyle='#49372e';c.font='34px "KaiTi",serif';
        c.fillText('我一直很喜欢冰岛。大一画这张画时，',384,843);
        c.fillText('就把想去看的极光，先画进了天空。',384,886);
        c.restore();
      }
      still.update('art');
    }
    if(img.complete&&img.naturalWidth)paintPreview();
    else{
      img.addEventListener('load',paintPreview,{once:true});
      if(!preview)img.src=openExhibit.preview();
    }
  }
  const art=place(node(layers,'canvas','artwork'),403,420,96,114);
  art.width=384;art.height=456;art.hidden=true;
  const brush=art.getContext('2d'),undo=[];
  let ink='#fff5da',pen=null,last;
  const previous=load('art');
  if(previous.startsWith('data:image/png;base64,')){
    const img=new Image();
    img.onload=()=>{if(!undo.length){brush.drawImage(img,0,0);still.update('art')}};
    img.src=previous;
  }
  function remember(){
    if(undo.length>=12)undo.shift();
    undo.push(brush.getImageData(0,0,384,456));
  }
  function stroke(e){
    const rect=painting.getBoundingClientRect();
    const dx=(e.clientX-rect.left)/view.s-403,dy=(e.clientY-rect.top)/view.s-420;
    const x=4*(dx-.17*dy)/1.017,y=4*(dy+.1*dx)/1.017;
    strokeAt(x,y);
  }
  function strokeAt(x,y){
    brush.strokeStyle=ink;brush.lineWidth=6;brush.lineCap='round';
    brush.beginPath();brush.moveTo(last?.x??x,last?.y??y);brush.lineTo(x+.02,y+.02);brush.stroke();
    last={x,y};still.update('art');
  }
  function finish(){
    if(pen===null)return;
    pen=null;last=null;store('art',art.toDataURL());
  }
  art.onpointerdown=e=>{
    if(e.button||pen!==null)return;
    art.setPointerCapture(e.pointerId);pen=e.pointerId;remember();stroke(e);
  };
  art.onpointermove=e=>{if(e.pointerId===pen)stroke(e)};
  art.onlostpointercapture=e=>{if(e.pointerId===pen)finish()};
  function paint(work){
    if(work?.image)refreshEasel(work.image,work);
    let scheduled;
    const exhibit=()=>{
      clearTimeout(scheduled);
      editing(false);openExhibit(work?.title);
    };
    primary=exhibit;
    const intro=hint('这里挂着上次翻到的画。打开画展可以左右拖动，也可以拿起画笔，自己画一张。');
    const palette=node(tray,'div','palette');
    for(const [color,label] of [['#fff5da','雪白'],['#ffbc51','琥珀'],['#fa8679','珊瑚'],['#76e4cb','极光绿'],['#30446c','靛蓝']]){
      const swatch=action(palette,'',()=>{
        ink=color;
        for(const btn of palette.children)btn.setAttribute('aria-pressed',String(btn===swatch));
      });
      swatch.setAttribute('aria-label',label);swatch.style.background=color;
      swatch.setAttribute('aria-pressed',String(ink===color));
    }
    const [toggle,undoButton,clearButton]=buttons(['拿起画笔',()=>editing(art.hidden)],['撤一笔',()=>{
      if(undo.length){brush.putImageData(undo.pop(),0,0);still.update('art');store('art',art.toDataURL())}
    }],['清除笔迹',()=>{remember();brush.clearRect(0,0,384,456);still.update('art');store('art','')}]);
    function editing(on){
      clearTimeout(scheduled);finish();
      art.hidden=!on;sheet.hidden=on;
      art.classList.toggle('drawing',on);
      palette.hidden=undoButton.hidden=clearButton.hidden=!on;
      toggle.textContent=on?'放下画笔':'拿起画笔';
      intro.textContent=on?'选好颜色就能在画布上画，落笔自动保存。':'左右拖动翻画，最后看过的那一张会留在画架上。';
      still.update('art');
    }
    editing(false);
    cleanup=()=>editing(false);
    if(!still.active)scheduled=setTimeout(()=>{if(!document.querySelector('dialog[open]'))exhibit()},reduced?0:720);
  }
  let windAudio;
  function setWindow(open){
    room.classList.toggle('breeze',open);
    still.wind();
    if(!open){
      const old=windAudio;
      if(old){
        windAudio=null;
        old.gain.gain.setTargetAtTime(0,old.ctx.currentTime,.14);
        setTimeout(()=>old.ctx.close().catch(()=>{}),850);
      }
      return;
    }
    try{
      const ctx=new AudioContext(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();
      windAudio={ctx,gain};
      const data=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),samples=data.getChannelData(0);
      for(let j=0;j<samples.length;j++)samples[j]=(Math.random()*2-1)*(.7+.22*Math.sin(j*2*Math.PI/samples.length));
      const source=ctx.createBufferSource();
      source.buffer=data;source.loop=true;filter.frequency.value=580;
      gain.gain.value=0;source.connect(filter).connect(gain).connect(ctx.destination);
      source.start();gain.gain.setTargetAtTime(.22,ctx.currentTime,.48);
      ctx.resume().catch(()=>toast('浏览器未开启声音'));
    }catch{toast('这台设备暂时无法播放风声')}
  }
  function windowSeat(){
    hint('抬头找找双鱼座。四颗亮星，连着屋里的四段故事。');
    primary=()=>{go('walk');if(mode==='walk')engine.sky()};
    const [windowBtn,lampBtn]=buttons(['',()=>{setWindow(!room.classList.contains('breeze'));labels()}],
      ['',()=>{still.lamp();labels()}],['拿起相机',()=>explore('camera')],
      ['时宜的星图',lookNorth],['去看极光',primary],['出门散步',()=>go('walk')]);
    windowBtn.classList.add('window-switch');
    function labels(){
      windowBtn.textContent=room.classList.contains('breeze')?'关窗':'开窗听风';
      lampBtn.textContent=lampLabel(room.dataset.deskTime);
      lampBtn.hidden=!still.active;
    }
    labels();
  }
  function desk(){
    hint('打开电脑，按学期翻看分专业以后的数媒作品。大一的绘画留在窗边画架上。');
    primary=openDesktop;
    buttons(['失语档案 · 维修中',()=>house.work(1)],['AI 与交互',()=>project(0)],['写明信片',openMail],['去红邮箱',()=>outdoor('mail')]);
  }
  function outdoor(id){
    go('walk');if(mode==='walk')engine.visit(id);
  }
  function project(i){
    const entries=[
      ['01　从画面到房间','AI 辅助视觉探索，把木墙、极光和暖光放进同一个画面。对照三稿窗景后，用代码为桌面和家具划出可点击范围，让镜头跟着物件移动。','看三稿对比',()=>openStudies('study')],
      ['02　雪夜里的光','封面和户外共用一段光幕动画。用不同频率的波形控制起伏和亮度，让绿色和紫色错开一点，再把天空的颜色带到水面上。','到峡湾看极光',()=>outdoor('sky')],
      ['03　藏在树上的愿望','用 Three.js 判断你点中了哪颗彩球。走近树后，选一颗颜色特别的球，写下属于事业、学业或爱情的愿望。','去许愿树',()=>outdoor('wishes')]
    ];
    const [title,body,label,fn]=entries[i];
    show(title,body,[[label,fn],['下个项目',()=>project((i+1)%entries.length)]]);
  }
  function frameArt(){
    hint('从商周青铜纹样到冰岛雪夜，我把喜欢的线条和颜色留在了这里。');
    primary=()=>openStudies('art');
    buttons(['看视觉作品',primary]);
  }
  function drafts(){
    let page=0;
    const leaf=node(tray,'div','draft-leaf');
    function turn(step){
      page=(page+step+revisions.length)%revisions.length;
      deskPapers(page,papers);
      still.paper(page);
      if(step&&!reduced)papers.animate([{transform:'translateY(-10px) rotate('+step*5+'deg)'},{transform:'none'}],420);
      const [title,note]=revisions[page];
      leaf.replaceChildren();
      const sheet=sketch(page,small?230:282);
      const enlarge=action(leaf,'',magnify);
      enlarge.setAttribute('aria-label','放大手稿');
      enlarge.append(sheet);
      node(leaf,'strong','',title);
      node(leaf,'p','',note);
      if(still.active)node(leaf,'small','study-caption','桌上多了'+['一块雪地爪印模型','一枚许愿铃','一幅极光色稿'][page]+'。');
      if(!reduced)leaf.animate([{transform:'perspective(550px) rotateY('+step*24+'deg)',opacity:.5},{transform:'none',opacity:1}],270);
    }
    function magnify(){
      const [title,note]=revisions[page];
      show(title,note,[['翻到下一张',()=>{turn(1);magnify()}],['上一张',()=>{turn(-1);magnify()}]]);
      $('content').querySelector('p').before(sketch(page,Math.min(750,innerWidth*.88)));
    }
    primary=()=>turn(1);
    turn(0);
    buttons(['下一张',primary],['上一张',()=>turn(-1)],['放大',magnify]);
  }
  function model(){
    installModel();
    hint('《雪坡上的家》　·　Blender 微缩模型。试着左右拖动，或从上方看看积雪和屋顶。');
    if(!display){
      hint('当前浏览器无法加载三维模型，可以打开源码包里的 red-roof.blend 查看。');return;
    }
    tray.append(display.el);display.draw();
    primary=display.rotate;
    buttons(['转一转',primary],['摆正',display.reset]);
  }
  const gallery=cabinPrints(layers,node,place,()=>still.update('photos'),i=>still.printRect(i));
  const {prints,refresh:refreshWall}=gallery;
  function wall(){
    hint('挑一张照片摘下来，再点一下看背面的字。你拍下的照片会一张张替换这里的风景。');
    primary=()=>gallery.pick(0);
    buttons(['取下照片',primary],['拍一张',()=>still.active?explore('camera'):snap()],['投到幕布',()=>explore('film')]);
    gallery.hang(true);
    cleanup=()=>gallery.hang(false);
  }
  function lamp(){
    hint('把屋里的灯光调暗一点，看看窗外的雪夜。');
    const [toggle]=buttons(['',()=>primary()]);
    const label=()=>toggle.textContent=shade.classList.contains('dim')?'调亮灯光':'调暗灯光';
    primary=()=>{shade.classList.toggle('dim');room.classList.toggle('evening',shade.classList.contains('dim'));label()};label();
  }
  function puppy(){
    const line=hint(seated?'它抬起头，朝唱片柜听了听。':'它正枕着爪子打盹。试着在它头上轻轻划一划。');
    let n=0;
    primary=()=>{
      house.pet();still.update('pet');
      line.textContent=['它往你的手心蹭了蹭。','小爪子动了动，像是在梦里追雪球。','它好像听到了「散步」两个字。'][n++%3];
      const heart=place(node(layers,'span','pup-love','♥'),956+Math.random()*46,684,22,22);
      setTimeout(()=>heart.remove(),1300);
    };
    buttons(['摸摸头',primary],['一起散步',()=>go('walk')]);
  }
  const finder=node(room,'div','viewfinder');
  finder.hidden=true;
  ['窗前','全景','小狗'].forEach((label,i)=>action(finder,label,()=>composePhoto(i)));
  const shutter=action(finder,'拍照',snap);
  action(finder,'看照片墙',()=>explore('wall'));
  action(finder,'收起',putDown);
  function composePhoto(n=0){
    if(!still.active)return;
    tray.hidden=dock.hidden=true;
    room.classList.add('framing');finder.hidden=false;
    for(let i=0;i<3;i++)finder.children[i].setAttribute('aria-pressed',String(n===i));
    still.frame(n);shutter.focus({preventScroll:true});
    toast(small?'拖动取景，双指缩放':'拖动取景，滚轮缩放，Esc 收起',2100);
  }
  function putDown(){
    finder.hidden=true;room.classList.remove('framing');
    dock.hidden=false;still.show('camera');back.focus({preventScroll:true});
  }
  function camera(){
    hint('我喜欢给天空留一大块空白。拖动取景，滚轮或双指缩放，也可以挂一张自己的照片。');
    primary=()=>still.active?composePhoto():snap();
    buttons(['个人摄影集',()=>cabinLibrary.open(0)],['取景笔记',()=>northPages('lens')],[still.active?'自由取景':'按下快门',primary],['打开相册',()=>album()]);
  }

  const screen=place(node(layers,'div','room-screen'),1402,353,137,239);
  const slide=node(screen,'canvas','');
  slide.width=548;slide.height=956;
  const projector=slide.getContext('2d');
  function prepareScreen(){
    if(slide.width!==548)return;
    slide.width=1388;slide.height=960;
    const poster=new Image();
    poster.onload=()=>{
      if(screen.classList.contains('showing'))return;
      fillPhoto(projector,poster,slide.width,slide.height,.95,.47);
      still.update('film');
    };
    poster.src=coverSource();
  }
  function fillPhoto(ctx,img,w,h,ax=.5,ay=.5,zoom=1){
    const scale=Math.max(w/img.naturalWidth,h/img.naturalHeight)*zoom;
    ctx.drawImage(img,(img.naturalWidth-w/scale)*ax,(img.naturalHeight-h/scale)*ay,w/scale,h/scale,0,0,w,h);
  }
  function cinema({photo,pair}={}){
    const reel=pair||house.reel(),count=reel.length||3;
    const title=hint('');
    let i=0,timer,source;
    screen.classList.add('showing');
    function project(index){
      i=(index+count)%count;
      title.textContent=pair?pair[i].title+'　'+(i+1)+' / '+count:(reel.length?'我的相册':['极光下的小屋','窗外的峡湾','雪夜里的小狗'][i])+'　'+(i+1)+' / '+count;
      const img=source=new Image();
      img.onload=()=>{
        if(img!==source)return;
        const crop=reel.length?[]:[[.79,.5,1],[.5,.14,2.5],[.637,.79,3.6]][i];
        if(pair||photo){
          const w=slide.width,h=slide.height,k=Math.min(w/img.width,h/img.height);
          projector.fillStyle='#131d25';projector.fillRect(0,0,w,h);
          projector.drawImage(img,(w-img.width*k)/2,(h-img.height*k)/2,img.width*k,img.height*k);
        }else fillPhoto(projector,img,slide.width,slide.height,...crop);
        still.update('film');
        if(!reduced)screen.animate([{opacity:.2},{opacity:.92}],500);
      };
      img.src=reel.length?reel[i].url:i?painting.querySelector('img').src:
        coverSource();
    }
    const [toggle,next]=buttons(['',()=>primary()],['下一张',()=>project(i+1)],['我的片单',()=>northPages('film')]);
    primary=()=>{
      if(timer){clearInterval(timer);timer=null;toggle.textContent='继续放映'}
      else{timer=setInterval(()=>project(i+1),4600);toggle.textContent='暂停放映'}
      if(room.dataset.subject==='film'&&strip.firstChild)strip.firstChild.textContent=toggle.textContent;
    };
    project(photo?Math.max(0,reel.indexOf(photo)):0);
    if(photo)action(tray.querySelector('.room-actions'),'返回相册',()=>house.album(i));
    if(count>1){
      if(photo||pair)toggle.textContent='开始放映';
      else primary();
    }
    else{toggle.textContent='查看原图';primary=()=>album();next.hidden=true}
    cleanup=()=>{clearInterval(timer);source=null;screen.classList.remove('showing');still.update('film')};
  }

  // Release order, duration, Apple Music and NetEase Cloud Music catalog IDs.
  const tracks=[
    ['Vanilla Sky (Intro)','3:41',1567181282,1844449885],
    ['飞到你心里','2:30',1567181533,1844449886],
    ['陌生人','3:11',1567181539,1844449887],
    ['楼顶上的小斑鸠','3:42',1567181547,1844449888],
    ['明天','3:34',1567181552,1844448536],
    ['毛衣','3:02',1567181949,1844449889],
    ['可能','3:48',1567181952,1844448537],
    ['即使喝醉也不会再打你的电话','3:15',1567181968,1844449890],
    ['四季','2:45',1567182161,1844448538],
    ['因为你 (Outro)','2:06',1567182175,1844449891]
  ];
  let track=0;
  const player=cabinTurntable(layers,node,place,()=>primary?.());
  let nextTrack;
  const still=cabinCloseups(room,dock,tray,node,{
    reset,eject:silence,shut:()=>{if(room.classList.contains('breeze'))tray.querySelector('.window-switch')?.click()},cover:player.art,art,sheet,pin,slide,prints,names:Object.fromEntries(stops.map(([key,name])=>[key,name])),
    pick:i=>gallery.pick(i),open:key=>{
      if(stops[active]?.[0]!==key){
        explore(key);
        if(key==='pup')primary?.();
      }else{
        if(key==='board'){still.play('flutter');return}
        primary?.();
      }
    },
    spin:()=>display?.spin??-.51,
    brush:(phase,uv)=>{
      if(phase==='end'){finish();return}
      if(phase==='start'){remember();pen=-1}
      strokeAt(uv.x*384,(1-uv.y)*456);
    },
    fallback:()=>{finder.hidden=true;room.classList.remove('framing');dock.hidden=active<0;slide.width=548;slide.height=956;installModel();motion.start();tray.hidden=active<0;travel(target(),0)},
    toEasel:work=>explore('art',work),
    desk:()=>still.seated||stops[active]?.[0]==='desk'?openDesktop():explore('desk'),
    paper:()=>stops[active]?.[0]==='drafts'?primary?.():explore('drafts'),
    toggle:()=>!seated&&!privateTrack&&!trackFile(track)?cutRecord():primary?.(),next:()=>nextTrack?.(),
    sash:()=>{
      if(stops[active]?.[0]!=='window')explore('window');
      tray.querySelector('.window-switch')?.click();
    },
    window:()=>stops[active]?.[0]==='window'?still.play('fog'):explore('window'),books:()=>explore('books'),
    camera:()=>explore('camera'),vinyl:()=>explore('vinyl')
  });
  const albumPath='/cn/album/'+encodeURIComponent('队长的音乐世界')+'/1567181266';
  const localAudio=new Audio();
  // A seated record is a visual state. Apple owns its own play/pause control.
  let seated=false,embed=null,refreshDeck=null,privateTrack=null;
  function matchFile(label){
    const clean=s=>s.toLowerCase().replace(/\([^)]*\)|（[^）]*）/g,'').replace(/[\s_–—.·-]/g,'');
    const name=clean(label).replace(/^\d{1,2}/,'').replace(/队长|youngcaptain|杨豪|feat/g,'');
    return tracks.findIndex(([title])=>clean(title)===name);
  }
  function trackFile(i){return house.recordings().find(file=>matchFile(file.label)===i)}
  function cutRecord(){
    if(stops[active]?.[0]!=='vinyl')explore('vinyl');
    silence();still.play('cut');seat(true);

  }
  function seat(on){
    seated=on;
    player.change(track,tracks[track][0]);
    player.setPlaying(on);
    still.music(on,track);
    const b=strip.querySelector('.hum-loop');if(b)b.textContent=still.spinning?'收起小调':'放我的小调';
    refreshDeck?.();
  }
  function silence(){
    still.play('eject');
    if(embed){embed.remove();embed=null}
    localAudio.pause();privateTrack=null;
    seat(false);
  }
  function localPlay(file){
    if(localAudio.src!==file.url)localAudio.src=file.url;
    localAudio.play().catch(err=>{
      if(err.name==='AbortError'||localAudio.src!==file.url)return;
      privateTrack=null;seat(false);toast('这份音频无法播放，试试在线听');
    });
  }
  localAudio.onplaying=()=>seat(true);
  localAudio.onpause=()=>{if(!embed&&localAudio.paused&&!still.spinning)seat(false)};
  localAudio.onended=()=>{
    privateTrack=null;seat(false);
    for(let n=1;n<tracks.length;n++){
      const i=(track+n)%tracks.length,file=trackFile(i);
      if(file){track=i;localPlay(file);return}
    }
  };
  function vinyl(){
    player.show(track,tracks[track][0]);
    tray.querySelector('h2').textContent='队长的音乐世界';
    tray.querySelector('.room-kicker').textContent='YoungCaptain　·　2021';
    const status=node(tray,'div','lp-status');
    status.setAttribute('aria-live','polite');
    const slot=node(tray,'div','lp-player');
    if(embed){slot.moveBefore(embed,null);embed.hidden=false}
    const actions=node(tray,'div','room-actions lp-controls');
    action(actions,'上一首',()=>choose(track-1));
    const toggle=action(actions,'',()=>primary());
    nextTrack=()=>choose(track+1);
    action(actions,'下一首',nextTrack);
    const cloud=action(actions,'在线听',()=>choose(track,true));
    const list=node(tray,'div','lp-sequence');
    const rows=tracks.map(([title,duration],index)=>{
      const row=action(list,'',()=>choose(index));
      node(row,'span','lp-number',String(index+1).padStart(2,'0'));
      node(row,'span','lp-name',title+(index===2?'  feat. 杨豪':''));
      node(row,'span','lp-time',duration);
      return row;
    });
    const links=node(tray,'div','lp-links');
    action(links,'去窗前',()=>explore('window'));
    function link(label,url){
      const a=node(links,'a','',label+' ↗');
      a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;
    }
    link('网易云专辑','https://music.163.com/album?id=127302580');
    link('Apple Music','https://music.apple.com'+albumPath);
    const single=link('网易云单曲','');
    const hint=node(tray,'div','lp-note');
    function sync(){
      const local=trackFile(track);
      const [name,,,id]=tracks[track];
      single.href='https://music.163.com/song?id='+id;
      single.title='在网易云音乐听《'+name+'》';
      status.textContent=still.spinning?'窗边小调　·　循环播放':privateTrack?.label||String(track+1).padStart(2,'0')+' / 10　'+name;
      toggle.textContent=still.spinning?'收起小调':embed?'收起唱片':seated?'暂停':privateTrack?'继续播放':local?'本地播放':'放上唱片';
      cloud.hidden=!local||!!embed;
      if(still.spinning)hint.textContent='正在播放屋里敲出的旋律。选一首歌可以换碟。';
      else if(embed)hint.textContent='点上方「播放」试听。完整播放取决于账号和地区。';
      else if(privateTrack)hint.textContent=seated?'正在播放私人唱片。可以去窗前听风，或回到这里暂停。':'私人唱片已暂停。';
      else if(local)hint.textContent='已匹配本地音频。播放结束后会顺序播放其他已导入的曲目。';
      else hint.textContent='点曲名，再点播放器里的「播放」。也可到私人唱片架导入本地歌曲。';
      for(const [i,row] of rows.entries()){
        row.setAttribute('aria-current',String(i===track));
        row.classList.toggle('lp-local',!!trackFile(i));
      }
    }
    refreshDeck=sync;
    function choose(index,online=false){
      const i=(index+tracks.length)%tracks.length;
      if(still.active)still.revealMusic();
      if(i===track&&embed){tray.scrollTop=0;return}
      if(i===track&&seated&&!online&&!privateTrack&&!still.spinning){silence();return}
      silence();
      track=i;
      const file=trackFile(track);
      if(file&&!online){
        localPlay(file);sync();
      }else{
        const [title,,apple]=tracks[track];
        embed=document.createElement('iframe');
        embed.title='Apple Music · '+title;
        embed.allow='autoplay; encrypted-media; fullscreen';
        embed.src='https://embed.music.apple.com/cn/song/'+apple;
        slot.append(embed);
        seat(true);
      }
      list.scrollTop=Math.max(0,rows[track].offsetTop-(list.clientHeight-rows[track].offsetHeight)/2);
      tray.scrollTop=0;
    }
    primary=()=>{
      if(privateTrack){
        if(localAudio.paused)localPlay(privateTrack);
        else localAudio.pause();
      }else if(seated)silence();
      else choose(track);
    };
    cleanup=()=>{
      refreshDeck=null;
      if(embed){
        // Preserve the live player when moving between corners in the same document.
        if(room.moveBefore){room.moveBefore(embed,null);embed.hidden=true}
        else silence();
      }
      player.hide();nextTrack=null;
    };
    sync();
  }
  function capture(ctx,ratio){
    const r=painting.getBoundingClientRect();
    ctx.save();
    ctx.translate(Math.min(0,r.left)*ratio,Math.min(0,r.top)*ratio);
    ctx.scale(r.width*ratio/W,r.height*ratio/H);
    detail.capture(ctx);
    ctx.drawImage($('roomLight'),0,0,1585,992);
    motion.capture(ctx);
    for(const el of [pin,sheet,art,papers,display?.small,$('secondCup'),...prints]){
      if(!el||el.hidden)continue;
      ctx.save();
      const w=el.offsetWidth,h=el.offsetHeight;
      const m=new DOMMatrix(getComputedStyle(el).transform);
      const paper=el===art||el===sheet,x=paper?0:w/2,y=paper?0:h/2;
      ctx.translate(el.offsetLeft+x,el.offsetTop+y);
      ctx.transform(m.a,m.b,m.c,m.d,m.e,m.f);
      ctx.drawImage(el,-x,-y,w,h);
      ctx.restore();
    }
    if(screen.classList.contains('showing')){
      // Project narrow strips using the same perspective as the wall screen.
      ctx.save();ctx.translate(screen.offsetLeft,screen.offsetTop);
      const m=new DOMMatrix(getComputedStyle(screen).transform);
      for(let x=0;x<137;x+=.5){
        const d=1+m.m14*x;
        ctx.drawImage(slide,4*x,0,2,956,m.a*x/d,m.b*x/d,.5*m.a/(d*d)+.45,239/d);
      }
      ctx.restore();
    }
    if(shade.classList.contains('dim')){ctx.fillStyle='#080e2859';ctx.fillRect(0,0,W,H)}
    ctx.restore();
  }
  function leave(){
    setWindow(false);cancelAnimationFrame(frame);detail.hide();motion.stop();still.hide();touches.clear();close();silence();view=null;
  }
  function explore(id,option){
    const i=stops.findIndex(stop=>stop[0]===id);
    if(i>=0)visit(i,option);
  }
  function enter(miniature=false){
    resize();refreshWall();player.change(track,tracks[track][0]);
    // Allocate the landscape canvas before its first upload to WebGL.
    prepareScreen();
    if(!miniature)curios.home();
    still.show('overview',miniature);
    if(!miniature&&curios.fresh.length){
      curios.seen();
    }
    if(still.active){detail.hide();return}
    slide.width=548;slide.height=956;
    installModel();motion.start();
    if(!reduced){
      render(bounds(overview.s*1.065,0,0));
      travel(overview,970);
    }
  }
  refreshEasel();
  return {warm(){prepareScreen();return still.warm()},refreshEasel,get spatial(){return still.active},enter,leave,key,reset,resize,capture,captureCloseup:still.capture,refreshWall,explore,
    playRecord(file){
      silence();
      privateTrack=file;
      localPlay(file);
      refreshDeck?.();
    },
    refreshMusic(){refreshDeck?.()}};
}
