// Each branch carries one locally stored wish. Keep the text out of scene captures.
function createWishBells(T,tree,root,stopWalking,faceTree){
  const themes=[
    {id:'work',name:'事业运',title:'启程',color:0xff942e,ink:'#9b531a',note:523.25,
      prompt:'下一次出发，你想去做什么？',example:'愿我有勇气，把喜欢的事变成每天的工作。',blessing:'愿你走的每一步，都离喜欢的生活更近一点。'},
    {id:'study',name:'学业运',title:'拾光',color:0x72ccef,ink:'#256682',note:659.25,
      prompt:'想把哪一份努力，写给未来的自己？',example:'愿认真准备的作品，能在春天顺利完成。',blessing:'愿那些安静用功的夜晚，都有回音。'},
    {id:'love',name:'爱情运',title:'心动',color:0xff7898,ink:'#a83750',note:783.99,
      prompt:'想让这场雪，替你捎去哪一句话？',example:'愿下一场雪，有人和我一起看。',blessing:'愿你遇见一个人，愿意陪你慢慢走回家。'}
  ];
  const angle=.53,center=tree.position;
  const overlay=document.createElement('div');
  overlay.id='wishBells';root.append(overlay);
  const turn=action(overlay,'走到许愿铃前',faceTree);
  turn.className='wish-turn';turn.hidden=true;
  function bell(theme){
    const body=tree.getObjectByName('wish-'+theme.id);
    const pivot=body.parent,enamel=body.material;
    enamel.color.set(theme.color);
    const label=action(overlay,theme.name,()=>openBell(item));
    label.hidden=true;label.className='wish-label';
    label.style.setProperty('--tone','#'+theme.color.toString(16).padStart(6,'0'));
    const item={theme,body,pivot,enamel,label,key:'north65-wish-'+theme.id,ringAt:-9,pos:new T.Vector3()};
    try{item.value=localStorage.getItem(item.key)||''}catch{item.value=''}
    mark(item);
    return item;
  }
  function mark(item){
    item.label.classList.toggle('lit',!!item.value);
    item.label.setAttribute('aria-label',item.theme.name+(item.value?'，查看愿望':'，写下愿望'));
  }
  const bells=themes.map(bell);
  let clock=0,near=false;
  function hide(){
    near=false;turn.hidden=true;
    bells.forEach(b=>b.label.hidden=true);
  }
  function update(camera,time){
    clock=time;
    const dx=camera.position.x-center.x,dz=camera.position.z-center.z;
    const distance=Math.hypot(dx,dz);
    const close=distance<(near?6.55:6.2);
    const projection=innerHeight*camera.projectionMatrix.elements[5]*.5;
    let shown=0;
    for(const b of bells){
      const elapsed=time-b.ringAt;
      const pulse=reduced?0:Math.exp(-elapsed*2);
      b.pivot.rotation.z=.36*pulse*Math.sin(elapsed*17);
      b.enamel.emissive.set(0x310c01).lerp(b.enamel.color,pulse*.85);
      if(!close||panel.open){b.label.hidden=true;continue}
      const p=b.body.getWorldPosition(b.pos);
      const front=(p.x-center.x)*(camera.position.x-p.x)+(p.z-center.z)*(camera.position.z-p.z);
      p.applyMatrix4(camera.matrixWorldInverse);
      const depth=-p.z;
      p.applyMatrix4(camera.projectionMatrix);
      b.x=(1+p.x)*innerWidth/2;b.y=(1-p.y)*innerHeight/2;
      b.radius=b.body.scale.x*projection/Math.max(.1,depth);
      const top=b.y+b.radius+7;
      b.label.hidden=front<-.12||depth<.32||b.x<42||b.x>innerWidth-42||b.y<52||top>innerHeight-95;
      if(!b.label.hidden){
        shown++;
        b.label.style.left=b.x+'px';b.label.style.top=top+'px';
      }
    }
    turn.hidden=!close||panel.open||shown===3;
    if(close&&!near&&!panel.open)toast('听，树上有三只许愿铃。点一只，写下心愿。',3100);
    near=close;
  }
  function pick(x,y){
    if(!near||panel.open)return false;
    const b=bells.find(b=>!b.label.hidden&&Math.hypot(x-b.x,y-b.y)<Math.max(24,b.radius*1.25));
    if(!b)return false;
    openBell(b);return true;
  }

  function chime(frequency){
    try{
      const audio=new AudioContext();
      for(const [ratio,volume,decay] of [[1,.088,2.4],[2.01,.033,1.36],[2.94,.014,.78],[4.12,.009,.46]]){
        const oscillator=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
        oscillator.frequency.value=frequency*ratio;
        gain.gain.setValueAtTime(0,t);
        gain.gain.linearRampToValueAtTime(volume,t+.009);
        gain.gain.exponentialRampToValueAtTime(.0001,t+decay);
        oscillator.connect(gain).connect(audio.destination);
        oscillator.start(t);oscillator.stop(t+decay+.02);
      }
      setTimeout(()=>audio.close(),2800);
    }catch{/* Visual feedback remains available without Web Audio. */}
  }
  function openBell(b){
    stopWalking();
    const {theme}=b;
    const saved=!!b.value;
    toast('');
    panel.classList.add('wish-card');
    panel.style.setProperty('--ink',theme.ink);
    panel.addEventListener('close',()=>{
      panel.classList.remove('wish-card');panel.style.removeProperty('--ink');
    },{once:true});
    const content=$('content');
    content.innerHTML=`
      <div class="wish-kicker">✦　北纬 65°　·　雪夜许愿树　✦</div>
      <svg class="wish-emblem" viewBox="0 0 100 60" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">
        <path d="M50 13C43 0 27 6 38 14Q44 17 50 13C57 0 73 6 62 14Q56 17 50 13ZM50 14C33 14 40 33 30 42Q50 47 70 42C60 33 67 14 50 14ZM45 45a5 5 0 0 0 10 0M34 37Q50 41 66 37M15 21h10M20 16v10M75 29h10M80 24v10"/>
        <path fill="currentColor" stroke="none" d="m50 21 2 5 4 2-4 2-2 5-2-5-4-2 4-2Z"/>
      </svg>
      <h2 id="bellTitle">${theme.title}铃 · ${theme.name}</h2>
      <label for="wishText">${theme.prompt}</label>
      <textarea id="wishText" maxlength="160" rows="3" placeholder="${theme.example}"></textarea>
      <div class="wish-meta"><small role="status" id="wishStatus">仅保存在当前浏览器</small><small id="wishCount"></small></div>
      <div class="row"></div>`;
    panel.setAttribute('aria-labelledby','bellTitle');
    panel.addEventListener('close',()=>panel.removeAttribute('aria-labelledby'),{once:true});
    const field=$('wishText'),status=$('wishStatus'),row=content.lastElementChild;
    field.value=b.value;
    function save(value){
      try{
        if(value)localStorage.setItem(b.key,value);
        else localStorage.removeItem(b.key);
      }catch{status.textContent='浏览器无法保存，请先复制心愿';return}
      b.value=value;mark(b);panel.close();
      if(value){b.ringAt=clock;chime(theme.note);toast(theme.blessing,4200)}
      else toast('已取下这枚心愿。',2000);
    }
    let remove;
    if(saved)remove=action(row,'取下愿望',()=>{
      if(remove.textContent==='确认取下')save('');
      else{remove.textContent='确认取下';status.textContent='再次点击会删除这枚愿望'}
    });
    const submit=action(row,saved?'重新挂好':'挂上愿望',()=>{if(field.value.trim())save(field.value.trim())});
    submit.className='hang-wish';
    field.oninput=()=>{
      $('wishCount').textContent=field.value.length+' / 160';
      submit.disabled=!field.value.trim();
      if(remove)remove.textContent='取下愿望';
      status.textContent='仅保存在当前浏览器';
    };
    field.oninput();
    panel.showModal();
    if(!saved)field.focus();
  }
  return {update,hide,pick,get view(){
    const dist=Math.min(6.12,Math.max(4.25,1.36+2.08*innerHeight/innerWidth));
    return [center.x+dist*Math.sin(angle),center.z+dist*Math.cos(angle),-angle,.09,'点亮一只许愿铃'];
  }};
}
