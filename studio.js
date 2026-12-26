// Illustration studies and annotated reconstructions of the project's revisions.
const revisions=[
  ['雪地里，路有多宽？','铺完灰色的路，整座山像被切开了。试着把路面擦掉，只留下上山的脚印。小狗走过的地方，爪印也会慢慢淡去。','雪地'],
  ['别让铃铛抢了戏','三只大铃铛一挂上去，树上原来的彩球都成了背景。把许愿铃缩成同样大小的圆球，用颜色区分愿望。','许愿'],
  ['让极光慢下来','最初的极光贴在天上，动起来以后又太急。把光幕的时间调到原来的八成，雪和水面仍按各自的节奏动。','极光']
];
function sketch(index,displayWidth){
  const el=document.createElement('canvas');
  // Draw fine lines close to their final pixel size so they survive downsampling.
  el.width=displayWidth?2*Math.ceil(Math.min(2400,displayWidth*devicePixelRatio*1.2)/2):1280;
  el.height=el.width/2;
  el.setAttribute('role','img');el.setAttribute('aria-label',revisions[index][0]+' · 修改前后示意图');
  const c=el.getContext('2d');c.scale(el.width/640,el.height/320);
  const red='#b65038',ink='#554439',blue='#466477',pine='#366a5e';
  function path(d,color=ink,w=2,fill){
    c.lineWidth=w>1?Math.max(w,580/el.width):w;c.lineJoin=c.lineCap='round';c.strokeStyle=color;
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    c.stroke(p);
  }
  function text(t,x,y,size,color=ink){
    c.fillStyle=color;c.font='italic '+size+'px "KaiTi","STKaiti",serif';c.fillText(t,x,y);
  }
  function oval(x,y,w,h,color,angle=0){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);c.fill();
  }
  c.fillStyle='#fff3d4';c.fillRect(0,0,640,320);
  for(let i=0;i<640;i+=16)path('M'+i+' 0v320 M0 '+i+'h640','#89582d18',1);
  text('N° 0'+(index+1)+'   /   65° N',25,32,displayWidth<320?24:21);
  c.textAlign='right';
  text('修改示意 · '+revisions[index][2],613,32,displayWidth<320?24:21,red);
  c.textAlign='left';
  path('M22 48L617 46',ink,1.3);
  for(let j=0;j<2;j++){
    c.save();c.translate(158+j*323,176);c.scale(.95,.92);
    if(index===0){
      path('M-130 -6Q-15 -105 130 -8 M-126 -4 Q-14 -102 122 -12',blue,1.6);
      path('M-51 -51v-34h102v34z',ink,2,'#ffefd0');
      path('M-59 -83l14 -24h83l19 23Z',ink,1.8,red);
      path('M-39 -86v-23l10 -17 11 17v23M-41 -109h24',ink,2,'#ffd599');
      for(let x of [-34,-12,10])path('M'+x+' -74h10v12h-10z M'+(x+5)+' -74v12',ink,1.6,'#ebb55f');
      path('M31 -51v-22h12v22',ink,2,ink);
      if(!j)path('M29 -50C-115 -6 26 45 -86 82H39Q76 41 11 7Q-13 -13 46 -50',blue,2,'#6b7888a3');
      else for(let k=0;k<18;k++){
        const t=k/17,x=34-t*72-26*Math.sin(t*6);
        oval(x+(k%2?6:-6),-46+t*132,2+t*2,3+t*4,blue,.4+Math.cos(t*6)*.52);
        if(k%2)oval(x+29,-43+t*126,2.6,2.9,'#91735b');
      }
      path('M-130 32l32 -14m-22 20l26 -16m164 -30l42 18m-33 -18l24 8',blue,1.3);
    }else if(index===1){
      path('M0 -106l-56 67 25 -5 -55 59 30 -4 -59 61Q0 98 115 70L57 9l32 6 -57 -59 24 5Z',pine,2,'#9eb49e88');
      path('M-51 -38Q0 -6 50 -38M-86 13Q0 57 86 10M-90 45Q0 90 87 45','#ad783b',3);
      for(const [x,y] of [[-34,-29],[35,-30],[22,27],[-54,57],[1,65],[76,50],[-67,10]])oval(x,y,7,7,'#c58c39');
      for(const [x,y,col] of [[0,-41,blue],[-37,13,'#e0a43d'],[42,15,red]]){
        c.save();c.translate(x,y);
        if(j){path('M0 -18v13',ink,2);oval(0,0,10,10,col);oval(-3,-4,2,2,'white')}
        else{path('M-29 18Q-19 7 -19 -10C-19 -38 19 -38 19 -10Q19 7 29 18Z',ink,2,col);oval(0,23,5,5,ink)}
        c.restore();
      }
    }else{
      path('M-130 66L-88 10 -45 43 -7 4 55 61 103 16 132 45 M-100 26l14 4 6 -11 M-23 23l14 5 11 -13 M-130 74H129',blue);
      for(let k=0;k<26;k++){
        c.save();c.translate(0,-k*1.9);
        path('M-125 -27C-50 30 -73 -41 -10 -29S73 -8 124 -83',k<10?'#31827288':'#46647741',2);c.restore();
      }
      text(j?'× 0.8':'× 1.0',28,-66,28,red);
    }
    if(!j)path('M-105 -84L86 73M98 -82L-101 66',red,3);
    const labels=[['路太重','留下脚印'],['太抢眼','藏进彩球'],['太快','慢一点']];
    c.textAlign='center';text(labels[index][j],0,125,26,j?pine:red);c.restore();
  }
  path('M280 161Q322 137 360 161L345 141M360 161l-23 4',red,3);
  return el;
}

