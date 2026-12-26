const journalChapters=['大一 · 在纸上看光','大二 · 让画面动起来','大三 · 走进场景'];
// Artwork keys point to existing portfolio files. Only process images are added here.
function journalEntries(){
  return [
    {year:0,term:'大一上',title:'石膏胸像',medium:'石膏素描',
      lead:'白色的石膏，有多少种灰？',
      text:[
        '再看这张素描，我的目光总会从鼻梁滑到下巴，再落到脖子上。明明是同一块白石膏，到了下巴底下，颜色却几乎和背景一样深。',
        '把眼睛眯起来，卷发和衣褶的细节都退了下去，脸朝向哪一边却依然很清楚。后来做三维场景，摆第一盏灯时，我又碰到了这道素描题。'],
      note:'试着遮住暗部，再看看脸的轮廓。',
      plates:[['石膏胸像','铅笔下的侧光'],['素描静物','同样的白，换成石膏与衬布']]},
    {year:0,term:'大一下',title:'树下人家',medium:'建筑写生',
      lead:'有些地方，留给纸本来的颜色。',
      text:[
        '从画室走到屋外，最吸引我的是树下那面白墙。枝叶挡住了一部分光，墙上就有了深浅不同的绿。',
        '把《巷口》放在旁边看，屋檐和台阶都只勾了几笔，颜色集中在门口。留白多一点，视线反而更容易找到那扇门。'],
      note:'顺着台阶走，颜色最暖的地方就是入口。',
      plates:[['树下人家','树影与白墙'],['巷口','线稿里留出一扇暖色的门']]},
    {year:1,title:'蝶·境',lead:'把一条路，竖起来。',
      text:[
        '给 C 楼的竖屏做影像时，有个很具体的问题。山水和城市习惯往左右展开，可这块屏幕留给我最多的空间在上方。',
        '横画面里，发光的蝴蝶停在城市中央。换到竖屏，金色的路从画面底部弯上去，视线也跟着往上走。屏幕的形状，悄悄改了飞行的方向。'],
      note:'翻到第二张，从画面底端开始看。',
      plates:[['butter2','横画面 · 城市里的玄蝶'],['wing','竖屏构图 · 沿着光向上飞']]},
    {year:1,title:'屏间兽影',lead:'只画一双眼睛，够不够？',
      text:[
        '和王佳悦一起做这段影像时，画面里有两种很不一样的亮。女孩脚下是大块的白，树干之间却只有几粒小小的白点。',
        '第一眼我看见的是粉色头发。再多停一会儿，才发现四周有那么多双眼睛也在看她。剪影把身体藏了起来，反倒让视线有了方向。'],
      note:'先看女孩，再沿着画面的边缘找一圈。',
      plates:[['screen','影像截帧 · 林间的视线']]},
    {year:1,title:'一梦入敦煌',lead:'看完一面壁画，还能做什么？',
      text:[
        '展馆里的壁画已经有了颜色。走到线稿前，眼前却只剩下轮廓，下一笔要用哪一种颜色，得由走进来的人自己决定。',
        '我喜欢把这两个场景放在一起看。前一刻还在沿着展墙走，下一刻就会为了选一种颜色，在一小块花纹前停下来。'],
      note:'同一个人，先是看画的人，后来也动了笔。',
      plates:[['cave1','展厅 · 沿着墙面看壁画'],['cave19','互动上色 · 把笔交给访客'],['cave14','室外 · 沙漠的夜色']]},
    {year:1,title:'寻纹',lead:'从一件青铜器，走到一条纹。',
      text:[
        '翻开我们画的界面草图，纸上先出现的是一格一格的框。四个时代放在哪里？点开一件器物，下一屏离它应该有多近？',
        '把草图和最后的拼图界面摆在一起，我才发现手指做的事也变了。开始是在商、西周、春秋、战国之间选择，最后要顺着纹路的转折，把散开的部分拼回去。'],
      note:'从选时代到拼纹样，手指也在一点点靠近器物。',
      plates:[['jx24','草图 · 在纸上安排界面'],['jx26','页面总览 · 梳理浏览路径'],['@2','时代选择 · 四个入口'],['jx41','拼图 · 顺着纹路找位置']]},
    {year:2,title:'草野寻踪',lead:'一路上，玩家看得最多的是谁的背影？',
      text:[
        '草稿里的小人戴着斗笠，脸上只有两点眼睛。翻到三视图，最让我想多看一会儿的却是背面。进了游戏，玩家大半时间都跟在它身后。',
        '从这个角度看，竹篓就特别显眼。还没打开图鉴，光看它背着什么走进山里，就能猜到这趟出发是为了什么。'],
      note:'翻到背面看一眼，故事已经开始了。',
      plates:[['jg16','角色草稿 · 斗笠和背篓'],['jg18','造型探索 · 给稻草人穿上衣服'],['jg21','角色三视图 · 正面、侧面和背面'],['jg70','游戏图鉴 · 采到的草药']]},
    {year:2,title:house.works[0][0],lead:'我想让人走到这扇窗前。',
      text:[
        '第八稿里，右边的毛毡板挡住了一截湖面。第九稿，我把它挪到画架旁边。等四扇窗连在一起，坐在书桌前就能看见一整道极光了。',
        '再往前走，放大的画面开始发糊。我希望你靠近桌子时，能看清台灯后面有什么，也能低头看手稿。于是，小屋有了可以移动的三维视角。',
        '画架上是大一的画，电脑里是分专业以后的作品。时光旅行者，你刚刚从画架走到了这里。'],
      note:'我做空间与交互设计、选材和自述。AI 辅助构图、编程与文稿整理。',
      plates:[['view-above','俯视全景 · 小屋布局'],['view-front','平视全景 · 窗前的极光'],['view-desk','近景特写 · 窗边书桌']]}
  ];
}
function hasJournal(title){return journalEntries().some(entry=>entry.title===title)}
function openJournal(title){
  if(document.querySelector('#journal[open]'))return;
  const entries=journalEntries(),projects=studioProjects(),desktop=document.querySelector('#studioOS[open]');
  const panel=document.createElement('dialog');
  panel.id='journal';panel.setAttribute('aria-label','时宜的创作手记');
  panel.innerHTML=`
    <div class="jn-index" id="jnIndex">
      <div class="jn-mark">65° N　 /　 时宜</div>
      <div class="jn-book">创作手记</div>
      <div class="jn-list"></div>
      <button class="jn-desktop">↖　电脑桌面</button>
    </div>
    <div class="jn-paper">
      <div class="jn-head">
        <button class="jn-menu" aria-expanded="false" aria-controls="jnIndex">☰　目录</button>
        <span class="jn-term"></span><span class="jn-count"></span>
        <button class="jn-close" aria-label="关闭手记">×</button>
      </div>
      <div class="jn-read" tabindex="0">
        <div class="jn-spread">
          <div class="jn-plates">
            <button class="jn-photo" aria-label="放大图片"><img alt=""></button>
            <div class="jn-caption"></div>
            <div class="jn-choices" aria-label="切换配图"></div>
          </div>
          <div class="jn-copy">
            <h2></h2><div class="jn-sub"></div>
            <div class="jn-credit"></div>
            <h3></h3><div class="jn-text"></div>
            <div class="jn-note"></div>
            <div class="jn-links"><button class="jn-view"></button>
            <button class="jn-study">制作日记 ↗</button></div>
          </div>
        </div>
      </div>
      <div class="jn-foot"><button class="jn-prev">←　上一篇</button><button class="jn-next"></button></div>
    </div>
    <button class="jn-large" aria-label="收起大图" hidden><img alt=""><span>×</span></button>`;
  const q=sel=>panel.querySelector(sel);
  // The offline edition embeds a large image, too long for a CSS custom property.
  q('.jn-index').style.backgroundImage='linear-gradient(168deg,#0b263c77,#0c2035eb 45%,#071b2bec),url("'+coverSource()+'")';
  const num=i=>String(i+1).padStart(2,'0');
  const add=(parent,tag,text)=>{
    const el=document.createElement(tag);el.textContent=text;parent.append(el);return el;
  };
  let current=0;
  const short=entry=>entry.title.split(' · ')[0];
  const tabs=entries.map((entry,i)=>{
    if(entries[i-1]?.year!==entry.year)add(q('.jn-list'),'div',journalChapters[entry.year]);
    const button=add(q('.jn-list'),'button','');
    add(button,'span',num(i));add(button,'b',short(entry));
    button.onclick=()=>read(i);
    return button;
  });
  const menu=visible=>{
    panel.classList.toggle('jn-open',visible);
    q('.jn-menu').setAttribute('aria-expanded',String(visible));
    if(visible)tabs[current].focus();
  };
  function read(i){
    if(!entries[i])return;
    current=i;menu(false);
    const entry=entries[i],plates=entry.plates,project=projects.find(p=>p.title===entry.title);
    const term=entry.term||['大二上','大二下','大三上'][project.term];
    tabs.forEach((b,k)=>b.setAttribute('aria-current',String(i===k)));
    tabs[i].scrollIntoView({block:'nearest'});
    q('.jn-term').textContent=term+'　/　'+(entry.medium||project.medium);
    q('.jn-count').textContent=num(i)+' / '+entries.length.toString().padStart(2,'0');
    q('h2').textContent=short(entry);
    q('.jn-sub').textContent=entry.title.split(' · ')[1]||'';
    q('.jn-credit').textContent=project?.team?(project.duo?project.credit:house.teamCredit):'个人创作 · 时宜';
    q('h3').textContent=entry.lead;
    q('.jn-text').replaceChildren();entry.text.forEach(p=>add(q('.jn-text'),'p',p));
    q('.jn-note').textContent=entry.note;
    const choices=q('.jn-choices');
    choices.replaceChildren();
    function plate(n){
      const [key,caption]=plates[n],img=q('.jn-photo img');
      img.alt=short(entry)+' · '+caption;
      img.src=entry.year===0?openExhibit.artwork(key):studioURL(key);
      q('.jn-caption').textContent=caption;
      [...choices.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(j===n)));
    }
    if(plates.length>1)plates.forEach(([,caption],n)=>{
      const b=add(choices,'button',num(n));b.title=caption;b.ariaLabel=caption;b.onclick=()=>plate(n);
    });
    plate(0);
    q('.jn-study').hidden=project?.id!==0;
    q('.jn-spread').classList.toggle('jn-long',entry.text.length>2);
    q('.jn-view').textContent=project?'查看电脑作品 ↗':'在画架上看 ↗';
    q('.jn-view').onclick=()=>{
      panel.close();
      if(project){
        if(desktop)desktop.showProject(entry.title);else openDesktop(entry.title);
      }else{
        desktop?.leaveStudio();
        if(mode!=='room')go('room');
        cabin.explore('art');openExhibit(entry.title);
      }
    };
    q('.jn-prev').disabled=i===0;
    q('.jn-next').textContent=i===entries.length-1?'回到第一篇　↺':'下一篇　'+short(entries[i+1])+'　→';
    q('.jn-read').scrollTop=0;
    q('.jn-read').focus({preventScroll:true});
  }
  q('.jn-menu').onclick=()=>menu(!panel.classList.contains('jn-open'));
  q('.jn-desktop').onclick=()=>{panel.close();if(desktop)desktop.minimizeStudio();else openDesktop()};
  q('.jn-close').onclick=()=>panel.close();
  q('.jn-study').onclick=()=>{panel.close();house.diary()};
  q('.jn-prev').onclick=()=>read(current-1);
  q('.jn-next').onclick=()=>read((current+1)%entries.length);
  const large=q('.jn-large');
  q('.jn-photo').onclick=()=>{
    const img=q('.jn-photo img');
    large.querySelector('img').src=img.src;large.querySelector('img').alt=img.alt;
    large.hidden=false;large.focus();
  };
  large.onclick=()=>{large.hidden=true;q('.jn-photo').focus({preventScroll:true})};
  function back(){
    if(!large.hidden)large.click();
    else if(panel.classList.contains('jn-open')){menu(false);q('.jn-menu').focus()}
    else panel.close();
  }
  panel.onkeydown=e=>{
    e.stopPropagation();
    if(e.key==='Escape'){e.preventDefault();back()}
    else if(!large.hidden&&e.key==='Tab')e.preventDefault();
    else if(!large.hidden)return;
    else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();read(current+(e.key==='ArrowRight'?1:-1));
    }
  };
  panel.oncancel=e=>{e.preventDefault();back()};
  panel.onclose=()=>panel.remove();
  panel.onwheel=e=>e.stopPropagation();
  document.body.append(panel);panel.showModal();
  read(Math.max(0,entries.findIndex(entry=>entry.title===title)));
}
