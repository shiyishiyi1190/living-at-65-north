// The seven reading notes and original activities are separate from Shiyi's photography.
const cabinLibrary=(()=>{
  const books=[
    ['种种可能','辛波斯卡','#2a584f',.94,'一连串偏爱，能勾勒出怎样的一个人？','点每行末尾的词，换一种偏爱 · 这些句子为互动原创',{
      genre:'波兰 · 诗歌',name:'Wisława Szymborska',action:'选词写一首小诗',
      first:'辛波斯卡从电影、猫和河边的橡树写起。她用同一个句式，谈自己喜欢的作家，也谈她愿意怎样对待身边的人。刚谈到爱，下一行就写到了针线。',
      next:'诗里几乎没有交代生平，读者却渐渐认出了说话的人。每一次选择都透露了她在意什么，也让另一种可能留在了句子外面。',
      question:'如果只写偏爱，不写姓名，朋友能认出你吗？',
      source:'https://www.szymborska.org.pl/en/wislawa/selected-poems/possibilities/'
    },possibilities],
    ['高窗','雷蒙·钱德勒','#314562',.87,'一枚失踪的金币，牵出一桩旧事','擦去窗上的雾气，找到金币后点一下',{
      genre:'美国 · 侦探小说',name:'Raymond Chandler',action:'擦开雾窗找金币',
      first:'洛杉矶的私人侦探菲利普·马洛接到一件寻物委托。一位寡妇要他找回亡夫收藏的一枚珍稀金币。她已经有了怀疑的对象，还希望马洛尽量别惊动旁人。',
      next:'追着金币的去向，马洛接连遇上命案。委托人越想让他只管找回金币，他就越想弄清楚，这家人究竟隐瞒了什么。',
      question:'谁最希望侦探找到金币，又到此为止？',
      source:'https://www.penguin.co.uk/books/11289/the-high-window-by-chandler-raymond/9780141911168'
    },mist],
    ['放学后','东野圭吾','#975136',.91,'放学铃响过，一间更衣室从里面锁上了','点一扇窗会反转它与上下左右的灯 · 让九格全暗',{
      genre:'日本 · 校园推理小说',name:'東野 圭吾',action:'解开熄灯谜题',
      first:'在一所私立女子高中，教数学、兼任射箭社指导老师的前岛接连遇险。他开始怀疑有人想杀他。偏偏在这时，另一位老师被发现死在上锁的更衣室里。',
      next:'社团活动、师生谈话、放学后的行踪，平常的校园细节都成了线索。故事由前岛讲述，我们也跟着他，一点点发现老师对学生的了解有多有限。',
      question:'放学后，学生眼里的学校和老师眼里的一样吗？',
      source:'https://www.kodansha.co.jp/titles/1000005027'
    },lights],
    ['漫长的告别','雷蒙·钱德勒','#632f36',1,'一次送行，让马洛开始追问一段友谊','给一位朋友写句告别，折成纸飞机 · 文字不会发送或保存',{
      genre:'美国 · 侦探小说',name:'Raymond Chandler',action:'写一封未寄出的信',
      first:'私人侦探马洛和特里·伦诺克斯偶尔一起喝酒。一天清晨，特里突然登门，请马洛立刻开车送他去墨西哥。等马洛回来，警察已经在等他了。',
      next:'特里的妻子被杀，朋友成了嫌疑人。马洛坚持追查，哪怕没人付给他一分钱。案情渐渐清晰，两人一起喝过的那些酒，反倒变得难以解释。',
      question:'当你替一个朋友保守秘密，你对他究竟了解多少？',
      source:'https://www.penguin.co.uk/books/11291/the-long-good-bye-by-chandler-raymond/9780141041148'
    },letter],
    ['三个最奇怪的词','辛波斯卡','#416067',.9,'说出“寂静”的一瞬，寂静还在吗？','选一个词，看看念出它会发生什么',{
      genre:'波兰 · 诗歌',name:'Wisława Szymborska',action:'试一试这三个词',
      first:'辛波斯卡挑出三个再平常不过的词，做了三次很短的语言实验。你可以试着把“未来”“寂静”和“无”慢慢念出声。',
      next:'一个词还没念完，开头的声音已经过去。另一个词一出口，房间里就有了响动。到了最后，连空无也被说出了形状。读者开口的那一刻，诗就发生了。',
      question:'有没有一个词，一说出口就改变了它所说的事物？',
      source:'https://jackbandy.com/text/odd-words.html'
    },words],
    ['夏天、烟火和我的尸体','乙一','#463753',.975,'一个九岁的女孩，讲述自己死后的暑假','点夜空放烟火 · 按住再松开，花会开得更大',{
      genre:'日本 · 悬疑小说',name:'乙一',action:'在夏夜点燃烟火',
      first:'九岁女孩在暑假里死去，故事却仍由她亲口讲下去。一对兄妹为了不让大人发现她的尸体，想尽办法把她藏起来。',
      next:'在乙一的这篇出道作里，最让人不安的是讲述的语气。孩子们忙着应付眼前的麻烦，死去的女孩平静地看着这一切。夏天照常热闹，读者却知道他们在怕什么。',
      question:'如果讲故事的人换成那对兄妹，你会更害怕吗？',
      source:'https://books.shueisha.co.jp/items/contents.html?isbn=978-4-08-747198-4'
    },fireworks],
    ['沉沦','郁达夫','#424f36',.85,'一个留学生在异乡的独白','在水面写下一句心事，松手看墨迹慢慢下沉',{
      genre:'中国 · 短篇小说',name:'郁达夫',action:'在水面写下一句话',
      first:'一个在日本留学的中国青年，常常独自带着书到郊外散步。他渴望有人亲近自己，又对旁人的一句话、一个眼神格外敏感，越是想走近别人，越往自己的心里退。',
      next:'《沉沦》是郁达夫 1921 年出版的同名小说集中的一篇。小说始终称青年为“他”，却把他的欲望、羞耻和自责写得像私人日记。异乡生活里，个人的孤独也缠着对祖国处境的忧虑。',
      question:'一个人独处时，他听见的那些评判来自哪里？',
      source:'https://www.gutenberg.org/cache/epub/27636/pg27636-images.html'
    },ink],
    ['时宜的个人摄影集','时宜','#735037',.98,'摄影与蓝晒 · 拖动照片墙，翻看五组作品','拖动画面漫游 · 点照片细看，再点收起',null,wall]
  ];
  const emblems=[
    'M5 38H41M5 30H14M5 22H12M16 31L19 22 35 6Q42 2 42 10L26 27ZM19 22L26 27M33 8L40 15',
    'M10 39V18a14 14 0 0 1 28 0v21ZM10 20H38M24 4V39M5 40H43M15 28l4-4M16 33l5-5',
    'M8 34C18 29 8 12 24 10C40 12 30 29 40 34ZM21 38q3 7 6 0M24 5V10M4 15l4 3M44 15l-4 3',
    'M3 20L44 5 29 41 20 27 11 34 13 25ZM13 25L44 5 20 27',
    'M11 6H37M11 40H37M14 6C14 23 34 26 34 40M34 6C34 23 14 26 14 40M18 35H30M24 24v6',
    'M24 3V14M24 30V42M5 22H16M32 22H43M11 9L18 16M30 28L37 35M11 35L18 28M30 16L37 9M24 18l3 4-3 4-3-4z',
    'M24 4C21 11 13 18 13 24a11 11 0 0 0 22 0C35 18 27 11 24 4ZM18 23q0 5 5 6M9 32C-9 44 57 44 39 32',
    'M5 14H14L17 9H31L34 14H43V38H5ZM14 25a10 10 0 1 0 20 0a10 10 0 1 0-20 0M37 18H40M18 25a6 6 0 0 1 6-6'
  ];
  // Keep the original activity theme IDs independent of the shelf order.
  const themes=new Map(books.map((volume,i)=>[volume,i]));
  books.unshift(books.pop());
  emblems.unshift(emblems.pop());
  const glyph=i=>'<svg viewBox="0 0 48 46" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.55" aria-hidden="true"><path d="'+emblems[i]+'"/></svg>';
  const number=n=>String(n+1).padStart(2,'0');
  function make(tag,parent,cls,text){
    const el=document.createElement(tag);el.className=cls;if(text!=null)el.textContent=text;
    parent.append(el);return el;
  }
  function button(parent,text,fn,cls='lb-btn'){
    const el=make('button',parent,cls,text);el.onclick=fn;return el;
  }
  function open(start,slot){
    if(!Number.isInteger(start)||!books[start])return;
    if(document.querySelector('#bookRoom'))return;
    const dialog=make('dialog',document.body,'');dialog.id='bookRoom';
    dialog.setAttribute('aria-label',books[start][0]);
    make('div',dialog,'lb-shade');
    const exit=button(dialog,'合上书　×',()=>leave(true),'lb-exit');
    let state='opening',scene,book,cover,world,dispose,minorBack,abort,queued=false;
    const motion=matchMedia('(prefers-reduced-motion: reduce)').matches?0:1;
    const ease='cubic-bezier(.24,.74,.22,1)';
    function anim(el,frames,ms,easing=ease){
      const a=el.animate(frames,{duration:ms*motion,easing,fill:'forwards'});
      return a.finished.catch(()=>{});
    }
    function leave(force=false){
      if(state==='inside'){if(force||!minorBack?.())closeBook();return}
      if(state==='opening')queued=true;
    }
    dialog.oncancel=e=>{e.preventDefault();leave()};
    // Focus can briefly fall back to body when the active tile is removed.
    const handleKey=e=>{
      if(!dialog.open)return;
      if(e.isComposing){e.stopPropagation();return}
      if(e.key==='Escape'||state!=='inside'||!dialog.contains(e.target))e.stopPropagation();
      if(e.key==='Escape'){e.preventDefault();if(!e.repeat)leave()}
    };
    document.addEventListener('keydown',handleKey,true);
    dialog.onwheel=e=>e.stopPropagation();
    dialog.addEventListener('keydown',e=>e.stopPropagation());
    dialog.showModal();exit.focus({preventScroll:true});
    slot?.hide();
    function flight(){
      const r=book.getBoundingClientRect();
      const origin=slot?.position()||{x:innerWidth/2,y:innerHeight*.75,height:innerHeight*.2};
      const x=origin.x-innerWidth/2,y=origin.y-innerHeight/2;
      return [
        {transform:'translate('+x+'px,'+y+'px) scale('+(origin.height/r.height)+') rotateY(88deg)'},
        {transform:'translate('+x*.8+'px,'+y*.88+'px) scale(.9) rotateY(67deg)',offset:.26},
        {transform:'translate(0,0) scale(1) rotateY(0deg)'}
      ];
    }
    function area(){
      const r=book.getBoundingClientRect();
      return 'translate('+(r.left-innerWidth/2)+'px,'+(r.top+r.height/2-innerHeight/2)+'px) scale('+r.width*1.94/innerWidth+','+r.height*.94/innerHeight+')';
    }
    async function read(i){
      const [title,author,color,,,,entry,run]=books[i];
      dialog.classList.add('lb-reading');
      scene=make('div',dialog,'lb-theatre');
      book=make('div',scene,'lb-book');book.style.setProperty('--cloth',color);
      make('div',book,'lb-binding',title);
      if(entry)make('div',book,'lb-half',entry.genre);
      else book.classList.add('lb-album');
      cover=make('div',book,'lb-cover');
      cover.innerHTML='<div class="lb-front"><small>65° N　 ·　 '+number(i)+'</small>'+glyph(i)+'<strong>'+title+'</strong><span>'+author+'</span></div><div class="lb-verso">'+glyph(i)+'<span>'+title+'</span></div>';
      if(!entry){
        const verso=cover.querySelector('.lb-verso');
        verso.innerHTML='<small>SHIYI　 /　 PHOTO JOURNAL</small><strong>时宜的个人摄影集</strong>';
        picture(verso,'cq3','lb-inset');
        make('p',verso,'','重庆的八月，四个月后又在蓝晒里显了一次影。');
        make('small',verso,'','五组作品　 /　 二十六幅');
      }
      const duration=motion?1:0;
      const unfold=[{transform:'rotateY(0deg)'},{transform:'rotateY(-179.8deg)'}];
      const shift=[{transform:'translateX(0)'},{transform:'translateX(50%)'}];
      await anim(book,flight(),610);
      // Don't let the resting transform affect the book measurements.
      book.getAnimations().forEach(a=>a.cancel());
      await Promise.all([anim(cover,unfold,570),anim(book,shift,570)]);
      world=make('div',dialog,'lb-world');world.dataset.no=themes.get(books[i]);
      const stage=make('div',world,'lb-stage');
      const bar=make('div',world,'lb-meta');
      make('small',bar,'',number(i)+' / '+number(books.length-1)+'　 ·　'+author);
      make('strong',bar,'',title);
      const hint=make('div',world,'lb-tip',books[i][5]);hint.setAttribute('role','status');
      const say=t=>hint.textContent=t||books[i][5];
      abort=new AbortController();
      const on=(el,type,fn,opts={})=>el.addEventListener(type,fn,{...opts,signal:abort.signal});
      let started=false,folio,about,begin;
      if(entry){
        folio=make('article',world,'lb-folio');
        folio.setAttribute('aria-label',title+' · 作品介绍');
        folio.style.setProperty('--cloth',color);
        const spread=make('div',folio,'lb-spread');
        const left=make('div',spread,'lb-titlepage');
        make('small',left,'','藏书　/　'+number(i));
        make('div',left,'lb-seal').innerHTML=glyph(i);
        make('h2',left,'',title);
        make('span',left,'lb-by',author);
        if(author!==entry.name)make('i',left,'',entry.name);
        const right=make('div',spread,'lb-intro');
        const line=make('div',right,'lb-chapter');
        make('strong',line,'','作品介绍');
        make('span',line,'',entry.genre);
        make('p',right,'',entry.first);
        make('p',right,'',entry.next);
        make('div',right,'lb-ask',entry.question);
        const foot=make('div',right,'lb-turn');
        begin=button(foot,entry.action+'　→',playPage,'lb-start');
        const ref=make('a',foot,'','作品资料 ↗');
        ref.href=entry.source;ref.target='_blank';ref.rel='noopener noreferrer';
        ref.setAttribute('aria-label','查看《'+title+'》作品资料（在浏览器新标签页打开）');
        about=button(world,'读简介',()=>showPage(true),'lb-btn lb-about');
        playPage();
      }else playPage();
      function showPage(show){
        stage.inert=show;
        world.classList.toggle('lb-onpaper',show);
        folio.hidden=!show;about.hidden=show;
        if(show&&started)begin.textContent='继续互动　→';
        if(state==='inside')(show?begin:about).focus({preventScroll:true});
      }
      function playPage(){
        if(entry)showPage(false);
        if(started)return;
        started=true;
        dispose=null;
        try{
          dispose=run({stage,say,on,motion:duration,back:fn=>minorBack=fn});
        }catch(error){
          console.error(error);
          say('这一页没能打开，请合上书再试一次。');
        }
      }
      world.inert=true;
      if(!entry){
        const r=book.getBoundingClientRect();
        const scale=Math.max(r.width/world.clientWidth,r.height/world.clientHeight);
        const side=(100-100*r.width/(scale*world.clientWidth))/2;
        const top=(100-100*r.height/(scale*world.clientHeight))/2;
        const from={transform:'translateX('+r.width/2+'px) scale('+scale+')',clipPath:'inset('+top+'% '+side+'%)'};
        const full={transform:'none',clipPath:'inset(0% 0%)'};
        world._fold=[full,from];
        await Promise.all([
          anim(world,[from,{...from,offset:.52,easing:'ease-in-out'},full],2200,'linear'),
          ...[bar,hint].map(el=>anim(el,[{opacity:0},{opacity:0,offset:.8},{opacity:1}],2200,'linear'))
        ]);
      }else await anim(world,[{transform:area(),opacity:0,borderRadius:'4%'},{opacity:1,offset:.28},{transform:'none',borderRadius:'0'}],650);
      world.inert=false;state='inside';
      if(queued)leave();
    }
    async function closeBook(){
      state='closing';world.inert=true;exit.focus({preventScroll:true});
      await anim(world,world._fold||[{transform:'none'},{transform:area(),opacity:0}],world._fold?800:530);
      abort.abort();dispose?.();minorBack=null;world.remove();
      await Promise.all([anim(cover,[{transform:'rotateY(-179.8deg)'},{transform:'rotateY(0deg)'}],490),
        anim(book,[{transform:'translateX(50%)'},{transform:'translateX(0)'}],490)]);
      dialog.classList.remove('lb-reading');
      await anim(book,flight().reverse().map(({transform})=>({transform})),540);
      document.removeEventListener('keydown',handleKey,true);
      slot?.restore();
      dialog.close();dialog.remove();
    }
    read(start);
  }

  function possibilities({stage,say,motion}){
    stage.classList.add('lb-writer');
    const page=make('div',stage,'lb-verse');
    make('small',page,'','选词练习　 /　 你的四行诗');
    const lines=[
      ['清晨窗上的雾','雨停前的屋檐','午后空着的长椅','夜里亮着的厨房'],
      ['等慢车','在下一站下车','走一条没走过的路','沿着旧路回家'],
      ['把好消息先写在纸上','在信里画一小片海','给沉默留一把椅子','在晚饭后谈论宇宙'],
      ['一句明天见','一盏留到最后的灯','不必说完的故事','还可以改变的答案']
    ];
    const picks=lines.map(()=>0);
    const buttons=lines.map((words,i)=>{
      const row=make('div',page,'lb-verse-line');
      make('span',row,'','我偏爱');
      const choice=button(row,words[0],()=>{
        picks[i]=(picks[i]+1)%words.length;
        choice.textContent=words[picks[i]];
        if(motion)choice.animate([{opacity:.25,transform:'translateY(4px)'},{opacity:1,transform:'none'}],300);
      },'lb-choice');
      return choice;
    });
    const foot=make('div',page,'lb-verse-foot');
    const done=button(foot,'读一遍　↗',()=>{
      const reading=page.classList.toggle('reading');
      buttons.forEach(b=>b.disabled=reading);
      done.textContent=reading?'继续选词':'读一遍　↗';
      say(reading?'这四行诗由你选词写成，合书后不会保存。':null);
    },'lb-start');
    button(foot,'换一组',()=>{
      buttons.forEach((b,i)=>{
        picks[i]=(picks[i]+1+Math.floor(Math.random()*(lines[i].length-1)))%lines[i].length;
        b.textContent=lines[i][picks[i]];
      });
    },'lb-mix');
  }

  // A viewport-sized pool of photographic prints, recycled across an infinite lattice.
  function wall({stage,say,on,back,motion}){
    const list=[];
    for(const [title,ids] of [['重庆 · 八月','cq1 cq2 cq3 cq4 cq5'],['风景摄影','scenery1 scenery2 scenery4 scenery5 scenery7 scenery9'],['时间','time1 time2 time3 time4'],['巴渝旧梦','cyan1 cyan2 cyan3 cyan4 cyan5'],['情绪的形状','emotion1 emotion2 emotion3 emotion4 emotion6 emotion7']]){
      for(const id of ids.split(' '))list.push([studioURL(id),title]);
    }
    stage.classList.add('lb-wall');
    stage.tabIndex=0;
    stage.setAttribute('aria-label','方向键移动照片墙，回车查看中间的照片');
    const pool=[];let x=0,y=0,dx=0,dy=0,w,h,pointer,frame,detail;
    const mod=(v,n)=>(v%n+n)%n;
    function layout(){
      const W=stage.clientWidth,H=stage.clientHeight;
      w=Math.max(166,Math.min(335,W*.235));h=w;
      // Preserve each tile's source until it actually leaves the viewport.
      const rows=Math.ceil(H/h)+3,cols=Math.ceil(W/w)+3;
      const stride=H>W?3:5;
      const start=Math.floor((-H/2-y)/h)-1;
      for(let r=start;r<start+rows;r++){
        const offset=x;
        const first=Math.floor((-W/2-offset)/w)-1;
        for(let col=first;col<first+cols;col++){
          const id=mod((col+r*stride)*7+2,list.length);
          const k=mod(r,rows)*cols+mod(col,cols);
          if(!pool[k]){
            const tile=button(stage,'',e=>{if(e.detail===0)inspect(tile.dataset.id)},'lb-shot');
            tile.tabIndex=-1;
            make('img',tile,'').draggable=false;pool[k]=tile;
          }
          const tile=pool[k];tile.hidden=false;
          if(tile.dataset.id!=id){tile.dataset.id=id;tile.firstChild.src=list[id][0];tile.firstChild.alt=list[id][1]}
          tile.style.cssText='width:'+w*.87+'px;height:'+h*.87+'px;transform:translate3d('+(W/2+offset+(col-.435)*w)+'px,'+(H/2+y+(r-.435)*h)+'px,0)';
        }
      }
      for(let k=rows*cols;k<pool.length;k++)pool[k].hidden=true;
    }
    function inspect(id){
      if(detail||id==null)return;
      cancelAnimationFrame(frame);
      detail=button(stage,'',dismiss,'lb-detail');
      const img=make('img',detail,'');img.src=list[id][0];img.alt=list[id][1];
      say(list[id][1]+'　 ·　点一下收起');detail.focus({preventScroll:true});
    }
    function dismiss(){if(!detail)return false;detail.remove();detail=null;stage.focus({preventScroll:true});say();return true}
    back(dismiss);
    function coast(){
      x+=dx;y+=dy;dx*=.91;dy*=.91;layout();
      if(Math.abs(dx)+Math.abs(dy)>.25)frame=requestAnimationFrame(coast);
    }
    on(stage,'pointerdown',e=>{
      if(detail||!e.isPrimary||e.button)return;
      cancelAnimationFrame(frame);dx=dy=0;
      pointer={x:e.clientX,y:e.clientY,id:e.target.closest('.lb-shot')?.dataset.id,moved:0};
      stage.setPointerCapture(e.pointerId);
    });
    on(stage,'pointermove',e=>{
      if(!pointer||!e.isPrimary)return;
      const a=e.clientX-pointer.x,b=e.clientY-pointer.y;
      pointer.moved+=Math.abs(a)+Math.abs(b);x+=a;y+=b;
      dx=.6*dx+.4*a;dy=.6*dy+.4*b;pointer.x=e.clientX;pointer.y=e.clientY;layout();
    });
    on(stage,'pointerup',e=>{
      if(!pointer||!e.isPrimary)return;
      if(pointer.moved<7)inspect(pointer.id);else if(motion)coast();
      pointer=null;
    });
    on(stage,'pointercancel',()=>pointer=null);
    on(stage,'wheel',e=>{e.preventDefault();if(!detail){x-=e.deltaX;y-=e.deltaY;layout()}},{passive:false});
    on(stage.parentElement.parentElement,'keydown',e=>{
      if(e.key==='Enter'&&e.target===stage&&!detail){
        e.preventDefault();
        const nearest=pool.filter(t=>!t.hidden).map(tile=>{
          const r=tile.getBoundingClientRect();
          return [Math.hypot(r.left+r.width/2-innerWidth/2,r.top+r.height/2-innerHeight/2),tile.dataset.id];
        }).sort((a,b)=>a[0]-b[0])[0];
        if(nearest)inspect(nearest[1]);
        return;
      }
      const v={ArrowRight:[-w,0],ArrowLeft:[w,0],ArrowDown:[0,-h],ArrowUp:[0,h]}[e.key];
      if(v&&!detail){e.preventDefault();x+=v[0];y+=v[1];layout()}
    });
    on(window,'resize',layout);layout();
    return ()=>cancelAnimationFrame(frame);
  }

  function picture(parent,id,cls){
    const p=make('img',parent,cls);p.alt='';p.draggable=false;p.src=studioURL(id);return p;
  }
  // Painting surfaces keep their coordinate system in CSS pixels.
  function surface(stage,on,resize){
    const el=make('canvas',stage,'lb-surface'),c=el.getContext('2d');
    const s={el,c};
    function size(){
      const d=Math.min(2,devicePixelRatio||1);
      s.w=stage.clientWidth;s.h=stage.clientHeight;
      el.width=s.w*d;el.height=s.h*d;c.scale(d,d);
      resize?.(s);
    }
    size();on(window,'resize',size);return s;
  }
  function strokes(el,on,start,move,finish){
    let p=null;
    on(el,'pointerdown',e=>{
      if(!e.isPrimary||e.button)return;
      el.setPointerCapture(e.pointerId);p=[e.clientX,e.clientY];start(...p);
    });
    on(el,'pointermove',e=>{
      if(!p||!e.isPrimary)return;
      move(e.clientX,e.clientY,...p);p=[e.clientX,e.clientY];
    });
    for(const k of ['pointerup','pointercancel','lostpointercapture'])on(el,k,e=>{
      if(p&&e.isPrimary){p=null;finish?.(e.clientX,e.clientY,k!=='pointerup')}
    });
  }
  function mist({stage,say,on}){
    make('div',stage,'lb-window');
    const coin=make('div',stage,'lb-coin','GOLD');
    let x,y,found=false;
    function fog({w,h,c}){
      x=w*.68;y=h*.61;
      c.globalCompositeOperation='source-over';
      const g=c.createLinearGradient(0,0,0,h);
      g.addColorStop(0,'#172f48');g.addColorStop(.53,'#91b2bd');g.addColorStop(1,'#3b5765');
      c.fillStyle=g;c.globalAlpha=.93;c.fillRect(0,0,w,h);c.globalAlpha=1;
      for(let i=0;i<w*h/920;i++){
        const u=Math.random()*w,v=Math.random()*h;
        c.fillStyle='#13293133';c.beginPath();c.ellipse(u,v,Math.random()*2+1,Math.random()*4+2,0,0,7);c.fill();
        c.fillStyle='#d8edf388';c.fillRect(u,v+1,1.5,2);
      }
      c.fillStyle='#f8edcdad';c.font='italic 24px Georgia';c.textAlign='center';c.fillText('The High Window',w/2,h*.45);
    }
    const s=surface(stage,on,fog);
    function rub(a,b,u=a,v=b){
      const {c}=s;c.globalCompositeOperation='destination-out';c.lineCap='round';c.lineWidth=82;
      c.strokeStyle='#000';c.beginPath();c.moveTo(u,v);c.lineTo(a,b+.1);c.stroke();
    }
    strokes(s.el,on,(a,b)=>{
      if(!found&&Math.hypot(a-x,b-y)<33&&s.c.getImageData(x*s.el.width/s.w,y*s.el.height/s.h,1,1).data[3]<60){
        found=true;coin.classList.add('found');s.el.style.opacity=0;say('找到了。现在想想，谁最不希望马洛追问它的来历？');
      }else rub(a,b)
    },rub);
    button(stage,'重新起雾',()=>{found=false;coin.classList.remove('found');s.el.style.opacity=1;fog(s);say()},'lb-btn lb-again');
  }
  function lights({stage,say}){
    const box=make('div',stage,'lb-school');
    const head=make('div',box,'lb-schoolhead','17 : 05　 /　 放学铃响了');
    const grid=make('div',box,'lb-grid');
    const squares=[];
    let mask,turns,level=0;
    function flip(n){
      mask^=1<<n;
      if(n%3>0)mask^=1<<(n-1);
      if(n%3<2)mask^=1<<(n+1);
      if(n>=3)mask^=1<<(n-3);
      if(n<6)mask^=1<<(n+3);
    }
    function show(){
      squares.forEach((b,i)=>{b.setAttribute('aria-pressed',!!(mask&(1<<i)));b.disabled=!mask});
      head.textContent=mask?'17 : 05　 /　 第 '+(level+1)+' 层　 ·　 '+turns+' 步':'17 : 06　 /　 教室安静了';
      again.textContent=mask?'重新开始':'再去一层';
      say(mask?null:'灯都熄了。今晚，是你最后一个离开。');
    }
    function reset(){
      mask=turns=0;
      [[0,8],[1,4,7],[0,2,6,8],[0,1,4,5,8]][level].forEach(flip);show();
    }
    for(let i=0;i<9;i++){
      const b=button(grid,'',()=>{flip(i);turns++;show()},'lb-pane');
      b.setAttribute('aria-label','教室 '+(i+1));squares.push(b);
    }
    const again=button(box,'重新开始',()=>{if(!mask)level=(level+1)%4;reset()});
    reset();
  }
  function letter({stage,say,motion}){
    
    const paper=make('div',stage,'lb-paper');
    make('small',paper,'','致一位朋友　　 /　　 未寄出的信');
    const field=make('textarea',paper,'');field.placeholder='再见，……';field.maxLength=76;
    field.setAttribute('aria-label','写一句告别');field.spellcheck=false;
    const plane=make('div',stage,'lb-air');plane.innerHTML='<svg viewBox="0 0 140 100"><path d="M2 13L138 0 35 51Z" fill="#fff5df"/><path d="M35 51L138 0 54 88Z" fill="#b09b7a"/><path d="M41 52L138 0 81 89Z" fill="#f6e0b9"/></svg>';
    let sent=false;
    const send=button(paper,'折好，放飞 ↗',()=>{
      if(sent){sent=false;field.value='';field.hidden=false;send.textContent='折好，放飞 ↗';paper.classList.remove('sent');say();field.focus();return}
      if(!field.value.trim()){field.focus();say('先写一句想说的话。');return}
      sent=true;send.disabled=true;field.blur();
      paper.animate([{transform:'rotate(-2deg)'},{transform:'rotate(-15deg) scale(.18,.04)',opacity:0}],{duration:460*motion,fill:'forwards'});
      const flight=plane.animate([{opacity:0,transform:'scale(.55)'},{opacity:1,offset:.1,transform:'translate(0,-6vh)'},{opacity:1,transform:'translate(23vw,-12vh) rotate(16deg) scale(.7)'},{opacity:0,transform:'translate(60vw,-42vh) rotate(-25deg) scale(.2)'}],{delay:360*motion,duration:1750*motion});
      flight.onfinish=()=>{
        if(!stage.isConnected)return;
        paper.getAnimations().forEach(a=>a.cancel());paper.classList.add('sent');field.value='';field.hidden=true;
        send.disabled=false;send.textContent='再写一封';say('风把它带走了。');
      };
    });
  }
  function words({stage,say,on,motion}){
    const pad=make('div',stage,'lb-poem');
    const options=make('div',stage,'lb-options');
    const phrases=['未来','寂静','无'];
    const prompt=['点一下「未来」，第一声已经过去','轻触「寂静」，打破此刻的安静','在空白里移动指尖'];
    let selected,quiet,stamp=0;
    const big=button(pad,'',()=>act(stage.clientWidth/2,stage.clientHeight/2),'lb-word');
    function act(x,y){
      if(selected===0){
        const d=new Date(),s=d.toTimeString().slice(0,8)+'.'+String(d.getMilliseconds()).padStart(3,'0');
        const label=make('span',pad,'lb-then','过去　'+s);
        label.animate([{opacity:1,transform:'translate(-50%,0)'},{opacity:0,transform:'translate(-50%,-14vh)'}],motion?2350:950).onfinish=()=>label.remove();
        big.textContent='未来';
      }else if(selected===1){
        quiet=!quiet;pad.classList.toggle('quiet',quiet);say(quiet?prompt[1]:'波纹散开了。再点一次，让它安静。');
      }else{
        const star=make('span',pad,'lb-star','✧');star.style.left=x+'px';star.style.top=y+'px';
        star.animate([{opacity:1},{opacity:0}],2100).onfinish=()=>star.remove();
      }
    }
    function choose(i){
      quiet=i===1;selected=i;big.textContent=phrases[i];say(prompt[i]);pad.className='lb-poem p'+i+(quiet?' quiet':'');
      pad.querySelectorAll('span').forEach(e=>e.remove());
      Array.from(options.children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
    }
    phrases.forEach((t,i)=>button(options,t,()=>choose(i)));
    on(pad,'pointermove',e=>{if(selected===2&&e.timeStamp-stamp>28){stamp=e.timeStamp;act(e.clientX,e.clientY)}});
    on(pad,'click',e=>{if(e.target===pad)act(e.clientX,e.clientY)});
    choose(0);
  }
  function fireworks({stage,say,on,motion}){
    make('div',stage,'lb-village');
    const s=surface(stage,on),c=s.c;
    const colors=['#fed998','#baf2eb','#ff9097','#ffd8eb','#b2baff'];
    let bursts=[],raf,held=0,seq=0;
    function burst(x,y,r){
      const color=colors[seq++%colors.length];
      bursts.push({x,y,r,color,t:performance.now()});bursts=bursts.slice(-7);
      if(!raf)paint();
    }
    function paint(){
      const now=performance.now();
      c.clearRect(0,0,s.w,s.h);
      c.globalCompositeOperation='lighter';
      bursts=bursts.filter(b=>now-b.t<1650);
      c.shadowBlur=5;
      for(const b of bursts){
        c.shadowColor=b.color;
        const t=Math.max(0,(now-b.t)/1650);
        c.strokeStyle=b.color;c.lineWidth=2.2;
        for(let j=0;j<92;j++){
          const a=j*2.4,l=b.r*(.52+.47*Math.cos(j*24.6)**2);
          const x=Math.cos(a)*l,y=Math.sin(a)*l;
          c.globalAlpha=(1-t*t)*(.8+.2*Math.cos(j+t*54));
          c.beginPath();
          for(let n of [-.088,0]){
            const q=motion?Math.max(0,t+n):.4+n;
            const reach=1-(1-q)**3;
            c.lineTo(b.x+reach*x,b.y+reach*y+q*q*104);
          }
          c.stroke();
        }
      }
      raf=bursts.length?requestAnimationFrame(paint):0;
    }
    strokes(s.el,on,()=>held=performance.now(),()=>{},(x,y,cancel)=>{
      if(!cancel)burst(x,y,Math.min(s.w*.45,85+Math.min(180,(performance.now()-held)/5)));
    });
    const id=setTimeout(()=>burst(s.w*.52,s.h*.4,Math.min(s.w/3,162)),680);
    button(stage,'放一簇',()=>burst(s.w*(.23+Math.random()*.54),s.h*(.23+Math.random()*.32),135),'lb-btn lb-again');
    return ()=>{clearTimeout(id);cancelAnimationFrame(raf)};
  }
  function ink({stage,on,motion}){
    const s=surface(stage,on),c=s.c;
    let strokesList=[],line,raf;
    const rings=[];
    function ripple(x,y){
      if(!motion)return;
      rings.push({x,y,time:performance.now()});
      if(rings.length>10)rings.shift();
    }
    function paint(){
      c.clearRect(0,0,s.w,s.h);
      const now=performance.now();
      strokesList=strokesList.filter(a=>!a.end||now-a.end<3850);
      for(const a of strokesList){
        const t=a.end?(now-a.end)/3850:0;
        c.save();c.lineCap=c.lineJoin='round';c.lineWidth=5+t*16;
        c.strokeStyle='#112d37';c.globalAlpha=.88*(1-t);
        c.beginPath();
        a.points.forEach(([x,y],i)=>c.lineTo(x+(motion?t*27*Math.sin(t*8+y*.04):0),y+(motion?t*t*(s.h+.08*x):0)));
        c.stroke();c.restore();
      }
      while(rings.length&&now-rings[0].time>1450)rings.shift();
      for(const r of rings){
        const t=(now-r.time)/1450;
        c.save();c.globalAlpha=(1-t)*.75;c.lineWidth=1.35;
        for(let i=0;i<3;i++){
          const size=8+88*Math.sqrt(t)-i*7;
          if(size<=0)continue;
          c.strokeStyle=i===1?'#528598':'#e6f6eb';
          c.beginPath();c.ellipse(r.x,r.y,size,size*.39,0,0,Math.PI*2);c.stroke();
        }
        c.restore();
      }
      raf=(strokesList.length||rings.length)?requestAnimationFrame(paint):0;
    }
    strokes(s.el,on,(x,y)=>{
      ripple(x,y);line={points:[[x,y],[x+.1,y+.1]]};strokesList.push(line);if(!raf)paint();
    },(x,y)=>{if(line&&line.points.length<3500)line.points.push([x,y])},(x,y,cancel)=>{if(line){line.end=performance.now();if(!cancel)ripple(x,y)}line=null});
    button(stage,'清空水面',()=>{strokesList=[];line=null;rings.length=0},'lb-btn lb-again');
  }
  return {open,books};
})();

