// All physical objects are placed in the illustration's 1585 × 992 coordinate system.
function cabinMotion(room,layers,tray,node,place){
  const verbs={
    books:'翻开画册',frame:'看看这幅画',board:'钉一张便签',art:'画上几笔',
    window:'靠窗看雪',drafts:'翻翻手稿',desk:'打开电脑',wall:'取下一张照片',
    lamp:'试试灯光',pup:'摸摸小狗',film:'打开投影',model:'转转小屋',
    camera:'拍张照片',vinyl:'放一张唱片'
  };
  const tag=node(room,'div','object-tag');
  tag.setAttribute('aria-hidden','true');
  function clearTag(){tag.classList.remove('visible');delete room.dataset.hover}
  room.addEventListener('pointermove',e=>{
    const item=e.target.closest('.room-item')?.dataset.item;
    if(!item||e.buttons||e.pointerType==='touch'||room.classList.contains('closeup'))return clearTag();
    if(room.dataset.hover!==item){
      room.dataset.hover=item;
      tag.textContent=verbs[item];
      tag.classList.add('visible');
    }
    const x=e.clientX+(e.clientX>innerWidth-172?-154:16),y=e.clientY+(e.clientY>innerHeight-66?-48:18);
    tag.style.transform='translate3d('+x+'px,'+y+'px,0)';
  });
  for(const type of ['pointerdown','pointerleave','wheel'])room.addEventListener(type,clearTag,{passive:true});
  window.addEventListener('blur',clearTag);

  // The card unfolds along the line between the subject and the reading position.
  let flight;
  function cancelFold(){
    if(flight){flight.onfinish=null;flight.cancel();flight=null}
  }
  function fold(stop,opening,delay=0,goal){
    cancelFold();
    if(reduced)return;
    // Use the arrival point when crossing the room. A distant object can start
    // several screen widths off camera when the previous corner was enlarged.
    const local=goal?null:layers.getBoundingClientRect(),r=tray.getBoundingClientRect();
    const x=goal?room.clientWidth/2+goal.x+(stop[3]-792.5)*goal.s:local.left+stop[3]*local.width/1585;
    const y=goal?room.clientHeight/2+goal.y+(stop[4]-496)*goal.s:local.top+stop[4]*local.height/992;
    const dx=x-r.left-r.width/2,dy=y-r.top-r.height/2;
    const dir=dx<0?-1:1;
    const bent='translate('+dx*.49+'px,'+dy*.55+'px) rotate('+dir*9+'deg) scale(.38) rotateX(26deg)';
    const frames=[
      {opacity:0,transform:bent},
      {opacity:1,transform:'translate(0,-3px) rotate('+(-dir*.7)+'deg) scale(1.008)',offset:.77},
      {opacity:1,transform:'none'}
    ];
    flight=tray.animate(frames,{duration:opening?475:280,delay,fill:'backwards',
      direction:opening?'normal':'reverse',easing:opening?'cubic-bezier(.19,.64,.25,1)':'ease-in-out'});
    if(!opening)flight.onfinish=()=>{tray.hidden=true;tray.replaceChildren()};
  }
  function focus(stop,delay,goal){
    clearTag();
    room.dataset.subject=stop[0];
    fold(stop,true,delay,goal);
  }
  function dismiss(stop,animated){
    clearTag();
    delete room.dataset.subject;
    cancelFold();
    if(stop&&animated&&!reduced)fold(stop,false);
    else{tray.hidden=true;tray.replaceChildren()}
  }

  // Snow in three depth planes behind the mullions, easel, desk lamp and screen.
  const glass=place(node(layers,'canvas','winter-glass'),394,128,790,350);
  glass.width=790;glass.height=350;
  const c=glass.getContext('2d');
  c.translate(-394,-128);
  c.clip(new Path2D(
    'M414 269L573 209V269Z M592 202L794 133V269H592Z M811 134L1006 204V269H811Z M1024 211L1170 269H1024Z '+
    'M398 285H573V371H446L438 325H430L435 371H398Z M592 285H794V371H592Z M811 285H1006V371H811Z M1024 285H1177V371H1024Z '+
    'M398 381H574V443L514 441L500 411L454 416L444 381Z M398 381H435L439 415L402 419L403 474H398Z '+
    'M592 381H794V412H759V474H698L687 419L669 438L651 474H617L610 448L592 445Z M811 381H1005V470H917V453H889V471H876V414H811Z M1024 381H1177V457L1122 460L1100 474H1024Z'
  ));
  const flakes=Array.from({length:137},(_,i)=>{
    const d=.36+(i%3)*.32;
    return {x:Math.random()*830,y:Math.random()*350,phase:i*4.3,r:d*(.68+Math.random()*.8),speed:11+d*21+Math.random()*8};
  });
  let frame,last=-100,clock=0;
  function draw(now){
    frame=requestAnimationFrame(draw);
    if(now-last<42)return;
    const dt=Math.min(.12,(now-last)/1000);
    last=now;
    if(room.classList.contains('has-still')||document.querySelector('dialog[open]'))return;
    const rect=glass.getBoundingClientRect();
    if(rect.bottom<0||rect.right<0||rect.left>innerWidth||rect.top>innerHeight)return;
    clock+=dt;
    c.clearRect(394,128,790,350);
    if(document.body.dataset.light==='night'){
      // A travelling highlight follows the painted folds, with a fainter reflection.
      const x=773+225*Math.sin(clock*.24),y=248+12*Math.sin(clock*.43);
      const glow=c.createRadialGradient(x,y,2,x,y,133);
      glow.addColorStop(0,'#62ffd845');glow.addColorStop(1,'#36cbff00');
      c.fillStyle=glow;c.fillRect(394,128,790,188);
      c.fillStyle='#b5ffed';
      for(let i=0;i<24;i++){
        c.globalAlpha=.045+.06*Math.sin(clock*1.7+i)**2;
        c.fillRect(x+Math.sin(clock+i*8)*34,385+i*2.5,8+Math.cos(clock*2+i*2)*7,.85);
      }
    }
    c.fillStyle='#fffefa';
    for(const f of flakes){
      const x=376+(f.x+clock*f.speed*.24+Math.sin(clock*.7+f.phase)*8)%830;
      const y=128+(f.y+clock*f.speed)%350;
      c.globalAlpha=.33+f.r*.25+.12*Math.cos(clock*1.5+f.phase);
      c.beginPath();c.arc(x,y,f.r,0,Math.PI*2);c.fill();
    }
    c.globalAlpha=1;
  }
  const steam=place(node(layers,'div','cabin-steam'),719,451,22,42);
  for(let i=0;i<3;i++)node(steam,'i','');
  place(node(layers,'div','bulb-glow'),1080,417,128,128);
  const monitor=place(node(layers,'div','screen-awake'),763,416,108,60);
  node(monitor,'span','','65° N');
  node(monitor,'small','','S T U D I O');
  return {focus,dismiss,clearTag,
    start(){if(!reduced){cancelAnimationFrame(frame);frame=requestAnimationFrame(draw)}},
    stop(){cancelAnimationFrame(frame);clearTag()},
    capture(ctx){ctx.drawImage(glass,394,128)}
  };
}

