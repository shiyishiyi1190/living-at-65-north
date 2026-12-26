// One audio bus and mute switch for the room, model and outdoor toys.
const cabinAudio=(()=>{
  let ctx,bus,muted=false;
  function wake(){
    if(muted||!window.AudioContext)return;
    try{
      if(!ctx){
        ctx=new AudioContext();bus=ctx.createGain();bus.gain.value=.29;
        bus.connect(ctx.destination);
      }
      if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    }catch{muted=true}
  }
  function sound(freq,kind='wood',level=1){
    if(!ctx||muted)return;
    const t=ctx.currentTime,hum=kind==='hum',ping=kind==='cup';
    const duration=hum ? .52:ping?1.04:.18;
    for(const [ratio,vol] of hum?[[1,.55],[2,.14],[3,.055],[4,.03]]:ping?[[1,.36],[2.62,.069],[4.12,.022]]:[[1,.44],[1.52,.124]]){
      const osc=ctx.createOscillator(),g=ctx.createGain();
      osc.frequency.setValueAtTime(freq*ratio*(hum ? .91:1.03),t);
      osc.frequency.exponentialRampToValueAtTime(freq*ratio,t+(hum ? .066:.013));
      if(hum){
        for(let n=1;n<10;n++)osc.frequency.linearRampToValueAtTime(freq*ratio*(1+.006*Math.sin(n*1.6)),t+.067+n*.048);
      }
      g.gain.setValueAtTime(.0001,t);
      g.gain.linearRampToValueAtTime(vol*level,t+(hum ? .051:.005));
      g.gain.exponentialRampToValueAtTime(.0001,t+duration);
      osc.connect(g).connect(bus);osc.start(t);osc.stop(t+duration+.01);
    }
  }
  let paperGrain;
  function pickup(material,variant){
    wake();
    if(!ctx||muted||document.hidden)return;
    const now=ctx.currentTime;
    const pitch=[1,.89,1.12,.96,1.19,1.33][variant]*(.98+Math.random()*.04);
    if(material==='paper'){
      // Uneven folds catching in two short handfuls, with a quieter trailing crease.
      if(!paperGrain){
        paperGrain=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
        const data=paperGrain.getChannelData(0);
        for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      }
      for(const [delay,length,level] of [[0,.105,.24],[.078,.16,.32],[.226,.082,.13]]){
        const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),env=ctx.createGain();
        const t=now+delay;
        src.buffer=paperGrain;
        filter.type='bandpass';filter.Q.value=.74;
        filter.frequency.setValueAtTime(3900*pitch,t);
        filter.frequency.exponentialRampToValueAtTime(1100*pitch,t+length);
        env.gain.setValueAtTime(0,t);
        for(let u=.004;u<length;u+=.004+Math.random()*.009){
          env.gain.linearRampToValueAtTime(level*(1-u/length)*(.12+Math.random()**2*1.5),t+u);
        }
        env.gain.linearRampToValueAtTime(0,t+length);
        src.connect(filter).connect(env).connect(bus);
        src.start(t,Math.random()*.7,length);
      }
      return;
    }
    const glass=material==='glass';
    const partials=glass?[[1180,.27,.53],[2726,.086,.29],[3890,.04,.13]]:
      [[337,.32,.17],[534,.17,.11],[911,.115,.21],[1537,.07,.09]];
    for(const [hz,level,tail] of partials){
      for(const echo of [false,true]){
        const t=now+(echo?(glass?.115:.074):0);
        const tone=ctx.createOscillator(),env=ctx.createGain();
        tone.frequency.value=hz*pitch*(echo?(glass?1.25:.92):1);
        env.gain.setValueAtTime(0,t);
        env.gain.linearRampToValueAtTime(level*(echo?.48:1),t+.003);
        env.gain.exponentialRampToValueAtTime(.00001,t+tail);
        tone.connect(env).connect(bus);tone.start(t);tone.stop(t+tail+.01);
      }
    }
  }
  let switchSample;
  function mouseClick(){
    wake();
    if(!ctx||muted||document.hidden)return;
    if(!switchSample){
      const rate=ctx.sampleRate;
      switchSample=ctx.createBuffer(1,Math.ceil(rate*.09),rate);
      const data=switchSample.getChannelData(0);
      // The switch bottoms out, then the lighter spring snaps back.
      for(const [offset,pitch,level] of [[0,1,1],[.051,1.31,.58]]){
        const start=Math.round(offset*rate);
        for(let j=0;j<rate*.036;j++){
          const t=j/rate,w=2*Math.PI*pitch*t;
          const snap=(Math.random()-.5)*.83*Math.exp(-t*950);
          const shell=.31*Math.sin(w*815)+.18*Math.sin(w*1790)+.12*Math.sin(w*3320);
          data[start+j]=level*Math.min(1,t*5000)*(snap+shell*Math.exp(-t*235));
        }
      }
    }
    const click=ctx.createBufferSource();
    click.buffer=switchSample;
    click.playbackRate.value=.97+Math.random()*.06;
    click.connect(bus);click.start();
  }
  function photoChime(){
    wake();
    if(!ctx||muted||ctx.state!=='running')return;
    const start=ctx.currentTime+.33;
    // Eight prints, alternating sides. Let the last bell linger as they drift.
    [784,1174.66,987.77,1567.98,1318.51,1975.53,1567.98,2349.32].forEach((hz,i)=>{
      const at=start+i*.07,tail=i===7?1.25:.52+i*.035;
      const pan=ctx.createStereoPanner();
      pan.pan.value=i%2?.24:-.24;
      pan.connect(bus);
      for(const [ratio,weight] of [[1,1],[2.015,.18],[3.08,.045]]){
        const tone=ctx.createOscillator(),env=ctx.createGain();
        tone.frequency.setValueAtTime(hz*ratio*1.025,at);
        tone.frequency.exponentialRampToValueAtTime(hz*ratio,at+.035);
        const end=at+tail/ratio;
        env.gain.setValueAtTime(0,at);
        env.gain.linearRampToValueAtTime(weight*(i%2?.105:.16),at+.009);
        env.gain.exponentialRampToValueAtTime(.00001,end);
        tone.connect(env).connect(pan);
        tone.start(at);tone.stop(end+.01);
      }
    });
  }
  // Mixkit Single Book Paging 1101, matching HerbJournal's SW_BookPaging.
  // Short folds and swishes cut from the same paper recording as the notebook.
  const folioSounds=[];
  let folioPlaying;
  function folio(open=false){
    if(folioPlaying)folioPlaying.pause();
    if(muted||document.hidden)return;
    const clip=folioSounds[+open]??=new Audio(open?'folio-fan.wav':'folio-slide.wav');
    folioPlaying=clip;
    clip.currentTime=0;
    clip.volume=open?.48:.29;
    clip.play().catch(()=>{});
  }
  let pageSound;
  function pageTurn(){
    if(muted||document.hidden)return;
    if(!pageSound)pageSound=new Audio('page-turn.wav');
    pageSound.pause();
    pageSound.currentTime=0;
    pageSound.volume=.45;
    pageSound.play().catch(()=>{});
  }
  function paperBreeze(){
    if(!ctx||muted)return;
    const source=ctx.createBufferSource(),out=ctx.createGain();
    const noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
    const samples=noise.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    source.buffer=noise;source.loop=true;
    out.connect(bus);
    function band(hz,q){
      const filter=ctx.createBiquadFilter(),gain=ctx.createGain();
      filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=q;
      gain.gain.value=0;
      source.connect(filter).connect(gain).connect(out);
      return gain.gain;
    }
    const air=band(450,.85),sheet=band(1550,1.6),edge=band(4300,1.3);
    source.onended=()=>out.disconnect();
    source.start();
    source.stop(ctx.currentTime+6);
    return {
      move(p){
        const now=ctx.currentTime;
        const pulse=(at,width)=>Math.exp(-(((p-at)/width)**2));
        const curl=pulse(.13,.072)+.78*pulse(.39,.1)+.65*pulse(.67,.09);
        const flutter=.66+.24*Math.sin(77*p)+.1*Math.sin(131*p);
        const land=pulse(.966,.03);
        air.setTargetAtTime(.19*Math.sin(Math.PI*p),now,.055);
        sheet.setTargetAtTime(.36*curl*flutter+.27*land,now,.021);
        edge.setTargetAtTime(.105*curl*flutter+.08*land,now,.012);
      },
      stop(){
        out.gain.setTargetAtTime(0,ctx.currentTime,.022);
        source.stop(ctx.currentTime+.12);
      }
    };
  }
  // A single filtered noise bed follows the seated listener across rooms.
  let bed,noise;
  function silence(){
    if(!bed)return;
    const now=ctx.currentTime;
    bed.master.gain.setTargetAtTime(0,now,.09);
    bed.source.stop(now+.48);
    bed=null;
  }
  function listen(place,{wind,snow,haze},idle){
    if(!ctx||muted||document.hidden||ctx.state!=='running')return;
    const now=ctx.currentTime;
    if(!bed){
      if(!noise){
        noise=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate);
        const data=noise.getChannelData(0);
        for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      }
      const source=ctx.createBufferSource(),master=ctx.createGain();
      source.buffer=noise;source.loop=true;master.connect(bus);
      function band(freq,q){
        const f=ctx.createBiquadFilter(),g=ctx.createGain();
        f.type='bandpass';f.frequency.value=freq;f.Q.value=q;g.gain.value=0;
        source.connect(f).connect(g).connect(master);
        return g.gain;
      }
      bed={source,master,wind:band(245,1.2),shore:band(1050,.75),next:0,burst:0};
      source.onended=()=>master.disconnect();
      source.start();
    }
    const b=bed;
    if(b.place!==place){b.place=place;b.next=now+1.1;b.burst=0}
    const sea=place==='fjord',swell=.5+.33*Math.sin(now*.83)+.17*Math.sin(now*1.73);
    b.wind.setTargetAtTime(sea?(.09+.2*wind+.04*swell)*(idle?1.18:1):.025,now,.65);
    b.shore.setTargetAtTime(sea?(.014+.05*swell)*(1-.55*snow-.27*haze):0,now,.72);
    if(now<b.next||sea)return;
    // Short irregular clusters leave space between gestures.
    const pencil=place==='studio',keys=place==='media';
    if(!b.burst)b.burst=keys?6:pencil?4:1;
    const f=ctx.createBiquadFilter(),g=ctx.createGain(),r=Math.random();
    const length=pencil?.13+r*.16:keys?.046:.42;
    f.type='bandpass';f.Q.value=pencil?1:keys?3:.8;
    f.frequency.value=pencil?2600+r*1400:keys?650+r*800:820;
    f.frequency.linearRampToValueAtTime(f.frequency.value*.61,now+length);
    g.gain.setValueAtTime(0,now);
    g.gain.linearRampToValueAtTime(pencil?.084:keys?.29:.045,now+(keys?.003:length*.32));
    g.gain.exponentialRampToValueAtTime(.0001,now+length);
    const tap=ctx.createBufferSource();tap.buffer=noise;
    tap.connect(f).connect(g).connect(b.master);
    tap.start(now,r*3,length);
    b.next=now+(--b.burst?length+.055+Math.random()*.12:4+Math.random()*6);
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()});
  function mute(){
    muted=!muted;
    if(muted){silence();folioPlaying?.pause()}
    if(bus)bus.gain.setTargetAtTime(muted?0:.29,ctx.currentTime,.016);
    if(!muted){wake();sound(440,'cup',.4)}
    return muted;
  }
  const hz=[196,220,261.63,293.66,329.63,392,440,523.25,587.33,659.25,784,880];
  return {wake,sound,mute,hz,mouseClick,folio,pickup,photoChime,pageTurn,paperBreeze,listen,silence};
})();

