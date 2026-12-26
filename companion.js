function createCompanion(T, groundHeight) {
  const root=new T.Group();
  function unpack(encoded,ArrayType){
    if(Uint8Array.fromBase64)return new ArrayType(Uint8Array.fromBase64(encoded).buffer);
    const text=atob(encoded),bytes=new Uint8Array(text.length);
    for(let i=0;i<text.length;i++)bytes[i]=text.charCodeAt(i);
    return new ArrayType(bytes.buffer);
  }
  const geometry=new T.BufferGeometry();
  const vertices=new Float32Array(unpack(spanielMesh.position,Int16Array));
  for(let i=0;i<vertices.length;i++)vertices[i]/=30000;
  // Compress the exposed leg between paw and chest, then translate the body intact.
  const standingY=y=>y-.14*Math.max(0,Math.min(.20,y-.045));
  for(let i=1;i<vertices.length;i+=3)vertices[i]=standingY(vertices[i]);
  const linear=Array.from({length:256},(_,v)=>T.ColorManagement.toWorkingColorSpace(new T.Color(v/255,0,0),T.SRGBColorSpace).r);
  const color=new Float32Array(unpack(spanielMesh.color,Uint8Array));
  for(let i=0;i<color.length;i++)color[i]=linear[color[i]];
  geometry.setAttribute('position',new T.BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.BufferAttribute(color,3));
  geometry.setAttribute('skinIndex',new T.Uint8BufferAttribute(unpack(spanielMesh.bone,Uint8Array),4));
  geometry.setAttribute('skinWeight',new T.BufferAttribute(unpack(spanielMesh.weight,Uint8Array),4,true));
  geometry.setIndex(new T.BufferAttribute(unpack(spanielMesh.triangle,spanielMesh.wide?Uint32Array:Uint16Array),1));
  geometry.setAttribute('normal',new T.BufferAttribute(unpack(spanielMesh.normal,Int8Array),3,true));
  // Fixed object-space UVs keep the eye, brow and nose markings attached to
  // the sculpt, including when looking down at the companion from above.
  geometry.setAttribute('uv',new T.BufferAttribute(unpack(spanielMesh.faceUV,Uint16Array),2,true));
  geometry.setAttribute('faceMix',new T.BufferAttribute(unpack(spanielMesh.faceWeight,Uint8Array),1,true));
  geometry.setAttribute('hairUV',new T.BufferAttribute(unpack(spanielMesh.hairUV,Uint16Array),4,true));
  geometry.setAttribute('hairMix',new T.BufferAttribute(unpack(spanielMesh.hairMix,Uint8Array),2,true));
  const portrait=new T.TextureLoader().load('puppyface.jpg');
  portrait.colorSpace=T.SRGBColorSpace;
  const fibers=new T.TextureLoader().load('coatdetail.jpg');
  fibers.wrapS=fibers.wrapT=T.RepeatWrapping;
  const groom=new Float32Array(2*vertices.length/3);
  const ribbon=[[-1,0],[1,0],[-.72,.52],[.72,.52],[0,1]];
  for(let i=0;i<groom.length/2;i++){
    const card=i-spanielMesh.baseVertices;
    groom.set(card<0?[0,-1]:ribbon[card%5],i*2);
  }
  geometry.setAttribute('groom',new T.BufferAttribute(groom,2));
  const coat=new T.MeshStandardMaterial({map:portrait,vertexColors:true,roughness:1,side:T.FrontSide});
  coat.onBeforeCompile=shader=>{
    shader.uniforms.fiberMap={value:fibers};
    const varyings=`
      varying vec4 hairCoords;
      varying vec2 zones;
      varying float faceWeight;
      varying vec3 restPoint;
      varying vec3 coatNormal;
      varying vec2 lockCoords;
    `;
    shader.vertexShader=`
      attribute vec4 hairUV; attribute vec2 hairMix;
      attribute float faceMix; attribute vec2 groom;
    `+varyings+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      faceWeight=faceMix; hairCoords=hairUV; zones=hairMix;
      restPoint=position; coatNormal=normal; lockCoords=groom;
    `);
    shader.fragmentShader='uniform sampler2D fiberMap;'+varyings+shader.fragmentShader
      .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor=vec3(.006);')
      .replace('#include <map_fragment>','')
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec3 face=texture2D(map,vMapUv).rgb;
        vec3 hair=mix(face,texture2D(map,hairCoords.xy).rgb,zones.x);
        hair=mix(hair,texture2D(map,hairCoords.zw).rgb,zones.y);
        diffuseColor.rgb=mix(diffuseColor.rgb,hair,faceWeight);

        // The microtexture follows the rest surface through each bone bend.
        vec3 axes=pow(abs(coatNormal),vec3(4.0));
        axes/=max(dot(axes,vec3(1.)),.001);
        vec3 q=restPoint*5.7;
        float fiber=dot(axes,vec3(
          texture2D(fiberMap,vec2(q.z,q.y+.32*q.z)).r,
          texture2D(fiberMap,vec2(q.x,q.z)).r,
          texture2D(fiberMap,vec2(q.x,q.y)).r));
        vec2 faceUV=vec2(3.*vMapUv.x,vMapUv.y);
        vec2 eyeL=(faceUV-vec2(.372,.574))/vec2(.047,.045);
        vec2 eyeR=(faceUV-vec2(.650,.574))/vec2(.048,.045);
        vec2 nose=(faceUV-vec2(.519,.395))/vec2(.065,.060);
        float leather=(1.-smoothstep(.79,1.25,min(length(nose),min(length(eyeL),length(eyeR)))))
          *faceWeight*(1.-zones.x)*(1.-zones.y);
        diffuseColor.rgb*=mix(clamp(.64+1.0*fiber,.66,1.42),1.,leather);
        if(lockCoords.y>=0.){
          // Split the ends of each lock into finer fibers in close-up.
          float t=lockCoords.y;
          float across=lockCoords.x/max(.09,1.-.75*t);
          float comb=.5+.5*cos(across*19.+sin(t*3.5));
          if(t>.78 && comb<.13*smoothstep(.78,.98,t))discard;
          diffuseColor.rgb*=mix(.88,1.09,t)*(.96+.06*comb);
        }
      `);
  };
  const model=new T.SkinnedMesh(geometry,coat);
  root.add(model);
  const bones=[];
  function joint(parent,x,y,z){
    const b=new T.Bone();b.position.set(x,y,z);parent.add(b);bones.push(b);return b;
  }
  const spine=joint(model,0,0,0);
  const neck=joint(spine,0,standingY(.395),.143);
  const ears=[joint(neck,-.099,.104,.065),joint(neck,.099,.104,.065)];
  const tail=joint(spine,0,standingY(.37),-.262);
  const legs=spanielMesh.joints.map(joints=>{
    const [hip,knee,ankle]=joints.map(([x,y,z])=>[x,standingY(y),z]);
    const upper=joint(spine,...hip);
    const shin=joint(upper,...knee.map((v,i)=>v-hip[i]));
    const paw=joint(shin,...ankle.map((v,i)=>v-knee[i]));
    const a=shin.position.length(), b=paw.position.length();
    return {upper,shin,paw,a,b,hip,ankle,
      upperRest:Math.atan2(knee[2]-hip[2],hip[1]-knee[1]),
      shinRest:Math.atan2(ankle[2]-knee[2],knee[1]-ankle[1])};
  });
  model.updateMatrixWorld(true);
  model.bind(new T.Skeleton(bones));
  neck.scale.setScalar(.94);
  const ballGrip=new T.Object3D();
  ballGrip.position.set(0,.082,.267);
  neck.add(ballGrip);
  model.normalizeSkinWeights();
  // Local bounds include the full stride, lifted head and wagging tail.
  // Avoid both drawing behind the camera and CPU skinning to compute bounds.
  model.boundingSphere=new T.Sphere(new T.Vector3(0,.31,0),.93);
  // Clicks and shadows only need the silhouette. Cluster the skin (before
  // the individual locks) in local space and reuse its live skeleton.
  const cells=new Map(),remap=new Uint32Array(spanielMesh.baseVertices);
  for(let i=0;i<remap.length;i++){
    const cell=k=>Math.round(vertices[3*i+k]*48)+64;
    const key=cell(0)+128*cell(1)+16384*cell(2);
    if(!cells.has(key))cells.set(key,i);
    remap[i]=cells.get(key);
  }
  const indices=[],src=geometry.index.array;
  for(let i=0;i<src.length&&src[i]<remap.length;i+=3){
    const a=remap[src[i]],b=remap[src[i+1]],c=remap[src[i+2]];
    if(a!==b&&a!==c&&b!==c)indices.push(a,b,c);
  }
  const shell=new T.BufferGeometry();
  for(const key of ['position','normal','skinIndex','skinWeight'])shell.setAttribute(key,geometry.attributes[key]);
  shell.setIndex(indices);
  const proxy=new T.SkinnedMesh(shell,new T.MeshBasicMaterial({side:T.DoubleSide}));
  proxy.bind(model.skeleton,model.bindMatrix);
  proxy.boundingSphere=model.boundingSphere;
  proxy.castShadow=true;
  root.add(proxy);
  model.raycast=()=>{};
  proxy.onBeforeShadow=()=>shell.setDrawRange(0,Infinity);
  proxy.onBeforeRender=(_r,_s,_c,_g,mat)=>shell.setDrawRange(0,mat.isMeshDepthMaterial?Infinity:0);
  proxy.onAfterRender=()=>shell.setDrawRange(0,Infinity);
  let stride=0,effort=0,time=0;
  const phases=[.24,.74,0,.5];
  const clamp=T.MathUtils.clamp;
  function animate(dt,speed,onFootfall){
    time+=dt;
    const run=T.MathUtils.smoothstep(speed,2.8,5.4);
    const cycleLength=.56+.17*Math.min(3.15,speed)+run*.69;
    const advance=speed*dt/cycleLength;
    stride=(stride+advance)%1;
    effort=T.MathUtils.damp(effort,clamp(speed/.85,0,1),12,dt);
    const wave=stride*2*Math.PI;
    const bob=-(.006+.018*run)*effort*Math.cos(2*wave)+.0018*Math.sin(time*2.4)*(1-effort);
    spine.position.y=bob;
    neck.rotation.x=-.12+.027*Math.sin(time*1.9)*(1-effort)+.052*effort*Math.sin(2*wave);
    neck.rotation.y=.12*Math.sin(time*.74)*(1-effort);
    tail.rotation.y=(.23+.18*(1-effort))*Math.sin(time*5.4);
    for(const ear of ears)ear.rotation.x=.075*effort*Math.cos(2*wave-.35);
    const yaw=root.rotation.y, sy=Math.sin(yaw),cy=Math.cos(yaw);
    legs.forEach(({upper,shin,paw,a,b,hip,ankle,upperRest,shinRest},i)=>{
      const phase=(stride+phases[i]+(i<2 ? .22 : 0)*run)%1,stance=.62-.235*run;
      const swing=clamp((phase-stance)/(1-stance),0,1);
      const offset=phase<stance?stance*.5-phase:stance*(swing*swing*(3-2*swing)-.5);
      const forward=ankle[2]+offset*cycleLength/root.scale.z*effort;
      const wx=root.position.x+(ankle[0]*cy+forward*sy)*root.scale.x;
      const wz=root.position.z+(forward*cy-ankle[0]*sy)*root.scale.z;
      if(phase<advance && speed>.06 && onFootfall)onFootfall(wx,wz,yaw);
      const surface=(groundHeight(wx,wz)-root.position.y)/root.scale.y;
      const pawY=ankle[1]+surface+(.049+.041*run)*Math.sin(Math.PI*swing)**2*effort;
      const down=hip[1]+bob-pawY,reach=forward-hip[2];
      const length=clamp(Math.hypot(down,reach),Math.abs(a-b)+.0001,a+b-.0001);
      const direction=Math.atan2(reach,down), bend=i<2?-1:1;
      const thigh=direction+bend*Math.acos(clamp((a*a+length*length-b*b)/(2*a*length),-1,1));
      const lower=direction-bend*Math.acos(clamp((b*b+length*length-a*a)/(2*b*length),-1,1));
      upper.rotation.x=upperRest-thigh;
      shin.rotation.x=shinRest-lower-upper.rotation.x;
      paw.rotation.x=-upper.rotation.x-shin.rotation.x-.14*Math.sin(2*Math.PI*swing)*effort;
    });
  }
  // Tuck the hind legs, rest the haunches on the cushion and keep the front paws planted.
  let greeting=0,look=0;
  function passenger(dt,turn){
    time+=dt;
    const breath=.005*Math.sin(time*2.2);
    greeting=Math.max(0,greeting-dt);
    const seek=greeting>0?1:T.MathUtils.smoothstep(Math.cos(time*.72),.56,.98);
    look=T.MathUtils.damp(look,seek,7,dt);
    const glance=look;
    spine.rotation.x=-.46;
    spine.position.set(0,-.064+breath,.077);
    neck.rotation.set(.26-.41*glance,.19+glance*1.79-.16*turn,.12*glance,'YXZ');
    for(const ear of ears)ear.rotation.x=.032*Math.sin(time*3);
    tail.rotation.set(.08,.95+(.17+.29*glance)*Math.sin(5*time+glance*9),0);
    legs.forEach(({upper,shin,paw},i)=>{
      const front=i<2;
      upper.rotation.x=front?.34:-1.07;
      shin.rotation.x=front?.12:2.46;
      paw.rotation.x=.46-upper.rotation.x-shin.rotation.x;
    });
  }
  function stand(){
    greeting=look=0;spine.position.set(0,0,0);spine.rotation.x=neck.rotation.z=tail.rotation.x=0;
    neck.rotation.order='XYZ';effort=0;animate(0,0);
  }
  return {root,animate,passenger,stand,greet(){greeting=2.6},ballGrip,model,proxy};
}