function deskPapers(index=0,el=document.createElement('canvas')){
  const flat=el.classList.contains('desk-papers');
  el.width=flat?Math.min(840,Math.ceil(340*devicePixelRatio)):840;
  el.height=flat?Math.round(el.width*29/117):536;
  const c=el.getContext('2d'),sheet=sketch(index);
  c.scale(el.width/840,el.height/536);
  c.imageSmoothingQuality='high';
  for(const [a,x,y,fill] of [[.13,411,279,'#d49b59'],[-.18,384,273,'#ffdfa3'],[-.07,407,249,'#fbd598']]){
    c.save();c.translate(x,y);c.rotate(a);
    c.shadowColor='#54200ecc';c.shadowBlur=17*el.height/536;c.shadowOffsetY=13*el.height/536;
    c.fillStyle=fill;c.fillRect(-338,-190,676,380);c.shadowColor='transparent';
    c.drawImage(sheet,-329,-178,658,355);
    const light=c.createLinearGradient(-310,0,290,350);
    light.addColorStop(0,'#ffb34442');light.addColorStop(1,'#b950173d');
    c.fillStyle=light;c.fillRect(-337,-190,674,380);
    c.restore();
  }
  c.translate(747,290);c.rotate(.43);
  c.fillStyle='#5d230e66';c.fillRect(-13,-185,37,392);
  c.fillStyle='#57331b';c.fillRect(-14,-195,29,365);c.fillStyle='#eea83d';c.fillRect(-8,-191,14,360);
  c.fillStyle='#e6b179';c.fill(new Path2D('M-14 170H15L0 210Z'));
  c.fillStyle='#31211c';c.fill(new Path2D('M-6 195H6L0 210Z'));
  return el;
}