// Direct, in-scene toys. All motion runs on the cabin clock, in metres and seconds.
function cabinPlay(T,room,kit,api){
  const {group,box,mesh,lathe,oval,ring,rod,cyl,plane,lit,mat,draw,shadow,halo,put,gold,walnut,linen,ebony}=kit;
  const {clamp}=T.MathUtils,pi=Math.PI;
  const jobs=[],springs=new Set(),keys=[],notes=[];
  let time=0,voice=0,pitch=0,spin=0,rotation=0,turning=false,travel=0;
  let replay=null,loop=null,screen,monitor,desktop,mirrorMap,originalDesktop;
  function backdrop(map,immediate=false){
    if(immediate)restore=0;
    desktop=map||originalDesktop;
    if(restore<=0)monitor.material.map=desktop;
  }
  const actions={};
  function bind(o,title,handlers){
    o.userData.action={title,toy:typeof handlers==='function'?{tap:handlers}:handlers};
    return o;
  }
  function spring(apply,k=118,d=9){
    const state={x:0,v:0,apply,k,d};
    return force=>{
      state.v=clamp(state.v+force,-18,18);
      springs.add(state);api.dirty();
    };
  }
  const {wake,sound,mute,hz}=cabinAudio;
  let noteAt=-10,restore=0,beat=-1;
  function score(){
    if(!monitor)return;
    const c=screen.image.getContext('2d');
    const row=replay?.row||loop?.row||notes;
    c.fillStyle='#122b36';c.fillRect(0,0,768,480);
    c.fillStyle='#f8e6c1';c.font='27px Georgia';c.fillText('65° N    /    '+(replay?'PLAYBACK':'HUM ALONG'),48,62);
    c.textAlign='right';c.fillText(String(row.length).padStart(2,'0')+'   /   12',720,62);c.textAlign='left';
    for(let i=0;i<5;i++){c.fillStyle='#83b5ae48';c.fillRect(48,132+49*i,672,2)}
    row.forEach(({n,kind},i)=>{
      const x=76+i*56,y=351-n*21;
      c.fillStyle=kind==='cup'?'#8dd2ce':kind==='hum'?'#ffcb78':'#e98b68';
      c.beginPath();c.ellipse(x,y,16,11,-.28,0,pi*2);c.fill();
      c.fillRect(x+13,y-49,3,49);
      if(i===(replay?beat:loop?loop.index:row.length-1))c.fillRect(x-16,383,32,5);
    });
    c.font='22px sans-serif';c.fillStyle='#fff0cc';c.fillText('时宜的窗边小调     ·     '+(replay?'跟着哼':'敲敲键盘和杯沿'),48,438);
    monitor.material.map=screen;screen.needsUpdate=true;restore=3;
  }
  function note(n,kind='hum',record=true,animate=null){
    n=clamp(n,0,hz.length-1);voice=1;pitch=n;
    if(record){
      replay=null;
      const now=performance.now()/1000;
      notes.push({n,kind,animate,dt:clamp(now-noteAt,.105,.7)});
      noteAt=now;if(notes.length>12)notes.shift();
    }
    sound(hz[n]*(kind==='cup'?2:1),kind);
    if(!reduced)for(const pulse of pulses[n])pulse(10);
    score();api.dirty();
  }
  // The window chimes become part of the same twelve notes as the desk and mirror.
  function windowTone(index,record){
    wake();
    const n=index+2;
    if(!record){sound(hz[n]*2,'cup',.64);return}
    note(n,'cup');
    return notes[notes.length-1].dt;
  }
  function melody(){
    if(!notes.length){
      noteAt=performance.now()/1000;
      [2,4,5,3,2].forEach((n,i)=>notes.push({n,kind:'hum',dt:i===3 ? .39:.24}));
    }
    return notes.slice();
  }
  function sing(){
    if(loop)api.eject();
    wake();replay={row:melody(),index:0,at:time};api.dirty();
  }

  // A short loop, cut from this visit. The sleeve captures the current reflection.
  function deck(disc,sleeve,sticker,grooves,hub){
    const original=sleeve.material.map,label=sticker.map;
    const jacket=draw(512,512,()=>{}),stamp=draw(512,512,()=>{});
    function cover(row){
      const c=jacket.image.getContext('2d');
      c.fillStyle='#203744';c.fillRect(0,0,512,512);
      c.fillStyle='#ffe493';c.font='bold 46px sans-serif';c.fillText('窗边小调',30,65);
      c.fillStyle='#eacda2';c.font='22px Georgia';c.fillText('65° N    /    HOME RECORDINGS',33,100);
      c.save();c.translate(336,266);c.beginPath();c.arc(0,0,142,0,pi*2);c.clip();
      c.drawImage(mirrorMap.image,-142,-142,284,284);c.restore();
      c.fillStyle='#ffc06a';c.font='italic 61px Georgia';c.fillText('No. 1',28,207);
      for(let i=0;i<12;i++){
        const event=row[i],x=30+i*38;
        c.fillStyle=!event?'#485e60':event.kind==='cup'?'#81c8ca':event.kind==='hum'?'#ffcc76':'#e98b68';
        c.fillRect(x,472-(event?.n||0)*8,28,9+(event?.n||0)*8);
      }
      const a=stamp.image.getContext('2d');
      a.drawImage(mirrorMap.image,0,0);jacket.needsUpdate=stamp.needsUpdate=true;
    }
    actions.cut=()=>{
      const row=melody();replay=null;cover(row);
      loop={row,index:0,at:time+(reduced ? .08:.89),holding:false};
      sleeve.material.map=jacket;sticker.map=stamp;sticker.color.setHex(0xffffff);
      disc.userData.action.title='左右拨动 · 窗边小调';
    };
    actions.eject=()=>{
      if(!loop)return;
      loop=null;sleeve.material.map=original;sticker.map=label;
      disc.userData.action.title='抽出唱片';
    };
    function strike(){
      const n=loop.row[loop.index];
      note(n.n,n.kind,false);n.animate?.();
      if(n.kind!=='hum')sound(hz[n.n]/2,'hum',.64);
    }
    let start=0,offset=0;
    const hand={
      down(){loop.holding=true;start=grooves.rotation.y;offset=loop.index},
      drag({dx}){
        if(!loop)return;
        grooves.rotation.y=hub.rotation.y=start-dx*.021;
        const len=loop.row.length;
        const n=((offset+Math.round(dx/27))%len+len)%len;
        if(loop.index!==n){loop.index=n;strike()}
      },
      up(){if(loop){loop.holding=false;loop.at=time+.23}},
      tap(){api.eject()}
    };
    jobs.push(()=>{
      if(!loop)return;
      if(!loop.holding&&time>=loop.at){
        strike();
        loop.index=(loop.index+1)%loop.row.length;
        loop.at=time+(!loop.index ? .6:loop.row[loop.index].dt);
      }
      return true;
    });
    const item=disc.userData.action;
    Object.defineProperty(item,'toy',{get:()=>loop?hand:null});
  }
  function key(n){
    wake();keys[n](6);note(n);
  }
  function keyboard(display,o){
    monitor=display;originalDesktop=desktop=display.material.map;
    screen=draw(768,480,()=>{});
    let last=-1;
    const press=({point,action})=>{
      if(action?.toy!==o.userData.action.toy||!point)return;
      const x=o.worldToLocal(point.clone()).x;
      const n=clamp(Math.floor((x+.247)/.494*12),0,11);
      if(n===last)return;
      last=n;key(n);
    };
    bind(o,'划过键盘 · 哼歌',{down:s=>{last=-1;press(s)},drag:press});
    for(let i=0;i<12;i++){
      const key=box(o,(i-5.5)*.04,.042,0,.037,.002,.148,lit(0xffca75));
      key.material.transparent=true;key.material.opacity=0;key.visible=false;
      keys.push(spring(x=>{key.visible=x>.003;key.material.opacity=clamp(x*2,0,.78)},150,17));
    }
  }
  function cup(o,n,title='敲杯沿'){
    const jolt=spring(x=>{o.rotation.z=x*.16});
    bind(o,title,()=>{jolt(6);note(n,'cup')});
  }
  function chair(o){
    let pos,at;
    actions.faceDesk=()=>{turning=false;spin=travel=0;rotation=.125};
    bind(o,'坐到窗前 · 拖动转椅',{
      down:()=>{turning=true;spin=0;pos=0;at=performance.now()},
      drag:({dx})=>{
        const now=performance.now(),a=(dx-pos)*.019;
        spin=clamp(a*1000/Math.max(12,now-at),-18,18);
        rotation+=a;pos=dx;at=now;
      },
      up:({moved,cancel})=>{
        turning=false;
        if(cancel)spin=0;
        else if(performance.now()-at>120)spin=0;
      },
      tap:api.sit
    });
    jobs.push(dt=>{
      if(!turning){
        rotation+=spin*dt;
        travel+=Math.abs(spin)*dt;
        if(travel>pi){travel-=pi;sound(spin>0?312:234,'wood',.46)}
        spin*=reduced?0:Math.exp(-1.16*dt);
        if(Math.abs(spin)<.06)spin=0;
      }
      dizzy=Math.abs(spin)>5?6:Math.max(0,dizzy-dt);
      o.rotation.y=rotation;
      return turning||!!spin||dizzy>0;
    });
  }
  function bounce(o,title,level=1,freq=121){
    const sy=o.scale.y,angle=o.rotation.z;
    const thump=spring(x=>{
      o.scale.y=sy*(1-clamp(x*.55*level,-.18,.41));o.rotation.z=angle+x*.065;
    },90,7);
    bind(o,title,()=>{thump(8);sound(freq)});
  }
  const paperSprings=[];
  actions.flutter=()=>{paperSprings.forEach((push,i)=>push(4+i));sound(318,'wood',.5)};
  function sway(o,title,angle=1){
    const r=o.rotation.z;
    const wiggle=spring(x=>o.rotation.z=r+x*.27*angle,68,5.5);
    if(title==='拨动图钉纸')paperSprings.push(wiggle);
    bind(o,title,()=>{wiggle(5);sound(288,'wood',.6)});
  }
  // The drivers respond to notes played anywhere, including the record loop.
  function cone(o,r,n){
    const z=o.position.z;
    const rim=ring(o,0,0,.019,r*.84,.002,lit(n<5?0xffb95c:0x89efed));
    rim.visible=false;
    const push=spring(v=>{
      o.position.z=z+r*clamp(v*.4,-.08,.29);
      rim.visible=v>.04;
      rim.scale.setScalar(1+Math.max(0,v)*.35);
    },158,9);
    for(let i=0;i<12;i++)if((n<5)===(i<5))pulses[i].push(v=>push(v*.54));
    const tap=()=>note(n,n<5?'wood':'cup');
    bind(o,'敲音箱',{pluck:tap,down:tap,drag:s=>{if(s.changed)s.action?.toy?.pluck?.()}});
  }

  // Two corked bottles hang from the transom. Their clappers and the glass
  // move on different springs, and the reflected notes join the desk loop.
  function chimes(view){
    const pendants=[];
    for(const clock of [true,false]){
      const x=clock ? -.68 : -.335,len=clock ? .34 : .465;
      const tint=clock?0xffae48:0x65e6fb;
      const swivel=group(view,x,1.615,-.316);
      ring(view,x,1.61,-.318,.022,.005,gold);
      const vessel=group(swivel,0,-len,0);
      rod(swivel,[0,0,0],[0,.167-len,0],.0026,lit(0xf1cc89));
      cyl(vessel,0,.147,0,.036,.048,0xbb7140);
      for(const y of [.126,.146])cyl(vessel,0,y,0,.042,.01,gold);
      const glass=mat(clock?0xe9872d:0x279bb0,.19,.24).clone();
      Object.assign(glass,{transparent:true,opacity:.63,depthWrite:false});
      const profile=clock?[[.062,-.1],[.091,-.078],[.1,-.042],[.096,.026],[.074,.065]]:
        [[.055,-.116],[.075,-.1],[.075,.028],[.069,.054]];
      const bottle=lathe(vessel,0,0,0,[[0,profile[0][1]],...profile,[.036,.092],[.036,.124]],glass);
      bottle.castShadow=false;
      const foot=clock?-.095:-.114;
      ring(vessel,0,foot,0,.064,.005,gold).rotation.x=pi/2;
      oval(vessel,clock ? -.072 : -.054,-.002,.06,.006,.042,.006,lit(0xfff2cf)).rotation.z=-.16;
      const emblem=group(vessel,0,-.019,.103);
      const enamel=lit(clock?0xffed9e:0xcdffff);
      if(clock){
        oval(emblem,0,0,0,.027,.027,.01,enamel);
        for(let i=0;i<8;i++){
          const ray=group(emblem);ray.rotation.z=pi*i/4;
          box(ray,0,.045,0,.005,.017,.003,enamel);
        }
      }else{
        for(let j=0;j<3;j++){
          const arm=group(emblem);arm.rotation.z=j*pi/3;
          box(arm,0,0,0,.006,.109,.003,enamel);
          for(const a of [-1,1])for(const b of [-1,1])
            rod(arm,[0,.03*a,0],[b*.014,.043*a,0],.0028,enamel,6);
        }
      }
      const aura=halo(vessel,0,0,.11,.36,tint,.39);
      const drop=group(vessel,0,foot,0);
      rod(drop,[0,0,0],[0,-.088,0],.002,gold);
      oval(drop,0,-.035,0,.012,.012,.012,gold);
      box(drop,0,-.099,0,.042,.042,.008,enamel,.003).rotation.z=pi/4;
      // Keep the fine cord and little paper tail easy to grab on touchscreens.
      const target=box(vessel,0,-.024,0,.248,.394,.17,new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}));
      target.castShadow=false;
      let span=1,held=false,deflection=0,pull=0,flash=0,angle=0,tail=0;
      const ringOut=spring(v=>angle=v,clock?59:45,3.5);
      const echo=spring(v=>tail=v,103,4);
      function strike(dir){
        flash=1;
        if(!reduced){ringOut(dir*3.6);echo(-dir*9)}
      }
      bind(swivel,clock?'拨时间':'摇天气',{
        hover:()=>{flash=Math.max(flash,.48);if(!reduced)echo(1.5)},
        down:()=>{held=true;span=api.pixels(view,.345);pull=deflection=0},
        drag:({dx,dy})=>{deflection=clamp(dx*.67/span,-.65,.65);pull=clamp(dy/560,0,.13)},
        up:({moved,cancel})=>{
          held=false;
          if(cancel)return;
          if((clock?1:-1)*deflection>.48){
            house.aurora();
            const duet=()=>pendants.forEach(p=>p.strike(p.clock?-1:1));
            duet();note(4,'cup',true,duet);note(8,'cup');
          }else if(!moved||Math.abs(deflection)>.095||pull>.023)house.crank(clock,deflection<-.095?-1:1);
        }
      });
      pendants.push({clock,strike});
      jobs.push(dt=>{
        const open=room.classList.contains('breeze');
        flash=Math.max(0,flash-dt*1.42);
        if(!held){deflection*=Math.exp(-dt*13);pull*=Math.exp(-dt*12)}
        const wind=open&&!reduced?(.045+.12*house.weather().wind)*Math.sin(time*(clock?3.3:3.9)):0;
        swivel.rotation.z=clamp(wind+deflection+angle,-.79,.79);
        swivel.scale.y=1+pull;
        drop.rotation.z=tail-wind*1.7-deflection*.7;
        emblem.rotation.z=angle*.8;
        aura.material.opacity=.33+flash*.65;
        aura.scale.setScalar(.32+.36*flash);
        return held||flash>0||Math.abs(deflection)+pull>.001;
      });
    }
    document.addEventListener('chime-turn',({detail})=>{
      if(!api.inside())return;
      const p=pendants.find(item=>item.clock===detail.clock);
      const flick=()=>p.strike(detail.dir);
      wake();note(detail.pitch,'cup',true,flick);flick();
    });
    let gustClock=0;
    jobs.push(dt=>{
      if(reduced||!room.classList.contains('breeze')){gustClock=0;return false}
      gustClock+=dt*(1+house.weather().wind*1.6);
      if(gustClock>6.4){
        gustClock=0;
        const i=Math.floor(time)%2;
        pendants[i].strike(i?1:-1);
        sound(hz[i?5:7]*2,'cup',.25);
      }
      return true;
    });
  }

  // A tiny bottle organ above a drawer of folded shopping bags.
  function drawers(cabinet,wood){
    let open=-1;
    const paints=[0x33bfb1,0xfcab5f,0xed8194,0x7e9bda,0xf5d174];
    for(const j of [0,1]){
      const drawer=group(cabinet,.586,-.3-.26*j,0);
      const front=box(drawer,0,0,.374,.822,.253,.032,wood,.006);
      box(front,0,0,.032,.148,.022,.034,gold,.005);
      box(drawer,0,-.103,.158,.786,.025,.407,ebony);
      for(const a of [-1,1])box(drawer,.389*a,-.04,.157,.017,.15,.398,wood);
      box(drawer,0,-.04,-.042,.79,.15,.017,wood);
      const row=[];
      let progress=0,dragging=false,start=0;
      const toggle=on=>{
        open=on?j:-1;sound(on?249:154,'wood',.7);api.dirty();
      };
      bind(drawer,'拉开抽屉',{
        hover:()=>{if(!reduced&&open!==j)progress=Math.max(progress,.075)},
        down:()=>{start=progress},
        drag:({dy})=>{dragging=true;progress=clamp(start+dy/100,0,1)},
        up:({moved,cancel})=>{
          dragging=false;
          if(!cancel)toggle(moved?progress>.45:open!==j);
        }
      });
      for(let i=0;i<5;i++){
        const child=group(drawer,(i-2)*.145,-.09,.228);
        const color=mat(paints[(i+j*2)%5],.31,.07);
        const height=.174+.018*((i*3)%5);
        if(!j){
          lathe(child,0,0,0,[[0,0],[.05,.004],[.054,.014],[.054,height-.074],[.026,height-.042],[.026,height]],color);
          cyl(child,0,height,0,.031,.016,gold);
          cyl(child,0,height+.013,0,.022,.016,0xae7140);
          oval(child,-.034,.064,.042,.004,.029,.003,lit(0xfff1da));
          cyl(child,0,.078,0,.0545,.024,linen);
        }else{
          box(child,0,height/2,0,.126,height,.077,color,.004);
          for(const a of [-1,1]){
            box(child,a*.05,height/2,.039,.005,height,.002,gold);
            const handle=ring(child,0,height,a*.028,.031,.003,gold);
            handle.scale.y=1.42;
          }
          box(child,0,height*.56,.04,.036,.036,.003,linen).rotation.z=pi/4;
        }
        const bop=spring(v=>child.rotation.z=v*.64,127,6);
        const wiggle=()=>{if(!reduced)bop(i%2?5:-5)};
        function pluck(){
          if(progress<.58)return;
          note([0,2,4,5,7][i]+j,j?'wood':'cup',true,wiggle);wiggle();
        }
        bind(child,'拨一拨',{pluck,down:pluck,drag:s=>{if(s.changed)s.action?.toy?.pluck?.()}});
        row.push(child);
      }
      jobs.push(dt=>{
        const target=open===j?1:0;
        if(!dragging)progress=reduced?target:progress+clamp(target-progress,-dt*2.3,dt*2.3);
        drawer.position.z=.54*progress;
        const fold=T.MathUtils.smoothstep(progress,.4,.93);
        front.rotation.x=1.34*fold;
        front.position.z=.374+.124*Math.sin(front.rotation.x);
        front.position.y=-.124*(1-Math.cos(front.rotation.x));
        row.forEach((child,i)=>{
          const t=T.MathUtils.smoothstep(progress,.45+i*.062,.735+i*.062);
          child.scale.y=.45+.55*t;
          child.position.y=-.09;
          child.scale.y+=.22*t;
          child.rotation.y=(i-2)*.085*t;
        });
        return dragging||progress!==target;
      });
    }
  }

  function shelf(o,n,volume,take){
    const z=o.position.z,pluck=spring(x=>o.position.z=z+clamp(x*.32,0,.186),92,7);
    function pull(){pluck(8);note(n%12,'wood',true,()=>pluck(6))}
    bind(o,volume==null?'拨动书脊':'翻开《'+cabinLibrary.books[volume][0]+'》',{
      tap:take,hover:()=>pluck(2.6),pluck:pull,down:pull,drag:s=>{if(s.changed)s.action?.toy?.pluck?.()}});
  }
  const pulses=Array.from({length:12},()=>[]);
  function bulb(o,glow,n){
    const base=glow.scale.x;
    pulses[n].push(spring(x=>{
      glow.scale.setScalar(base*(1+clamp(x,0,.9)));
      glow.material.color.setRGB(1,.2+Math.max(0,x)*.63,.012+Math.max(0,x)*.55);
    },105,13));
    function pluck(){note(n,'cup')}
    bind(o,'拨动灯串',{pluck,down:pluck,drag:s=>{if(s.changed)s.action?.toy?.pluck?.()}});
  }
  function lamp(o,bulb,glow,light){
    const source=bulb.material,off=mat(0xb5a488),watt=light.intensity;
    let on=true;
    const push=spring(x=>bulb.scale.y=base*(1-.26*x));
    const base=bulb.scale.y;
    bind(o,'按床头灯',()=>{
      on=!on;bulb.material=on?source:off;glow.visible=on;light.intensity=on?watt:0;push(6);sound(on?415:234);
    });
  }
  function candle(o,wax,flame,glow,light){
    const original=wax.material,dim=mat(0xb69476),base=flame.scale.y,power=light.intensity;
    let lit=true;
    bind(o,'吹灭或点燃蜡烛',()=>{
      lit=!lit;wax.material=lit?original:dim;flame.visible=glow.visible=light.visible=lit;
      sound(lit?656:142,'wood',.46);
    });
    jobs.push(()=>{
      const wind=room.classList.contains('breeze');
      flame.rotation.z=wind ? .51+.26*Math.sin(time*15):.07*Math.cos(time*9);
      flame.scale.y=base*(1+.19*Math.sin(time*9.2));
      light.intensity=power*(1+.28*Math.sin(time*13.3));
    });
  }

  // The little reflection is drawn locally. No camera, microphone or saved portrait.
  const hair=[-56,-31,-7,51,86].map(x=>({x,bend:0,v:0}));
  let scratch=0,lookX=0,lookY=0,blink=0,fluff=0,dizzy=0;
  function gaze(uv){
    if(!uv)return;
    lookX=clamp((uv.x-.5)*3,-1,1);lookY=clamp((.5-uv.y)*3,-1,1);
    api.dirty();
  }
  function tickle({uv,action,dx=0}){
    if(!action?.toy?.face||!uv)return;
    gaze(uv);scratch=1;fluff=Math.min(1,fluff+.085);
    for(const strand of hair){
      const d=uv.x*512-(252+strand.x);
      strand.v=clamp(strand.v+(d*.085+Math.sign(dx)*3)*Math.exp(-d*d/3900),-12,12);
    }
    if(time-blink>.115){blink=time;sound(390+uv.x*210,'wood',.29)}
  }
  function mirror(s){
    const stand=group(s,.827,.18,.107);
    memoryPart(stand,4,1);
    stand.scale.setScalar(.60);
    stand.rotation.y=-.21;
    cyl(stand,0,.009,0,.078,.018,gold,.09);
    cyl(stand,0,.083,0,.009,.141,gold);
    const face=group(stand,0,.229,0);
    face.rotation.x=-.123;
    cyl(face,0,0,-.01,.174,.023,walnut).rotation.x=pi/2;
    ring(face,0,0,.005,.168,.007,gold);
    ring(face,0,0,.005,.159,.002,linen);
    mirrorMap=draw(512,512,()=>{});
    const glass=mesh(face,new T.CircleGeometry(.157,72),lit(0xffffff,mirrorMap),0,0,.006);
    bind(glass,'照镜子 · 戳脸眨眼',{face:true,down:s=>{if(api.portrait())tickle(s)},
      drag:tickle,tap:()=>{if(!api.portrait())api.focusMirror();else sing()}});
    bind(stand,'照镜子',()=>api.focusMirror());
    let last=-1;
    jobs.push(dt=>{
      const wind=room.classList.contains('breeze')?1:0;
      scratch=Math.max(0,scratch-1.7*dt);fluff=Math.max(0,fluff-.09*dt);
      face.rotation.z=.04*Math.sin(time*15)*scratch;
      for(const h of hair){
        h.v+=(-83*h.bend-8*h.v)*dt;
        h.bend=clamp(h.bend+h.v*dt,-1,1);
      }
      if(time-last>(api.id()==='desk' ? .039:.15)||scratch||voice>.9||reduced){
        drawFace(wind);last=time;
      }
      return scratch>0||voice>0||fluff>0;
    });
    drawFace(0);
  }
  const poses=['writing.png','reflect.png','winking.png'].map(src=>{
    const image=new Image();
    image.onload=()=>{if(mirrorMap){drawFace(0);api.dirty()}};
    image.src=src;
    return image;
  });
  function drawFace(wind){
    const wink=api.portrait() && scratch>0;
    const up=api.portrait()||voice>.03;
    const image=poses[wink?2:up?1:0];
    if(!image.naturalWidth)return;
    const c=mirrorMap.image.getContext('2d');
    c.save();c.translate(256+lookX*4,256+lookY*4+scratch*4-voice*4);
    c.rotate(lookX*.025+spin*.009+scratch*.025*Math.sin(time*19));
    c.drawImage(image,-264,-264,528,528);
    c.scale(1.42,1.42);c.translate(-180,-180);
    function dot(x,y,w,h,color){
      c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,pi*2);c.fill();
    }
    function curve(x,y,u,v,a,b,w,col){
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(u,v,a,b);
      c.strokeStyle=col;c.lineWidth=w;c.stroke();
    }
    if(voice>.035){
      c.save();c.translate(295,225+voice*12);c.rotate(-.18);
      c.strokeStyle='#fff6d4';c.lineWidth=4;c.beginPath();c.moveTo(0,0);c.lineTo(0,-27);c.lineTo(12,-20);c.stroke();
      dot(-5,0,7,5,'#fff6d4');c.restore();
    }
    if(fluff||wind||scratch){
      c.globalAlpha=Math.min(.65,fluff*4+wind+scratch);
      hair.forEach(({x,bend},i)=>{
        const u=180+x,y=32+Math.abs(x)*.45;
        const sway=bend*24+wind*(13+6*Math.sin(time*4+i));
        curve(u,y,u-18+sway,y-21-fluff*20,u-38+sway,y-5-fluff*8,1.3,'#604332');
      });
    }
    c.restore();mirrorMap.needsUpdate=true;
  }
  // Finger marks are an alpha mask on the window itself, including in photographs.
  function windowGlass(p){
    const frost=draw(1024,512,()=>{}),c=frost.image.getContext('2d');
    const m=lit(0xffffff,frost);m.transparent=true;m.depthWrite=false;
    const pane=plane(p,0,1.19,-.592,2.02,1.01,m);
    let prev;
    pane.visible=false;
    actions.fog=()=>{
      if(room.classList.contains('breeze'))api.shut();
      c.globalCompositeOperation='source-over';c.clearRect(0,0,1024,512);
      for(const x of [262,762]){
        const mist=c.createRadialGradient(x,250,70,x,250,312);
        mist.addColorStop(0,'#e6f6ffcf');mist.addColorStop(.76,'#dbebf9ab');mist.addColorStop(1,'#c3ebff00');
        c.fillStyle=mist;c.fillRect(0,0,1024,512);
      }
      for(let i=0;i<1100;i++){
        const x=Math.random()*1024,y=Math.random()*512;
        c.fillStyle='#ffffff4a';c.fillRect(x,y,1+Math.random()*2,Math.random()*5);
      }
      sound(128,'wood',.3);m.opacity=1;pane.visible=true;frost.needsUpdate=true;api.dirty();
    };
    function trace({uv,action}){
      if(action?.toy!==pane.userData.action.toy||!uv){prev=null;return}
      const x=uv.x*1024,y=(1-uv.y)*512;
      c.globalCompositeOperation='destination-out';c.strokeStyle='black';c.lineWidth=24;c.lineCap='round';
      c.beginPath();c.moveTo(prev?.x??x,prev?.y??y);c.lineTo(x+.1,y);c.stroke();prev={x,y};
      frost.needsUpdate=true;m.opacity=1;api.dirty();
    }
    bind(pane,'在雾气上画画',{down:s=>{prev=null;trace(s)},drag:trace});
    jobs.push(dt=>{
      if(!pane.visible)return;
      if(room.classList.contains('breeze'))m.opacity-=reduced?1:dt*1.6;
      else if(!reduced)m.opacity-=dt*.017;
      if(m.opacity<=0)pane.visible=false;
      return pane.visible&&!reduced;
    });
  }

  // Two prints of the same place, seen from the very same spot.
  function cable(p,paper){
    const sheet=draw(768,987,()=>{}),c=sheet.image.getContext('2d');
    const rail=group(p,0,-.243,.051);
    rod(rail,[-.215,.014,0],[.215,.014,0],.0024,ebony);
    rod(rail,[-.215,.009,0],[.215,.009,0],.001,gold);
    const car=group(rail);
    box(car,0,.015,0,.042,.011,.013,gold,.002);
    for(const sign of [-1,1])rod(car,[.008*sign,.015,0],[.026*sign,-.021,0],.002,ebony);
    box(car,0,-.043,0,.083,.054,.041,0xb12c1e,.006);
    box(car,0,-.018,0,.09,.006,.045,linen,.002);
    for(const x of [-.026,0,.026])box(car,x,-.035,.021,.021,.022,.003,lit(0xffeabc));
    box(car,0,-.052,.021,.079,.003,.002,gold);
    const printed=lit(0xfff5e5,sheet);
    let pair,now=3,t=0,dest=t,start=0,cache=-1,loaded=false;
    const wobble=spring(x=>car.rotation.z=x*.32,89,5);
    function paint(){
      if(!loaded)return;
      const cut=Math.round(768*t);if(cache===cut)return;cache=cut;
      function print(img){
        const scale=Math.min(768/img.naturalWidth,900/img.naturalHeight);
        const w=img.naturalWidth*scale,h=img.naturalHeight*scale;
        c.drawImage(img,(768-w)/2,(900-h)/2,w,h);
      }
      c.fillStyle='#eee2c8';c.fillRect(0,0,768,987);
      print(pair[0]);
      c.save();c.beginPath();c.rect(0,0,cut,900);c.clip();c.fillRect(0,0,768,900);print(pair[1]);c.restore();
      if(cut>0&&cut<768){c.fillStyle='#fff8df';c.fillRect(cut-2,0,4,987)}
      c.fillStyle='#1a303de3';c.fillRect(0,900,768,87);
      c.font='34px Georgia';
      c.fillStyle=t<.5?'#ffdb83':'#bec9c9';c.fillText('2025.08',34,956);
      c.fillStyle=t>.5?'#ffdb83':'#bec9c9';c.fillText('2025.12',610,956);
      c.fillStyle='#f7eacd';
      c.font='32px sans-serif';c.fillText('重庆  /  0'+now,303,956);
      sheet.needsUpdate=true;api.dirty();
    }
    function load(n){
      if(pair&&now===n)return;
      now=n;loaded=false;cache=-1;
      const files=pair=['cq','cyan'].map(()=>new Image());
      files.forEach((img,i)=>{
        img.onload=()=>{
          if(pair!==files||!files.every(a=>a.naturalWidth))return;
          loaded=true;paper.material=printed;paint();
        };
        img.onerror=()=>{if(pair===files){pair=null;toast('这对照片暂时没能打开')}};
        img.src=studioURL((i?'cyan':'cq')+now);
      });
    }
    function step(){load(now%5+1);sound(286);wobble(4)}
    function ride(){dest=t>.5?0:1;wobble(dest?6:-6);sound(732,'cup',.56)}
    actions.current=()=>[4,1,2,3,5].indexOf(now);actions.ride=ride;actions.step=step;actions.frame=()=>load(now);
    const glide={
      down:()=>{start=dest=t;load(now)},
      drag:s=>{
        const span=api.pixels(rail,.358);
        dest=t=clamp(start+s.dx/span,0,1);paint();
      },
      up:s=>{if(s.moved)wobble(t>start?4:-4)},
      tap:()=>api.id()==='frame'?ride():api.open('frame')
    };
    bind(car,'拖缆车 · 从摄影到蓝晒',glide);
    bind(paper,'左右拖动 · 巴渝旧梦',glide);
    jobs.push(dt=>{
      if(Math.abs(dest-t)>.0001){
        t+=reduced?dest-t:clamp(dest-t,-dt*.81,dt*.81);paint();
        if(t===dest)sound(516,'cup',.45);
      }
      car.position.x=(t-.5)*.358;
      return Math.abs(dest-t)>.0001;
    });
  }
  // A stitched ball on the rug. Drag on the floor plane, then release to roll.
  function ball(parent,pup){
    const root=group(parent,.47,-.65,2.13),r=.095;
    const shell=group(root);
    oval(shell,0,0,0,r,r,r,mat(0xcd4e2d,.82));
    for(const a of [-.32,.32]){
      const stripe=ring(shell,0,0,a*r,r*.95,.004,linen);
      stripe.rotation.z=a;
    }
    const shade=shadow(parent,root.position.x,root.position.z,.38,.3,-.722);
    const p=root.position,velocity=new T.Vector3(),rest=-.726+r;
    let held=false,at,offset,air=0,awake=0;
    function serve(){
      p.set(.418,rest,2.208);
      velocity.set(1.32,0,-.67);air=1.05;awake=2;sound(179);
    }
    actions.serve=serve;
    bind(root,'往小狗那儿滚球',{
      down:s=>{held=true;at=performance.now();offset=p.clone().sub(api.floor(s,rest)||p);air=0;velocity.set(0,0,0)},
      drag:s=>{
        const q=api.floor(s,rest);if(!q)return;
        q.add(offset);q.x=clamp(q.x,-1.14,1.41);q.z=clamp(q.z,1.49,2.54);q.y=rest;
        const now=performance.now();
        velocity.subVectors(q,p).multiplyScalar(1000/Math.max(18,now-at)).clampLength(0,3.4);
        at=now;p.copy(q);awake=1;
      },
      up:s=>{held=false;if(s.cancel||performance.now()-at>115)velocity.set(0,0,0)},
      tap:serve
    });
    const dxz=new T.Vector3();
    jobs.push(dt=>{
      awake=Math.max(0,awake-dt);
      if(!held){
        const count=Math.ceil(dt/.015)||1,h=dt/count;
        for(let i=0;i<count;i++){
          p.addScaledVector(velocity,h);
          air-=7*h;p.y+=air*h;
          if(p.y<rest){p.y=rest;air=air<-.36?-air*.39:0}
          for(const [axis,lo,hi] of [['x',-1.14,1.41],['z',1.49,2.54]]){
            if(p[axis]<lo||p[axis]>hi){
              p[axis]=clamp(p[axis],lo,hi);velocity[axis]*=-.67;
              if(Math.abs(velocity[axis])>.3)sound(109,'wood',.42);
            }
          }
          dxz.set(p.x-1.02,0,p.z-1.79);
          if(dxz.length()<.48){
            // Keep the return on the visible side of the rug rather than behind the bed.
            if(dxz.lengthSq()<.001)dxz.set(-1,0,.5);
            dxz.x=Math.min(0,dxz.x);dxz.z=Math.max(.14,dxz.z);
            dxz.normalize();p.x=1.02+.49*dxz.x;p.z=1.79+.49*dxz.z;
            velocity.set(.455-p.x,0,2.09-p.z).multiplyScalar(1.83);
            velocity.addScaledVector(dxz,Math.max(0,.08-velocity.dot(dxz)));
            air=.86;pup.pet();sound(233,'wood',.8);awake=1.8;
          }
          shell.rotation.z-=h*velocity.x/r;shell.rotation.x+=h*velocity.z/r;
          velocity.multiplyScalar(Math.exp(-1.86*h));
        }
        if(velocity.lengthSq()<.0004)velocity.set(0,0,0);
      }
      shade.position.x=p.x;shade.position.z=p.z;shade.material.opacity=.72-(p.y-rest)*2;
      pup.follow(awake>0?clamp(p.x-.87,-.8,.8):null);
      return held||awake>0||!!air||velocity.lengthSq()>0;
    });
  }
  function tick(dt){
    time+=dt;voice=Math.max(0,voice-dt*2.36);
    if(replay&&time>=replay.at){
      if(replay.index===replay.row.length){replay=null;score()}
      else{
        beat=replay.index++;const n=replay.row[beat];
        note(n.n,'hum',false);n.animate?.();replay.at=time+(replay.row[replay.index]?.dt||.6);
      }
    }
    if(restore>0&&(restore-=dt)<=0)monitor.material.map=desktop;
    for(const s of springs){
      const steps=Math.ceil(dt/.012)||1,h=dt/steps;
      for(let i=0;i<steps;i++){s.v-=(s.k*s.x+s.d*s.v)*h;s.x+=h*s.v}
      if(Math.abs(s.x)+Math.abs(s.v)<.008){s.v=s.x=0;springs.delete(s)}
      s.apply(s.x);
    }
    let busy=!!(replay||restore>0||springs.size||voice);
    for(const job of jobs)if(job(dt))busy=true;
    return busy;
  }
  return {backdrop,cone,chimes,drawers,bulb,wake,sound,windowTone,key,tick,deck,get scratching(){return loop?.holding},get spinning(){return !!loop},mute,gaze,mirror,cup,bounce,chair,keyboard,sway,candle,lamp,shelf,windowGlass,cable,ball,
    pair:()=>actions.current(),enter(id){if(id==='frame')actions.frame()},
    play(name){wake();if(name==='sing')sing();else actions[name]?.();api.dirty()},
    stop(){actions.eject?.();replay=null;turning=false;spin=0;voice=0}
  };
}