// A 12-inch record, its illustrated sleeve and the platter share a single pivot.
function cabinTurntable(layers,node,place,toggle){
  const disc=place(node(layers,'button','listening-disc'),258,778,106,106);
  const grooves=node(disc,'span','grooves');
  node(grooves,'i','');
  const jacket=place(node(layers,'button','listening-cover'),219,645,116,116);
  const art=node(jacket,'canvas','');
  art.width=art.height=800;
  const ctx=art.getContext('2d');
  let home,out,scale=1;
  function fit(k){
    scale=k;
    place(jacket,311-92*k,831-186*k,116*k,116*k);
    home='translate('+33*k+'px,'+(-132*k)+'px) rotate(-5deg) scale('+k+')';
    out='translate('+95*k+'px,'+(-130*k)+'px) rotate(9deg) scale('+k+')';
    if(!playing)disc.style.transform=home;
  }
  const deck='translate(0px,0px) rotateX(69deg) scale(.65)';
  let playing=false,open=false,drag=null,animation,side=-1;

  // Apple Music album 1567181266. Both views use the same square sleeve.
  const artwork=new Image();
  artwork.onload=()=>{
    ctx.drawImage(artwork,0,0,art.width,art.height);
    art.dispatchEvent(new Event('artworkready'));
  };
  artwork.src='work-scenery2.webp';
  function drawCover(n){
    if(n===side)return;
    side=n;
    grooves.style.setProperty('--label',n<5?'#df846b':'#78b4bc');
    if(open&&!reduced)art.animate([{transform:'rotateY(72deg)',opacity:.4},{transform:'none',opacity:1}],320);
  }
  function update(){
    disc.classList.toggle('spinning',playing);
    disc.style.transform=playing?deck:home;
    disc.hidden=!playing&&!open;
    disc.disabled=!open;
    jacket.disabled=!open;
    jacket.classList.toggle('is-out',open);
    for(const el of [disc,jacket])el.setAttribute('aria-label',playing?'收回唱片':'抽出唱片');
  }
  function setPlaying(on){
    const from=animation?.playState==='running'?getComputedStyle(disc).transform:disc.style.transform;
    const moved=drag?.moved;
    animation?.cancel();drag=null;
    const changed=on!==playing;
    playing=on;update();
    if(!changed||!open||reduced)return;
    // Slide clear of the sleeve before tilting down to the actual platter.
    let frames=[{transform:home},{transform:out,offset:.39},
      {transform:'translate('+50*scale+'px,'+(-58*scale)+'px) rotateX(48deg) scale('+((scale+.65)/2)+')',offset:.73},{transform:deck}];
    if(!on)frames.reverse().forEach(f=>{if(f.offset)f.offset=1-f.offset});
    if(moved&&on)frames=[{transform:from},{transform:deck}];
    frames[0].transform=from;
    animation=disc.animate(frames,{duration:moved?380:790,easing:'cubic-bezier(.3,.04,.2,1)'});
  }
  jacket.onclick=toggle;
  // Pull the exposed rim in either direction. A tap is equivalent on touch and keyboard.
  disc.onpointerdown=e=>{
    if(e.button!==0||drag)return;
    disc.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,id:e.pointerId,s:layers.getBoundingClientRect().width/1585};
  };
  disc.onpointermove=e=>{
    if(drag?.id!==e.pointerId||playing||reduced)return;
    const dx=Math.min(80,Math.max(-40,(e.clientX-drag.x)/drag.s/scale));
    const dy=Math.min(132,Math.max(-12,(e.clientY-drag.y)/drag.s/scale));
    if(Math.hypot(dx,dy)<3&&!drag.moved)return;
    drag.moved=true;
    animation?.cancel();
    const t=Math.max(0,dy/132);
    disc.style.transform='translate('+(33+dx+32*Math.sin(t*Math.PI))*scale+'px,'+(-132+dy)*scale+'px) rotateX('+(t*69)+'deg) scale('+(scale+t*(.65-scale))+')';
  };
  disc.onpointerup=e=>{if(drag?.id===e.pointerId)toggle()};
  disc.onlostpointercapture=()=>{if(drag){drag=null;update()}};
  disc.onclick=e=>{if(!e.detail)toggle()};
  fit(1);update();
  return {
    art,
    fit,
    show(n,title){
      drawCover(n,title);open=true;update();
      if(!playing&&!reduced)animation=disc.animate([
        {opacity:0,translate:'-35px 122px',scale:.48},{opacity:1,translate:'none',scale:1}
      ],{duration:640,delay:180,fill:'backwards',easing:'cubic-bezier(.17,.82,.29,1.08)'});
    },
    change:drawCover,
    hide(){open=false;animation?.cancel();drag=null;update()},
    setPlaying
  };
}

