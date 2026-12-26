// Four working dogs. Each coat, harness, head, legs and brush share a single skinned mesh.
function makeHusky(T,index,ground,footprint){
  const PI=Math.PI,tau=2*PI,V=T.Vector3,{clamp,lerp,smoothstep}=T.MathUtils;
  let seed=3001+index*101;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const [back,flank,face,strap]=[
    [0x5a5652,0xb8b2a6,0xfffae9,0x3077c8],
    [0x242428,0x9c704c,0xffeace,0x08ae99],
    [0x994b22,0xe3aa69,0xffeed7,0xe6372d],
    [0x876e60,0xe6d5bb,0xfffcf4,0xad2442]
  ][index].map(c=>new T.Color(c));
  const ebony=new T.Color(0x16151d),cream=new T.Color(0xffeed0),gold=new T.Color(0xffbf52);
  const root=new T.Group(),bones=[],points=[],paint=[],tri=[],ids=[],weights=[];
  // Build, ruff depth, ear spread, preferred stride, paw lift and tail carriage.
  const [width,height,length,ruff,spread,pace,lift,carry]=[
    [1.09,1.03,1.04,1.23,.055,1.052,.88,-.16],
    [.92,1.09,1.07,.77,-.029,1.106,1.07,-.37],
    [.91,.935,.965,.94,.012,.924,1.19,.19],
    [1.04,.986,.98,1.32,.075,.988,.96,-.07]
  ][index];
  root.scale.set(width,height,length);
  const ears=[],uv=[],hairNormals=[];
  function joint(parent,x,y,z){
    const b=new T.Bone();b.position.set(x,y,z);b.userData.id=bones.length;
    bones.push(b);if(parent)parent.add(b);return b;
  }
  const spine=joint(null,0,0,0),head=joint(spine,0,.609,.254),tail=joint(spine,0,.572,-.376);
  function vertex(x,y,z,col,b,other=b,t=0,k=1){
    uv.push(.5,.998);points.push(x,y,z);paint.push(col.r*k,col.g*k,col.b*k);
    ids.push(b.userData.id,other.userData.id,0,0);weights.push(1-t,t,0,0);
    return points.length/3-1;
  }
  // Stations along Z (body) or Y (limbs). Blend each joint across its two adjoining rings.
  function loft(rows,n,axis,shade,skin,tuft=0){
    let last=[];
    for(let i=0;i<rows.length;i++){
      const [x,y,z,w,r]=rows[i],ring=[];
      const [b,other,t]=skin(y,z,i);
      const axial=axis==='z';
      for(let j=0;j<=n;j++){
        const a=j*tau/n,dx=Math.cos(a),dy=Math.sin(a);
        const h=axial?y+dy*r:y,f=axial?z:z-dy*r;
        const col=shade(dx,dy,h,f,i);
        ring.push(vertex(x+w*dx,h,f,col,b,other,t));
        if(!tuft)continue;
        uv[uv.length-2]=j/n;uv[uv.length-1]=.94*i/(rows.length-1);
        if(!i||j===n)continue;
        // Distribute guard hairs throughout each strip. Hair follows the changing
        // slope of the back and tail, using the same bone weights as its roots.
        const [px,py,pz,pw,pr]=rows[i-1];
        const count=tuft>.018?(index<2?17:10):tuft>.009?6:2;
        for(let u=0;u<count;u++){
          const angle=a+rand()*tau/n,X=Math.cos(angle),Y=Math.sin(angle),q=rand();
          const xx=lerp(x,px,q)+lerp(w,pw,q)*X;
          const yy=lerp(y,py,q)+(axial?lerp(r,pr,q)*Y:0);
          const zz=lerp(z,pz,q)-(axial?0:lerp(r,pr,q)*Y);
          const brush=b===tail,neck=tuft===.027;
          const l=tuft*(.65+rand()*1.12)*(brush?1.55:neck?2.05:1.46)*ruff;
          const wid=.0014+rand()*.0043;
          const slope=clamp(((px-x)*X+(pw-w)*X*X+(pr-r)*Y*Y+(axial?py-y:z-pz)*Y)/Math.max(.02,axial?z-pz:y-py),-1,1);
          const k=.42+rand()*.84;
          const silver=rand()**4;
          const tint=mix(mix(col,flank,rand()*.34),face,silver*(brush||neck? .41:.21));
          const wool=(jitter,out,along,light)=>{
            const radial=out+slope*along;
            return vertex(xx+X*radial-Y*jitter,yy+(axial?Y*radial+X*jitter:-along),
              zz+(axial?-along:-Y*radial-X*jitter),tint,b,other,t,light);
          };
          const v=wool(-wid,.001,0,k*.69);
          wool(wid,.001,0,k*.69);
          wool((rand()-.5)*l*.28,l*(.34+rand()*.35),l,k*1.95);
          tri.push(v+1,v,v+2);
          hairNormals.push(v,X,axial?Y:slope,axial?slope:-Y);
        }
      }
      if(i)for(let j=0;j<n;j++){
        const k=j+1;
        tri.push(last[j],last[k],ring[j],ring[j],last[k],ring[k]);
      }
      last=ring;
    }
  }
  const fixed=b=>()=>[b,b,0],solid=c=>()=>c;
  function oval(b,x,y,z,w,h,d,color,n=12){
    const rings=[];
    for(let i=0;i<=8;i++){
      const a=i*PI/8;rings.push([x,y,z-d*Math.cos(a),w*Math.sin(a),h*Math.sin(a)]);
    }
    loft(rings,n,'z',solid(color),fixed(b));
  }
  const mix=(a,b,t)=>a.clone().lerp(b,clamp(t,0,1));
  function mantle(x,y,h,z){
    const saddle=[.54,.16,.68,.84][index]+.14*Math.sin(z*12+index)+.045*Math.sin(z*33);
    const light=clamp((saddle-y)*1.7+Math.max(0,z-.125)*1.38,0,1);
    return mix(mix(back,flank,light),face,(-y-.23+Math.max(0,z-.23)*2.3)*4);
  }
  loft([
    [0,.48,-.467,0,0],[0,.49,-.43,.112,.106],[0,.488,-.37,.154,.159],
    [0,.485,-.285,.16,.173],[0,.485,-.19,.148,.16],[0,.479,-.1,.134,.158],
    [0,.457,.016,.158,.186],[0,.457,.105,.176,.206],[0,.475,.195,.18,.226],
    [0,.514,.26,.168,.216],[0,.559,.322,.143,.184],[0,.56,.391,.079,.125],[0,.57,.43,0,0]
  ],28,'z',mantle,(y,z)=>[spine,head,smoothstep(z,.24,.5)*.55],.021);
  loft([
    [0,.51,.214,0,0],[0,.589,.244,.183,.19],[0,.67,.297,.168*ruff**.55,.19],
    [0,.734,.341,.157,.156],[0,.79,.367,.117,.11],[0,.83,.37,0,0]
  ],24,'y',(x,y)=>mix(mix(back,flank,(Math.abs(x)-.33)*1.6+index*.08),face,(-y+.12)*2.5),y=>[spine,head,smoothstep(y,.54,.735)],.027);
  loft([
    [0,.729,.234,0,0],[0,.741,.28,.118,.108],[0,.748,.36,.158,.148],
    [0,.75,.422,.153,.144],[0,.737,.48,.154,.116],[0,.725,.532,.111,.087],
    [0,.694,.546,.095,.066],[0,.69,.622,.076,.061],[0,.694,.665,.058,.042],[0,.695,.68,0,0]
  ],28,'z',(x,y,h,z)=>mix(back,face,Math.max((.12-y)*4,z>.525?1:0,z>.41?(.23-Math.abs(x))*6:0)),fixed(head),.012);
  oval(head,0,.714,.662,.053,.035,.037,ebony);
  oval(head,0,.657,.59,.073,.024,.069,ebony);
  for(const s of [-1,1]){
    const ear=joint(head,s*.098,.216,.106);
    ears.push(ear);
    const tip=.126+spread+(s===1? .012:0),top=[.958,1.012,.984,.943][index];
    loft([[s*.078,.762,.36,.078,.058],[s*.104,.854,.344,.069,.043],
          [s*lerp(.112,tip,.61),lerp(.854,top,.61),.337,.038,.025],
          [s*tip,top,.347,.005,.006]],18,'y',
          (x,y,h)=>mix(mix(back,ebony,(h-.87)*7),flank,y<-.52? .8:.04),fixed(ear),.008);
    // Swept cheek fur on the sides of the muzzle.
    loft([[s*.183,.61,.29,0,0],[s*.14,.692,.354,.05,.079],
      [s*.126,.753,.394,.042,.067],[s*.097,.79,.398,0,0]],14,'y',
      (x,y,h)=>mix(face,flank,(h-.66)*8),fixed(head),.019);
    oval(head,s*.086,.765,.519,.026,.02,.017,ebony);
    oval(head,s*.086,.77,.535,.013,.011,.007,new T.Color(0x97c4d2));
    oval(head,s*.089,.802,.502,.033,.014,.021,face);
  }
  // The bushy tail is offset to one side so the tug line clears it.
  loft([[0,.365,-.942,0,0],[0,.348,-.87,.053,.049],[0,.354,-.78,.086,.084],
        [0,.414,-.678,.095,.102],[0,.503,-.585,.087,.105],[0,.565,-.49,.072,.083],
        [0,.577,-.387,.05,.05],[0,.568,-.32,0,0]],20,'z',
        (x,y,h,z)=>mix(mix(back,flank,.75-y),face,Math.max((-z-[.82,1,.71,.655][index])*12,(-y-.42)*2)),fixed(tail),.036);
  const limbs=[];
  for(const front of [true,false])for(const side of [-1,1]){
    const x=side*(front? .131:.117),z=front? .223:-.302,hipY=front? .49:.502;
    const hip=joint(spine,x,hipY,z);
    const knee=joint(hip,0,-.217,front?-.066:.092);
    const ankle=joint(knee,0,-.212,front? .071:-.106);
    const footZ=z+knee.position.z+ankle.position.z;
    const midY=hipY+knee.position.y;
    const kneeZ=z+knee.position.z;
    const legColor=(x,y,h)=>mix(mix(flank,back,(h-.28)*2.1),face,(.37-h+.03*y)*6);
    const skin=y=>y<midY?[ankle,knee,smoothstep(y,.067,.168)]:y<.43?[knee,hip,smoothstep(y,midY,midY+.106)]:[hip,spine,smoothstep(y,.43,.575)];
    loft([[x,.036,footZ,.028,.029],[x,.074,footZ,.038,.04],[x,.142,footZ-.014,.033,.035],
          [x,.211,lerp(footZ,kneeZ,.61),.041,.044],[x,midY,kneeZ,.051,.058],
          [x,.346,lerp(kneeZ,z,.5),.064,front? .069:.096],[x,.42,z,.076,front? .077:.11],
          [x,.493,z,.069,.09],[x,.565,z,.036,.048],[x,.591,z,0,0]],16,'y',legColor,skin,.006);
    oval(ankle,x,.043,footZ+.024,.049,.043,.08,face);
    limbs.push({x,hip,knee,ankle,hipY,z,front,side,a:knee.position.length(),b:ankle.position.length(),
      thigh:Math.atan2(knee.position.z,-knee.position.y),shin:Math.atan2(ankle.position.z,-ankle.position.y)});
  }
  function pipe(path,r,color,closed=false){
    const spline=new T.CatmullRomCurve3(path.map(p=>new V(...p)),closed);
    const tube=new T.TubeGeometry(spline,closed?36:16,r,7,closed);
    const first=points.length/3,attr=tube.attributes.position;
    for(let j=0;j<attr.count;j++)vertex(attr.getX(j),attr.getY(j),attr.getZ(j),color,spine);
    for(const j of tube.index.array)tri.push(j+first);tube.dispose();
  }
  for(const [z,h,w,r] of [[.035,.461,.178,.205],[.188,.489,.198,.239]]){
    const loop=Array.from({length:18},(_,j)=>{
      const a=tau*j/18;return [Math.cos(a)*w,h+Math.sin(a)*r,z+.025*Math.sin(a)];
    });
    pipe(loop,.021,ebony,true);pipe(loop,.023,strap,true);
  }
  for(const s of [-1,1]){
    pipe([[0,.638,-.376],[s*.124,.638,-.145],[s*.17,.548,.056],[s*.188,.521,.216],[s*.136,.53,.352],[0,.465,.431]],.019,strap);
    pipe([[0,.674,.054],[s*.159,.613,.18],[s*.18,.56,.252],[s*.117,.455,.345]],.017,strap);
  }
  pipe([[0,.638,-.385],[0,.667,-.132],[0,.705,.125],[0,.749,.237]],.018,strap);
  oval(spine,0,.642,-.374,.031,.03,.032,gold);
  const geo=new T.BufferGeometry();
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(paint,3));
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4));
  geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  geo.setIndex(tri);geo.computeVertexNormals();
  const normals=geo.attributes.normal;
  for(let i=0;i<hairNormals.length;i+=4){
    const v=hairNormals[i],x=hairNormals[i+1],y=hairNormals[i+2],z=hairNormals[i+3];
    const len=Math.hypot(x,y,z);
    for(let j=v;j<v+3;j++)normals.setXYZ(j,x/len,y/len,z/len);
  }
  // Fine undercoat is painted once. Leave a white margin for leather and eyes.
  const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#fff';ctx.fillRect(0,0,512,512);
  ctx.beginPath();ctx.rect(0,25,512,487);ctx.clip();
  ctx.fillStyle='#b7b7b7';ctx.fillRect(0,0,512,512);
  for(let i=0;i<14500;i++){
    const x=rand()*512,y=rand()*535-25,d=5+rand()*29;
    const lean=d*(.16*Math.sin(x*.049+y*.022)+.3*(rand()-.5));
    ctx.strokeStyle=rand()<.55?'rgba(255,255,255,.52)':'rgba(42,42,42,.38)';
    ctx.lineWidth=i<2000?3:.45+rand();
    ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+lean*.26,y+d*.65,x+lean,y+d);ctx.stroke();
  }
  const fur=new T.CanvasTexture(canvas);fur.anisotropy=4;
  const coat=new T.MeshStandardMaterial({roughness:.95,map:fur,vertexColors:true});
  const body=new T.SkinnedMesh(geo,coat);
  body.add(spine);root.add(body);
  body.updateMatrixWorld(true);body.bind(new T.Skeleton(bones));
  body.boundingSphere=new T.Sphere(new V(0,.45,0),1.35);
  body.raycast=()=>{};root.name='husky-'+index;
  let step=[.03,.48,.77,.32][index],clock=index;
  const hitch=new V();
  function run(dt,speed,steer,bound=0){
    clock+=dt;
    const effort=clamp(Math.abs(speed)*1.25,0,1);
    const fast=smoothstep(Math.abs(speed),2.3,6.2);
    const wave=Math.sin(clock*(1.31+.13*index)+index*2);
    const stride=(1.13+fast*1.22)*pace*(1+.036*wave);
    const advance=speed*dt/stride;
    step=(step+advance+1)%1;
    const beat=tau*step,lead=index%2?-1:1;
    const gallop=smoothstep(Math.abs(speed),4.3+index*.29,8.6+index*.18);
    const bounce=lerp(Math.sin(2*beat),Math.sin(beat+.7),gallop);
    const bob=effort*(.015+.023*fast)*lift*bounce+.005*wave;
    spine.position.y=bob;
    spine.rotation.z=.036*effort*Math.sin(beat)+.05*steer;
    spine.rotation.x=.064*gallop*Math.sin(beat-.85);
    tail.rotation.y=lead*(.48+.18*Math.sin(clock*(2.7+index*.24)+beat)+wave*.12)-steer*.23;
    tail.rotation.x=carry+effort*.13+.105*Math.sin(beat+clock*.9)+.075*wave;
    head.rotation.x=.052+index*.018+.061*effort*bounce+.05*wave;
    head.rotation.y=-steer*.25+(.22-.17*effort)*wave;
    for(let j=0;j<2;j++){
      const flick=Math.max(0,Math.cos(clock*(1.87+j*.47)+index*3+j*4))**24;
      ears[j].rotation.z=(j?1:-1)*(.29*flick+.05*bounce);
      ears[j].rotation.x=-.23*fast+.075*wave;
    }
    const sy=Math.sin(root.rotation.y),cy=Math.cos(root.rotation.y);
    for(const leg of limbs){
      const {hip,knee,ankle,hipY,z,front,side,x,a,b,thigh,shin}=leg;
      // Shift from four-beat walk through diagonal trot to a leading-side gallop.
      const walk=1-smoothstep(Math.abs(speed),.85,2.65);
      const offset=(front?0:.5-.22*walk+.036*wave)+(side===lead? .5-.342*gallop:0);
      const phase=(step+offset)%1;
      const stance=.51+.102*walk-.258*fast+.008*index,swing=clamp((phase-stance)/(1-stance),0,1);
      const travel=effort*stride/length*(phase<stance?stance*.5-phase:stance*(smoothstep(swing,0,1)-.5));
      const reach=travel+(front? .016:-.032);
      const px=root.position.x+x*width*cy+(z+reach)*length*sy,pz=root.position.z+(z+reach)*length*cy-x*width*sy;
      if(!bound&&phase<advance&&effort>.2)footprint(px,pz,root.rotation.y);
      const floor=bound>0?0:(ground(px,pz)-root.position.y+(z+reach)*length*Math.sin(root.rotation.x))/height;
      const down=hipY-.103*bound+bob+x*spine.rotation.z-z*spine.rotation.x-.069-floor-(.08+.085*fast)*lift*effort*Math.sin(PI*swing);
      const d=clamp(Math.hypot(reach,down),Math.abs(a-b)+.001,a+b-.001);
      const dir=Math.atan2(reach,down),bend=front?-1:1;
      hip.rotation.x=thigh-dir-bend*Math.acos(clamp((a*a+d*d-b*b)/(2*a*d),-1,1));
      knee.rotation.x=shin-dir+bend*Math.acos(clamp((b*b+d*d-a*a)/(2*b*d),-1,1))-hip.rotation.x;
      ankle.rotation.x=-hip.rotation.x-knee.rotation.x;
    }
    hitch.set(0,.642,-.374).applyQuaternion(spine.quaternion).add(spine.position).multiply(root.scale).applyQuaternion(root.quaternion).add(root.position);
  }
  return {root,run,hitch};
}
