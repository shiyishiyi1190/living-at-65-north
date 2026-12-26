// The cart and the ridge share one timeline in world space, even during a visit.
function createFireworks({T,scene,root,visit,canvas,toast,cartPosition}){
  const controls=document.createElement('div');
  controls.id='festival';controls.hidden=true;root.append(controls);
  let place='',start=null,now=0;
  const playButton=action(controls,'放烟花',()=>{
    if(start!==null){stop();return}
    play();visit(place);
  });
  const switchButton=action(controls,'上山远眺',()=>visit(place==='meadow'?'terrace':'meadow'));

  // Times are measured at lift-off. Each row gives x, z, height, spread and motif.
  const score=[
    [0,20,3,13.1,4.8,0],
    [1.88,14,4,11.7,3.45,1],[2.32,26,3,12.4,3.8,2],
    [4.17,20.5,1,15.4,5.3,3],
    [6.3,12.8,3,12,3.2,0],[6.66,19,4,13,3.86,2],[7.03,26.6,3,12,3.2,1],
    [9.2,20,4,14,4.62,1],[9.65,20,4,14,2.42,0],
    [11.85,15,4,13.6,4.45,3],[12.18,25,3,14.5,4.52,3],
    [14.28,20,2,15.4,5.32,2],
    [16.25,12,3,12.5,3.55,1],[16.61,28,3,12.2,3.6,2],
    [17.1,20,2,15.3,4.74,0],
    [18.5,14,5,11.4,3.1,0],[18.68,26,5,11.4,3.1,0],
    [19.08,20,2,15.35,6.05,3]
  ];
  const colors=[[0xffac40,0xffefae],[0xff3863,0xffbe8c],[0x32e8ef,0xb4bcff],[0xff8c25,0xffdf79]];
  const flash=new T.PointLight(0xffcca2,0,28,1.65);
  scene.add(flash);
  const pixels={value:1};
  // Each spark samples its own ballistic path at progressively earlier times.
  // Linger in the air for the willow; split the ice bloom into an inclined ring and core.
  function pattern(kind){
    const geo=new T.BufferGeometry(),directions=[],params=[];
    const count=kind===3?176:152,steps=reduced?10:40;
    for(let i=0;i<count;i++){
      const ring=kind===2&&i<88;
      const u=ring?i/88:kind===2?(i-88)/64:i/count;
      const a=ring?u*Math.PI*2:2.39996*i+Math.random()*.11;
      const y=1-2*u,r=Math.sqrt(1-y*y);
      const v=ring?new T.Vector3(Math.sin(a),Math.cos(a)*.9,Math.cos(a)*.436)
        :new T.Vector3(r*Math.cos(a),y,r*Math.sin(a));
      const speed=ring?.96+.075*Math.random():kind===2?.49:kind===3?.72+.4*Math.random():i%4===0?.52:.83+.22*Math.random();
      v.multiplyScalar(speed);
      const seed=Math.random(),tone=ring?0:kind===2?1:Math.random();
      for(let k=0;k<=steps;k++){
        directions.push(v.x,v.y,v.z);
        params.push(k/steps,seed,tone);
      }
    }
    for(let i=0;i<150;i++){
      directions.push(0,0,0);params.push(i/150,Math.random(),-1);
    }
    geo.setAttribute('position',new T.Float32BufferAttribute(directions,3));
    geo.setAttribute('spark',new T.Float32BufferAttribute(params,3));
    return geo;
  }
  const paths=colors.map((_,i)=>pattern(i));
  const vertexShader=`
    attribute vec3 spark;
    uniform float age,spread,willow,pixels,soft;
    uniform vec3 primary,secondary,launch;
    varying vec3 tint;
    varying float lightness;
    void main(){
      float lag=spark.x,seed=spark.y;
      vec3 p;
      float size;
      if(spark.z<0.){
        float t=age+1.32-lag*.83;
        float u=clamp(t/1.32,0.,1.);
        p=launch*(1.-u)+vec3(.035*sin(30.*t),4.4*u*(1.-u),0.);
        p.xz+=lag*.23*vec2(cos(seed*96.),sin(seed*96.));
        tint=mix(vec3(1.,.36,.07),vec3(1.,.97,.71),1.-lag);
        size=.15+max(0.,1.-lag*15.)*.44;
        lightness=step(0.,t)*(1.-step(0.,age-lag*.83))*pow(1.-lag,2.)*(.53+seed);
      }else{
        float t=max(0.,age-lag*mix(.74,1.36,willow)*(.7+.49*seed));
        float life=mix(1.84,2.49,willow)+seed*.79;
        float fall=mix(.79,1.02,willow);
        float expansion=1.-exp(-1.92*t);
        p=position*spread*expansion;
        p.y-=fall*t*t;
        p.x+=.25*t*t;
        float glitter=.79+.38*sin(seed*71.+age*(13.+seed*13.)+lag*9.);
        float fade=1.-smoothstep(.39*life,life,age);
        tint=mix(primary,secondary,spark.z);
        tint=mix(tint,vec3(1.,.53,.16),smoothstep(.7,2.2,t)*.68);
        float head=1.-step(.001,lag);
        tint+=head*vec3(.55,.51,.35);
        size=(.153+.135*seed+.24*head)*(.65+.35*fade);
        lightness=step(.001,t)*fade*(.64+.84*head)*pow(1.-lag,1.18);
        lightness*=mix(glitter,1.,max(soft,1.-smoothstep(.22,1.,age)));
      }
      vec4 v=modelViewMatrix*vec4(p,1.);
      gl_PointSize=clamp(size*pixels/max(.1,-v.z),2.2,46.);
      gl_Position=projectionMatrix*v;
      if(lightness<.003)gl_Position=vec4(2.,2.,2.,1.);
    }`;
  const fragmentShader=`
    varying vec3 tint;
    varying float lightness;
    void main(){
      vec2 q=gl_PointCoord-.5;
      float d=dot(q,q);
      float glow=exp(-19.*d)*.36+exp(-100.*d)*1.65;
      gl_FragColor=vec4(tint,min(1.,glow*lightness));
    }`;
  const halo=document.createElement('canvas');
  halo.width=halo.height=128;
  const ctx=halo.getContext('2d'),fade=ctx.createRadialGradient(64,64,0,64,64,64);
  fade.addColorStop(0,'white');fade.addColorStop(.44,'rgba(255,255,255,.43)');fade.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=fade;ctx.fillRect(0,0,128,128);
  const haze=new T.CanvasTexture(halo);
  const flowers=score.map(([at,x,z,y,spread,kind])=>{
    y+=1.24;spread*=1.32;
    const [primary,secondary]=colors[kind].map(c=>new T.Color(c));
    const uniforms={age:{value:0},spread:{value:spread},willow:{value:kind===3?1:0},
      primary:{value:primary},secondary:{value:secondary},pixels,soft:{value:reduced?1:0},
      launch:{value:new T.Vector3((20-x)*.48,.18-y,9-z)}};
    const material=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,
      transparent:true,blending:T.AdditiveBlending,depthWrite:false});
    const points=new T.Points(paths[kind],material);
    points.position.set(x,y,z);points.frustumCulled=false;points.visible=false;
    points.raycast=()=>{};scene.add(points);
    const aura=new T.Sprite(new T.SpriteMaterial({map:haze,color:primary,transparent:true,
      blending:T.AdditiveBlending,depthWrite:false}));
    points.add(aura);
    return {points,uniforms,at,primary,sounded:false,aura,spread};
  });
  let audio,noise;
  function prepareSound(){
    try{
      if(!audio){
        audio=new AudioContext();
        noise=audio.createBuffer(1,audio.sampleRate*1.5,audio.sampleRate);
        const samples=noise.getChannelData(0);
        for(let i=0;i<samples.length;i++)samples[i]=2*Math.random()-1;
      }
      if(audio.state==='suspended')audio.resume().catch(()=>{});
    }catch{/* Silent playback if audio is unavailable. */}
  }
  function echo(distance){
    if(audio?.state!=='running'||!noise)return;
    const t=audio.currentTime+distance/343;
    const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),volume=audio.createGain();
    source.buffer=noise;filter.type='lowpass';
    filter.frequency.setValueAtTime(1260,t);
    filter.frequency.exponentialRampToValueAtTime(94,t+.24);
    volume.gain.setValueAtTime(.001,t);
    volume.gain.exponentialRampToValueAtTime(Math.min(.31,6/distance),t+.014);
    volume.gain.exponentialRampToValueAtTime(.001,t+1.37);
    source.connect(filter).connect(volume).connect(audio.destination);source.start(t);
  }
  function play(){
    if(start!==null)return;
    prepareSound();start=now;
    toast('');playButton.textContent='结束烟花';
    for(const f of flowers)f.sounded=false;
  }
  function stop(){
    controls.hidden=true;
    for(const f of flowers)f.points.visible=false;
    flash.intensity=0;start=null;playButton.textContent='放烟花';
  }
  function update(player,time){
    now=time;
    const atCart=Math.hypot(player.x-cartPosition.x,player.z-cartPosition.z)<2.45;
    const location=atCart||Math.hypot(player.x-18.65,player.z-25.28)<2.42?'meadow':
      player.z>=32.2&&Math.abs(player.x-18)<2.8?'terrace':'';
    if(location!==place){
      place=location;
      switchButton.textContent=place==='meadow'?'上山远眺':'回烟花坪';
    }
    controls.hidden=!place||panel.open;
    if(start===null)return;
    const elapsed=now-start;
    if(elapsed>23.8){stop();return}
    pixels.value=canvas.height*.96;
    flash.intensity=0;
    for(const f of flowers){
      const age=elapsed-f.at-1.32;
      f.points.visible=age>=-1.32&&age<3.3;
      if(!f.points.visible)continue;
      f.uniforms.age.value=age;
      f.aura.visible=age>=0;
      if(age<0)continue;
      f.aura.scale.setScalar(f.spread*(1.1+2.4*(1-Math.exp(-age*3))));
      f.aura.material.opacity=(reduced?.065:.23)*Math.exp(-age*1.44);
      if(!f.sounded){echo(player.distanceTo(f.points.position));f.sounded=true}
      const energy=reduced?0:85*Math.exp(-age*3.8);
      if(energy>flash.intensity){
        flash.position.copy(f.points.position);
        flash.color.copy(f.primary);
        flash.intensity=energy;
      }
    }
  }
  return {update,play,stop,get playing(){return start!==null},get elapsed(){return now-start}};
}
