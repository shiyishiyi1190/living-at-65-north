// A stylised Pisces figure shared by the sky and the page index.
// Alrescha (alpha) joins the northern fish to the western Circlet.
// The cords are rotated and spaced for reading, not for celestial navigation.
const Pisces65=(()=>{
  const paths=[
    ['alpha','omicron','eta','chi','phi','tau','psi','chi'],
    ['alpha','xi','nu','mu','zeta','epsilon','delta','omega','iota'],
    ['iota','theta','seven','gamma','kappa','lambda','nineteen','iota']
  ];
  const pins=[
    ['home','时宜','alpha',1.27,'01'],
    ['read','书页','tau',1.04,'02'],
    ['lens','取景','eta',.96,'03'],
    ['film','放映','gamma',1.02,'04'],

  ];
  const points={
    alpha:[0,0],omicron:[6,15],eta:[10,31],chi:[16,46],phi:[11,55],tau:[16,68],psi:[22,57],
    xi:[5,2],nu:[12,8],mu:[18,11],zeta:[28,17],epsilon:[35,20],delta:[44,22],
    omega:[73,30],iota:[83,30],theta:[89,34],seven:[95,33],gamma:[100,27],
    kappa:[95,21],lambda:[86,21],nineteen:[81,25]
  };
  // Keep both fish legible when the two long cords have to be compressed.
  function place(width,height){
    const sx=width/100,sy=height/68;
    const unit=Math.min(sy*1.24,sx*1.28,Math.sqrt(sx*sy));
    return Object.fromEntries(Object.entries(points).map(([key,[x,y]])=>{
      let left=x*sx,top=(68-y)*sy;
      if(x>=80){left=width+(x-100)*unit;top=(68-27)*sy+(27-y)*unit}
      if(y>=46){left=16*sx+(x-16)*unit;top=(68-y)*Math.min(sy,unit*1.25)}
      return [key,[left,top]];
    }));
  }
  return {paths,pins,place};
})();


