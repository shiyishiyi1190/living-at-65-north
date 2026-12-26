// Only anonymous, web-sized copies of the selected student work are published.
// [title, course, term, proof, full image]
const openExhibit=(()=>{
  const works=[
    ['石膏胸像','石膏素描',1,'proof05.webp','folio05.webp'],
    ['素描静物','素描静物写生',1,'proof59.webp','folio59.webp'],
    ['陶罐与果蔬','色彩静物',1,'proof07.webp','folio07.webp'],
    ['平行透视','绘画透视学',1,'proof65.webp','folio65.webp'],
    ['成角透视','绘画透视学',1,'proof66.webp','folio66.webp'],
    ['提琴联想','创意思维',1,'proof61.webp','folio61.webp'],
    ['提琴世界','创意思维',1,'proof62.webp','folio62.webp'],
    ['彩色旋律','创意思维',1,'proof60.webp','folio60.webp'],
    ['长征路上','文化课美术作业',1,'proof64.webp','folio64.webp'],
    ['国安有我','文化课美术作业',1,'proof63.webp','folio63.webp'],
    ['解放桥','创意素描',2,'proof16.webp','folio16.webp'],
    ['解放桥 · 桥影','创意素描',2,'proof17.webp','folio17.webp'],
    ['解放桥 · 海河纪事','创意素描',2,'proof18.webp','folio18.webp'],
    ['中国传统器物','创意素描',2,'proof68.webp','folio68.webp'],
    ['书法通识','书法通识',2,'proof67.webp','folio67.webp'],
    ['色彩研究','创意色彩',2,'proof25.webp','folio25.webp'],
    ['婺源篁岭','写生手记',2,'proof09.webp','folio09.webp'],
    ['执伞','写生手记',2,'proof10.webp','folio10.webp'],
    ['白墙黛瓦','风景写生',2,'proof11.webp','folio11.webp'],
    ['山间四景','风景写生',2,'proof12.webp','folio12.webp'],
    ['暮色山谷','风景写生',2,'proof13.webp','folio13.webp'],
    ['巷口','建筑写生',2,'proof14.webp','folio14.webp'],
    ['树下人家','建筑写生',2,'proof15.webp','folio15.webp'],
    ['黑白构成','素描语言',2,'proof58.webp','folio58.webp'],
    ['纸上折光','半立体构成',3,'proof45.webp','folio45.webp'],
    ['层叠','半立体构成',3,'proof46.webp','folio46.webp'],
    ['三角之间','半立体构成',3,'proof47.webp','folio47.webp'],
    ['玫瑰与纸','材料构成',3,'proof48.webp','folio48.webp'],
    ['聚合','材料构成',3,'proof49.webp','folio49.webp'],
    ['绒花','材料构成',3,'proof50.webp','folio50.webp'],
    ['花簇 · 正面','立体综合',3,'proof51.webp','folio51.webp'],
    ['花簇 · 侧面','立体综合',3,'proof52.webp','folio52.webp'],
    ['花簇 · 背面','立体综合',3,'proof53.webp','folio53.webp'],
    ['花簇 · 光色','立体综合',3,'proof54.webp','folio54.webp'],
    ['构成习作集','立体构成',3,'proof56.webp','folio56.webp']
  ];
  const groups=['绘画全览','大一上','大一下','立体构成'];
  const pad=n=>String(n).padStart(2,'0');
  let selected=works[0];
  openExhibit.preview=title=>title?works.find(w=>w[0]===title)?.[3]:selected[3];
  openExhibit.artwork=title=>works.find(w=>w[0]===title)?.[4];
  function openExhibit(start){
    if(document.getElementById('exhibit'))return;
    let term=0;
    selected=works.find(w=>w[0]===start)||works[0];
    const panel=document.createElement('dialog');
    panel.id='exhibit';
    panel.setAttribute('aria-label','大一作品展');
    panel.innerHTML='<div class="ex-top"><div class="ex-brand"><i>01</i>大一作品展</div><div class="ex-tabs" role="group" aria-label="选择作品分组"></div><div class="ex-links"><button class="ex-projects">去电脑 ↗</button><button class="ex-close" aria-label="关闭画展">×</button></div></div>'+
      '<div class="ex-stage" role="group" aria-label="左右拖动浏览作品"></div>'+
      '<div class="ex-bottom"><div class="ex-label" aria-live="polite"></div><div class="ex-step"><button aria-label="上一件">‹</button><span></span><button aria-label="下一件">›</button></div><div class="ex-hint">左右拖动选画　·　点击放大</div></div>'+
      '<div class="ex-view" hidden><img draggable="false"><button aria-label="返回画展">×</button><div><button aria-label="缩小">−</button><button aria-label="还原大小">100%</button><button aria-label="放大">＋</button></div></div>';
    const q=s=>panel.querySelector(s);
    const stage=q('.ex-stage'),zoomView=q('.ex-view'),image=q('.ex-view img');
    const tabs=groups.map((label,k)=>{
      const b=document.createElement('button');
      b.textContent=label;b.onclick=()=>filter(k);q('.ex-tabs').append(b);return b;
    });
    let list=[],pos=0,goal=0,step=1,frame=0,then=0,drag=null,wheel=0,lastWheel=0;
    const cards=new Map();
    let width=0,size=0;
    function measure(){
      width=stage.clientWidth;
      size=Math.min(width*(width<640?.68:.31),stage.clientHeight*.79);
      stage.style.setProperty('--paper',size+'px');
      step=size*(width<640?.86:.94);
    }
    const wrap=n=>(n%list.length+list.length)%list.length;
    const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
    function filter(k){
      if(term!==k)cabinAudio.folio();
      term=k;drag=null;
      list=works.filter(w=>k?w[2]===k:w[2]!==3);
      tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===k)));
      pos=goal=Math.max(0,list.indexOf(selected));
      cards.clear();stage.replaceChildren();layout();label();
    }
    const post=document.createElement('button');
    post.className='ex-post';post.textContent='✉  拆开随画来信';
    post.onclick=()=>{panel.close();house.post.fromArt(selected[0])};
    q('.ex-bottom').append(post);
    function label(){
      const i=wrap(goal);
      selected=list[i];
      post.hidden=!house.post.accepts(selected[0]);
      q('.ex-step span').textContent=pad(i+1)+'　/　'+pad(list.length);
      q('.ex-label').textContent=(selected[2]===1?'大一上':'大一下')+'　·　'+selected[1];
      if(!zoomView.hidden)showImage();
    }
    function card(index){
      const [title,,,src]=list[wrap(index)];
      const b=document.createElement('button'),photo=document.createElement('img'),caption=document.createElement('span');
      b.className='ex-piece';b.dataset.index=index;
      photo.draggable=false;photo.alt='';photo.src=src;
      caption.textContent=title;b.append(photo,caption);stage.append(b);
      b.onclick=e=>{if(e.detail===0)pick(index)};
      cards.set(index,b);return b;
    }
    // Keep only the visible part of the circular exhibition mounted.
    function layout(){
      const reach=Math.min(Math.ceil(width/(step*1.65)) + 1,Math.max(2,Math.floor(list.length/2)));
      const mid=Math.round(pos);
      for(const [i,b] of cards)if(Math.abs(i-mid)>reach){b.remove();cards.delete(i)}
      for(let i=mid-reach;i<=mid+reach;i++){
        const b=cards.get(i)||card(i),d=i-pos,a=Math.abs(d),t=Math.min(1,a);
        const x=step*(d-.14*Math.sign(d)*Math.max(0,a-1));
        const y=Math.min(2,a)*size*.048;
        const tilt=clamp(d,-1.6,1.6);
        b.style.transform='translate(-50%,-50%) translate('+x+'px,'+y+'px) perspective('+(size*3.8)+'px) rotateY('+(-tilt*21)+'deg) rotateZ('+(tilt*5.7)+'deg) scale('+(1-.12*t-.07*Math.max(0,a-1))+')';
        b.style.zIndex=String(50-Math.round(a*10));
        b.style.opacity=String(list.length<=3?clamp(3-2*a,0,1):1-.08*t-.15*Math.max(0,a-1));
        b.style.pointerEvents=list.length<=3&&a>=1.5?'none':'';
        // With two pictures, show the other work only once at rest.
        if(list.length===2 && i!==mid && i!==mid+(wrap(mid)?-1:1)){
          b.style.opacity='0';b.style.pointerEvents='none';
        }
        b.tabIndex=i===mid?0:-1;
        b.setAttribute('aria-current',String(i===mid));
      }
    }
    function glide(now){
      const dt=Math.min(50,now-then);then=now;
      pos+=(goal-pos)*(1-Math.exp(-dt/97));
      if(Math.abs(goal-pos)<.001)pos=goal;
      layout();
      frame=pos===goal?0:requestAnimationFrame(glide);
    }
    function to(index){
      if(wrap(index)!==wrap(goal))cabinAudio.folio();
      goal=index;label();
      if(!zoomView.hidden||reduced){
        cancelAnimationFrame(frame);frame=0;pos=goal;layout();return;
      }
      if(!frame){then=performance.now();frame=requestAnimationFrame(glide)}
    }
    function pick(index){
      if(index!==goal){to(index);return}
      cancelAnimationFrame(frame);frame=0;pos=goal;layout();
      zoomView.hidden=false;stage.inert=true;q('.ex-top').inert=true;
      showImage();q('.ex-view>button').focus({preventScroll:true});
    }
    function back(){
      if(zoomView.hidden){panel.close();return}
      zoomView.hidden=true;stage.inert=false;q('.ex-top').inert=false;
      image.removeAttribute('src');touches.clear();
      cards.get(goal)?.focus({preventScroll:true});
    }
    stage.onpointerdown=e=>{
      if(e.button!==0||drag)return;
      cancelAnimationFrame(frame);frame=0;
      stage.setPointerCapture(e.pointerId);
      drag={id:e.pointerId,x:e.clientX,start:pos,time:e.timeStamp,last:e.clientX,speed:0,hit:e.target.closest('.ex-piece'),moved:false};
      stage.classList.add('dragging');
    };
    stage.onpointermove=e=>{
      if(drag?.id!==e.pointerId)return;
      const dx=e.clientX-drag.x;
      if(Math.abs(dx)>5)drag.moved=true;
      if(!drag.moved)return;
      const dt=e.timeStamp-drag.time;
      if(dt>=8){
        drag.speed=(drag.last-e.clientX)/step/dt;
        drag.last=e.clientX;drag.time=e.timeStamp;
      }
      pos=drag.start-dx/step;
      if(list.length<=3)pos=clamp(pos,drag.start-1,drag.start+1);
      layout();
    };
    stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=e=>{
      if(drag?.id!==e.pointerId)return;
      const d=drag;drag=null;stage.classList.remove('dragging');
      if(!d.moved&&d.hit&&e.type==='pointerup'){pick(+d.hit.dataset.index);return}
      const momentum=e.timeStamp-d.time<95?clamp(d.speed*120,-1,1):0;
      to(Math.round(pos+momentum));
    };
    stage.onwheel=e=>{
      e.preventDefault();if(drag)return;
      const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
      if(e.timeStamp-lastWheel<145)return;
      wheel+=delta*(e.deltaMode?25:1);
      if(Math.abs(wheel)>=60){to(goal+Math.sign(wheel));wheel=0;lastWheel=e.timeStamp}
    };

    let zoom=1,x=0,y=0;
    const touches=new Map();
    function setZoom(z,px=0,py=0){
      z=clamp(z,1,5);
      const mx=Math.max(0,(image.clientWidth*z-zoomView.clientWidth)/2);
      const my=Math.max(0,(image.clientHeight*z-zoomView.clientHeight)/2);
      x=clamp(px+(x-px)*z/zoom,-mx,mx);
      y=clamp(py+(y-py)*z/zoom,-my,my);
      zoom=z;
      image.style.transform='translate('+x+'px,'+y+'px) scale('+zoom+')';
      zoomView.style.cursor=z>1?'grab':'zoom-in';
      q('.ex-view div button:nth-child(2)').textContent=Math.round(z*100)+'%';
    }
    function showImage(){
      touches.clear();image.alt=selected[0];image.src=selected[4];setZoom(1);
    }
    const [minus,reset,plus]=zoomView.querySelectorAll(':scope > div > button');
    minus.onclick=()=>setZoom(zoom/1.5);reset.onclick=()=>setZoom(1);plus.onclick=()=>setZoom(zoom*1.5);
    zoomView.onwheel=e=>{
      e.preventDefault();setZoom(zoom*Math.exp(-e.deltaY*.002),e.clientX-innerWidth/2,e.clientY-innerHeight/2);
    };
    zoomView.onpointerdown=e=>{
      if(e.target.closest('button')||e.button!==0)return;
      if(touches.size)touches.forEach(p=>p.moved=true);
      zoomView.setPointerCapture(e.pointerId);
      touches.set(e.pointerId,{x:e.clientX,y:e.clientY,start:e.clientX,moved:touches.size>0});
    };
    zoomView.onpointermove=e=>{
      const p=touches.get(e.pointerId);if(!p)return;
      const other=Array.from(touches.values()).find(t=>t!==p);
      if(other){
        const distance=(a,b)=>Math.max(1,Math.hypot(a-other.x,b-other.y));
        setZoom(zoom*distance(e.clientX,e.clientY)/distance(p.x,p.y));
        p.moved=other.moved=true;
      }else{
        const dx=e.clientX-p.x,dy=e.clientY-p.y;
        if(Math.abs(e.clientX-p.start)>5||Math.abs(dy)>3)p.moved=true;
        if(zoom>1){x+=dx;y+=dy;setZoom(zoom)}
      }
      p.x=e.clientX;p.y=e.clientY;
    };
    zoomView.onpointercancel=e=>touches.delete(e.pointerId);
    zoomView.onpointerup=e=>{
      const p=touches.get(e.pointerId);if(!p)return;
      touches.delete(e.pointerId);
      if(touches.size)return;
      if(!p.moved)setZoom(zoom===1?2:1,e.clientX-innerWidth/2,e.clientY-innerHeight/2);
      else if(zoom===1&&Math.abs(e.clientX-p.start)>48)to(goal+Math.sign(p.start-e.clientX));
    };
    q('.ex-step button').onclick=()=>to(goal-1);
    q('.ex-step button:last-child').onclick=()=>to(goal+1);
    q('.ex-close').onclick=q('.ex-view>button').onclick=back;
    q('.ex-projects').onclick=()=>{panel.close();cabin.explore('desk');openDesktop()};
    panel.onkeydown=e=>{
      e.stopPropagation();
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();to(goal+(e.key==='ArrowRight'?1:-1));
      }else if(e.key==='Escape'){e.preventDefault();back()}
      else if(e.key==='Enter'&&e.target===panel){e.preventDefault();pick(goal)}
    };
    panel.oncancel=e=>{e.preventDefault();back()};
    const resize=()=>{measure();layout();setZoom(zoom)};
    panel.onclose=()=>{
      cabin.refreshEasel(cards.get(goal)?.querySelector('img'));
      cancelAnimationFrame(frame);window.removeEventListener('resize',resize);panel.remove();
    };
    document.body.append(panel);panel.showModal();measure();filter(term);cabinAudio.folio(true);
    panel.focus({preventScroll:true});
    window.addEventListener('resize',resize);
  };
  return openExhibit;
})();