// The eight little prints are local views until replaced by real album photos.
function cabinPrints(layers,node,place,onPaint,projectedRect){
  const slots=[[1218,336,14],[1251,345,10],[1289,352,3],[1328,352,-8],[1216,398,14],[1252,409,12],[1289,417,3],[1329,416,-6]];
  const views=[
    ['山坡上的家','走到山脚，先看见了亮着的那扇窗。',.77,.56,.71],
    ['冬夜来信','绿光越过山脊的时候，屋里很安静。',.63,.19,.42],
    ['临窗的书桌','天黑得早。再画一会儿，就去烧水。',.49,.39,.49,true],
    ['远山','隔着海湾，雪线一直延伸到天边。',.94,.33,.55],
    ['阅读角','椅子上的毯子还留着一点暖意。',.23,.57,.42,true],
    ['沿途的灯','一盏灯，再一盏。脚印一直通到家。',.64,.86,.33],
    ['小狗的梦','它跑了一下午，睡着以后爪子还在动。',.62,.726,.24,true],
    ['归航','对岸的灯亮了，水里就多了一排星星。',.13,.71,.32]
  ];
  const landscape=new Image(),interior=layers.parentNode.querySelector('img');
  const prints=slots.map(([x,y,deg])=>{
    const el=place(node(layers,'canvas','room-print'),x-16,y-20,32,40);
    el.width=208;el.height=240;el.style.transform='rotate('+deg+'deg)';
    return el;
  });
  const dialog=node(document.body,'dialog','held-print');
  dialog.setAttribute('aria-label','灯串下的照片');
  const mount=node(dialog,'div','print-mount');
  const card=node(mount,'button','print-card');
  const front=node(card,'span','print-front'),image=node(front,'canvas','');
  const caption=node(front,'span','print-caption');
  const back=node(card,'span','print-back');
  const placeName=node(back,'strong',''),date=node(back,'small',''),story=node(back,'span','');
  node(back,'i','','65° N');
  const controls=node(dialog,'div','print-controls');
  action(controls,'上一张',()=>step(-1));
  const flip=action(controls,'翻到背面',turn);
  action(controls,'下一张',()=>step(1));
  const writeBack=action(controls,'写在背面',()=>{const p=entries[index].photo;dialog.close();house.edit(p)});
  const edit=action(controls,'去相册',()=>{dialog.close();album(index)});
  action(controls,'挂回去',putBack);
  let entries=[],index=0,flight,closing=false,from;
  image.width=image.height=1100;
  function paint(canvas,i,thumb){
    const {source,photo}=entries[i],c=canvas.getContext('2d');
    const w=source.naturalWidth,h=source.naturalHeight;
    c.fillStyle=thumb?'#f3deba':'#202524';c.fillRect(0,0,canvas.width,canvas.height);
    if(!w||!h)return;
    if(photo&&!thumb){
      const s=canvas.width/Math.max(w,h);
      c.drawImage(source,(canvas.width-w*s)/2,(canvas.height-h*s)/2,w*s,h*s);
      return;
    }
    const [,,x,y,z]=photo?['','',.5,.5,1]:views[i];
    const size=Math.min(w,h)*z;
    const sx=Math.min(w-size,Math.max(0,w*x-size/2)),sy=Math.min(h-size,Math.max(0,h*y-size/2));
    if(thumb)c.drawImage(source,sx,sy,size,size,10,10,188,188);
    else c.drawImage(source,sx,sy,size,size,0,0,canvas.width,canvas.height);
  }
  function refresh(fresh=false){
    const photos=house.reel();
    if(!landscape.src)landscape.src=coverSource();
    prints.forEach((el,i)=>{
      const photo=photos[i],title=photo?(photo.place||'小屋快照'):views[i][0];
      if(entries[i]&&entries[i].photo===photo&&entries[i].source.naturalWidth&&entries[i].title===title)return;
      const source=photo?new Image():views[i][5]?interior:landscape;
      entries[i]={source,photo,title};
      if(photo)source.src=photo.url;
      function ready(){
        if(entries[i].source!==source)return;
        paint(el,i,true);onPaint?.();
        el.setAttribute('aria-label','取下照片 · '+title);
        if(fresh&&!i&&!reduced&&!layers.closest('[hidden]'))develop(el);
        if(dialog.open&&index===i)paint(image,i,false);
      }
      if(source.complete)ready();else source.addEventListener('load',ready,{once:true});
    });
  }
  function develop(el){
    const r=projectedRect?.(prints.indexOf(el))||el.getBoundingClientRect();
    const visible=r.left<innerWidth&&r.top<innerHeight&&r.right>0&&r.bottom>0;
    const copy=node(layers.closest('#room'),'canvas','fresh-print');
    copy.width=208;copy.height=240;
    copy.getContext('2d').drawImage(el,0,0);
    const x=visible?r.left+r.width/2-innerWidth/2:innerWidth*.35;
    const y=visible?r.top+r.height/2-innerHeight/2:-innerHeight*.43;
    const a=copy.animate([
      {opacity:0,transform:'translateY(50px) rotate(-10deg) scale(.5)'},
      {opacity:1,transform:'rotate(-5deg)',offset:.25},
      {opacity:1,transform:'rotate(3deg)',offset:.53},
      {opacity:visible?1:0,transform:'translate('+x+'px,'+y+'px) rotate(14deg) scale('+(visible?r.width/190:.14)+')'}
    ],{duration:1240,easing:'ease-in-out'});
    a.onfinish=a.oncancel=()=>copy.remove();
  }
  function face(reverse){
    card.classList.toggle('reversed',reverse);
    front.setAttribute('aria-hidden',String(reverse));back.setAttribute('aria-hidden',String(!reverse));
    flip.textContent=reverse?'翻回正面':'翻到背面';
    card.title=flip.textContent;
  }
  function turn(){face(!card.classList.contains('reversed'))}
  function display(){
    const {photo,title}=entries[index];
    face(false);
    caption.textContent=placeName.textContent=photo?.place||title;
    story.scrollTop=0;
    date.textContent=photo?.date||('北纬 65°　/　0'+(index+1));
    story.textContent=photo?[photo.mood,photo.story].filter(Boolean).join('\n')||'点「写在背面」，留一句话吧。':views[index][1];
    writeBack.hidden=edit.hidden=!photo;
    paint(image,index,false);
    prints.forEach((p,i)=>p.classList.toggle('unhooked',i===index));
  }
  function step(d){
    if(closing)return;
    index=(index+8+d)%8;display();
    if(!reduced)mount.animate([{opacity:0,transform:'translateX('+d*75+'px) rotate('+d*5+'deg)'},{opacity:1,transform:'none'}],310);
  }
  function lift(reverse){
    flight?.cancel();
    const src=projectedRect?.(index)||prints[index].getBoundingClientRect(),dest=mount.getBoundingClientRect();
    const x=src.left+src.width*.5-dest.left-dest.width*.5,y=src.top+src.height*.5-dest.top-dest.height*.5;
    const atWall='translate('+x+'px,'+y+'px) rotate('+slots[index][2]+'deg) scale('+src.width/dest.width+')';
    flight=mount.animate([{transform:atWall},{transform:'translateY(-5px) rotate(-3deg) scale(1.01)',offset:.78},{transform:'none'}],
      {direction:reverse?'reverse':'normal',duration:reverse?385:560,easing:reverse?'ease-in-out':'cubic-bezier(.18,.68,.26,1)'});
    if(reverse)flight.onfinish=()=>dialog.close();
  }
  function pick(i){
    index=i;closing=false;display();
    dialog.showModal();
    if(!reduced)lift(false);
  }
  function putBack(){
    if(closing)return;
    closing=true;
    if(reduced)return dialog.close();
    face(false);lift(true);
  }
  let swiped=false;
  card.onclick=e=>{if(!swiped||!e.detail)turn()};
  card.onpointerdown=e=>{
    swiped=false;from=e.clientX;
    if(e.target!==story)card.setPointerCapture(e.pointerId);
  };
  card.onpointerup=e=>{
    if(Math.abs(e.clientX-from)<42)return;
    swiped=true;
    step(e.clientX<from?1:-1);
  };
  dialog.addEventListener('keydown',e=>{
    e.stopPropagation();
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
  });
  dialog.oncancel=e=>{e.preventDefault();putBack()};
  dialog.onclick=e=>{if(e.target===dialog)putBack()};
  dialog.onclose=()=>{flight?.cancel();prints.forEach(el=>el.classList.remove('unhooked'))};
  function hang(active){
    prints.forEach((el,i)=>{
      el.classList.toggle('pick-print',active);
      if(active){
        el.tabIndex=0;el.setAttribute('role','button');
        el.onclick=()=>pick(i);
        el.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();pick(i)}};
        if(!reduced)el.animate([{rotate:'0deg'},{rotate:'-9deg'},{rotate:'5deg'},{rotate:'-2deg'},{rotate:'0deg'}],
          {duration:960,delay:310+i*57,easing:'ease-in-out'});
      }else{
        el.removeAttribute('role');el.removeAttribute('tabindex');el.onclick=el.onkeydown=null;
      }
    });
  }
  return {prints,refresh,pick,hang};
}