// A fixed patch of celestial directions for each upward glance. Translating
// the camera does not move the stars relative to the rest of the sky.
function createNorthSky(scene,root,camera,look,lower){
  const T=THREE, center=.875, range=108;
  const layout=Pisces65.pins;
  const holder=document.createElement('div');
  holder.id='north-sky';holder.hidden=true;
  holder.innerHTML='<div class="north-heading">窗边望见的双鱼座<small>点一颗星，读一页我的生活</small></div><div class="north-controls"><button type="button" class="pill">回到地面</button><button class="pill" type="button">拍下星空</button><button type="button" class="pill">对准星图</button></div>';
  root.append(holder);
  const [back,capture,align]=holder.querySelectorAll('button');
  back.onclick=lower;capture.onclick=snap;align.onclick=look;
  const stars=layout.map(([id,title,key,size])=>{
    const b=document.createElement('button');
    b.className='north-star';b.dataset.star=id;
    b.innerHTML='<span>'+title+'</span>';
    const hint=holder.querySelector('.north-heading small');
    const invitation=hint.textContent;
    const detail={home:'时宜 · 我给自己取的名字',read:'书架 · 夹在诗集里的一个词',lens:'相机 · 留三分之二给天空',film:'放映角 · 把刚拍的冬天投上幕布'}[id];
    b.setAttribute('aria-label',detail);
    for(const event of ['pointerenter','focus'])b.addEventListener(event,()=>hint.textContent=detail);
    for(const event of ['pointerleave','blur'])b.addEventListener(event,()=>hint.textContent=invitation);
    b.onclick=()=>{hint.textContent=invitation;northPages(id)};
    holder.insertBefore(b,back.parentElement);
    return {id,key,size,b,local:new T.Vector3(),point:new T.Vector3()};
  });
  const art=document.createElement('canvas'),ctx=art.getContext('2d');
  const texture=new T.CanvasTexture(art);
  texture.colorSpace=T.SRGBColorSpace;
  const layer=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
    map:texture,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false
  }));
  layer.visible=false;layer.renderOrder=-5;scene.add(layer);
  let bearing=null,focused=false,revision='',frame=0;
  function paint(){
    const ratio=camera.aspect;
    if(texture.version>1)texture.dispose();
    const sx=Math.min(1.34,ratio),sy=.82;
    const w=art.width=Math.round(1540*sx),h=art.height=Math.round(1540*sy);
    const f=Math.tan(camera.fov*Math.PI/360)*2;
    layer.scale.set(sx*f*range,sy*f*range,1);
    const width=w*.77,height=Math.min(h*(innerHeight<525 ? .59 : .68),width*1.22);
    const points=Pisces65.place(width,height);
    const k=Math.max(.85,Math.min(1.9,900/innerHeight));
    for(const xy of Object.values(points)){
      xy[0]+=(w-width)*.5;
      xy[1]+=(h-height)*.5-12*k;
    }
    for(const p of stars){
      const [x,y]=points[p.key];
      p.local.set(x/w-.5,.5-y/h,0);
    }
    // A pale gold current in one cord, moonlight in the other.
    ctx.lineJoin=ctx.lineCap='round';
    for(const [i,path] of Pisces65.paths.entries()){
      ctx.beginPath();
      for(const key of path)ctx.lineTo(...points[key]);
      ctx.lineWidth=1.1*k;
      ctx.strokeStyle=i===0?'#f8ddb457':'#cfdeea50';
      ctx.stroke();
    }
    function spark(x,y,r,warm){
      const halo=ctx.createRadialGradient(x,y,0,x,y,r*3.6);
      halo.addColorStop(0,warm?'#ffe8aeff':'#edfcffff');
      halo.addColorStop(.09,warm?'#ffbb57db':'#a4cbffdf');
      halo.addColorStop(.26,warm?'#ffab4544':'#608eff55');
      halo.addColorStop(1,'rgba(20,49,95,0)');
      ctx.fillStyle=halo;ctx.fillRect(x-4*r,y-4*r,r*8,r*8);
      ctx.beginPath();
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4,rr=i%2?r*.142:r;
        ctx.lineTo(x+Math.cos(a)*rr*.8,y+Math.sin(a)*rr);
      }
      ctx.closePath();ctx.fillStyle=warm?'#fff6d9':'#f7feff';ctx.fill();
    }
    for(const [key,[x,y]] of Object.entries(points)){
      const pin=stars.find(s=>s.key===key);
      const warm=!!pin||key==='alpha'||key==='tau'||key==='chi'||key==='phi'||key==='psi'||key==='omicron';
      const radius=pin?17*pin.size:4+key.length%4;
      spark(x,y,k*radius,warm);
    }
    texture.needsUpdate=true;
  }
  function focus(value){
    if(focused===value)return;
    focused=value;
    document.body.classList.toggle('star-gaze',value);
    $('sk-nav').textContent=value?'低头':'星图';
    $('sk-nav').setAttribute('aria-label',value?'低头回到地面':'星图');
    if(value)toast('');
  }
  function hide(){
    focus(false);holder.hidden=true;layer.visible=false;bearing=null;frame=0;
  }
  function update(yaw,pitch){
    if(pitch<.39){if(bearing!==null)hide();return}
    if(bearing===null)bearing=yaw;
    const size=innerWidth+'x'+innerHeight+':'+camera.fov;
    if(revision!==size){revision=size;paint()}
    layer.rotation.set(center,-bearing,0,'YXZ');
    layer.position.set(0,0,-range).applyQuaternion(layer.quaternion).add(camera.position);
    layer.material.opacity=T.MathUtils.smoothstep(pitch,.39,.69);
    layer.visible=true;
    focus(pitch>(focused ? .49 : .56));
    holder.hidden=!focused;
    if(!focused)return;
    // Only the angular coordinates affect projection. Skip DOM writes at rest.
    const current=[yaw,pitch,bearing,size].join('/');
    if(current===frame)return;
    frame=current;
    camera.updateMatrixWorld();layer.updateMatrixWorld();
    let count=0;
    for(const p of stars){
      const pt=p.point.copy(p.local).applyMatrix4(layer.matrixWorld).project(camera);
      const x=(pt.x+1)*innerWidth/2,y=(1-pt.y)*innerHeight/2;
      const show=pt.z<1&&pt.z>0&&x>27&&x<innerWidth-27&&y>50&&y<innerHeight-(innerHeight<510 ? 67 : 85);
      p.b.hidden=!show;
      if(show){
        count++;
        p.b.style.transform='translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0) translate(-50%,-50%)';
      }
    }
    align.hidden=count===stars.length;
    holder.classList.toggle('off-course',!count);
  }
  return {update,hide,center,get focused(){return focused},align(yaw){bearing=yaw;frame=0}};
}
