(() => {
  const sky=document.createElement('dialog');
  sky.id='sky65';
  sky.setAttribute('aria-label','时宜的星图');
  document.body.append(sky);
  const skyPic=coverSource();

  const pins=Pisces65.pins;
  let n=875;
  const rnd=()=>((n=48271*n%2147483647)/2147483647);
  const stars=Array.from({length:144},()=>'<circle cx="'+rnd()*400+'" cy="'+rnd()*460+'" r="'+(.35+rnd()*.88)+'" opacity="'+(.24+rnd()*.61)+'"/>').join('');
  sky.innerHTML=`
  <div class="sk-wrap">
   <div class="sk-night">
    <div class="sk-id">65° N　/　时宜的星图　·　双鱼座</div>
    <div class="sk-map">
     <svg viewBox="0 0 400 460" preserveAspectRatio="none" aria-hidden="true">
     <g fill="#fff7de">${stars}</g>
     </svg>
     <svg class="sk-lines" aria-hidden="true"></svg>
     ${pins.map(([key,txt])=>'<button data-pin="'+key+'"><i>✦</i><span>'+txt+'</span></button>').join('')}
    </div>
    <div class="sk-caption">沿着星光，回到屋里的一个角落。</div>
   </div>
   <div class="sk-sheet" aria-live="polite"></div>
   <button class="sk-x" aria-label="合上星图" title="合上星图">×</button>
  </div>`;
  if(skyPic)sky.querySelector('.sk-night').style.backgroundImage='linear-gradient(170deg,#09172cef 5%,#132f45b5 62%,#08142499),url("'+skyPic+'")';
  const sheet=sky.querySelector('.sk-sheet');
  const map=sky.querySelector('.sk-map'),lines=map.querySelector('.sk-lines');
  function drawPisces(){
    const w=map.clientWidth,h=map.clientHeight;
    if(!w||!h)return;
    const narrow=h<230;
    const width=w*.75,height=Math.min(h*(narrow ? .65 : .72),width*1.12);
    const points=Pisces65.place(width,height);
    for(const xy of Object.values(points)){
      xy[0]+=(w-width)/2;
      xy[1]+=(h-height)/2-(narrow?6:0);
    }
    const threads=Pisces65.paths.map((path,i)=>
      '<polyline fill="none" stroke="'+(i?'#c3ddff':'#ffdfa5')+'" stroke-opacity=".42" stroke-width="1" points="'+path.map(k=>points[k].join(',')).join(' ')+'"/>');
    const dots=Object.entries(points).filter(([k])=>!pins.some(p=>p[2]===k)).map(([k,[x,y]])=>
      '<circle cx="'+x+'" cy="'+y+'" r="'+(narrow?1.55:2.15)+'" fill="#fff7e6"/>');
    lines.innerHTML=threads.join('')+dots.join('');
    for(const [id,,key] of pins){
      const b=map.querySelector('[data-pin="'+id+'"]');
      b.style.left=points[key][0]+'px';b.style.top=points[key][1]+'px';
    }
  }
  new ResizeObserver(drawPisces).observe(map);
  const pages={
   home:['时宜','写给来小屋的人','我想把一扇窗，留给还没去过的地方。','我给自己选了一个名字，叫时宜。取自「旦逢良辰，顺颂时宜」。','我喜欢一个人在这里做很久的设计。要是朋友来，就把投影打开，沙发上再挤一挤。','大一画《色彩研究》时，我把想去冰岛看的极光画在了纸上。现在，从那张画往上看，极光就在窗外。',['去窗边坐坐','@window'],['翻开书页','read']],
   read:['书页','辛波斯卡 ·《三个最奇怪的词》','假如我把「现在」写在书签上。','等你翻到这一页，我们读到的是同一个「现在」吗？','这首诗旁，我想留一页空白。以后每次重读，给那一天的自己添一句话。','页边试写 · 这段话写给小屋里的读者，并非诗歌原文。',['走到阅读角','@books'],['翻到取景笔记','lens']],
   lens:['取景','胶片相机 · 一次构图练习','如果是我，我会怎么按快门？','看川岛小鸟和滨田英明的照片，我注意到，画面里的人可以很小，天空可以留得很大。','试一次吧。把小屋挪到画面一角，给天空留出三分之二。等一会儿，等你喜欢的光走进来。','到窗边或屋外按「拍照」，再去灯串下看看。',['去户外取景','@walk'],['去看照片墙','@wall']],
   film:['放映','放映角 · 群像','我喜欢一群人凑在一起才办得成的事。','《怪奇物语》和《闪亮的西瓜》都在我的片单里。我会想，假如镜头再多留一会儿，我们会听见谁还没说完的话？','屋里的投影可以放你刚拍的照片。空着的时候，它就放这间屋子的冬天。','',['打开放映角','@film'],['回到时宜的窗边','home']],
   arc:['失语档案','研究中的作品　/　交互试作','一句话说完以后，去了哪里？','有些话，听到的时候太平常，过了很久才听懂。还有些话，有人听清了，却没在表格里给它留位置。','这里有两盏灯。一盏亮在回家的门口，一盏坏在大家每天经过的楼道。','两段故事均为虚构，未使用真实访谈。',['门口的灯 · 私人','past'],['楼道的灯 · 公共','street'],['留一页空白','silent']],
   past:['门口的灯','私人档案　/　那天夜里　23:16','「门口的灯给你留着。」','我回了一个「嗯」。进门的时候，鞋底的雪在地垫上化开了。','后来换了手机，这条消息没有跟过来。','',['去很多年以后','later'],['回到档案','arc']],
   later:['门口的灯','私人档案　/　很多年后的冬天','今晚，轮到我等人回来。','门外还没有脚步声。我站起来，把门廊的灯打开，又把那句话打进了手机。','原来那天，有个人一直在等我。','时间旅行者的附注 · 我已经想不起原句了。',['再读那一晚','past'],['去楼道看看','street'],['回到档案','arc']],
   street:['楼道的灯','公共档案　/　模拟报修','「三楼的灯又坏了。」','「我妈看不清台阶。这两个星期，她每晚下楼倒垃圾都要等我下班。能不能今天就来修？」','你值夜班。表格上只有地点、故障和数量三栏。你要怎么记？','虚构表单 · 选择一种记录方式，看看谁的经历被留下。',['按三栏登记','form'],['加一行补充','extra'],['回到档案','arc']],
   form:['登记回执','三楼　/　照明故障　/　1 盏','已登记。','这份记录可以派人去换灯泡。','可是，翻到这张表的人，能看见那两个星期的等待吗？','',['再加一行','extra'],['回听原话','street'],['回到档案','arc']],
   extra:['登记回执','三楼　/　照明故障　/　1 盏','已持续两周，有住户夜间无法独自下楼。','这一次，维修的人能看到为什么需要尽快处理。住户的名字、家庭关系和下班时间没有写进表里。','如果这是你的经历，你愿意把哪一部分留在别人的记录里？','',['看三栏版本','form'],['回听原话','street'],['留一页空白','silent']],
   silent:['留一页空白','档案里的沉默权','有些话，我想自己留着。','你可以在心里想起一句话。不用写下来，也不用告诉我。','我会给这句话留一个位置。','这里没有输入框，也不会收集你的话。',['合上这页','quiet'],['回到档案','arc']],
   quiet:['　','此页留白','','','','',['回到星图','home'],['去窗边坐坐','@window']]
  };
  function openPage(key){
    if(key[0]==='@'){
      sky.close();
      if(key==='@walk'){go('walk');return}
      if(mode!=='room')go('room');
      cabin.explore(key.slice(1));return
    }
    if(!pages[key])return;
    if(!pins.some(p=>p[0]===key)){
      show('失语档案','维修中');
      return;
    }
    if(mode==='walk')engine.rest();
    const current=pins.find(p=>p[0]===key);
    for(const b of sky.querySelectorAll('[data-pin]'))b.setAttribute('aria-pressed',b.dataset.pin===current[0]?'true':'false');
    const [title,label,line,a,b,after,...links]=pages[key];
    sheet.innerHTML='<div class="sk-meta">N° '+current[4]+'　 /　'+label+'</div><h2 tabindex="-1">'+title+'</h2><div class="sk-copy">'+(line?'<blockquote>'+line+'</blockquote>':'<div class="sk-blank">✧</div>')+(a?'<p>'+a+'</p>':'')+(b?'<p>'+b+'</p>':'')+'</div><div class="sk-end">'+(after?'<small>'+after+'</small>':'')+'<div class="sk-links"></div></div>';
    const actions=sheet.querySelector('.sk-links');
    for(const [label,dest] of links)action(actions,label,()=>openPage(dest));
    if(!sky.open){sky.showModal();drawPisces()}
    sheet.querySelector('h2').focus({preventScroll:true});
    sheet.scrollTop=sky.scrollTop=0;
  }
  sky.querySelector('.sk-x').onclick=()=>sky.close();
  for(const b of sky.querySelectorAll('[data-pin]'))b.onclick=()=>openPage(b.dataset.pin);
  sky.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();sky.close()}});
  sky.onclick=e=>{if(e.target===sky)sky.close()};
  const link=document.createElement('button');link.id='sk-nav';link.textContent='星图';link.onclick=()=>lookNorth();
  document.querySelector('header nav').prepend(link);
  window.northPages=openPage;
  window.lookNorth=function(){
    if(mode==='walk'&&engine.gazing()){engine.lower();return}
    if(mode!=='walk')go('walk');
    if(mode==='walk')engine.look();
    else openPage('home');
  };
})();
