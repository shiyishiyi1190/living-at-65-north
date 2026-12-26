// One closed curve drives the terrain imprint, map, dog trail, lamps and finds.
const sledRoad=(()=>{
  const T=THREE;
  const curve=new T.CatmullRomCurve3([
    [-7,24],[-15,23.7],[-21,19],[-22,11],[-21,3],[-18,-4.4],[-12,-6.7],
    [-9.85,-3.2],[-8.95,2.4],[-5,7],[1,9.2],[6.1,10.8],[8.6,15.3],
    [11.2,18.25],[12.7,21.6],[10.1,24.1],[4,24.45]
  ].map(([x,z])=>new T.Vector3(x,0,z)),true);
  const length=curve.getLength(),n=Math.ceil(length*4);
  const points=curve.getSpacedPoints(n).map(p=>[p.x,p.z]);
  function at(d,w=0){
    const i=(Math.round(d*n/length)%n+n)%n,[x,z]=points[i];
    const [u,v]=points[(i+2)%n],[a,b]=points[(i+n-2)%n];
    const angle=Math.atan2(u-a,b-v);
    return {x:x+w*Math.cos(angle),z:z+w*Math.sin(angle),angle};
  }
  function closest(x,z){
    let d2=Infinity,k=0;
    for(let i=0;i<n;i++){
      const q=(x-points[i][0])**2+(z-points[i][1])**2;
      if(q<d2){k=i;d2=q}
    }
    return {distance:Math.sqrt(d2),along:k*length/n};
  }
  // Separate channels for packed snow, windrows and twin runner impressions.
  function mask(){
    const el=document.createElement('canvas');el.width=el.height=2048;
    const ctx=el.getContext('2d');ctx.fillStyle='#000';ctx.fillRect(0,0,2048,2048);
    ctx.scale(32,32);ctx.translate(36,22);ctx.lineJoin='round';
    function stroke(w,d,color){
      ctx.beginPath();
      for(let i=0;i<n;i++){
        const p=at(i*length/n,d);
        ctx.lineTo(p.x,p.z);
      }
      ctx.closePath();ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();
    }
    stroke(5.05,0,'#001600');stroke(4.72,0,'#005800');stroke(4.5,0,'#00ae00');
    stroke(4.26,0,'#00ff00');stroke(4,0,'#3d3700');stroke(3.78,0,'#a20000');stroke(3.34,0,'#ff0000');
    for(const sign of [-1,1]){
      stroke(.23,sign*.56,'#ff6500');stroke(.134,sign*.56,'#ff00ff');
      stroke(.055,sign*.93,'#ff005c');
    }
    const texture=new T.CanvasTexture(el);texture.flipY=false;texture.anisotropy=4;
    return texture;
  }
  // Light assistance only on the packed lane. Steering always overrides it.
  function follow(x,z,h){
    const {distance,along}=closest(x,z);
    if(distance>1.95)return 0;
    const f=Math.cos(at(along).angle-h);
    if(Math.abs(f)<.51)return 0;
    const p=at(along+Math.sign(f)*3.2);
    const delta=Math.atan2(p.x-x,z-p.z)-h;
    return Math.sin(delta)*Math.min(1,(1.95-distance)*1.9);
  }
  return {length,points,at,closest,mask,follow};
})();

function roadFurniture(T,scene,height,kit){
  const {group,box,cyl,lit,halo,mat,batchDetails}=kit;
  const steel=mat(0x243442),timber=mat(0x724638),brass=mat(0xb98946,.31,.46);
  const frost=mat(0xe6f3ff),lamp=lit(0xffe29d),posts=group(scene);
  for(let i=0;i<20;i++){
    const {x,z}=sledRoad.at(sledRoad.length*i/20,(i%2?1:-1)*2.56);
    if(Math.hypot(x-12.65,z-13.9)<2.65||Math.abs(x)<5&&z<8)continue;
    const y=height(x,z);
    cyl(posts,x,y+.41,z,.052,1.14,timber,.072,8);
    cyl(posts,x,y+.89,z,.073,.15,brass,.075,8);
    cyl(posts,x,y+1.04,z,.109,.24,lamp,.103,8);
    for(const dy of [.92,1.17])cyl(posts,x,y+dy,z,.132,.054,steel,.132,8);
    cyl(posts,x,y+1.239,z,.036,.106,frost,.163,8);
    halo(posts,x,y+1.04,z,1.41,0xffbf60,.61);
    halo(posts,x,y+.22,z,1.8,0xffce76,.18);
  }
  batchDetails(posts);
  // Low snow-capped branches can be jumped or crossed slowly.
  const logs=[17, sledRoad.length*.64].map(d=>{
    const p=sledRoad.at(d),g=group(scene,p.x,height(p.x,p.z),p.z);
    g.rotation.y=-p.angle;
    for(let j=-6;j<=6;j++){
      const u=j*.25,h=height(p.x+u*Math.cos(p.angle),p.z+u*Math.sin(p.angle))-g.position.y;
      cyl(g,u,h+.074,0,.107,.269,timber,.11,10).rotation.z=Math.PI/2;
      box(g,u,h+.161,0,.266,.063,.152,frost,.029);
      if(Math.abs(j)===5)box(g,u,h+.11,0,.082,.22,.22,0xbe4229,.033);
    }
    batchDetails(g);return p;
  });
  return logs;
}

