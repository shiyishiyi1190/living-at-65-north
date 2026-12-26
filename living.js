// The folio lives entirely in this browser. Never put visitor text into HTML.
const house=(()=>{
  const q=document.createElement('dialog');
  q.id='folio';q.setAttribute('aria-labelledby','leafTitle');document.body.append(q);
  const key='north65.v2.';
  const read=(id,fallback)=>{try{return JSON.parse(localStorage.getItem(key+id))??fallback}catch{return fallback}};
  const write=(id,data)=>{try{localStorage.setItem(key+id,JSON.stringify(data));return true}catch{status('浏览器未能保存，请先复制留存。');return false}};
  const day=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  function node(p,t,text,cl){const e=document.createElement(t);if(cl)e.className=cl;if(text!=null)e.textContent=text;p.append(e);return e}
  function status(t){if(q.open)q.querySelector('.notice').textContent=t;else toast(t)}
  let body,links,aside;const nightPicture=coverSource();
  const btn=(title,fn,parent=links)=>action(parent,title,fn);
  const paragraph=t=>node(body,'p',t);
  const note=t=>node(body,'small',t);
  function field(label,type='text',v='',max=200){
    const l=node(body,'label',label),el=node(l,type==='textarea'?'textarea':'input');
    if(type!=='textarea')el.type=type;
    el.value=v;el.maxLength=max;return el;
  }
  function outside(fn){q.close();fn()}
  function corner(id){outside(()=>{if(mode!=='room')go('room');cabin.explore(id)})}
  function leaf(mark,title,caption='',picture='',kind=''){
    q.querySelectorAll('video,audio').forEach(m=>m.pause());
    q.className=kind;
    q.innerHTML='<div class="folio-wrap"><aside><div class="folio-mark">65° N　 ·　 时宜</div><div class="folio-quote"></div></aside><article><div class="folio-mark"></div><h2 id="leafTitle" tabindex="-1"></h2><div class="pages"></div><div class="notice" role="status"></div><div class="leaflinks"></div></article><button class="leafclose" aria-label="合上书页">×</button></div>';
    aside=q.querySelector('aside');aside.style.backgroundImage='linear-gradient(180deg,#05172c65,transparent 40%,#061527d1),url("'+(picture||nightPicture)+'")';
    if(!picture)aside.style.backgroundPosition='74% center';
    q.querySelector('.folio-quote').textContent=caption;
    q.querySelector('article .folio-mark').textContent=mark;
    $('leafTitle').textContent=title;
    body=q.querySelector('.pages');links=q.querySelector('.leaflinks');
    q.querySelector('.leafclose').onclick=()=>q.close();
    if(!q.open){if(mode==='walk')engine.rest();q.showModal()}
    q.scrollTop=0;$('leafTitle').focus({preventScroll:true});
  }
  q.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();q.close()}});
  q.addEventListener('close',()=>{if(!q.open){q.querySelectorAll('video,audio').forEach(m=>m.pause());q.replaceChildren()}});
  q.onclick=e=>{if(e.target===q)q.close()};
  function about(){
    leaf('01　/　写给来访的你','嗨，时光旅行者','我还没去过冰岛，\n却已经在那里有了一个家。','','letter');
    ['你推门进来的这一刻，也许正好是我画完一幅画的午后，或是我写下这封信的深夜。',
     '我常常想象，如果有一天能够完全按照自己的意愿生活，我会住在哪里？',
     '也许是在北纬65度的一座小屋里。窗外是漫长的冬季、沉默的山脉和偶尔出现的极光。屋内有我喜欢的音乐、读过的书、拍下的照片，以及那些尚未完成的创作。',
     '我将现实中零散的记忆、审美偏好、生活经验与对未来的想象，安放在这个虚拟空间之中。',
     '每一件物品都是我的一部分，每一个角落都留下了我存在的痕迹。',
     '它会随着我的成长不断变化，容纳过去的我、现在的我，以及我想成为的那个人。',
     '如果你想认识我，欢迎来这里坐坐。'].forEach(paragraph);
    node(body,'div','时宜','signature');
    btn('认识时宜',identity);btn('翻开时间簿',timeline);btn('进入小屋',()=>outside(()=>go('room')));
  }
  function identity(){
    leaf('02　/　关于我','你好，我是时宜。','旦逢良辰，顺颂时宜。',painting.querySelector('img').src,'letter');
    paragraph('时宜，是我给自己选的名字。');
    paragraph('我是双鱼座，也是个 INFJ 理想主义者。我很享受独处，也喜欢和朋友窝在一起看电影、打游戏。要是有整整一天的空闲，我还想带上相机，开车去远一点的地方。');
    paragraph('我喜欢北方的山和海。眼下还不能搬去那里生活，就先把我喜欢的东西，一件一件搬进这间屋子。');
    paragraph('有时候我还是个时间旅行者。去过的地方再远，回来的时候，我总会认出这扇亮着灯的窗。');
    btn('翻开时间簿',timeline);btn('我的作品',()=>work());btn('关于这个家',about);
  }
  const post=timePost({leaf,btn,node,field,note,paragraph,outside,mail,timeline,pages:()=>body});
  function timeline(){
    leaf('03　/　时间旅行者','四个时间里的我','推开同一扇门，\n可以回到不同的日子。');
    post.entry();
    const items=[['PAST','曾经的我','照片墙与早期手稿',past],['PRESENT','此刻的我','书桌上正在进行的事',()=>work(0)],['FUTURE','理想中的我','一封来自 2035 年的信',future],['PARALLEL','另一种人生','放映角里的四种假如',()=>parallel(0)]];
    for(const [tag,name,desc,fn] of items){
      const b=btn('',fn,body);b.className='era';node(b,'small',tag);node(b,'b',name);node(b,'span',desc);node(b,'i','↗');
    }
    btn('去红邮箱',post.walk);btn('窗边画架',()=>corner('art'));btn('关于这个家',about);btn('来客簿',guest);
  }
  function past(){
    leaf('PAST　/　曾经的我','留下来的东西','每次回来，\n都有一件东西和上次不同。','bronze.png');
    paragraph('从《寻纹》里的商周纹饰，到《失语档案》（维修中）里一句没被记下的话，我在意的东西也在变。');
    paragraph('有些东西留下了图样，有些只剩下某个人的记忆。照片墙上，给这两种记忆都留了位置。');
    btn('灯串照片墙',()=>corner('wall'));btn('翻看《寻纹》',()=>work(2));btn('创作日记',diary);btn('时间簿',timeline);
  }
  function future(){
    leaf('FUTURE　/　虚构来信','2035 年 12 月 14 日','冰岛　·　北纬 65°',painting.querySelector('img').src,'letter');
    paragraph('你好，2026 年的我。');
    paragraph('今天搬进新家的时候，我突然想起，你曾经在大学的一个冬天，用电脑把这里提前建造了出来。你当时画的那扇窗，比现实中的还要大一点。');
    paragraph('第一箱拆出来的是唱片。第二箱里，两只杯子用旧毛衣裹着。朋友说下周过来，我把那只蓝的放到了最顺手的一层。');
    paragraph('外面天黑得很早。我打开台灯，想让你在很远的地方，也能认出这间屋子。');
    node(body,'div','九年后的时宜','signature');
    btn('给未来写信',compose);btn('红邮箱',mail);btn('时间簿',timeline);
  }
  function syncSeal(){
    document.body.classList.toggle('mail-sealed',read('letters',[]).some(letter=>letter.date>day()));
  }
  syncSeal();
  function compose(){
    leaf('FUTURE　/　红邮箱','给未来的我','寄存在这台设备，\n等约好的日子再拆开。');
    const d=field('希望哪天读到？','date',day(new Date(Date.now()+86400000)));d.min=day();
    const text=field('想说的话','textarea','',1500);text.rows=6;
    note('信只保存在当前浏览器。到期后回到这里拆信，不会自动发送。清除网站数据可能会丢失信件。');
    btn('封好这封信',()=>{
      if(!d.value||d.value<day()||!text.value.trim())return status('请选今天或以后的日期，并写下想说的话。');
      if(write('letters',[{posted:day(),date:d.value,text:text.value.trim()},...read('letters',[])])){
        syncSeal();
        leaf('POST　/　私人信件','信已投入红邮箱','写给 '+d.value+' 的自己。');
        const scene=node(body,'div',null,'sealed-letter');
        scene.setAttribute('aria-hidden','true');
        node(scene,'span');
        paragraph('约好在 '+d.value+' 拆信。请用这台设备上的同一浏览器，回小屋的红邮箱查看。');
        note('信件只存在当前浏览器，不会发送到外部。清除网站数据会丢失信件。');
        btn('去看红邮箱',post.walk);btn('返回邮箱',mail);
      }
    });btn('返回邮箱',mail)
  }
  function mail(){
    syncSeal();
    leaf('POST　/　红邮箱','来信与明信片','这里可以收到未来的回音。');
    post.entry();
    btn('2035.12.14　来自未来的我　·　虚构来信',future,body).className='mailrow';
    const list=read('letters',[]);
    list.forEach((l,i)=>{
      const b=btn(l.date+'　'+(l.date<=day()?'可以拆信':'等待开启')+'　·　'+l.posted+' 写下',()=>{
        if(l.date>day())return status('到 '+l.date+' 再来吧。');
        leaf('寄出于 '+l.posted,'致 '+l.date+' 的我');paragraph(l.text);btn('返回邮箱',mail);btn('再写一封',compose);
      },body);b.className='mailrow'
    });
    note('私人信件按真实日期开启，仅保存在当前浏览器。时光信箱是独立的虚构故事。');
    btn('给未来写信',compose);btn('雪夜明信片',()=>outside(postcard));btn('时间簿',timeline);
  }
  function guest(){
    leaf('VISITORS　/　毛毡板','来客簿','蓝色那只杯子留给你。\n一个人待着很好，你来，我也很高兴。');
    const name=field('怎么称呼你？','text','',22),text=field('留给这间小屋的一句话','textarea','',180);
    note('这是一本本地来客簿。只有使用本浏览器的人能看见。');
    const list=read('guests',[]);
    btn('写进来客簿',()=>{if(!text.value.trim())return status('先写下一句话吧。');if(write('guests',[{name:name.value.trim()||'无名来客',text:text.value.trim(),when:day()},...list]))guest()});
    for(const [i,item] of list.entries()){
      const line=node(body,'div',null,'visit-note');node(line,'small',item.when+'　'+item.name);node(line,'p',item.text);
      btn('取下',()=>{if(confirm('取下这条留言？')&&write('guests',list.filter((_,j)=>i!==j)))guest()},line)
    }
    btn('去许愿树',()=>outside(()=>{go('walk');if(mode==='walk')engine.visit('wishes')}));
  }
  const teamCredit='上好佳团队 · 时宜、谢佳妮、王佳悦';
  const works=[
    ['住在北纬65度 · Living at 65° North','个人作品　/　交互叙事','一座可以走进去的家','', '我把个人网站做成了一个能散步、拍照和翻信的空间。双鱼座的五颗星，和书桌、相机、放映角共用同一批故事。','我负责空间与交互设计、素材取舍和自述。AI 辅助构图、编程和文稿整理，Three.js 实现户外漫游。'],
    ['失语档案','个人研究　/　维修中','维修中','', '互动档案暂时关闭。',''],
    ['寻纹','团队作品　/　UI交互设计','从一条纹饰走进一段时间。','bronze.png','从商、西周、春秋到战国，我们按时代组织青铜纹样。访客从器物进入纹样的局部，再试着把细节拼回去。',teamCredit+'。图像取自团队汇报中的时代选择界面。'],
    ['草野寻踪','团队作品　/　UE5 探索游戏','脚步慢下来，才看得见草木。','herbcover.png','跟着背着药篓的角色走进山野，寻找草药，收进图鉴，再拿起来转一转。环境探索与本草知识在同一个动作里相遇。',teamCredit+'。封面为游戏主菜单，实机片段节选自团队游玩全流程。'],
    ['声息与羁绊','团队作品　/　互动算法艺术','握住，分开，再靠近。','hands.png','心率和环境响度会怎样改变一双手的形状？Arduino 将信号传到 TouchDesigner，粒子的聚散让亲密、冲突与和解有了可以看见的节奏。',teamCredit+'。手部素材与团队演示短片。'],
    ['天外来客','团队作品　/　引擎技术','一段关于未知来客的影像。','visitor.jpg','从场景、角色到音频和蓝图逻辑，这个项目在引擎里把分开的设计连成了一次完整的演示。',teamCredit+'。团队作品封面。'],
    ['天津和平女神像：战火与重生','团队作品　/　三维科普','从分镜开始讲一个城市故事。','story.jpg','用一条时间线串起雕像的建立、损毁与重生。分镜纸上的箭头和画框，是把文字脚本变成镜头的第一步。',teamCredit+'。图为团队项目的分镜设计。']
  ];
  function media(src,title,video=false){
    const m=node(body,video?'video':'img',null,'work-media');m.src=src;
    if(video){m.controls=true;m.playsInline=true;m.preload='metadata'}
    else{m.alt=title;const b=document.createElement('button');b.className='expand-work';b.title='放大或收起画面';m.replaceWith(b);b.append(m);b.onclick=()=>q.classList.toggle('wide-art')}
    return m
  }
  const pulse='pulse.mp4';
  function work(i){
    outside(()=>{
      if(i===1)show('失语档案','维修中');
      else if(i===0)openJournal(works[0][0]);
      else openDesktop(i==null?'all':works[i][0]);
    });
  }
  function diary(){
    leaf('STUDIO　/　创作日记','窗，一稿一稿地变大','一间小屋的制作记录',painting.querySelector('img').src);
    paragraph('我先想清楚窗要多大，后来又觉得，电脑旁边得有一只音箱。第九稿留下了全景窗，第十稿才把音箱放到了右边。');
    paragraph('AI 帮我探索构图和写交互代码。我决定画面里留下什么，再用 Three.js、HTML 和 JavaScript，把画里的物件做成可以靠近的入口。');
    paragraph('手稿最初一靠近就被放得很大，字和线反而糊了。后来把自动推进的距离缩短，再给想细看的人单独做了放大页。');
    note('桌上展示的是回顾修改过程的重绘稿。早期图像模型版本未留存。');
    btn('看三稿对照',()=>outside(()=>openStudies('study')));btn('看桌上手稿',()=>corner('drafts'));btn('创作手记',()=>work(0));
  }
  function shelf(){cabin.explore('books')}
  const lives=[
    ['摄影师','小镇还没醒。我把三脚架放在路边，给天空留出三分之二的画面，等远处第一扇窗亮起来。','', '去峡湾取景','sky'],
    ['独立游戏开发者','今天只改了一个小细节。雪地上，跟在脚边的那串小脚印，终于能绕过我的脚印了。','herbs.jpg','去找小狗','pup'],
    ['旅行者','沿海岸开到路的尽头，我把车停在灯塔下。没有下一站的安排，今晚就听一会儿海。','','走到海角','beacon'],
    ['建筑设计师','图纸的一角写着「留给朋友」。是第二把椅子，也是两个人并肩坐在窗前的宽度。','', '看看模型','model']
  ];
  function parallel(i=0){
    const [name,t,src,label,id]=lives[i];
    leaf('PARALLEL　/　虚构分镜　0'+(i+1)+' · 04','假如我是'+name,'同一个人，走了另一条路。',src,'parallel');
    media(src||[coverSource(),null,coverSource(),painting.querySelector('img').src][i],name);
    paragraph(t);note(i===1?'配图取自团队项目《草野寻踪》。':'想象中的一天 · 小屋场景习作');
    btn('下一种人生',()=>parallel((i+1)%4));
    btn(label,()=>['model','pup'].includes(id)?corner(id):outside(()=>{go('walk');if(mode==='walk')engine.visit(id)}));
    btn('时间簿',timeline);
  }
  function dream(){
    leaf('NIGHT　/　睡前一页','小狗梦见海了吗？','一则虚构的睡前故事。',painting.querySelector('img').src,'letter');
    paragraph('今晚它睡着以后，爪子还在轻轻地跑。我猜它跑过了小镇，跑过那座亮着灯的红房子，一直跑到雪原的尽头。');
    paragraph('那里有一片不会结冰的海。梦里的我已经在海边等它。');
    btn('去摸摸它',()=>corner('pup'));btn('梦见另一种人生',()=>parallel(0))
  }
  // Files are copied to origin-local IndexedDB. Object URLs stay out of localStorage.
  let files=[],db;
  const open=new Promise(resolve=>{
    try{
      const r=indexedDB.open('north65-attic',1);
      r.onupgradeneeded=()=>r.result.createObjectStore('items',{keyPath:'id'});
      r.onerror=r.onblocked=()=>resolve(false);
      r.onsuccess=()=>{db=r.result;const get=db.transaction('items').objectStore('items').getAll();
        get.onerror=()=>resolve(false);get.onsuccess=()=>{
          files=get.result.map(v=>({...v,url:URL.createObjectURL(v.blob)})).sort((a,b)=>b.at-a.at);
          if(mode==='room'){cabin.refreshWall();cabin.refreshMusic()}resolve(true)
        }}
    }catch{resolve(false)}
  });
  async function persist(item,remove=false){
    if(!await open||!db)return false;
    return new Promise(resolve=>{
      try{
        const tx=db.transaction('items','readwrite'),t=tx.objectStore('items');
        tx.oncomplete=()=>resolve(true);tx.onerror=tx.onabort=()=>resolve(false);
        if(remove)t.delete(item.id);else{const {url,...stored}=item;t.put(stored)}
      }catch{resolve(false)}
    });
  }
  const reel=()=>[...files.filter(p=>p.kind==='photo'),...photos].sort((a,b)=>(b.at||0)-(a.at||0));
  async function saveSnap(p){
    try{localStorage.n65=JSON.stringify(photos);return true}catch{return false}
  }
  function importFile(kind){
    const f=document.createElement('input');f.type='file';f.accept=kind==='photo'?'image/jpeg,image/png,image/webp':'audio/*';
    f.multiple=kind==='audio';
    f.onchange=async()=>{
      const blob=f.files[0];if(!blob)return;
      if(kind==='audio'){
        let failed=0,temporary=0;
        const probe=document.createElement('audio');
        for(const file of f.files){
          if(!probe.canPlayType(file.type)){failed++;continue}
          const at=Date.now(),p={at,id:kind+at+'-'+files.length,kind,url:URL.createObjectURL(file),
            blob:file,date:'',label:file.name.replace(/\.[^.]+$/,'')};
          if(!await persist(p))temporary++;
          files.unshift(p);
        }
        cabin.refreshMusic();
        if(q.open)music();
        if(failed||temporary)status([failed&&failed+' 首格式不支持',temporary&&temporary+' 首仅在本次打开时可用'].filter(Boolean).join('，'));
        return;
      }
      if(!/^image\/(jpeg|png|webp)$/.test(blob.type))return status('请选择 JPG、PNG 或 WebP 照片。');
      const url=URL.createObjectURL(blob);
      const test=new Image();test.src=url;try{await test.decode()}catch{URL.revokeObjectURL(url);return status('无法读取这张照片。')}
      const at=Date.now(),p={at,id:kind+at,kind,url,blob,date:'',label:''};
      const saved=await persist(p);files.unshift(p);
      cabin.refreshWall();if(mode==='room'&&document.querySelector('.room-tray[data-corner=wall]:not([hidden])'))cabin.explore('wall');edit(p)
      if(!saved)status('无法写入浏览器存储。这次导入仅在本页有效。')
    };
    f.click()
  }
  function edit(p){
    leaf('ALBUM　/　照片背面','写下这一天','给未来的自己留一个线索。',p.url);
    const date=field('拍摄日期','date',p.date||''),place=field('地点','text',p.place||'',60),mood=field('当时的心情','text',p.mood||'',80),story=field('今天再看，这件事改变了什么？','textarea',p.story||'',500);
    btn('保存到照片墙',async()=>{
      Object.assign(p,{date:date.value,place:place.value,mood:mood.value,story:story.value});
      const saved=p.kind?await persist(p):await saveSnap(p);
      cabin.refreshWall();
      albumPage(reel().indexOf(p));if(!saved)status('存储空间不足，改动仅在本页保留。')
    });
    btn('返回照片',()=>albumPage(reel().indexOf(p)));
    btn('取下照片',()=>remove(p));
  }
  async function remove(p){
    if(!confirm('从这间小屋的本地收藏中移除？原文件会保留。'))return;
    if(p.kind){
      if(!await persist(p,true)&&db)return status('未能移除，请再试一次。');
      files=files.filter(x=>x!==p);URL.revokeObjectURL(p.url);
    }else{
      const old=photos;photos=photos.filter(x=>x!==p);
      if(!await saveSnap()){photos=old;return status('未能移除，请再试一次。')}
    }
    cabin.refreshWall();if(mode==='room'&&document.querySelector('.room-tray[data-corner=wall]:not([hidden])'))cabin.explore('wall');
    if(p.kind==='audio'){cabin.refreshMusic();music()}else albumPage();
  }
  function albumPage(i=0){
    const items=reel(),n=items.length;
    i=n?(i+n)%n:0;const p=items[i];
    leaf('PAST　/　旅行相册'+(n?'　'+(i+1)+' / '+n:''),p?.place||'灯串下的记忆',p?.date||'有些日子，值得再过一次。',p?.url,'album-leaf');
    if(p){
      media(p.url,p.place||'照片');
      note([p.date,p.kind?'本机导入':'小屋快照',p.mood].filter(Boolean).join('　·　'));
      if(p.story)paragraph(p.story);
      if(n>1){btn('上一张',()=>albumPage(i-1));btn('下一张',()=>albumPage(i+1))}
      btn('照片背面',()=>edit(p));const a=node(links,'a','下载照片');a.href=p.url;a.download=p.kind?p.blob.name:'north65-'+(i+1)+'.jpg';
    }else paragraph('你可以在小屋里按下快门，也可以挂一张自己的照片，写下那时的心情。');
    note('只在本浏览器保存。墙上显示最近八张，游戏快照保留最近八张。导入的原图可在照片背面取下。');
    btn('时宜的个人摄影集',()=>cabinLibrary.open(0));btn('导入照片',()=>importFile('photo'));btn('时间簿',timeline);
    if(n)btn('投到幕布',()=>outside(()=>{if(mode!=='room')go('room');cabin.explore('film',{photo:p})}));
  }
  function music(){
    leaf('VINYL　/　私人唱片架','那些年听过的歌','哪一首歌，会把你带回某一年？',painting.querySelector('img').src);
    note('可一次导入多首歌。文件只保存在当前浏览器。《队长的音乐世界》会按文件名匹配，例如「队长 - 毛衣.mp3」。');
    const tracks=files.filter(f=>f.kind==='audio').sort((a,b)=>(b.year||'').localeCompare(a.year||''));
    if(!tracks.length)paragraph('这里给你的第一张唱片留了位置。');
    const player=node(body,'audio');player.controls=true;player.hidden=!tracks.length;
    const name=node(body,'b');
    for(const p of tracks){
      const line=node(body,'div',null,'song');btn((p.year||'未标年')+' · '+p.label,()=>{name.textContent=p.label;player.src=p.url;player.play().catch(()=>status('这首歌暂时无法播放。'))},line);
      if(mode==='room')btn('在小屋播放',()=>{player.pause();q.close();cabin.playRecord(p)},line);
      btn('年份',async()=>{const y=prompt('这首歌属于哪一年？',p.year||String(new Date().getFullYear()));if(y===null)return;if(!/^\d{4}$/.test(y))return status('请填写四位年份。');p.year=y;const saved=await persist(p);music();if(!saved)status('仅在本页保留。')},line);
      btn('移除',()=>remove(p),line);
    }
    btn('放入唱片',()=>importFile('audio'));
  }
  const lightNames={dawn:'清晨',noon:'午后',dusk:'黄昏',night:'深夜',auto:'跟随冰岛时间'};
  const skies={auto:'自然变化',clear:'晴朗',mist:'薄雾',snow:'小雪',storm:'暴雪'};
  let lighting=read('light','night'),forecast=read('weather','auto');
  if(!Object.hasOwn(lightNames,lighting))lighting='night';
  if(!Object.hasOwn(skies,forecast))forecast='auto';
  // The two brass shortcuts turn the same mechanisms as the window pendants.
  const clockKeys=['night','dawn','noon','dusk','auto'],skyKeys=['auto','clear','mist','snow','storm'];
  const dials=node(document.querySelector('header nav'),'span');
  dials.id='climate';$('help').before(dials);
  const paths={
    night:'M19 16A9 9 0 0 1 8 4a9 9 0 1 0 11 12M16 4v6m-3-3h6',
    dawn:'M3 17h18M6 20h12M6 14a6 6 0 1 1 12 0M12 6V2M4 6l2 2m14-2-2 2',
    noon:'M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
    dusk:'M2 17h20M6 20h12M6 14a6 6 0 1 1 12 0M12 2v4m-3-3 3 3 3-3',
    auto:'M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9M12 6v6l4 2',
    clear:'M12 2Q13 11 22 12Q13 13 12 22Q11 13 2 12Q11 11 12 2',
    mist:'M3 7q4-2 9 0t9 0M3 12q4-2 9 0t9 0M3 17q4-2 9 0t9 0',
    snow:'M12 2v20M3.34 7l17.32 10M3.34 17 20.66 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-.4L7 6m10 12-1-3.6 4-.4m0-4-4-.4L17 6M7 18l1-3.6-4-.4',
    storm:'M2 8h11a3 3 0 1 0-3-3M2 12h17a2.5 2.5 0 1 0-2.5-2.5M5 16h9a3 3 0 1 1-3 3',
    front:'M2 10q3-5 7 0t7 0 6 0M2 15q3-5 7 0t7 0 6 0'
  };
  function choose(clock,sky){
    nightUntil=0;
    cycling=false;paused=false;write('climateCycle',false);
    if(lighting!==clock)write('light',clock);
    if(forecast!==sky)write('weather',sky);
    lighting=clock;forecast=sky;apply();
  }
  function crank(clock,dir=1){
    const keys=clock?clockKeys:skyKeys;
    if(cycling){lighting=current.clock;forecast=current.key;write('light',lighting);write('weather',forecast)}
    const i=(keys.indexOf(clock?lighting:forecast)+dir+keys.length)%keys.length;
    if(clock)choose(keys[i],forecast);else choose(lighting,keys[i]);
    const pitch=(clock?[2,4,6,7,9]:[3,5,7,8,10])[i];
    document.dispatchEvent(new CustomEvent('chime-turn',{detail:{clock,pitch,dir}}));
    if(mode==='walk'){cabinAudio.wake();cabinAudio.sound(cabinAudio.hz[pitch]*2,'cup',.6)}
  }
  const knobs=[true,false].map(clock=>{
    const button=node(dials,'button');
    button.id=clock?'time-wheel':'weather-wheel';
    button.onclick=e=>crank(clock,e.shiftKey?-1:1);
    button.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();e.stopPropagation();crank(clock,e.key==='ArrowRight'?1:-1);
    };
    return button;
  });
  const aurora=()=>choose('night','clear');
  const weatherLabel=()=>lightNames[document.body.dataset.light]+'　·　'+skies[weather().key];
  // One shared timeline, independent of camera changes and frame rate.
  const sequence=[
    ['night','clear',90],['dawn','mist',45],['noon','clear',60],
    ['dusk','snow',60],['night','storm',30],['night','snow',75]
  ];
  const period=sequence.reduce((n,row)=>n+row[2],0);
  const english={dawn:'Dawn',noon:'Afternoon',dusk:'Dusk',night:'Night',
    clear:'Clear',mist:'Mist',snow:'Light snow',storm:'Blizzard'};
  const levels={clear:[0,0,0],mist:[0,.56,0],snow:[.32,.08,.12],storm:[1,1,1]};
  const phases={night:0,dawn:1,noon:2,dusk:3};
  const caption=node(document.body,'button');caption.id='sky-caption';
  const nameLine=node(caption,'span'),timerLine=node(caption,'small');
  let cycling=read('climateCycle',forecast==='auto'&&lighting==='night'),paused=false;
  let elapsed=0,lastTick=performance.now(),current;
  let nightUntil=0;
  function recallNight(){
    // Resume the visitor's chosen light after a brief glimpse of the fjord.
    if(cycling&&!paused)elapsed=0;
    else nightUntil=performance.now()+20000;
    lastTick=performance.now();apply();
  }
  function clockNow(){
    if(lighting!=='auto')return lighting;
    const hour=new Date().getUTCHours();
    return hour<6||hour>=21?'night':hour<11?'dawn':hour<17?'noon':'dusk';
  }
  function segment(seconds){
    let i=0,t=seconds%period;
    while(t>=sequence[i][2])t-=sequence[i++][2];
    const [clock,key,total]=sequence[i];
    return {clock,key,total,left:total-t,next:sequence[(i+1)%sequence.length][1]};
  }
  function weather(){
    const {clock,key,left,next}=current;
    const a=levels[key],b=levels[next];
    const t=Math.max(0,1-left/7),u=t*t*(3-2*t);
    return {phase:phases[clock],key,snow:a[0]+(b[0]-a[0])*u,
      haze:Math.max(clock==='dawn'?.21:0,a[1]+(b[1]-a[1])*u),wind:a[2]+(b[2]-a[2])*u};
  }
  const stamp=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
  function updateScene(){
    const now=performance.now();
    if(!paused&&!document.hidden&&['room','walk'].includes(mode))elapsed+=(now-lastTick)/1000;
    lastTick=now;
    const state=segment(elapsed);
    if(!cycling){
      state.clock=clockNow();
      if(forecast!=='auto'){state.key=state.next=forecast;state.left=Infinity}
    }
    const glimpse=now<nightUntil;
    if(glimpse)Object.assign(state,{clock:'night',key:'clear',next:'clear',left:(nightUntil-now)/1000,total:20});
    const {clock,key,left,total}=state;
    const changed=!current||clock!==current.clock||key!==current.key;
    current=state;
    if(changed){
      document.body.dataset.light=clock;
      document.body.dataset.weather=key;
      daylight(clock);$('roomLight').setAttribute('aria-hidden','true');
      nameLine.textContent=lightNames[clock]+' · '+skies[key]+'   '+english[clock]+' · '+english[key];
    }
    const status=glimpse?'极光 Aurora':paused?'继续 Resume':cycling?'自动 Auto':forecast==='auto'?'天气轮换 Weather':'固定 Hold';
    const text=(paused?'▷  ':cycling?'Ⅱ  ':'↻  ')+status+(isFinite(left)?'   剩余 Left  '+stamp(Math.ceil(left))+' / '+stamp(total):'   开启轮换 Play');
    if(timerLine.textContent!==text)timerLine.textContent=text;
    caption.style.setProperty('--remaining',isFinite(left)?left/total:0);
  }
  caption.onclick=()=>{
    if(nightUntil>performance.now()){nightUntil=0;apply();return}
    if(cycling)paused=!paused;
    else{cycling=true;paused=false;elapsed=0;write('climateCycle',true)}
    lastTick=performance.now();apply();
  };
  function apply(){
    updateScene();
    knobs.forEach((button,i)=>{
      const key=cycling||nightUntil>performance.now()?(i?current.key:current.clock):(i?forecast:lighting);
      const label=(i?'天气 · '+skies[key]:'时间 · '+lightNames[key]);
      if(button.dataset.setting===key)return;
      button.setAttribute('aria-label',label+'，点击切换，左右键拨动');
      button.dataset.setting=key;
      const d=paths[i&&key==='auto'?'front':key];
      button.innerHTML='<svg viewBox="0 0 24 24" width="21" height="21" stroke="currentColor" stroke-width="1.65" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
      if(!reduced)button.firstChild.animate([{transform:'rotate(-85deg) scale(.7)'},{transform:'rotate(12deg)'},{transform:'none'}],{duration:390});
    });
  }
  function light(){crank(true)}
  const routes={
    books:['正视书架',shelf],frame:['作品目录',()=>work()],board:['来客簿',guest],
    art:['打开大一画展',openExhibit],window:['拨动时间',light],drafts:['创作日记',diary],
    desk:['打开电脑 · 数媒作品',openDesktop],wall:['记忆相册',()=>albumPage()],
    lamp:['睡前故事',dream],pup:['小狗的日记',dog],film:['另一种人生',()=>parallel()],
    model:['三维游戏作品',()=>work(3)],camera:['时宜的个人摄影集',()=>cabinLibrary.open(0)],vinyl:['私人唱片架',music]
  };
  function pet(){
    const log=read('dog',{days:[],count:0});log.count++;if(!log.days.includes(day()))log.days.push(day());write('dog',log)
  }
  function dog(){
    const log=read('dog',{days:[],count:0});
    leaf('COMPANION　/　小狗的日记','今天也等到你了','窗前有灯，脚边有它。',painting.querySelector('img').src);
    paragraph(log.count?'它已经在 '+log.days.length+' 个日子里，收到了你 '+log.count+' 次摸摸头。':'试试用手轻轻划过它的头。每次见面，都会在这里留下小小的记录。');
    if(log.count)note('第一次摸头　'+log.days[0]+'　·　最近一次　'+log.days.at(-1));
    btn('一起散步',()=>outside(()=>go('walk')));btn('睡前故事',dream)
  }
  function decorate(id,tray,silence,primary){
    const [label,fn]=routes[id];
    const entry=btn(label+'　↗',()=>{if(id==='vinyl')silence();if(id==='art')primary();else fn()},tray);
    entry.className='story-link';
    if(id!=='vinyl')tray.querySelector('h2').after(entry);
    if(id==='desk'||id==='window'||id==='wall'){
      const b=btn('时间簿',timeline,tray.querySelector('.room-actions'));b.className='story-time'
    }
    if(['window','wall','film','desk'].includes(id))btn('时光信箱',post.resume,tray.querySelector('.room-actions'));
    if(id==='board')tray.querySelector('h2').title='桌上那只蓝色杯子是给来客留的';
    if(id==='lamp')btn('拨动时间',light,tray.querySelector('.room-actions'));
    if(id==='board')tray.querySelector('textarea').placeholder='一个灵感、一件想和朋友做的事，或一个小小的愿望…';
    if(id==='film')btn('团队短片',()=>work(4),tray.querySelector('.room-actions'));
  }
  $('aboutHome').onclick=about;
  const lit=$('itemsToggle'),quiet=$('quietToggle'),exit=$('endQuiet');
  let timer;
  function wake(){
    document.body.classList.remove('at-rest');clearTimeout(timer);
    if(mode==='home')return;
    timer=setTimeout(()=>{
      if(!document.querySelector('dialog[open],#room.closeup,body.star-gaze,#bar:hover,#pad:hover,header button:hover,.house-tools:hover,#spots .hit:hover')&&mode!=='home')document.body.classList.add('at-rest')
    },6200)
  }
  function silenceUI(on){
    if(on&&mode==='room')cabin.reset();
    document.body.classList.toggle('quiet',on);exit.hidden=!on;
    if(on)toast('');wake()
  }
  function toggle(){
    const now=room.classList.toggle('all-lit');
    lit.setAttribute('aria-pressed',String(now));lit.textContent=now?'收起标记':'显示物件';wake()
  }
  lit.onclick=toggle;quiet.onclick=()=>silenceUI(true);exit.onclick=()=>silenceUI(false);
  for(const ev of ['pointermove','pointerdown','wheel','keydown','focusin'])document.addEventListener(ev,wake,{passive:true,capture:true});
  document.addEventListener('keydown',e=>{
    if(document.querySelector('dialog[open]')||e.target.closest('textarea,input,select')||e.ctrlKey||e.altKey||e.metaKey||mode==='home')return;
    if(e.key==='Escape'&&document.body.classList.contains('quiet')||e.key.toLowerCase()==='i'&&!e.repeat){
      e.preventDefault();e.stopImmediatePropagation();silenceUI(!document.body.classList.contains('quiet'))
    }
  },true);
  function modeChange(){lastTick=performance.now();apply();silenceUI(false)}
  // New layers use the same 1585 x 992 room coordinates as the hot spots.
  function daylight(id){
    const canvas=$('roomLight'),c=canvas.getContext('2d');
    if(canvas.dataset.id===id)return;
    canvas.dataset.id=id;canvas.width=1585*2;canvas.height=992*2;c.scale(2,2);
    if(id==='night')return;
    const [blue,mid,horizon,sun,x,y]={
      dawn:['#617aa8','#e2ced0','#ffd190','#ffca71',512,312],
      noon:['#4486c2','#8cc5e8','#e7f6fc','#fff5cb',883,182],
      dusk:['#303060','#a37194','#ffb47c','#ff8d43',1082,313]
    }[id];
    const panes=new Path2D('M414 269L573 209V269Z M592 202L794 133V269H592Z M811 134L1006 204V269H811Z M1024 211L1170 269H1024Z M398 285H573V344L535 337L510 331L486 336L451 334L438 325H431V331L398 329Z M592 285H794V323L762 322L725 316L704 322L682 315L669 320L633 315L610 329L592 343Z M811 285H1006V299L971 289L922 297L890 293L862 309L850 321L811 324Z M1024 285H1177V322L1150 319L1121 329L1098 325L1072 328L1056 318L1024 325Z');
    c.save();c.clip(panes);
    const g=c.createLinearGradient(0,124,0,342);
    [blue,mid,horizon].forEach((col,j)=>g.addColorStop([0,.63,1][j],col));
    c.fillStyle=g;c.fillRect(380,120,820,235);
    for(let j=0;j<40;j++){
      c.save();c.translate(440+(j*149)%722,166+((j*163)%160));c.rotate(-.055);c.scale(1,.045+(.035*Math.sin(j)));
      const a=c.createRadialGradient(0,0,0,0,0,55+(j%7)*12);a.addColorStop(0,'#fff8df34');a.addColorStop(1,'#fff5e000');
      c.fillStyle=a;c.fillRect(-150,-150,300,300);c.restore()
    }
    c.fillStyle='#ffffeb';c.beginPath();c.arc(x,y,id==='noon'?11:14,0,Math.PI*2);c.fill();
    c.strokeStyle='#29140640';c.lineWidth=4;c.stroke(panes);c.restore();
    c.globalCompositeOperation='source-over';
    const lens=c.createRadialGradient(x,y,1,x,y,263);
    lens.addColorStop(0,sun+'bf');lens.addColorStop(.15,sun+'70');lens.addColorStop(.52,sun+'1c');lens.addColorStop(1,sun+'00');
    c.fillStyle=lens;c.fillRect(0,0,1585,992);
    c.save();c.clip(new Path2D('M397 285H574V372H397Z M592 285H794V372H592Z M811 285H1006V372H811Z M1024 285H1177V372H1024Z'));
    c.fillStyle=horizon+(id==='noon'?'4a':'36');c.fillRect(395,285,795,100);c.restore();
    c.save();c.clip(new Path2D('M398 381H574V474H508L500 411L454 416L444 381Z M592 381H794V413H760V474H698L687 419L669 438L651 474H592Z M811 381H1005V470H917V453H889V471H876V414H811Z M1024 381H1177V457L1122 460L1100 474H1024Z'));
    c.fillStyle=mid+(id==='noon'?'5c':'32');c.fillRect(390,380,800,100);
    for(let j=0;j<30;j++){c.fillStyle=sun+'76';c.fillRect(x+Math.cos(j*5)*j*.95-7,381+j*2.6,11+j*.32,1.3)}
    c.restore()
  }
  function guestMug(){
    const m=document.createElement('canvas');m.id='secondCup';m.width=228;m.height=164;
    const c=m.getContext('2d');c.scale(4,4);
    const ellipse=(x,y,w,h,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()};
    const gl=c.createLinearGradient(10,4,36,17);
    ['#385b6c','#6997ab','#4c7a93','#294855','#243943'].forEach((s,i)=>gl.addColorStop(i/4,s));
    c.shadowBlur=15;c.shadowColor='#38231494';ellipse(29,31,17,4,'#3018086f');c.shadowBlur=0;
    c.beginPath();c.moveTo(31,12);c.bezierCurveTo(49,4,43,26,32,25);c.strokeStyle='#325368';c.lineWidth=3.5;c.stroke();c.strokeStyle='#98b3b9';c.lineWidth=.9;c.stroke();
    c.fillStyle=gl;c.fill(new Path2D('M10 9Q10 26 15 30Q21 34 30 30Q34 27 34 9Z'));
    ellipse(22,9,12,4.5,'#f4d2a6');ellipse(22,9,10.7,3.6,'#3e3427');ellipse(22,10,9.9,2.85,'#86512f');ellipse(19,9,6,.45,'#ecbf8b99');
    painting.querySelector('.room-layers').append(m);
  }
  guestMug();
  apply();
  setInterval(()=>{if(!document.hidden&&['room','walk'].includes(mode))apply()},250);
  document.addEventListener('visibilitychange',()=>{lastTick=performance.now();apply()});
  return {weather,aurora,recallNight,weatherLabel,crank,post,edit,works,teamCredit,pulse,about,timeline,work,diary,mail,album:albumPage,decorate,pet,reel,modeChange,apply,
    recordings:()=>files.filter(f=>f.kind==='audio')};
})();
