// Fictional correspondence belongs to one visit. No storage, network or clock access.
function timePost({leaf,btn,node,field,note,paragraph,outside,mail,timeline,pages}){
  const subjects=[
    {art:'石膏胸像',term:'大一上',project:'时间',photo:'燃烧之后',semester:'大三上',key:'time2',
     question:'光走了以后，画上还剩什么？',
     letter:'画到衣褶的时候，窗边的光挪了一点。我低头削了支铅笔，再抬头，最深的那块影子已经不在原处了。\n\n如果你捡到这张画，能不能替我留住一点光？',
     look:'看看石膏衣褶里的阴影，再从上往下看这些蜡烛。素描里的一刻，在照片里慢慢烧完了。',
     replies:['我把那张素描夹在窗框上。今晚风很大，灯却没晃。你说的那块影子，落在了纸的背面。','我们点了两根蜡烛，谁也没急着吹。等茶凉下来，桌上留下两小片白色的岛。']},
    {art:'树下人家',term:'大一下',project:'巴渝旧梦',photo:'巴渝旧梦',semester:'2025.12',key:'cyan1',source:'cq1',
     question:'画过的屋子，后来有人住吗？',
     letter:'我把树下的屋檐画得很仔细，画到窗户却停了笔。隔着这么远，看不清里面有没有人。\n\n假如有一天你真的住进自己画的屋子，窗边会放什么？',
     look:'2025 年 8 月，我在重庆拍下这片屋顶。12 月，我用这张照片做了蓝晒。找找屋檐下那串红灯笼，四个月后，你还能认出它吗？',
     replies:['我把灯移到了靠窗的地方。隔着雪地望回来，整座屋子只剩一小格暖黄。原来当年空着的那扇窗，是留给我的。','朋友把蓝杯放在窗台，杯底压着一张重庆的蓝晒。我们轮流指着那些屋顶，给彼此选了一间房。']}
  ];
  const choices=['留一盏灯','添一只蓝杯'];
  const drafts=subjects.map(()=>({text:'',choice:0}));
  const letters=[];
  let active=null;
  const subject=()=>subjects[active.index];
  const picture=s=>openExhibit.artwork(s.art);
  const stamp=()=>active?.step==='sent'?'2035 待拆':active?.step==='home'?'2035 回邮':'2026 收';
  function change(next){
    active=next;
    document.body.dataset.post=active?.step||'waiting';
    window.dispatchEvent(new Event('timepost'));
  }
  function roomAt(id,option){
    outside(()=>{if(mode!=='room')go('room');cabin.explore(id,option)});
  }
  function walk(){
    outside(()=>{
      if(mode!=='walk')go('walk');
      if(mode==='walk')engine.visit('mail');
      else mail();
    });
  }
  function entry(){
    const label=!active?'两封大一寄来的信':active.step==='sent'?'2035 有回信，等你拆开':active.step==='home'?'从 2035 带回的回执':'写给 2035 年的时宜';
    const b=btn('',resume,pages());b.className='post-entry';
    node(b,'span','✉');node(b,'b','时光信箱 · '+label);node(b,'small',active?'《'+subject().art+'》　/　'+stamp():'过去 → 今天 → 两种未来');node(b,'i','↗');
  }
  function page(mark,title,caption){
    leaf('时光信箱　/　'+mark,title,caption,'','post-leaf');
  }
  function inbox(){
    page('雪夜通信','寄给捡到这封信的人','雪地里只有一个邮箱。\n可它的另一头，是哪一年？');
    paragraph('信封上的邮戳是大一，收件时间是 2026 年。挑一封拆开，替那时的时宜捎句话去未来。');
    subjects.forEach((s,i)=>{
      const b=btn('',()=>start(i),pages());b.className='post-choice';
      node(b,'img').src=picture(s);node(b,'small',s.term+'　·　附《'+s.art+'》');node(b,'b',s.question);
    });
    if(letters.length)note('本次旅行的信 · 点击回执可以恢复当时的窗边陈设');
    for(const l of letters){
      btn((l.step==='sent'?'待拆':'回执')+'　'+subjects[l.index].art+' · '+choices[l.choice]+(l.text?'　「'+l.text.slice(0,12)+(l.text.length>12?'…':'')+'」':''),()=>{change(l);resume()},pages()).className='mailrow';
    }
    note('画和照片来自真实作品集。信件是虚构的，刷新页面会结束本次旅行。');
    btn('去雪地的红邮箱',walk);btn('时间簿',timeline);btn('私人信箱',mail);
    if(active)btn('收起窗边的信',()=>{change(null);timeline()});
  }
  function pair(s){
    const row=node(pages(),'div',null,'post-pair');
    const a=btn('',()=>outside(()=>{if(mode!=='room')go('room');cabin.explore('art');if(!document.getElementById('exhibit'))openExhibit(s.art)}),row);
    node(a,'img').src=picture(s);node(a,'span',s.term+' · '+s.art+' ↗');
    if(s.source){
      row.style.gridTemplateColumns='repeat(3,minmax(0,1fr))';
      const photo=btn('',()=>outside(()=>{if(mode!=='room')go('room');cabin.explore('desk');openDesktop(s.project,1,true)}),row);
      node(photo,'img').src=studioURL(s.source);node(photo,'span','2025.08 · 重庆原片 ↗');
    }
    const b=btn('',()=>outside(()=>{if(mode!=='room')go('room');cabin.explore('desk');openDesktop(s.project,1)}),row);
    node(b,'img').src=studioURL(s.key);node(b,'span',s.semester+' · '+s.photo+' ↗');
  }
  function start(index){
    change({index,step:'today'});
    const s=subject();
    page(s.term+' → 2026',s.question,'给未来的我，\n也给恰好经过这里的你。');
    paragraph(s.letter);node(pages(),'div',s.term+'的时宜 · 虚构来信','signature');
    pair(s);note(s.source?'写生里的屋檐，让我想到重庆。蓝晒的原型是中间这张八月的照片。':'随信的画和后来的一张照片 · 点击查看原作');
    btn('替她回信',write);btn('到窗边看信',()=>roomAt('desk'));btn('换一封',inbox);
  }
  function write(){
    const s=subject(),d=drafts[active.index];
    page('2026 → 2035','把今天寄给未来','同一个地址，两种未来。\n你想在窗边留下什么？');
    pair(s);paragraph(s.look);
    const text=field('给九年后的时宜捎句话（选填）','textarea',d.text,240);
    text.rows=2;text.oninput=()=>d.text=text.value;
    const row=node(pages(),'div',null,'post-fork');
    const options=choices.map((label,i)=>btn(label,()=>{d.choice=i;paint()},row));
    function paint(){options.forEach((b,i)=>b.setAttribute('aria-pressed',String(d.choice===i)))}
    paint();
    note('选择决定回信。留言不外发，刷新后消失。');
    btn('盖戳寄到 2035',()=>{
      const l={index:active.index,step:'sent',text:d.text.trim(),choice:d.choice};
      letters.unshift(l);change(l);arrived();
    });
    btn('去幕布对照',project);btn('重读来信',()=>start(active.index));btn('全部信件',inbox);
  }
  function project(){
    const s=subject();
    const slides=[{url:picture(s),title:s.art}];
    if(s.source)slides.push({url:studioURL(s.source),title:'2025.08 · 重庆原片'});
    slides.push({url:studioURL(s.key),title:s.source?'2025.12 · 巴渝旧梦蓝晒':s.photo});
    roomAt('film',{pair:slides});
  }
  function arrived(){
    page('2035 · 想象','邮戳比今天晚了九年','信刚滑过投信口，\n里面又响了一声。');
    node(pages(),'div','65° N　✧　2035.12.14','post-seal');
    paragraph('雪地里还只有你来时的脚印。另一封信已经探出红邮箱，信封上写着「交给替我捎信的人」。');
    note('随信寄出《'+subject().art+'》的复制件　·　'+choices[active.choice]);
    btn('到红邮箱取信',walk);btn('现在拆开',readReply);btn('时间簿',timeline);
  }
  function readReply(){
    const s=subject(),l=active,home=l.step==='home';
    page(home?'2026 · 回执':'2035 · 想象',home?'窗边多了一张回执':'来自另一扇窗的信',l.choice?'两只杯子，一张桌子。':'夜里，窗前还亮着一盏灯。');
    node(pages(),'div','65° N　✧　2035.12.14','post-seal');
    note('2026　你寄出的选择 · '+choices[l.choice]);
    if(l.text)node(pages(),'p',l.text,'post-words');
    paragraph(s.replies[l.choice]);node(pages(),'div','九年后的时宜','signature');
    pair(s);
    if(home)btn('回窗边看'+(l.choice?'蓝杯':'灯光'),()=>roomAt('desk'));
    else btn('带回 2026 的窗边',()=>{l.step='home';change(l);roomAt('desk')});
    btn('试试另一种未来',()=>{
      drafts[l.index]={text:l.text,choice:1-l.choice};
      change({index:l.index,step:'today'});write();
    });
    btn('去幕布对照',project);btn('全部信件',inbox);btn('时间簿',timeline);
  }
  function resume(){
    if(!active)inbox();
    else if(active.step==='today')write();
    else readReply();
  }
  return {entry,inbox,resume,walk,
    fromArt:title=>start(subjects.findIndex(s=>s.art===title)),
    accepts:title=>subjects.some(s=>s.art===title),
    card:()=>active&&{url:picture(subject()),stamp:stamp(),keepsake:active.step==='home'?active.choice:null}
  };
}
