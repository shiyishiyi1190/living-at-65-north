// The same items can arrive and leave in a different order. Tag parents so
// the lamp, its pull, highlights and fittings travel as one object.
function memoryPart(object,arrive,leave){
  object.userData.memoryBeat={arrive,leave};
}

// Six beats on either side of the window light changing. Each new state
// is a render with the actual groups removed, including their shadows and
// the objects formerly occluded by them. Keep only three states on the GPU.
function roomReverie(T,renderer,previous,camera,homecoming=false){
  const {width,height}=renderer.domElement;
  const origin=new T.Vector2();
  const frames=Array.from({length:3},()=>new T.FramebufferTexture(width,height));
  function view(scene,cam){
    const parts=[];
    let light=null,screen=null,drawing=null,easel=null;
    scene.traverseVisible(o=>{
      if(o.userData.memoryBeat)parts.push(o);
      if(o.userData.memoryLight)light=o;
      if(o.userData.memoryScreen)screen=o;
      if(o.userData.memorySketch)drawing=o;
      if(o.userData.memoryEasel)easel=o;
    });
    const point=light?.getWorldPosition(new T.Vector3()).project(cam);
    const onScreen=point&&Math.abs(point.x)<1&&Math.abs(point.y)<1&&Math.abs(point.z)<1;
    return {scene,cam:cam.clone(),parts,screen,drawing,easel,sketch:drawing?.userData.memorySketch,point:onScreen?
      new T.Vector2(.5+.5*point.x,.5+.5*point.y):null};
  }
  const from=view(previous,camera);
  let to,stamp,last=-1,elapsed=0,echo,flight,breeze;
  // A glimpse of the drawing on either side of the studio. Between two
  // desks, bring the actual image the visitor selected across with them.
  function sharedImage(){
    const paper=from.sketch||to.sketch;
    if(!paper)return to.screen?.material.map;
    const sheet=document.createElement('canvas');
    sheet.width=1000;sheet.height=600;
    const pen=sheet.getContext('2d');
    pen.fillStyle='#333239';pen.fillRect(0,0,1000,600);
    if(!flight){
      pen.fillStyle='#eddfbd';pen.fillRect(270,5,460,590);
      pen.drawImage(paper.image,278,12,444,576);
    }
    echo=new T.CanvasTexture(sheet);echo.colorSpace=T.SRGBColorSpace;
    return echo;
  }
  const stage=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,2);
  const uniforms={
    before:{value:null},present:{value:null},after:{value:null},
    time:{value:0},beat:{value:0},aspect:{value:width/height},homecoming:{value:!!homecoming},
    source:{value:from.point||new T.Vector2(.5,.5)},destination:{value:null}
  };
  const ink=new T.ShaderMaterial({
    uniforms,depthWrite:false,depthTest:false,toneMapped:false,
    vertexShader:`
      varying vec2 v;
      void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
      varying vec2 v;
      uniform sampler2D before,present,after;
      uniform float time,beat,aspect;
      uniform bool homecoming;
      uniform vec2 source,destination;
      float hash(vec2 p){
        vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float noise(vec2 p){
        vec2 i=floor(p),a=fract(p);
        a=a*a*(3.-2.*a);
        return mix(mix(hash(i),hash(i+vec2(1,0)),a.x),
                   mix(hash(i+vec2(0,1)),hash(i+1.),a.x),a.y);
      }
      // The pull's reflection leaves the brass and settles in the next room.
      vec2 path(float t){
        float h=smoothstep(1.3,12.8,t);
        return mix(source,destination,h)+sin(h*3.14159)*vec2(.071*sin(h*6.283),.16);
      }
      void main(){
        vec2 metric=vec2(aspect,1.),uv=v*metric;
        vec3 a=texture2D(before,v).rgb;
        vec3 b=texture2D(present,v).rgb;
        vec3 c=texture2D(after,v).rgb;
        float paper=noise(uv*6.)*.53+noise(uv*21.)*.29+noise(uv*81.)*.18;
        float fibre=hash(gl_FragCoord.xy);
        float shift=.68*(paper-.5)+.38*(v.y-.5)+.068*(fibre-.5);
        float u=smoothstep(0.,2.,beat+1.+shift*(1.-beat));
        float w=smoothstep(0.,2.,beat+shift*beat);
        // The glass clears above the screen, then the sky lights up.
        if(homecoming && time>=4. && time<8.){
          float radius=length((v-vec2(.5,.69))*vec2(1.1,1.));
          float lag=time<6.?.48*radius:.32*(1.-v.x);
          float spread=smoothstep(0.,.49,mod(time,2.)*.5-lag+.1*(paper-.5));
          if(mod(time,2.)<1.)w=spread;
          else u=spread;
        }
        vec3 color=a+(b-a)*u+(c-b)*w;
        float rim=length(a-b)*u*(1.-u)+length(b-c)*w*(1.-w);
        color+=vec3(.34,.21,.09)*rim*(.48+fibre);
        float spark=homecoming?0.:smoothstep(.15,2.4,time)*(1.-smoothstep(11.65,13.96,time));
        float d=length((v-path(time))*metric);
        vec3 honey=vec3(1.,.59,.22);
        color+=spark*(honey*(.43*exp(-d*34.)+.61*exp(-d*124.))
          +vec3(1.,.93,.63)*(1.-smoothstep(.002,.006,d)));
        for(int j=1;j<=9;j++){
          float i=float(j);
          vec2 delta=(v-path(time-.143*i))*metric;
          delta+=vec2(sin(i*125.+time*.51),cos(i*72.-time*.67))*.0027*i;
          color+=honey*spark*(1.-i*.09)*.68*exp(-dot(delta,delta)*138000.);
        }
        gl_FragColor=vec4(color,1.);
      }`
  });
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),ink);
  quad.frustumCulled=false;stage.add(quad);
  // Both cameras see the same sheet. Normalize their clip coordinates at
  // its centre so that the different focal lengths don't bias the flight.
  function releasePaper(){
    function projection(view,object){
      object.updateWorldMatrix(true,false);
      view.cam.updateMatrixWorld();
      const m=view.cam.projectionMatrix.clone().multiply(view.cam.matrixWorldInverse).multiply(object.matrixWorld);
      return m.multiplyScalar(1/m.elements[15]);
    }
    const start=projection(from,from.screen);
    const end=projection(to,to.drawing);
    const material=new T.ShaderMaterial({
      transparent:true,depthWrite:false,depthTest:false,side:T.DoubleSide,toneMapped:false,
      uniforms:{start:{value:start},finish:{value:end},time:uniforms.time,
        study:{value:to.drawing.material.map},aspect:uniforms.aspect},
      vertexShader:`
        uniform mat4 start,finish;
        uniform float time,aspect;
        varying vec2 paperUV;
        varying vec3 surface;
        void main(){
          paperUV=uv;
          float t=clamp((time-2.)/5.,0.,1.);
          float drift=smoothstep(.08,1.,t);
          float breeze=sin(3.141593*t);
          float x=position.x,y=position.y;
          // Lift the top right corner first. A diagonal ripple travels
          // down the sheet, leaving the lower edge trailing in the air.
          float corner=pow(uv.x*uv.y,3.)*smoothstep(0.,.18,t)*(1.-smoothstep(.18,.43,t));
          float wave=sin(5.*y+2.4*x+13.*t);
          float bend=breeze*(.095*wave+.23*x*sin(9.*t)+.095*y)+.29*corner;
          float roll=breeze*(.22*sin(7.6*t)+.085);
          vec2 p=vec2(x*.75,y);
          p=mat2(cos(roll),sin(roll),-sin(roll),cos(roll))*p;
          p.x+=breeze*(.038*wave-.065*y)-.1*corner;
          p.y+=breeze*(.025*sin(4.*x+12.*t)-.045*x*x)-.09*corner;
          surface=vec3(p,bend);
          vec4 a=start*vec4(p.x/.75*.46,p.y*.98333,0.,1.);
          vec4 b=finish*vec4(p.x/.75,p.y,0.,1.);
          vec4 q=mix(a,b,drift);
          q.xy+=breeze*vec2(.105*sin(6.28*t)/aspect,.255+.048*sin(10.*t));
          q.w-=bend*.37;
          gl_Position=vec4(q.xy,0.,q.w);
        }`,
      fragmentShader:`
        uniform sampler2D study;
        uniform float time;
        varying vec2 paperUV;
        varying vec3 surface;
        void main(){
          vec3 n=normalize(cross(dFdx(surface),dFdy(surface)));
          float light=dot(n,normalize(vec3(-.58,.46,1.)));
          vec2 edge=min(paperUV,1.-paperUV);
          float border=.014*(1.-smoothstep(2.,7.,time));
          vec3 pigment=texture2D(study,paperUV).rgb;
          if(min(edge.x*.75,edge.y)<border)pigment=vec3(.91,.78,.56);
          pigment*=.58+.52*light;
          pigment*=mix(vec3(1.,1.,1.),vec3(.79,.69,.57),smoothstep(3.,8.,time));
          float alpha=smoothstep(0.,2.,time)*(1.-smoothstep(8.,9.,time));
          gl_FragColor=vec4(pigment,alpha);
          #include <colorspace_fragment>
        }`
    });
    const mesh=new T.Mesh(new T.PlaneGeometry(1,1,48,64),material);
    mesh.frustumCulled=false;stage.add(mesh);
    return mesh;
  }
  // Keep the last view of Iceland behind the paper. Render the real sheet
  // with its studio camera and lights, so it stays put as the room arrives.
  function captureStudy(i){
    const {scene,cam,drawing,easel}=to;
    const keep=new Set(),hidden=[];
    (i===9?easel:drawing).traverse(o=>keep.add(o));
    scene.traverseVisible(o=>{
      if((o.isMesh||o.isSprite||o.isLine||o.isPoints)&&!keep.has(o))hidden.push(o);
    });
    const background=scene.background,auto=renderer.autoClear;
    try{
      for(const o of from.parts)o.visible=false;
      renderer.shadowMap.needsUpdate=true;
      renderer.render(from.scene,from.cam);
      renderer.autoClear=false;
      renderer.clearDepth();
      scene.background=null;
      for(const o of hidden)o.visible=false;
      renderer.shadowMap.needsUpdate=true;
      renderer.render(scene,cam);
      renderer.copyFramebufferToTexture(origin,frames[i%3]);
    }finally{
      renderer.autoClear=auto;
      scene.background=background;
      for(const o of hidden)o.visible=true;
      for(const o of from.parts)o.visible=true;
    }
  }
  function captureWindow(i){
    const hidden=[],keep=new Set();
    const {scene,cam,screen}=from;
    const background=scene.background,auto=renderer.autoClear;
    const original=screen.material,gain=homecoming.gain;
    const brightness=gain.value;
    try{
      if(i>=5){
        for(const part of to.parts){
          if(part.getObjectById(to.screen.id))continue;
          if(part.userData.memoryBeat.arrive>i-12)hidden.push(part);
        }
        for(const part of hidden)part.visible=false;
        gain.value=i<7?0:brightness;
        renderer.shadowMap.needsUpdate=true;
        renderer.render(to.scene,to.cam);
      }
      if(i<12){
        if(i>=5){
          // Render the tabletop with its own lights and depth buffer, so
          // bottles, mirror and tablet still occlude the new landscape.
          scene.traverseVisible(o=>{
            if(o.userData.keepDesk)o.traverse(child=>keep.add(child));
          });
          scene.traverseVisible(o=>{
            if((o.isMesh||o.isSprite||o.isLine||o.isPoints)&&!keep.has(o))hidden.push(o);
          });
          for(const part of from.parts){
            if(!part.getObjectById(screen.id)&&part.userData.memoryBeat.leave<=i-8)hidden.push(part);
          }
          for(const part of hidden)part.visible=false;
          scene.background=null;renderer.autoClear=false;renderer.clearDepth();
        }
        if(i>0){
          screen.material=to.screen.material.clone();
          screen.material.map=i<3?homecoming.wallpaper:to.screen.material.map;
        }
        renderer.shadowMap.needsUpdate=true;
        renderer.render(scene,cam);
      }
      renderer.copyFramebufferToTexture(origin,frames[i%3]);
    }finally{
      if(screen.material!==original){screen.material.dispose();screen.material=original}
      for(const part of hidden)part.visible=true;
      gain.value=brightness;scene.background=background;renderer.autoClear=auto;
    }
  }
  function capture(i){
    if(homecoming)return captureWindow(i);
    if(to.drawing&&to.easel&&i>=(flight?8:7)&&i<=9)return captureStudy(i);
    const leaving=i<=6||(flight&&i===7);
    const {parts,scene,cam}=leaving?from:to;
    const hidden=parts.filter(o=>{
      const {arrive,leave}=o.userData.memoryBeat;
      return o.visible&&(leaving?leave<=i:arrive>i-7);
    });
    const changeScreen=leaving?i>=1:from.sketch&&i<13;
    const screen=changeScreen&&(leaving?from:to).screen;
    const original=screen?.material;
    const image=screen&&(echo||sharedImage());
    try{
      if(image){
        screen.material=original.clone();
        screen.material.map=image;
      }
      for(const part of hidden)part.visible=false;
      renderer.shadowMap.needsUpdate=true;
      renderer.render(scene,cam);
      renderer.copyFramebufferToTexture(origin,frames[i%3]);
    }finally{
      if(image){screen.material.dispose();screen.material=original}
      for(const part of hidden)part.visible=true;
    }
  }
  function draw(scene,cam){
    if(!to){
      to=view(scene,cam);
      if(from.screen&&to.drawing&&to.easel)flight=releasePaper();
      uniforms.destination.value=to.point||new T.Vector2(.5,.5);
      capture(0);capture(1);last=1;
      stamp=performance.now();
    }
    const now=performance.now();
    // Don't skip a beat when compiling materials for the next interior.
    elapsed+=Math.min(120,now-stamp);stamp=now;
    const beat=elapsed/370;
    let t=beat;
    if(homecoming){
      // Hold each screen image, let the view breathe, then change the props.
      if(beat<4)t=Math.min(beat,2);             // screen saver
      else if(beat<7.5)t=Math.min(beat-2,4);  // colour study
      else if(beat<13.5)t=4+(beat-7.5)*2/3;  // window, then aurora
      else t=beat-5.5;
    }
    if(flight&&beat>2)t=beat<9?2+(beat-2)*5/7:beat-2;
    const end=homecoming?19:14;
    if(t>=end)return false;
    const i=Math.floor(t);
    // Two overlapping object dissolves; time is continuous at texture swaps.
    const left=Math.max(0,i-1),right=Math.min(end-1,i+1);
    for(let j=Math.max(last+1,left);j<=right;j++)capture(j);
    last=right;
    uniforms.before.value=frames[left%3];
    uniforms.present.value=frames[i%3];
    uniforms.after.value=frames[right%3];
    uniforms.beat.value=t-i;uniforms.time.value=t;
    if(flight){
      flight.visible=t<9;
      // Follow the vertex shader's clock, including slow frames during capture.
      if(t>=2&&t<7){
        breeze??=cabinAudio.paperBreeze();
        breeze?.move((t-2)/5);
      }else if(breeze){breeze.stop();breeze=null}
    }
    renderer.render(stage,lens);
    return true;
  }
  function dispose(){
    breeze?.stop();
    echo?.dispose();
    if(flight){flight.geometry.dispose();flight.material.dispose()}
    for(const f of frames)f.dispose();
    quad.geometry.dispose();ink.dispose();
    renderer.shadowMap.needsUpdate=true;
  }
  return {draw,dispose};
}
