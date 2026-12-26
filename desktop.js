// One entry per project. Keys resolve to local web copies, never to course directories.
function studioProjects(){
  const projects=[];
  function add(term,title,medium,media,summary,options={}){
    projects.push({term,title,medium,media:media.split(' '),summary,...options});
  }
  function existing(term,id,media){
    const [title,label,,,intro,credit]=house.works[id];
    add(term,title,label.split('　/　')[1],media,intro,{id,cover:id===4?'pulse':undefined,team:label.startsWith('团队'),credit,active:id===0,stage:id===1?'维修中':undefined});
  }
  add(0,'蝶·境','户外大屏影像','butter2 wing wing.mp4','一只数字玄蝶穿过东方山水与未来都市。为 C 楼的竖屏设计画面，让蝴蝶沿着屏幕的高度飞行。');
  add(0,'青川蝶梦录','三维动画','dream dream.mp4','一场从课堂开始的梦。跟着蝴蝶走进宋锦之森，沿青花瓷河继续向前。');
  add(0,'巴渝旧梦','蓝晒摄影','cyan4 cyan1 cyan2 cyan3 cyan5','2025 年 8 月，我在重庆拍下屋顶、缆车和江上的落日。四个月后，我用这些照片制作了《巴渝旧梦》。夕阳的金色和缆车的红色，都变成了纸上深浅不同的蓝。',{cover:'cyan1'});
  add(0,'物体剧场','综合构成','stage1 object.mp4','让气球和石块站在一根木条的两端。物体之间的距离，也决定着画面的平衡。');
  add(0,'深水漫游','数字影像摄制','deep deep.mp4','从地铁站台到一排排鱼缸，用冷色的灯光和镜头运动串起一段城市漫游。');
  add(0,'屏间兽影','数字影音','screen screen.mp4','让轮廓、剪影与色块在屏幕里交替出现。',{team:true,duo:true,credit:'双人共创 · 时宜、王佳悦'});
  add(0,'百变花瓶','投影映射方案','vase25 vase17 vase20 vase26','把平面纹样投向自己建模的花瓶。这里收录了方案里的几组纹样实验。',{stage:'方案'});
  add(1,'一梦入敦煌','三维交互展馆','cave1 caveposter1 cave7 cave12 cave14 cave15 cave19','用 Three.js 搭建一座浏览器里的敦煌展馆。从壁画长廊走向沙漠夜色，也可以在展馆里为线稿上色。');
  existing(1,2,'@2 bronze.mp4');
  add(1,'欢迎躲雨','AI 动画短片','rain4 shower.mp4 rain5 rain7','一把画着青鸟的伞，穿过一场雨。这里收录了短片节选和三版海报。');
  add(1,'巴渝旧梦 · 重庆山城风貌文脉','信息设计','city1 city2','从蓝晒里的重庆走向信息图。把地形、建筑和城市文脉重新排进横竖两版展板。');
  existing(1,6,'peace peace.mp4 @6');
  existing(1,1,'archive');
  add(1,'风景摄影','夜景习作','scenery1 scenery2 scenery4 scenery5 scenery7 scenery9','沿河看桥、摩天轮和灯光，再把快门放慢，留下移动的光迹。',{cover:'scenery2'});
  existing(2,0,'@0');
  existing(2,3,'@3 herbal.mp4');
  existing(2,4,'@4 pulse.mp4');
  existing(2,5,'@5 alien.mp4');
  add(2,'时间','数字摄影','time1 time2 time3 time4','《昨日之上》《燃烧之后》《一生之内》《一瞬之间》分别对应时间的堆积、消耗、压缩与重构。',{cover:'time2'});
  add(2,'情绪的形状','数字摄影选辑','emotion1 emotion2 emotion3 emotion4 emotion6 emotion7','墙角的光、衣物的影子、椅子与气球。在日常物件和动物的姿态里寻找情绪。',{cover:'emotion3',coverPosition:'50% 78%'});
  return projects;
}
const studioFiles={/* studio assets */};
function studioURL(k){
  if(k==='@0')return coverSource();
  if(k.startsWith('@'))return house.works[Number(k.slice(1))][3];
  if(k==='pulse.mp4')return house.pulse;
  const file='work-'+k+(k.endsWith('.mp4')?'':'.webp');
  return studioFiles[file]||file;
}
function openDesktop(initial,initialPage=0,showSource=false){
  if(document.querySelector('#studioOS[open]'))return;
  const data=studioProjects(),url=studioURL;
  const groups=['大二上','大二下','大三上','个人创作','团队项目','进行中','全部作品'];
  const sets=groups.map((_,i)=>data.filter(p=>i<3?p.term===i:i===3?!p.team:i===4?p.team:i===5?p.active:true));
  const panel=document.createElement('dialog');
  panel.addEventListener('click',e=>{
    if(e.target.closest('button:enabled'))cabinAudio.mouseClick();
  },true);
  panel.id='studioOS';panel.setAttribute('aria-label','数媒工作室');
  panel.innerHTML=`
    <div class="os-wall"></div>
    <div class="os-top"><strong>65° N</strong><span>数媒工作室</span><time></time><button class="os-exit">返回小屋　×</button></div>
    <div class="os-icons"></div>
    <div class="os-dock">
      <button class="os-all"><svg viewBox="0 0 24 24"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/></svg>全部作品</button>
      <button class="os-task" hidden></button>
      <button class="os-notes"><svg viewBox="0 0 24 24"><path d="M4 3h16v18H4zM8 3v18M11 8h6m-6 4h4"/></svg>创作手记</button>
      <button class="os-easel"><svg viewBox="0 0 24 24"><path d="M3 5h18v12H3zM12 2v3M6 22l2-5m10 5-2-5M7 13l3-3 3 3 4-5"/></svg>去画架</button>
    </div>
    <div class="os-window" hidden>
      <div class="os-title"><button aria-label="返回" class="os-back">‹</button><b></b><div><button aria-label="最小化">−</button><button aria-label="最大化">□</button><button aria-label="关闭窗口">×</button></div></div>
      <div class="os-side"></div><div class="os-body"></div>
    </div>`;
  const q=s=>panel.querySelector(s);
  const win=q('.os-window'),body=q('.os-body'),bar=q('.os-title'),task=q('.os-task');
  const [mini,max,close]=bar.querySelectorAll(':scope > div > button');
  const add=(parent,tag,text,cl)=>{
    const el=document.createElement(tag);el.className=cl||'';
    if(text!=null)el.textContent=text;
    parent.append(el);return el;
  };
  function button(parent,text,fn,cl){
    const b=add(parent,'button',text,cl);b.onclick=fn;return b;
  }
  function photo(parent,key,alt){
    if(key==='archive'){
      add(parent,'div','失语档案 · 维修中','os-archive');return;
    }
    const img=add(parent,'img');img.alt=alt;img.draggable=false;img.src=url(key);
  }
  q('.os-wall').style.backgroundImage='url("'+url('cq2')+'")';
  const clock=()=>q('time').textContent=new Date().toLocaleString('zh-CN',{month:'short',day:'numeric',weekday:'short',hour:'2-digit',minute:'2-digit'});
  clock();const timer=setInterval(clock,15000);
  let group=6,project=null,page=0,drag,previousScroll=0;
  const side=[];
  for(const i of [6,0,1,2,3,4,5]){
    const title=groups[i],count=sets[i].length;
    const entry=button(q('.os-side'),title,()=>folder(i));
    add(entry,'small',count);side[i]=entry;
    if(i===6)continue;
    const b=button(q('.os-icons'),null,()=>{if(win.hidden||project||group!==i)folder(i)},'os-folder');
    const icon=add(b,'div',null,'os-file');
    photo(icon,['butter2','caveposter1','@0','cyan1','@2','@0'][i],'');
    add(b,'span',title);b.title=title+' · '+count+' 个项目';
    if(i===2||i===5)icon.classList.add('os-live');
  }
  function clear(){
    body.querySelector('video')?.pause();body.replaceChildren();body.scrollTop=0;
    win.classList.remove('os-focus');
  }
  function title(t){
    bar.querySelector('b').textContent=t;task.textContent='▣　'+t;
  }
  function folder(i,restore=false){
    clear();project=null;group=i;page=0;win.hidden=task.hidden=false;
    title(groups[i]);side.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
    const head=add(body,'div',null,'os-heading');
    add(head,'strong',groups[i]);add(head,'span',(i===2?'本学期进行中　·　':'')+sets[i].length+' 个项目');
    if(i===4)add(body,'div',house.teamCredit+'。另收录时宜与王佳悦双人共创的《屏间兽影》。','os-credits');
    const grid=add(body,'div',null,'os-grid');
    for(const p of sets[i]){
      const b=button(grid,null,()=>{previousScroll=body.scrollTop;details(p)},'os-tile');
      const tile=add(b,'div',null,'os-thumb');photo(tile,p.cover??p.media[0],'');
      if(p.coverPosition)tile.querySelector('img').style.objectPosition=p.coverPosition;
      if(p.active)add(tile,'small','进行中');
      else if(p.media.some(k=>k.endsWith('.mp4')))add(tile,'small','▶  影像');
      add(b,'b',p.title);add(b,'span',(i>2?groups[p.term]+' · ':'')+p.medium+(p.team?' · '+(p.duo?'双人共创':'上好佳'):''));
    }
    if(restore)body.scrollTop=previousScroll;
  }
  function details(p,n=0){
    clear();project=p;page=(n+p.media.length)%p.media.length;title(p.title);
    const key=p.media[page],video=key.endsWith('.mp4');
    const content=add(body,'div',null,'os-details');
    const viewer=add(content,'div',null,'os-viewer');
    if(video){
      const v=add(viewer,'video');v.controls=true;v.playsInline=true;v.src=url(key);
      v.poster=url(key==='herbal.mp4'?'@3':key.slice(0,-4));v.preload='metadata';
      v.play().catch(()=>{});
    }else{
      const pic=button(viewer,null,()=>win.classList.toggle('os-focus'),'os-photo');
      pic.setAttribute('aria-label','放大或还原作品');photo(pic,key,p.title);
    }
    const info=add(content,'div',null,'os-info');
    add(info,'small',groups[p.term]+'　/　'+p.medium);
    add(info,'strong',p.title);
    add(info,'span',(p.team?'团队项目':'个人创作')+(p.active?'　·　进行中':p.stage?'　·　'+p.stage:''));
    add(info,'p',p.summary);
    const original=({cyan1:'cq1',cyan2:'cq2',cyan3:'cq3',cyan4:'cq4',cyan5:'cq5'})[key];
    if(original){
      let summer=showSource;
      const img=viewer.querySelector('img'),date=add(info,'small');
      const flip=button(info,'',()=>{summer=!summer;display()},'os-read');
      function display(){
        date.textContent=summer?'2025.08　重庆 · 摄影原片':'2025.12　巴渝旧梦 · 蓝晒';
        img.src=url(summer?original:key);img.alt=date.textContent;
        flip.textContent=summer?'看四个月后的蓝晒 ↗':'回到八月，查看摄影原片 ↗';
      }
      display();
    }
    showSource=false;
    if(p.credit)add(info,'small',p.credit);

    if(hasJournal(p.title))button(info,'阅读创作手记 ↗',()=>openJournal(p.title),'os-read');
    const tools=add(content,'div',null,'os-media');
    if(p.media.length>1){
      button(tools,'‹',()=>details(p,page-1)).ariaLabel='上一页';
      add(tools,'span',(page+1)+' / '+p.media.length);
      button(tools,'›',()=>details(p,page+1)).ariaLabel='下一页';
    }
    if(!video)button(tools,'⤢',()=>win.classList.toggle('os-focus')).ariaLabel='放大或还原';
    if(video)add(tools,'small','视频节选');
    else if(p.media.some(k=>k.endsWith('.mp4')))button(tools,'▶ 播放片段',()=>details(p,p.media.findIndex(k=>k.endsWith('.mp4'))),'os-play');
  }
  function leave(fn){clear();panel.close();fn?.()}
  function restore(){win.hidden=false;task.hidden=false}
  function hide(){body.querySelector('video')?.pause();win.hidden=true;task.hidden=false}
  function dismiss(){clear();project=null;task.hidden=win.hidden=true}
  function back(){
    if(win.hidden)leave();
    else if(win.classList.contains('os-focus'))win.classList.remove('os-focus');
    else if(project)folder(group,true);
    else dismiss();
  }
  q('.os-back').onclick=back;
  q('.os-all').onclick=()=>folder(6);
  q('.os-exit').onclick=()=>leave();
  q('.os-easel').onclick=()=>leave(()=>cabin.explore('art'));
  q('.os-notes').onclick=()=>openJournal();
  task.onclick=()=>win.hidden?restore():hide();
  mini.onclick=hide;close.onclick=dismiss;
  max.onclick=()=>{
    win.style.left=win.style.top='';
    max.ariaLabel=win.classList.toggle('os-max')?'还原窗口':'最大化';
  };
  bar.ondblclick=e=>{if(!e.target.closest('button'))max.click()};
  bar.onpointerdown=e=>{
    if(e.button!==0||win.classList.contains('os-max')||e.target.closest('button'))return;
    bar.setPointerCapture(e.pointerId);
    drag=[e.clientX-win.offsetLeft,e.clientY-win.offsetTop];
  };
  bar.onpointermove=e=>{
    if(!drag)return;
    win.style.left=Math.max(0,Math.min(innerWidth-win.offsetWidth,e.clientX-drag[0]))+'px';
    win.style.top=Math.max(44,Math.min(innerHeight-win.offsetHeight,e.clientY-drag[1]))+'px';
  };
  bar.onlostpointercapture=()=>drag=null;
  const resetPos=()=>{win.style.left=win.style.top=''};
  window.addEventListener('resize',resetPos);
  panel.onkeydown=e=>{
    e.stopPropagation();
    if(e.key==='Escape'){e.preventDefault();back()}
    else if(project&&!win.hidden&&e.target.tagName!=='VIDEO'&&['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();details(project,page+(e.key==='ArrowRight'?1:-1));
    }
  };
  panel.oncancel=e=>{e.preventDefault();back()};
  panel.onclose=()=>{clearInterval(timer);window.removeEventListener('resize',resetPos);clear();panel.remove()};
  document.body.append(panel);panel.showModal();panel.focus({preventScroll:true});
  if(initial==='all')folder(6);
  else if(initial)showProject(initial,initialPage);
  function showProject(name,page=0){
    const match=data.find(p=>p.title===name);
    if(match){
      if(!sets[group].includes(match)){group=match.term;previousScroll=0}
      side.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===group)));
      restore();details(match,page);
    }
  }
  panel.showProject=showProject;
  panel.leaveStudio=leave;
  panel.minimizeStudio=()=>{if(!win.hidden)hide()};
}

