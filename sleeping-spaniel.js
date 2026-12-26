// A separate resting pose keeps the outdoor walking rig and gait untouched.
function sleepingSpaniel(T,dog,kit){
  const {group,mesh,oval,mat,shadow}=kit;
  const data=sleepingMesh;
  const linear=Float32Array.from({length:256},(_,i)=>T.ColorManagement.toWorkingColorSpace(
    new T.Color(i/255,0,0),T.SRGBColorSpace).r);
  // Fine undercoat between the longer sculpted locks. Use a separate seed so
  // changing the groom never reorders books or decorations elsewhere in the room.
  let seed=86;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const silk=kit.draw(512,512,(c,w,h)=>{
    c.fillStyle='#fff';c.fillRect(0,0,w,h);
    for(let i=0;i<7400;i++){
      const x=random()*w,y=random()*h,length=5+random()*34;
      c.strokeStyle='rgba(78,55,42,'+(.025+.145*random())+')';
      c.lineWidth=.4+random()*.9;
      c.beginPath();c.moveTo(x,y);
      c.quadraticCurveTo(x+3*Math.sin(.11*y+.09*x),y+length*.6,x+(random()-.5)*5,y+length);
      c.stroke();
    }
  });
  silk.wrapS=silk.wrapT=T.MirroredRepeatWrapping;
  const coat=new T.MeshStandardMaterial({vertexColors:true,map:silk,roughness:1});
  const tufts=[];
  function unpack(s,Type){
    const src=atob(s),bytes=new Uint8Array(src.length);
    for(let i=0;i<src.length;i++)bytes[i]=src.charCodeAt(i);
    return new Type(bytes.buffer);
  }
  function surface(parent,src,hair=false){
    const g=new T.BufferGeometry(),pos=unpack(src.pos,Int16Array);
    const rgb=unpack(src.color,Uint8Array),norm=unpack(src.norm,Int8Array);
    const colors=new Float32Array(pos.length),normals=new Int8Array(pos.length);
    const n=rgb.length/3,steps=hair?7:1;
    const shade=[.89,.94,.95,1.08,1,1.1,1.12];
    const uv=new Float32Array(pos.length/3*2);
    for(let i=0;i<n;i++){
      for(let j=0;j<steps;j++){
        const p=3*(i*steps+j);
        const x=pos[p]/72,y=pos[p+1]/72,z=pos[p+2]/72;
        const u=parent===head ? x+.36*z-.0032*x*y : y+.71*z-.001*x*x;
        uv[(i*steps+j)*2]=(u+3.5*Math.sin(.09*x+.075*y+.061*z))/112;
        uv[(i*steps+j)*2+1]=(parent===head ? y-.44*z : x+.36*z)/148;
        for(let k=0;k<3;k++){
          colors[p+k]=linear[rgb[3*i+k]]*1.115*(hair?shade[j]:1);
          normals[p+k]=norm[3*i+k];
        }
      }
    }
    g.setAttribute('position',new T.BufferAttribute(Float32Array.from(pos,v=>v/72),3));
    g.setAttribute('uv',new T.BufferAttribute(uv,2));
    g.setAttribute('color',new T.BufferAttribute(colors,3));
    g.setAttribute('normal',new T.BufferAttribute(normals,3,true));
    if(hair){
      const faces=new Uint32Array(15*n);
      const ribbon=[0,1,2,1,3,2,2,3,4,3,5,4,4,5,6];
      for(let i=0;i<n;i++)for(let j=0;j<15;j++)faces[i*15+j]=i*7+ribbon[j];
      g.setIndex(new T.BufferAttribute(faces,1));
      tufts.push(g);
    }else g.setIndex(new T.BufferAttribute(unpack(src.tri,Uint16Array),1));
    const o=mesh(parent,g,coat,0,0,0);
    o.castShadow=false;
    if(hair)o.raycast=()=>{}; // Pick the solid coat under the fibres.
  }
  const body=group(dog),neck=group(dog),head=group(neck,...data.origin);
  dog.scale.setScalar(.001);
  const r=data.rotation;
  head.setRotationFromMatrix(new T.Matrix4().set(...r[0],0,...r[1],0,...r[2],0,0,0,0,1));
  surface(body,data.body);
  surface(body,data.body.fur,true);
  surface(head,data.head);
  surface(head,data.head.fur,true);
  // Eye lines fit the recessed lids and taper at the outer corners.
  const lashes=mat(0x261414,.88),leather=mat(0x422e29,.39),dark=mat(0x170f10,.84);
  for(const path of data.lids){
    const curve=new T.CatmullRomCurve3(path.map(v=>new T.Vector3(...v)));
    const lid=new T.TubeGeometry(curve,32,1.65,8,false);
    const pos=lid.attributes.position;
    for(let j=0;j<=32;j++){
      const c=curve.getPointAt(j/32),radius=.19+Math.pow(Math.sin(Math.PI*j/32),.6);
      for(let k=0;k<=8;k++){
        const index=j*9+k;
        const pt=new T.Vector3().fromBufferAttribute(pos,index).sub(c).multiplyScalar(radius).add(c);
        pos.setXYZ(index,pt.x,pt.y,pt.z);
      }
    }
    mesh(head,lid,lashes,0,0,.85);
  }
  const muzzle=group(head,0,-23,144);
  const nose=new T.SphereGeometry(1,44,30),pos=nose.attributes.position;
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
    const hollow=3.1*Math.exp(-(((Math.abs(x)-.56)/.25)**2+((y+.13)/.22)**2))*Math.max(0,z);
    pos.setXYZ(i,x*(22.5+4*y),16*y+3.5*x*x,17*z-hollow);
  }
  nose.computeVertexNormals();
  mesh(muzzle,nose,leather,0,0,0);
  for(const s of [-1,1]){
    const nostril=oval(muzzle,s*12.1,-.3,12.2,5.6,3.9,1.9,dark);
    nostril.rotation.set(.11,.42*s,.29*s);
  }
  oval(muzzle,0,-10,13.2,.66,6.1,.85,dark).rotation.x=.56;
  // Ground the individual pads and chin as well as the large curled back.
  shadow(dog,4,-15,955,633,.4,.76);
  shadow(dog,190,92,475,411,.6,.68);
  shadow(dog,-143,132,631,387,.7,.79);
  for(const [x,z,w,d] of [[-275,154,210,161],[-151,212,236,134],[-66,178,180,141],[172,173,351,162]])
    shadow(dog,x,z,w,d,.85,.69);

  let elapsed=0,pet=0,listening=0,aim=null,turn=0;
  return {
    pet(){pet=1},follow(x){aim=x},
    tick(dt,camera,playing){
      const dist=camera.position.distanceTo(dog.position);
      // The roots were distributed randomly, so a prefix is a uniform distant coat.
      for(const g of tufts){
        const fraction=1-.79*T.MathUtils.smoothstep(dist,1.9,6.2);
        g.setDrawRange(0,15*Math.round(fraction*g.index.count/15));
      }
      elapsed+=dt;
      pet=Math.max(0,pet-dt*.88);
      const lift=Math.sin(Math.PI*pet)**2;
      const breath=reduced?0:Math.sin(elapsed*2.44);
      body.scale.y=1+.017*breath;
      const target=playing||aim!==null?1:0;
      turn+=((aim??0)-turn)*(reduced?1:1-Math.exp(-dt*6));
      listening+=(target-listening)*(reduced?1:1-Math.exp(-dt*3.4));
      neck.position.y=lift*14+.59*breath+listening*32;
      neck.position.x=lift*4;
      neck.rotation.set(-.086*lift-.16*listening,.11*lift+.18*listening+turn*.42,-.047*lift-.06*listening);
      return pet>0||Math.abs(listening-target)>.002||Math.abs((aim??0)-turn)>.01;
    }
  };
}