function studioVersions(){
  return [
    ['08 · 柔和暖棕','amber.png','把台灯、床头灯和照片墙的灯串连成一组暖色光源。窗外保留冷蓝的山和湖，坐在屋里也能感觉到外面的冷。'],
    ['09 · 对称全景窗','panes.png','第八稿里，右边的毛毡板挡住了一段湖面。我把它挪到画架左边，对齐四扇窗，给极光留出完整的视野。'],
    ['10 · 桌面音箱',painting.querySelector('img').src,'第九稿的书桌还有些空。把音箱摆在显示器右侧，保留左边台灯下的书写区。互动版的手稿就放在这里。']
  ];
}
function openStudies(which,index=0){
  const versions=studioVersions();
  const covers=[
    ['峡湾灯火',coverSource(),'封面设计　·　山坡上的红屋顶是第一眼看到的暖色，雪地里的脚印把视线引向亮着灯的门。'],
    ['窗前的冬夜',versions[2][1],'室内场景　·　用窗框接住极光的弧线，让暖光从阅读角一路铺到床边。']
  ];
  const group=which==='study'?versions:covers;
  const [title,src,body]=group[index];
  show(title,'<img class="portfolio-image" alt="小屋视觉作品"><span></span>',[
    ['上一幅',()=>openStudies(which,(index+group.length-1)%group.length)],
    ['下一幅',()=>openStudies(which,(index+1)%group.length)]
  ]);
  const image=panel.querySelector('.portfolio-image');image.src=src;
  image.nextElementSibling.textContent=body;
  const caption=document.createElement('small');
  caption.textContent=(which==='study'?'创作画册　/　窗景与桌面研究':'视觉设计　/　住在北纬 65°')+'　　 '+(index+1)+' / '+group.length;
  $('content').prepend(caption);
}

// Reuse one Blender mesh for the shelf and the interactive turntable.
let keepsakeGeometry;
function keepsakeMesh(){
  const T=THREE;
  if(!keepsakeGeometry){
    const [palette,v,f]=keepsakeData,coords=[],rgb=[];
    const colors=palette.map(h=>new T.Color('#'+h).toArray());
    for(let i=0;i<f.length;i+=4)for(let j=1;j<=3;j++){
      const k=f[i+j]*3;
      coords.push(v[k]/1000,v[k+1]/1000,v[k+2]/1000);
      rgb.push(...colors[f[i]]);
    }
    const geo=keepsakeGeometry=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    geo.computeVertexNormals();
  }
  return new T.Mesh(keepsakeGeometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.78,side:T.DoubleSide}));
}
function turntablePreview(){
  const T=THREE;
  let renderer;
  try{renderer=new T.WebGLRenderer({alpha:true,antialias:true})}catch{return null}
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-2.55,2.55,2.25,-2.25,.1,25);
  const house=keepsakeMesh();
  const key=new T.DirectionalLight(0xffe3c4,2.45);
  key.position.set(-3,6,4);
  scene.add(house,key,new T.HemisphereLight(0xfff8ed,0xe3bca9,1.65));
  renderer.setSize(680,600,false);
  const el=renderer.domElement;
  const small=document.createElement('canvas');small.width=340;small.height=300;
  let spin=-.51,tilt=.3,start;
  function draw(){
    cam.position.set(0,1.62+10*Math.sin(tilt),10*Math.cos(tilt));cam.lookAt(0,1.62,0);
    house.rotation.y=spin;renderer.render(scene,cam);
    const c=small.getContext('2d');c.clearRect(0,0,340,300);c.drawImage(el,0,0,340,300);
  }
  function dragStart(e){
    start=[spin,tilt,e.clientX,e.clientY];el.setPointerCapture(e.pointerId);
  }
  el.onpointerdown=dragStart;
  el.onlostpointercapture=()=>start=null;
  el.onpointermove=e=>{
    if(!start)return;
    spin=start[0]+(e.clientX-start[2])*.015;tilt=Math.min(1.24,Math.max(.04,start[1]+(e.clientY-start[3])*.009));
    draw();
  };
  el.className='turntable';el.setAttribute('aria-label','可拖动旋转的红顶小屋模型');
  draw();
  return {small,el,draw,get spin(){return spin},rotate(){spin+=Math.PI/4;draw()},reset(){spin=-.51;tilt=.3;draw()}};
}
