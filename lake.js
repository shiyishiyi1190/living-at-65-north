// The frozen inlet is part of the terrain. Physics, vegetation and both maps
// use this same shoreline, including its small inlets and the bank on the east.
const blueLake=(()=>{
  function radius(x,z){
    const u=(x+21.5)/9.7,v=(z-3.45)/11.6;
    return Math.sqrt(u*u+v*v)+.037*Math.sin(.56*x+.19*z)+.044*Math.cos(.7*z-.16*x);
  }
  const on=(x,z)=>radius(x,z)<1;
  const bank=(x,z)=>x< -8&&z<19&&radius(x,z)<1.12;
  function height(x,z,y){
    if(x> -4||z>24)return y;
    const d=radius(x,z);
    if(d>=1.94)return y;
    const t=Math.max(THREE.MathUtils.smoothstep(d,1.035,1.94),THREE.MathUtils.smoothstep(x,-12,-5));
    return .06+(y-.06)*t+.32*Math.sin(Math.PI*Math.sqrt(t))*(1-t);
  }
  return {radius,on,bank,height};
})();

function iceSurface(T,R,world,sky,material){
  // Sparse branching seams, trapped bubbles and a frosted transition to snow.
  let seed=56;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const c=document.createElement('canvas');c.width=c.height=1024;
  const brush=c.getContext('2d');
  brush.fillStyle='#000';brush.fillRect(0,0,1024,1024);
  function seam(x,z,a,n,w){
    const coords=new Path2D();coords.moveTo(x,z);
    for(let i=0;i<n;i++){
      a+=(rnd()-.5)*.37;
      const d=6+rnd()*18;x+=Math.cos(a)*d;z+=Math.sin(a)*d;
      coords.lineTo(x,z);
      if(w>.7&&rnd()>.79)seam(x,z,a+(rnd()-.5)*2.9,3+rnd()*8,w*.52);
    }
    brush.strokeStyle='#bdefff2d';brush.lineWidth=w*4;brush.stroke(coords);
    brush.strokeStyle='#ecfbffd4';brush.lineWidth=w;brush.stroke(coords);
  }
  for(let i=0;i<49;i++)seam(rnd()*1024,rnd()*1024,rnd()*6.28,7+rnd()*26,.35+rnd()*1.31);
  for(let i=0;i<220;i++){
    const x=rnd()*1024,z=rnd()*1024;
    for(let j=0;j<13;j++){
      brush.fillStyle='rgba(230,252,255,'+(.09+rnd()*.41)+')';brush.beginPath();
      brush.arc(x+(rnd()-.5)*23,z+(rnd()-.5)*20,rnd()**3*1.8+.36,0,Math.PI*2);brush.fill();
    }
  }
  const cracks=new T.CanvasTexture(c);
  const reflected=new T.PerspectiveCamera(),target=new T.WebGLRenderTarget(512,384,{depthBuffer:true});
  const projection=new T.Matrix4(),dir=new T.Vector3(),prior=new T.Vector3(),show={value:0};
  reflected.layers.set(2);
  const previous=material.onBeforeCompile;
  material.onBeforeCompile=function(shader,r){
    previous.call(this,shader,r);
    Object.assign(shader.uniforms,{lakeMap:{value:cracks},lakeView:{value:target.texture},
      lakeTransform:{value:projection},lakeFade:show});
    shader.fragmentShader='uniform sampler2D lakeMap,lakeView;uniform mat4 lakeTransform;uniform float lakeFade;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      if(site.x< -9. && site.y<17.){
        float radius=length((site-vec2(-21.5,3.45))/vec2(9.7,11.6))+
          .037*sin(.56*site.x+.19*site.y)+.044*cos(.7*site.y-.16*site.x);
        float frost=smoothstep(.90,1.02,radius+(drift-.5)*.072+(flecks-.5)*.017);
        if(frost<1.){
          vec2 uv=(site-vec2(-21.5,3.45))/26.+.5;
          float seam=texture2D(lakeMap,vec2(uv.x,1.-uv.y)).r;
          float haze=gravelNoise(site*.9);
          vec3 deep=mix(vec3(.014,.071,.164),vec3(.103,.301,.407),.36*haze+.16*drift+frost*.38);
          vec4 q=lakeTransform*vec4(groundPoint,1.);
          vec2 screen=.5+.5*q.xy/max(.001,q.w);
          float cosine=normalize(cameraPosition-groundPoint).y;
          vec3 mirror=texture2D(lakeView,clamp(screen+.0025*vec2(flecks-.5,drift-.5),0.,1.)).rgb;
          float gloss=(.64-.28*cosine)*lakeFade;
          vec3 ice=mix(deep,mirror,gloss)+.13*outgoingLight;
          ice+=vec3(.51,.78,.96)*(.51*seam+.21*pow(drift,6.)+.057*haze);
          ice+=vec3(.30,.53,.61)*(lane.r*.15+lane.g*.5+lane.b*.86);
          outgoingLight=mix(ice,outgoingLight,frost);
        }
      }
      #include <opaque_fragment>
    `);
  };
  // Only sky, trees and the moving team are in the reflection pass.
  function setup(){
    sky.layers.enable(2);
    world.traverse(o=>{if(o.isLight)o.layers.enable(2)});
  }
  function draw(camera){
    const d=blueLake.radius(camera.position.x,camera.position.z);
    show.value=1-T.MathUtils.smoothstep(d,1.25,1.91);
    if(show.value<=0)return;
    reflected.position.copy(camera.position);reflected.position.y=.12-camera.position.y;
    camera.getWorldDirection(dir);dir.y*=-1;
    reflected.lookAt(dir.add(reflected.position));
    reflected.projectionMatrix.copy(camera.projectionMatrix);
    reflected.updateMatrixWorld(true);
    projection.multiplyMatrices(reflected.projectionMatrix,reflected.matrixWorldInverse);
    prior.copy(sky.position);sky.position.copy(reflected.position);
    const auto=R.shadowMap.autoUpdate;
    R.shadowMap.autoUpdate=false;
    R.setRenderTarget(target);R.render(world,reflected);R.setRenderTarget(null);
    R.shadowMap.autoUpdate=auto;sky.position.copy(prior);
  }
  return {draw,setup,hide(){show.value=0}};
}

// Layered branch silhouettes on intersecting planes keep distant spruce, pine
// and birch legible from ground level without building thousands of needle meshes.
function distantWoods(T,world,height){
  let seed=54293;
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const sheet=document.createElement('canvas');sheet.width=1536;sheet.height=1024;
  const b=sheet.getContext('2d');b.lineCap='round';
  function stroke(x,y,u,v,w,color){
    b.beginPath();b.moveTo(x,y);b.lineTo(u,v);b.lineWidth=w;b.strokeStyle=color;b.stroke();
  }
  for(let k=0;k<8;k++){
    b.save();b.translate((k%4)*384+192,Math.floor(k/4)*512);
    b.beginPath();b.rect(-188,4,376,504);b.clip();
    const lean=(r()-.5)*49,leafless=k>=6;
    const trunk=y=>lean*(1-y/500)+4*Math.sin(y*.016);
    const bark=leafless?'#bbb7b4':'#544b47';
    for(let y=25;y<506;y+=12)stroke(trunk(y),y,trunk(y+12),y+12,1+y/35,bark);
    if(leafless){
      function limb(x,y,a,h,w,level){
        const xx=x+h*Math.sin(a),yy=y-h*Math.cos(a);
        stroke(x,y,xx,yy,w,level>3?bark:'#647384');
        if(level===0)return;
        limb(xx,yy,a*.8+(r()-.5)*.84,h*.76,w*.75,level-1);
        limb(xx,yy,a+(r()-.5)*1.9,h*.6,w*.63,level-1);
      }
      for(let i=0;i<26;i++){
        const y=126+r()*277;
        limb(trunk(y),y,(i%2?1:-1)*(.21+r()*.8),32+r()*48,2+r()*3,5);
      }
    }else{
      const lift=[.8,.62,.77,.85,.54,.79][k],load=[.44,.61,.87,.3,.79,.65][k];
      for(let i=0;i<43;i++){
        const v=(43-i)/43,y=18+457*lift*v;
        for(const side of [-1,1]){
          const span=19+Math.pow(v,k%3===0?.9:.61)*(78+r()*75);
          const len=span*(.72+.28*r()),x=trunk(y),drop=(.19+.32*r())*len;
          const dark=['#223e47','#294a51','#2a4449','#485e61'][Math.floor(r()*4)];
          const frost=['#809ba8','#9fb3bd','#b9cddb','#dee6eb'][Math.floor(r()*4)];
          stroke(x,y,x+side*len,y+drop,3+v*4,dark);
          for(let j=0;j<20;j++){
            const t=j/20,xx=x+side*len*t,yy=y+drop*t*(1.37-.37*t);
            const sz=(.35+r())*(1-.6*t)*(15+18*v);
            stroke(xx,yy,xx+side*sz*.67,yy+sz,4+r()*5,dark);
            if(r()<load)stroke(xx,yy-3,xx+side*sz*.92,yy+sz*.62,3+r()*7,frost);
          }
        }
      }
    }
    b.restore();
  }
  const texture=new T.CanvasTexture(sheet);texture.colorSpace=T.SRGBColorSpace;
  const paint=new T.MeshStandardMaterial({map:texture,alphaTest:.36,side:T.DoubleSide,roughness:1,vertexColors:true});
  const cells=new Map();
  for(let i=0;i<930;i++){
    const x=r()*146-73,z=r()*94-14;
    if(Math.hypot(x+15.4,z-30.1)<4||(Math.abs(x)<30&&z<32)||(Math.abs(x-18)<5&&z<39)||blueLake.radius(x,z)<1.3)continue;
    const cluster=Math.sin(.29*x+.16*z)*Math.cos(.21*z);
    if(cluster<-.34&&r()<.77)continue;
    const k=Math.floor(r()*8),h=(1.6+4.82*r())*(1+.18*cluster);
    const y=height(x,z)-.14,w=h*(.232+r()*.216);
    const color=.9+r()*.49,base=r()*3.14,id=Math.floor(x/24)+','+Math.floor(z/24);
    if(!cells.has(id))cells.set(id,{v:[],uv:[],c:[],i:[]});
    const cell=cells.get(id);
    // A sloping crown reads as separate whorls from the aerial map, too.
    if(k<6&&Math.abs(x)<49&&z<52){
      for(let j=0;j<17;j++){
        const t=j/17,angle=base+j*2.4,ax=Math.sin(angle),az=Math.cos(angle);
        const span=w*(.9-.74*t),a=span*.57,dy=(.32+.60*t)*h,dy2=dy-.32*span;
        const o=cell.v.length/3,xx=x+ax*span,zz=z+az*span;
        cell.v.push(x-az*a,y+dy,z+ax*a,x+az*a,y+dy,z-ax*a,xx+az*a,y+dy2,zz-ax*a,xx-az*a,y+dy2,zz+ax*a);
        const u=(k%4)*.25,v=k>=4?0:.5;
        cell.uv.push(u,v+.118,u+.25,v+.118,u+.25,v+.49,u,v+.49);
        for(const m of [.68,.68,1.32,1.32])cell.c.push(m*color,m*color,m*color);
        cell.i.push(o,o+1,o+2,o,o+2,o+3);
      }
    }
    for(let j=0;j<3;j++){
      const a=base+j*Math.PI/3,dx=w*Math.cos(a),dz=w*Math.sin(a),o=cell.v.length/3;
      const u=(k%4)*.25,v=k>=4?0:.5;
      cell.v.push(x-dx,y,z-dz,x+dx,y,z+dz,x+dx,y+h,z+dz,x-dx,y+h,z-dz);
      cell.uv.push(u,v,u+.25,v,u+.25,v+.5,u,v+.5);
      for(const m of [.55,.55,1,1])cell.c.push(m*color,m*color,m*color);
      cell.i.push(o,o+1,o+2,o,o+2,o+3);
    }
  }
  for(const cell of cells.values()){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(cell.v,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(cell.uv,2));
    g.setAttribute('color',new T.Float32BufferAttribute(cell.c,3));
    g.setIndex(cell.i);g.computeVertexNormals();
    const forest=new T.Mesh(g,paint);
    forest.raycast=()=>{};forest.layers.enable(2);world.add(forest);
  }
}
