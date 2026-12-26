// Shared by the cover, the fjord sky and its reflection. Only the light
// curtain runs slower, so wind, water and snowfall keep their own clocks.
const auroraMotionGLSL=`
  float hash(vec2 p){
    vec3 h=fract(p.xyx*vec3(.1031,.1030,.0973));
    h+=dot(h,h.yzx+33.33);
    return fract((h.x+h.y)*h.z);
  }
  float noise(vec2 p){
    vec2 i=floor(p),s=fract(p);
    s=s*s*(3.-2.*s);
    return mix(mix(hash(i),hash(i+vec2(1,0)),s.x),
               mix(hash(i+vec2(0,1)),hash(i+1.),s.x),s.y);
  }
  struct AuroraFlow {
    vec2 offset;
    vec2 violetLag;
    float rays;
    float pulse;
    float violet;
  };
  AuroraFlow auroraFlow(float az,float el,float seconds){
    float t=seconds*.80;
    float sweep=sin(3.9*az-.39*t+.52*sin(.23*t));
    float fold=sin(8.7*az+.46*t+1.25*sweep);
    float arc=az+.088*sweep+.027*fold;
    float lift=.036*sin(5.3*az-.54*t)+.017*fold+.007*sin(21.*arc-.8*t);
    float lean=.19+.085*sin(.32*t+az*3.7);
    float ray=arc+(el-.32)*lean;
    float stream=noise(vec2(32.*ray-1.43*t,.51*t));
    float filament=noise(vec2(148.*ray+2.13*t,.68*t));
    float fine=noise(vec2(534.*ray-3.1*t,.83*t));
    float rays=.59+.48*stream+.31*filament+.095*fine;
    vec2 offset=vec2(arc-az+(el-.32)*(lean-.19),-lift+.0042*(stream-.5));
    vec2 lag=vec2(.009+.012*fold,.081+.027*sin(6.*arc-.72*t));
    float wave=.5+.5*sin(8.4*arc-1.28*t+1.7*sin(3.7*arc+.37*t));
    float pulse=.70+.37*wave+.27*wave*wave+.09*sin(17.*ray+.97*t);
    return AuroraFlow(offset,lag,rays,pulse,1.1-.42*wave);
  }
`;

// The indoor view uses the same landscape and reflection, framed by the real window.
function fjordSky(T,loader,windowView=false,refresh){
  const terrain=loader.load('highlands.png',refresh);
  terrain.wrapS=T.RepeatWrapping;
  const curtain=loader.load('curtain.jpg',refresh);
  const backdrop=windowView?new T.PlaneGeometry(16,8):new T.SphereGeometry(160,48,32);
  const sky=new T.Mesh(backdrop,new T.ShaderMaterial({
    side:windowView?T.FrontSide:T.BackSide,depthWrite:false,
    defines:windowView?{CABIN_WINDOW:1}:{},
    uniforms:{terrain:{value:terrain},curtain:{value:curtain},seconds:{value:0},haze:{value:0},dayPhase:{value:0},auroraGain:{value:1}},
    vertexShader:`
      varying vec3 sight;
      void main(){
        sight=${windowView?'vec3(position.x+.24,position.y*1.7,-1.84)':'position'};
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform float auroraGain;
      uniform sampler2D terrain,curtain;
      uniform float seconds;
      uniform float dayPhase,haze;
      vec3 atmosphere(vec3 color,float elevation){
        vec3 fog=dayPhase==0.?vec3(.32,.41,.55):dayPhase==3.?vec3(.77,.61,.69):vec3(.77,.85,.94);
        float veil=haze*(1.-.35*smoothstep(.05,.83,abs(elevation)));
        return mix(color,fog,veil);
      }
      varying vec3 sight;
      const float tau=6.2831853;
      ${auroraMotionGLSL}
      float stars(vec2 p){
        vec2 cell=floor(p);
        float strength=hash(cell);
        vec2 uv=fract(p)-.17-.66*vec2(hash(cell+32.),hash(cell-74.));
        float radius=clamp(fwidth(p.y)*.64,.016,.092);
        float d=dot(uv,uv)/(radius*radius);
        return smoothstep(.82,1.,strength)*(.71*exp(-d)+.061*exp(-d*.11));
      }
      // Sample the same moving curtain along direct and reflected sightlines.
      vec3 aurora(float az,float el,float lod){
        float edges=1.-smoothstep(1.08,1.31,abs(az+.055));
        float air=edges*smoothstep(.12,.22,el)*(1.-smoothstep(.81,.99,el));
        if(air<=0.)return vec3(0.);

        AuroraFlow flow=auroraFlow(az,el,seconds);
        vec2 uv=vec2(.52,0.)+(vec2(az,el-.096)+flow.offset)/vec2(2.75,.84);
        vec3 field=textureLod(curtain,uv,lod).rgb;
        // Higher violet emissions trail the green front, with a changing depth.
        vec2 upper=uv-flow.violetLag;
        float shoulder=textureLod(curtain,upper,lod+.6).g;
        float green=pow(field.g,1.14)*flow.rays*flow.pulse;
        float violet=max(0.,field.r-field.g*.64)+max(0.,shoulder-field.g)*.43;
        return auroraGain*air*(vec3(.68,1.36,.84)*green+vec3(.78,.19,.91)*violet*flow.rays*flow.violet);
      }
      vec3 ridge(vec4 data){
        vec3 rock=mix(vec3(.019,.046,.106),vec3(.53,.687,.93),data.r);
        return mix(rock,vec3(.19,.30,.51),data.g*.65);
      }
      void main(){
        vec3 ray=normalize(sight);
        float az=atan(ray.x,-ray.z),el=asin(clamp(ray.y,-1.,1.));
        float u=az/tau+.5, altitude=el+.018;
        vec2 coords=vec2(u,altitude*3.3953);
        float density=max(length(dFdx(ray)),length(dFdy(ray)));
        float lod=clamp(log2(1304.*density),0.,4.);
        if(dayPhase>0.){
          bool noon=dayPhase==2.;
          vec3 zenith=noon?vec3(.21,.48,.78):dayPhase==1.?vec3(.32,.43,.69):vec3(.17,.16,.36);
          vec3 sky=mix(noon?vec3(.85,.94,1.):dayPhase==1.?vec3(.84,.9,.99):vec3(1.,.58,.61),zenith,smoothstep(.045,.56,el));
          vec2 sun=vec2(dayPhase==3.?.42:-.37,noon?.39:.205);
          float d=length(vec2(az,el)-sun);
          sky+=vec3(1.,.83,.55)*(.48*exp(-7.*d)+.6*(1.-smoothstep(.033,.036,d)));
          if(altitude>=0.&&coords.y<1.){
            vec4 data=textureLod(terrain,coords,lod);
            sky=mix(sky,ridge(data)*(noon?1.35:1.)+(noon?vec3(.14,.19,.26):vec3(.19,.11,.12)),data.a);
          }else if(altitude<0.){
            float ripple=noise(vec2(az*120.,el*790.+seconds*.5));
            sky=zenith*(.54+.29*ripple)+vec3(1.,.71,.38)*exp(-17.*abs(az-sun.x))*(.2+ripple);
          }
          gl_FragColor=vec4(atmosphere(sky,el),1.);
          return;
        }
        vec3 color=mix(vec3(.223,.351,.579),vec3(.019,.042,.121),1.-exp(-4.4*max(0.,el)));
        float starlight=stars(vec2(u*292.,el*46.))+.39*stars(vec2(u*614.,el*98.));
        if(altitude>=0.){
          color+=vec3(.83,.94,1.)*starlight*smoothstep(.08,.38,el)*(1.-smoothstep(1.13,1.57,el));
          if(abs(az)<1.46&&el>.11&&el<1.)color+=aurora(az,el,max(0.,lod-.72));
          if(coords.y<1.){
            vec4 data=textureLod(terrain,coords,lod);
            color=mix(color,ridge(data),data.a);
            color+=vec3(1.42,.8,.32)*data.b;
          }
        }else{
          // Near ripples stretch the lights into broken vertical reflections.
          float depth=-altitude,t=seconds*.34;
          vec2 p=vec2(az*38.,log(.06+depth)*60.);
          float wave=noise(p+vec2(t,-t))-.5;
          float grain=noise(p*2.7+vec2(-t*.8,t*1.9))-.5;
          float n=wave+.55*grain;
          float scale=smoothstep(0.,.18,depth);
          float dx=(.013+.058*scale)*n;
          float reflected=abs(depth*(1.+n*1.34));
          vec4 shore=textureLod(terrain,vec2(u+dx/tau,reflected*3.3953),lod+1.);
          color=vec3(.038,.104,.213)+vec3(.043,.061,.089)*n;
          color+=ridge(shore)*.27*(1.-smoothstep(.06,.31,reflected));
          if(abs(az)<1.46&&depth<1.1)color+=aurora(az+dx,reflected+.102,4.8)*(.31+.22*n);
          float lights=textureLod(terrain,vec2(u+dx/tau,.012),max(lod,2.6)).b;
          color+=vec3(1.,.58,.22)*lights*(.8+2.*abs(grain))*exp(-depth*14.);
          color*=1.-.47*smoothstep(.12,1.2,depth);
        }
        gl_FragColor=vec4(atmosphere(color,el),1.);
      }`
  }));
  // Shade only sky pixels that the terrain and buildings haven't covered.
  sky.renderOrder=10;
  if(!windowView)sky.raycast=()=>{};
  return sky;
}

function createWorld(root,toast,go,openMail){
let north,tiltMove;
const stones=[];
let finds,sled,guide,lake,cottage,village,wishes,festival,seated=false,followRise=false;
const T=THREE,R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'}),canvas=R.domElement,C=new T.PerspectiveCamera(55,1,.05,400),V=T.Vector3,keys=new Set(),G=()=>new T.Group();
canvas.style.width=canvas.style.height='100%';
root.append(canvas);R.outputColorSpace=T.SRGBColorSpace;
let scene,active=false,out=false,base,items={},dog,ball,goal,fly=0,player=new V(),yaw=0,pitch=0,dist=16,target=new V(),down,time=0,last=0,skyMesh,stars,tail;
const cube=new T.BoxGeometry(),oval=new T.SphereGeometry(1,18,12),tube=new T.CylinderGeometry(1,1,1,24),wood=0x995837,oak=0xc68a55,ivory=0xffead3,dark=0x282331,leaf=0x536443,red=0xa72128;
const matCache=new Map();
function mat(c){if(c.isMaterial)return c;if(!matCache.has(c))matCache.set(c,new T.MeshStandardMaterial({color:c,roughness:.82}));return matCache.get(c)}
const glow=color=>new T.MeshBasicMaterial({color}),gold=glow(0xffd68b);
function mesh(geo,p,x,y,z,w,h,d,c){const m=new T.Mesh(geo,mat(c));m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m);return m}
function box(...a){return mesh(cube,...a)}function egg(...a){return mesh(oval,...a)}
function cyl(p,x,y,z,r,h,c){return mesh(tube,p,x,y,z,r,h,r,c)}
function group(p,x=0,y=0,z=0){let g=G();p.add(g);g.position.set(x,y,z);return g}
function light(p,x,y,z,power,range){const l=new T.PointLight(0xffc179,power,range,1.65);l.position.set(x,y,z);p.add(l);return l}
function beam(g,a,b,r,c){let v=new V(...a),u=new V(...b),mid=v.clone().lerp(u,.5),m=cyl(g,...mid.toArray(),r,u.distanceTo(v),c);m.quaternion.setFromUnitVectors(new V(0,1,0),u.sub(v).normalize());return m}
function shade(g,x,z,w,d){egg(g,x,.013,z,w,.009,d,new T.MeshBasicMaterial({color:0x100e18,transparent:true,opacity:.24,depthWrite:false}))}
function table(p,x,z,w,h,d){box(p,x,h,z,w,.095,d,oak);for(let a of [-1,1])for(let b of [-1,1])box(p,x+a*(w/2-.12),h/2,z+b*(d/2-.1),.1,h,.1,wood)}
function doggy(p,x,z,sleep){let g=group(p,x,0,z);const fur=0xb46532;shade(g,0,0,.46,.48);egg(g,0,.32,0,.28,.26,.43,fur);egg(g,0,.48,.33,.27,.26,.25,ivory);egg(g,0,.41,.55,.15,.11,.1,ivory);egg(g,0,.44,.635,.062,.045,.04,dark);
for(let a of [-1,1]){egg(g,a*.225,.44,.36,.11,.22,.14,fur);egg(g,a*.1,.52,.55,.028,sleep?.009:.032,.021,dark);for(let b of [-1,1])egg(g,a*.15,.135,b*.23,.083,.15,.095,ivory)}
tail=beam(g,[0,.35,-.3],[.16,.59,-.56],.069,ivory);if(sleep){g.scale.y=.56;g.rotation.y=-.7}return g}
function picture(p,x,y,z,w,h,im,rotation=0){const m=mesh(new T.PlaneGeometry(),p,x,y,z,w,h,1,new T.MeshBasicMaterial({map:im,side:T.DoubleSide}));m.rotation.y=rotation;return m}
const night=new T.TextureLoader().load('night.png');night.colorSpace=T.SRGBColorSpace;
function environment(p){skyMesh=new T.Mesh(new T.SphereGeometry(205,64,42),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{t:{value:0}},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 v;uniform float t;
void main(){vec3 d=normalize(v);float y=max(d.y,0.);vec3 col=mix(vec3(.27,.41,.61),vec3(.017,.046,.15),smoothstep(0.,.52,y));float a=d.x*4.+d.z*2.;float h=.43+.11*sin(a*1.5+t)+.045*sin(5.*a+t)+.02*cos(9.*a-t);float u=y-h;float k=exp(-abs(u)*mix(40.,10.,step(0.,u)))*(.69+.15*sin(a*68.+t)+.12*sin(a*136.-t));col+=k*mix(vec3(.18,.72,.49),vec3(.4,.22,.54),smoothstep(.04,.22,u));gl_FragColor=vec4(col,1.);}` }));p.add(skyMesh);
let points=[];for(let i=0;i<2200;i++){let v=new V(Math.random()-.5,Math.random()*.7,Math.random()-.5).normalize().multiplyScalar(178);points.push(...v.toArray())}stars=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points,3)),new T.PointsMaterial({size:.32,color:0xd4ecff}));p.add(stars);
const geo=new T.PlaneGeometry(1,1,220,28),pos=geo.attributes.position,cols=[];for(let i=0;i<pos.count;i++){const a=(i%221)/220*Math.PI*2,r=83+Math.sin(17*a)*7+Math.random()*2,f=1-Math.floor(i/221)/28,h=2+f*(16+6*Math.sin(6*a)+3*Math.sin(15*a)+1.5*Math.cos(50*a)+Math.random()*2);pos.setXYZ(i,Math.cos(a)*(r+f*23),h-3,Math.sin(a)*(r+23*f));let c=new T.Color(f>.8+Math.sin(a*41)*.09+Math.random()*.08?0x9cb9e4:0x3a547e);cols.push(c.r,c.g,c.b)}geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.computeVertexNormals();p.add(new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true})));
box(p,0,-.67,0,190,1,190,0x234974);for(let i=0;i<95;i++){let x=Math.random()*120-60;box(p,x,.35,-56+Math.sin(x)*2,.2,.13,.1,gold);box(p,x,-.158,-53,.09,.02,.3+Math.random()*3,glow(0x947663))}
}
const implementedFurnitureIds=['desk','easel','library','board','bed','photos','cinema','stereo','rug','dog'];
function interior(p){let g;for(const id of implementedFurnitureIds){items[id]=group(p);items[id].userData.id=id}
for(let i=0;i<32;i++)box(p,0,-.068,-3.875+i*.25,12,.13,.245,[0x885237,0x956143,0xa06b4d][i%3]);
for(let a of [-1,1]){for(let i=0;i<32;i++)box(p,6*a,1.85,-3.875+i*.25,.13,3.7,.245,i%2?wood:0x945534);box(p,4.95*a,1.85,-4,2.1,3.7,.12,wood);
let roof=box(p,a*3,4.85,-.22,6.55,.17,7.75,wood);roof.rotation.z=-a*Math.atan(2.3/6);for(let z of [-3.9,-.3,3.62])box(p,a*3,4.77,z,6.6,.2,.18,oak).rotation.z=roof.rotation.z}
box(p,0,.51,-4,8,1.02,.12,wood);for(let i=-2;i<=2;i++){let h=6-Math.abs(i)*.76;box(p,i*1.96,h/2,-3.94,.115,h,.16,wood)}for(let h of [1,2.2,3.65])box(p,0,h,-3.93,8,.105,.19,wood);
box(items.rug,0,.023,.72,5.7,.045,3.48,0xead7bb);for(let i=-27;i<=27;i++)box(items.rug,i*.1,.049,.72,.018,.012,3.4,0xe5c9ab);
g=items.desk;table(g,0,-3.14,4.95,1.02,1.18);box(g,0,1.67,-3.36,1.26,.77,.08,dark);picture(g,0,1.67,-3.315,1.19,.69,night).userData.exhibit="desk";cyl(g,0,1.21,-3.36,.05,.28,dark);box(g,0,1.09,-2.85,.75,.04,.25,ivory);
box(g,.91,1.3,-3.32,.32,.46,.28,wood);egg(g,.91,1.29,-3.17,.125,.125,.035,dark);beam(g,[-1.6,1.07,-3.3],[-1.81,1.83,-3.3],.036,dark);beam(g,[-1.81,1.83,-3.3],[-1.35,2,-3.3],.036,dark);egg(g,-1.35,1.95,-3.3,.195,.105,.15,gold);light(g,-1.35,1.82,-3.08,3,4);
cyl(g,0,.36,-1.97,.065,.65,dark);cyl(g,0,.09,-1.97,.41,.06,dark);egg(g,0,.66,-1.97,.52,.13,.44,leaf);egg(g,0,.97,-1.62,.48,.48,.14,leaf);
// Three paper edges and a textured sketch on top, clear of the keyboard.
const drafts=group(g,-1.06,1.07,-2.86);
drafts.userData.exhibit='drafts';
for(let i=0;i<3;i++)box(drafts,0,.007+i*.013,0,.84,.012,.49,ivory).rotation.y=(i-1)*.075;
const paperMap=new T.CanvasTexture(deskPapers());paperMap.colorSpace=T.SRGBColorSpace;
const sheet=picture(drafts,0,.049,0,1.01,.6,paperMap);
sheet.material.transparent=true;sheet.rotation.x=-Math.PI/2;
g=items.bed;box(g,4,.36,-1.9,2.6,.6,3.45,wood);box(g,4,.7,-1.9,2.66,.3,3.49,ivory);for(let i=0;i<12;i++)egg(g,2.79+.22*i,.83,-1.59,.27,.19,1.58,ivory);for(let a of [-1,1])egg(g,4+a*.61,1.01,-3.15,.65,.21,.46,ivory);
for(let x of [2.31,5.55]){cyl(g,x,.42,-3.13,.32,.84,oak);egg(g,x,1.08,-3.13,.23,.22,.23,gold);light(g,x,1.35,-3,3,3.9)}
g=items.photos;for(let j of [0,1])for(let i=0;i<4;i++){let x=4.23+i*.44,y=3.2-j*.63-.16*Math.sin(i);box(g,x,y,-3.88,.37,.43,.04,ivory);picture(g,x,y,-3.85,.31,.32,night);egg(g,x,y+.27,-3.83,.05,.05,.05,gold)}
g=items.library;box(g,-5.7,1.22,1.7,.44,2.44,2.03,wood);for(let j=0;j<5;j++){box(g,-5.58,.1+j*.47,1.7,.73,.072,2.08,oak);for(let i=0;i<17;i++){let h=.27+Math.random()*.14;box(g,-5.34,.14+h/2+j*.47,.77+i*.116,.29,h,.097,[leaf,ivory,red,oak,dark][(i+j*j)%5]).userData.exhibit="books"}}
cyl(g,-4.33,.47,.22,.76,.42,ivory);egg(g,-4.72,.87,-.09,.58,.61,.64,ivory);egg(g,-4.2,.7,.22,.69,.16,.62,ivory);cyl(g,-3.4,.26,.78,.45,.44,ivory);cyl(g,-5.12,1,-.53,.03,2,dark);egg(g,-5.12,2,-.53,.28,.15,.27,gold);light(g,-4.82,1.93,-.41,4,4);cyl(g,-4.78,.33,1.2,.29,.66,oak);
box(items.board,-4.92,2.44,-3.9,1.3,.98,.09,oak);
picture(items.board,-4.92,2.44,-3.84,1.18,.86,night).userData.exhibit='frame';
g=items.board;box(g,-5.89,2.38,-1.92,.1,1.53,1.72,leaf);for(let i=0;i<6;i++)box(g,-5.81,2.06+Math.floor(i/3)*.66,-2.42+i%3*.5,.03,.5,.39,ivory);
g=items.easel;for(let a of [-1,1])beam(g,[-3.49+.56*a,0,-2.62],[-3.49,2.67,-2.97],.05,oak);box(g,-3.49,1.64,-2.68,1.15,1.39,.09,ivory);picture(g,-3.49,1.64,-2.62,1.07,1.3,night);cyl(g,-2.9,.68,-1.97,.31,.08,oak);cyl(g,-2.9,.33,-1.97,.062,.68,wood);
g=items.cinema;picture(g,5.87,2,.83,3.32,1.96,night,-Math.PI/2);cyl(g,3.12,.52,2.51,.94,.1,oak);cyl(g,3.12,.25,2.51,.27,.51,wood);box(g,3.23,.72,2.51,.51,.29,.4,ivory);egg(g,3.5,.73,2.51,.04,.09,.09,gold);
g=items.stereo;box(g,-3.43,.38,2.97,2.72,.76,.72,oak);for(let i=0;i<23;i++)box(g,-4.68+i*.056,.39,3.345,.048,.58,.034,[wood,dark,ivory][i%3]);cyl(g,-4.11,.825,2.94,.31,.065,dark);cyl(g,-4.11,.865,2.94,.086,.02,red);for(let x of [-4.62,-3.59])box(g,x,.99,2.92,.23,.45,.28,dark);
box(g,-3.02,.92,2.98,.38,.27,.21,dark);egg(g,-3.02,.92,3.11,.109,.109,.088,0x101b2e);
const tiny=keepsakeMesh();tiny.scale.setScalar(.167);tiny.position.set(-2.46,.764,2.97);
tiny.rotation.y=-.5;tiny.userData.exhibit='model';g.add(tiny);
doggy(items.dog,2.38,.25,true);light(p,0,3.6,1.7,12,11)}

// Level the forest cabin site, blending into the hillside beyond the eaves.
function terrainHeight(x,z) {
  const y=rawSnow(x,z);
  if(x< -11||x>2||z<10||z>22)return y;
  const a=T.MathUtils.smoothstep(Math.hypot(x+4.4,z-16.05),3.08,5.75);
  return T.MathUtils.lerp(rawSnow(-4.4,16.05),y,a);
}
function rawSnow(x,z) {
  // A broad level crest supports the entire foundation. The approach is the longer flank.
  const ridgeAxis=.23*Math.max(0,z-4);
  const radius=Math.hypot((x+ridgeAxis)/20,(z+1)/(z < -1 ? 13 : 24));
  const flank=T.MathUtils.smoothstep(radius,.39,1.16);
  const undulation=.18*Math.sin(x*.37+z*.14)+.10*Math.cos(z*.44-x*.15);
  const villageFlat=T.MathUtils.smoothstep(x,7,12)*T.MathUtils.smoothstep(z,-5,4);
  const lookout=T.MathUtils.smoothstep(-z,4.1,11.3)*(1-T.MathUtils.smoothstep(Math.abs(x),8,12));
  const elevation=(5.35*(1-flank)+flank*undulation)*(1-villageFlat)*(1-lookout)-.06;
  // A snowy approach behind the square climbs to the level observation deck.
  const ridge=T.MathUtils.smoothstep(z,25.6,32.5)*(1-T.MathUtils.smoothstep(Math.abs(x-18),3.2,7.2));
  return blueLake.height(x,z,T.MathUtils.lerp(elevation,5.55,ridge));
}
function trailX(z){
  const t=z-3.45;
  const meander=2.65+.9*Math.sin(t*.155)+.035*t;
  const approach=1.372+.53*Math.max(0,t);
  return T.MathUtils.lerp(approach,meander,T.MathUtils.smoothstep(t,7.5,14));
}

let outdoorSky,ballContact,moon,shadows;
const trailLights=[];
function nearbyLamp(position){
  let nearest=null, best=Infinity;
  for(const lamp of trailLights){
    const d=lamp.parent.position.distanceToSquared(position);
    if(d<best && d<lamp.distance*lamp.distance){best=d;nearest=lamp}
  }
  return nearest;
}
const moonDirection=new V(-6,7,-4).normalize();
function updateOutdoorLighting(){
  updateBallContact();
  const dogLamp=nearbyLamp(dog.position),ballLamp=ball.visible?nearbyLamp(ball.position):null;
  // Keep the shader's light count constant when entering and leaving a pool
  // of light. Refresh an idle slot just once to erase the last moving shadow.
  const slots=new Set([dogLamp,ballLamp].filter(Boolean));
  for(const lamp of trailLights)if(slots.size<2)slots.add(lamp);
  for(const lamp of trailLights){
    const moving=lamp===dogLamp||lamp===ballLamp;
    lamp.castShadow=slots.has(lamp);
    lamp.shadow.needsUpdate=lamp.castShadow&&(moving||lamp.userData.moving||!lamp.shadow.map);
    lamp.userData.moving=moving||!lamp.castShadow;
  }
}
// Static moonlight is cached once. Only the dog and ball need a fresh
// projection on the snow, in a small moving area around the two actors.
function createMovingShadows(){
  const actors=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,40);
  const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
  const target=new T.WebGLRenderTarget(512,512,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});
  const matrix=new T.Matrix4(),center=new V();
  const bias=new T.Matrix4().makeScale(.5,.5,.5).setPosition(.5,.5,.5);
  const white=new T.Color(0xffffff);
  function draw(){
    center.copy(dog.position);center.y+=.45;
    let radius=1.85;
    if(sled?.active){
      center.x=player.x+Math.sin(sled.yaw)*2.16;
      center.z=player.z-Math.cos(sled.yaw)*2.16;
      center.y=terrainHeight(center.x,center.z)+.45;radius=4.1;
    }
    if(ball.visible){
      radius+=center.distanceTo(ball.position)*.5;
      center.lerp(ball.position,.5);
    }
    camera.left=camera.bottom=-radius;camera.right=camera.top=radius;
    camera.updateProjectionMatrix();
    camera.position.copy(center).addScaledVector(moonDirection,20);
    camera.lookAt(center);camera.updateMatrixWorld();
    matrix.copy(bias).multiply(camera.projectionMatrix).multiply(camera.matrixWorldInverse);
    actors.overrideMaterial=depth;actors.background=white;
    companion.model.visible=false;
    R.setRenderTarget(target);
    R.render(actors,camera);
    R.setRenderTarget(null);
    companion.model.visible=true;
    actors.overrideMaterial=null;actors.background=null;
  }
  return {actors,draw,matrix,map:target.texture};
}
const ballRadius=.16;
let pawTrail;
function createPawTrail(scene){
  const capacity=640, lifetime=18;
  const geometry=new T.PlaneGeometry(1,1);
  geometry.rotateX(-Math.PI/2);
  const born=new T.InstancedBufferAttribute(new Float32Array(capacity),1);
  geometry.setAttribute('born',born.setUsage(T.DynamicDrawUsage));
  const clock={value:0};
  const material=new T.ShaderMaterial({
    uniforms:{clock, lifetime:{value:lifetime}},transparent:true,depthWrite:false,
    polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
    vertexShader:`
      attribute float born;
      uniform float clock,lifetime;
      varying float strength;
      varying vec2 pad;
      void main(){
        pad=uv*2.-1.;
        strength=1.-smoothstep(3.,lifetime,clock-born);
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying float strength;
      varying vec2 pad;
      float oval(vec2 center,vec2 radii,float tilt){
        vec2 d=pad-center;
        d.x+=tilt*d.y;
        return length(d/radii)-1.;
      }
      float shape(vec2 p){
        float sole=length((p-vec2(0.,.20))/vec2(.49,.32))-1.;
        return sole+.14*cos(p.x*10.);
      }
      void main(){
        float d=shape(pad);
        d=min(d,oval(vec2(-.53,-.15),vec2(.19,.26),-.27));
        d=min(d,oval(vec2(-.20,-.46),vec2(.18,.28),-.11));
        d=min(d,oval(vec2(.20,-.46),vec2(.18,.28),.11));
        d=min(d,oval(vec2(.53,-.15),vec2(.19,.26),.27));
        float blur=clamp(fwidth(d),.13,.58);
        float hollow=1.-smoothstep(-blur,blur,d);
        float rim=(1.-smoothstep(.10,.74,d))*(1.-hollow);
        vec3 color=mix(vec3(.41,.50,.64),vec3(.024,.044,.083),hollow);
        gl_FragColor=vec4(color,strength*(.57*hollow+.24*rim));
        #include <colorspace_fragment>
      }`
  });
  const marks=new T.InstancedMesh(geometry,material,capacity),pose=new T.Object3D();
  marks.instanceMatrix.setUsage(T.DynamicDrawUsage);
  marks.count=0;marks.frustumCulled=false;marks.raycast=()=>{};scene.add(marks);
  let next=0;
  function stamp(x,z,yaw){
    if(blueLake.on(x,z))return;
    const normal=new V(terrainHeight(x-.05,z)-terrainHeight(x+.05,z),.1,terrainHeight(x,z-.05)-terrainHeight(x,z+.05)).normalize();
    pose.position.set(x,terrainHeight(x,z)+.013,z);
    pose.quaternion.setFromUnitVectors(new V(0,1,0),normal);
    pose.rotateY(yaw);pose.scale.set(.128,1,.145);pose.updateMatrix();
    marks.setMatrixAt(next,pose.matrix);born.setX(next,clock.value);
    marks.instanceMatrix.needsUpdate=born.needsUpdate=true;
    marks.count=Math.min(marks.count+1,capacity);next=(next+1)%capacity;
  }
  return {stamp,tick(dt){clock.value+=dt},clear(){marks.count=next=clock.value=0}};
}
// Close to the receiver, diffuse skylight is also occluded directly under the felt.
function createBallContact(){
  const disk=document.createElement('canvas');disk.width=disk.height=64;
  const ctx=disk.getContext('2d'),shade=ctx.createRadialGradient(32,32,0,32,32,32);
  shade.addColorStop(0,'rgba(15,20,31,.85)');shade.addColorStop(.42,'rgba(20,26,40,.53)');
  shade.addColorStop(1,'rgba(24,31,45,0)');ctx.fillStyle=shade;ctx.fillRect(0,0,64,64);
  const material=new T.MeshBasicMaterial({map:new T.CanvasTexture(disk),transparent:true,depthWrite:false,
    polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  const contact=new T.Mesh(new T.PlaneGeometry(.46,.46),material);
  contact.raycast=()=>{};return contact;
}
function updateBallContact(){
  const {x,y,z}=ball.position,h=terrainHeight(x,z);
  const weight=1-T.MathUtils.smoothstep(y-h-ballRadius,0,.23);
  ballContact.visible=ball.visible && weight>0;
  if(!ballContact.visible)return;
  ballContact.material.opacity=weight;
  ballContact.position.set(x,h+.009,z);
  const normal=new V(terrainHeight(x-.05,z)-terrainHeight(x+.05,z),.1,terrainHeight(x,z-.05)-terrainHeight(x,z+.05)).normalize();
  ballContact.quaternion.setFromUnitVectors(new V(0,0,1),normal);
}
function createFetchBall(){
  const cloth=document.createElement('canvas');
  cloth.width=512;cloth.height=256;
  const ctx=cloth.getContext('2d');
  ctx.fillStyle='#bd5945';ctx.fillRect(0,0,512,256);
  for(let i=0;i<30000;i++){
    const x=Math.random()*512,y=Math.random()*256,angle=Math.random()*Math.PI;
    ctx.strokeStyle=i%3?'rgba(255,203,156,.34)':'rgba(89,38,31,.45)';
    ctx.lineWidth=.85;ctx.beginPath();ctx.moveTo(x,y);
    ctx.lineTo(x+2.8*Math.cos(angle),y+1.9*Math.sin(angle));ctx.stroke();
  }
  const felt=new T.CanvasTexture(cloth);
  felt.colorSpace=T.SRGBColorSpace;felt.wrapS=T.RepeatWrapping;
  const shell=new T.Mesh(new T.SphereGeometry(ballRadius,48,32),new T.MeshStandardMaterial({
    map:felt,bumpMap:felt,bumpScale:.0018,roughness:.86
  }));
  const seam=[];
  for(let i=0;i<120;i++){
    const t=i*Math.PI/60;
    seam.push(new V(.75*Math.cos(t)+.25*Math.cos(3*t),
      .8660254*Math.sin(2*t),.75*Math.sin(t)-.25*Math.sin(3*t)).multiplyScalar(ballRadius-.0015));
  }
  const cord=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(seam,true),160,.0036,8,true),
    new T.MeshStandardMaterial({color:0xf3cba6,roughness:.92}));
  shell.add(cord);shell.castShadow=true;shell.receiveShadow=true;
  shell.rotation.set(.35,.8,-.32);
  return shell;
}
// Bake soft ambient contact into snow coordinates so it also follows uneven slopes.
function snowContacts(){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=2048;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='white';ctx.fillRect(0,0,2048,2048);
  const pixels=2048/72;
  ctx.translate(1024,1024);ctx.scale(pixels,pixels);ctx.translate(0,-11);
  function contact(x,z,w,d,angle=0,round=false){
    ctx.save();ctx.translate(x,z);ctx.rotate(-angle);
    const spread=Math.min(1.2,Math.max(.24,Math.min(w,d)*.64));
    for(let i=8;i>=0;i--){
      const pad=spread*i/8;
      ctx.fillStyle='rgba(0,0,0,'+(.057+.21*(1-i/8)**2)+')';
      ctx.beginPath();
      if(round)ctx.ellipse(0,0,w/2+pad,d/2+pad,0,0,Math.PI*2);
      else ctx.roundRect(-w/2-pad,-d/2-pad,w+2*pad,d+2*pad,pad);
      ctx.fill();
    }
    ctx.restore();
  }
  const texture=new T.CanvasTexture(canvas);
  texture.flipY=false;
  return {texture,contact};
}
// Fine snow everywhere, with a second, larger flurry over the town square.
function outdoorSnow(square){
  const geometry=new T.BufferGeometry(),positions=[],seeds=[];
  const count=square?1750:7200;
  for(let i=0;i<count;i++){
    positions.push(Math.random()*20-10,Math.random()*(square?12:20),Math.random()*20-10);
    seeds.push(Math.random(),Math.random(),Math.random());
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('seed',new T.Float32BufferAttribute(seeds,3));
  const uniforms={drift:{value:0},wind:{value:0},seconds:{value:0},density:{value:0},pixels:{value:1}};
  const material=new T.ShaderMaterial({
    defines:square?{SQUARE_SNOW:1}:{},
    transparent:true,depthWrite:false,uniforms,
    vertexShader:`
      attribute vec3 seed;
      uniform float seconds,density,pixels,drift,wind;
      varying float opacity;
      void main(){
        float phase=seed.y*6.283185;
        vec3 p=position;
        #ifdef SQUARE_SNOW
          p.y=mod(p.y-seconds*(.48+.62*seed.x),12.);
        #else
          p.y-=seconds*(.32+.38*seed.x)+drift*.45;
          p.x+=drift*(.83+.32*seed.x);
        #endif
        p.x+=.53*sin(seconds*.67+phase)+.17*sin(seconds*1.25+p.y);
        p.z+=.31*cos(seconds*.83+phase);
        #ifdef SQUARE_SNOW
          float edge=1.-smoothstep(7.,10.,length(p.xz));
          float fade=smoothstep(0.,.16,p.y)*(1.-smoothstep(10.,12.,p.y));
          float amount=smoothstep(.77*seed.z,.77*seed.z+.23,density)*edge*fade;
        #else
          // Wrap only beyond the visible radius, keeping nearby flakes in
          // world space as the player turns, walks uphill or jumps.
          vec3 local=mod(p-cameraPosition+10.,20.)-10.;
          float amount=1.-smoothstep(7.5,10.,length(local));
          p=cameraPosition+local;
        #endif
        vec4 view=modelViewMatrix*vec4(p,1.);
        float depth=max(.1,-view.z);
        opacity=amount*smoothstep(.35,1.7,depth)*(.46+.34*seed.x);
        // Keep fine snow legible against the dark forest even on small screens.
        float fineSize=clamp(pixels*.003,2.,4.);
        #ifdef SQUARE_SNOW
          gl_PointSize=clamp(pixels*(.018+.031*seed.x)/depth,fineSize*1.28,max(6.,pixels*.018));
        #else
          gl_PointSize=(1.+1.1*wind)*clamp(pixels*(.010+.007*seed.x)/depth,fineSize*(.93+.23*seed.x),max(3.,pixels*.006));
        #endif
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`
      varying float opacity;
      void main(){
        float radius=length(gl_PointCoord-.5);
        gl_FragColor=vec4(.93,.96,1.,opacity*(1.-smoothstep(.09,.5,radius)));
      }`
  });
  const snow=new T.Points(geometry,material);
  if(square)snow.position.set(17.8,-.08,14.4);
  else snow.frustumCulled=false;
  snow.onBeforeRender=()=>{
    if(square){
      const distance=Math.hypot(player.x-snow.position.x,player.z-snow.position.z);
      uniforms.density.value=1-T.MathUtils.smoothstep(distance,6.8,12.5);
    }
    geometry.setDrawRange(0,Math.round(count*climate.snow));
    uniforms.wind.value=climate.wind;
    uniforms.drift.value=drift;
    uniforms.seconds.value=time;
    uniforms.pixels.value=canvas.height*C.projectionMatrix.elements[5]*.5;
  };
  return snow;
}
function* exterior(p){
// The twelve lamps illuminate small, disjoint areas. Skip the physical
// lighting calculation outside each lamp's range.
const localLights=T.ShaderChunk.lights_fragment_begin.replace(
  /(pointLight = pointLights\[ i \];)([\s\S]*?RE_Direct\([^;]+;)/,
  `$1
  if(distance(pointLight.position,geometryPosition)<pointLight.distance){
    $2
  }`);
const loader = new T.TextureLoader();
function surface(file) {
  const texture = loader.load(file);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy());
  return texture;
}
outdoorSky=fjordSky(T,loader);
const vista=outdoorSky.material.uniforms.terrain.value;
p.add(outdoorSky);
north=createNorthSky(p,root,C,look,lower);
const powder = surface('snowfield.jpg');
powder.wrapS = powder.wrapT = T.RepeatWrapping;
powder.repeat.set(12, 9);
const {texture:contactMap,contact}=snowContacts();
shadows=createMovingShadows();
const routeMap=sledRoad.mask();
const snowMaterial = new T.MeshStandardMaterial({map:powder, color:0xdde4e4, bumpMap:powder, bumpScale:.087, roughness:.89});
// Shade individual boot impressions directly on the snow receiver.
snowMaterial.onBeforeCompile=shader=>{
  shader.uniforms.routeMap={value:routeMap};
  shader.uniforms.contactMap={value:contactMap};
  shader.uniforms.actorDepth={value:shadows.map};
  shader.uniforms.actorProjection={value:shadows.matrix};
  shader.vertexShader='varying vec3 groundPoint;\nvarying float trailCenter;\nattribute float trailAxis;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\ngroundPoint=position; trailCenter=trailAxis;');
  shader.fragmentShader=`
    uniform sampler2D routeMap,contactMap;
    uniform sampler2D actorDepth;
    uniform mat4 actorProjection;
    varying vec3 groundPoint;
    varying float trailCenter;
    float groundHash(vec2 p){return fract(sin(dot(mod(p,512.),vec2(127.1,311.7)))*4375.5453);}
    float gravelNoise(vec2 p){
      vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(groundHash(i),groundHash(i+vec2(1,0)),f.x),
                 mix(groundHash(i+vec2(0,1)),groundHash(i+1.),f.x),f.y);
    }
  `+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    vec2 site=groundPoint.xz;
    float occlusion=texture2D(contactMap,(site-vec2(0.,11.))/72.+.5).r;
    diffuseColor.rgb*=mix(vec3(.15,.19,.235),vec3(1.),occlusion);
    // Two scales of wind-packed snow, anchored to the ground to avoid shimmer.
    float drift=gravelNoise(site*vec2(.46,1.64)+vec2(site.y*.54,site.x*.36));
    float flecks=gravelNoise(site*vec2(5.,13.));
    diffuseColor.rgb*=.897+.15*drift+.052*flecks;
    diffuseColor.rgb*=vec3(1.035,1.012,.975);
    vec3 lane=texture2D(routeMap,(site+vec2(36.,22.)+.036*(drift-.5))/64.).rgb;
    vec3 packedSnow=mix(diffuseColor.rgb,vec3(.67,.81,.96)*occlusion,.41);
    diffuseColor.rgb=mix(diffuseColor.rgb,packedSnow*(.8+.10*flecks),lane.r);
    diffuseColor.rgb*=1.+lane.g*.57-lane.b*.56;
    if(site.y>3.48 && site.y<30.8 && abs(site.x-trailCenter)<.48){
      float stepIndex=floor((site.y-3.45)/.53);
      float side=mod(stepIndex,2.)*2.-1.;
      float seed=groundHash(vec2(stepIndex,7.));
      vec2 boot=vec2(site.x-trailCenter-side*(.105+.025*seed),
                     mod(site.y-3.45,.53)-.265+.04*(seed-.5));
      boot.x+=boot.y*(side*.12+.11*sin(stepIndex*.24));
      float toe=length((boot-vec2(.009*side,-.052))/vec2(.071,.109));
      float heel=length((boot-vec2(0,.088))/vec2(.055,.060));
      float sole=min(toe,heel)+.12*(gravelNoise(site*57.)-.5);
      float aa=max(.10,fwidth(sole));
      float hollow=1.-smoothstep(.92-aa,1.+aa,sole);
      float lip=exp(-18.*(sole-1.16)*(sole-1.16));
      float tread=.5+.5*cos((boot.y+.38*abs(boot.x))*165.);
      diffuseColor.rgb*=1.-hollow*(.49+.14*tread+.09*seed);
      diffuseColor.rgb+=vec3(.055,.063,.074)*lip*smoothstep(-.05,.05,boot.x);
    }
  `);
  // Combine both shadow tests on the moon only, leaving the lamps independent.
  const lighting=localLights.replace(
    'getDirectionalLightInfo( directionalLight, directLight );',
    `getDirectionalLightInfo( directionalLight, directLight );
    vec4 actorUV=actorProjection*vec4(groundPoint,1.);
    if(all(lessThan(abs(actorUV.xy-.5),vec2(.5)))){
      directLight.color*=getShadow(actorDepth,vec2(512.),-.00015,1.,actorUV);
    }`);
  shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_begin>',lighting);
};
// Continue the snowfield with progressively wider cells beyond the walking area.
function snowHeight(x,z){
  const fade=T.MathUtils.smoothstep(Math.max(Math.abs(x)-30,z-39),0,22);
  return terrainHeight(x,z)+fade*(2.7+1.7*Math.sin(x*.22+z*.08)+1.2*Math.cos(z*.21-x*.12)+.75*Math.cos(x*.49+z*.33));
}
const ground = new T.PlaneGeometry(105,78.75,240,168);
ground.rotateX(-Math.PI/2);
const points=ground.attributes.position;
const trailAxis=[];
for(let i=0;i<points.count;i++){
  const sx=points.getX(i),t=(points.getZ(i)+39.375)/60;
  const x=sx+Math.sign(sx)*Math.max(0,Math.abs(sx)-35)**2*1.8;
  const shore=-18+2*Math.sin(x*.22)-Math.cos(x*.55);
  const z=shore+(43-shore)*t+Math.max(0,t-1)**2*460;
  points.setXYZ(i,x,snowHeight(x,z)-.6*Math.exp(-t*90),z);
  ground.attributes.uv.setXY(i,x/70,1-z/60);
  trailAxis.push(trailX(z));
}
ground.setAttribute('trailAxis',new T.Float32BufferAttribute(trailAxis,1));
ground.computeVertexNormals();yield;
const terrain=new T.Mesh(ground,snowMaterial);terrain.name="walk-ground";
terrain.receiveShadow=true;
p.add(terrain);
lake=iceSurface(T,R,p,outdoorSky,snowMaterial);
yield;
distantWoods(T,p,snowHeight);
yield;
// Leave the village facades to the village. The house, deck and all four
// discovery stops come from the same model as the rotating miniature.
const boards=surface('cladding.jpg');
const buildShell=createFacades(T,boards,[surface('storefronts.jpg'),surface('cottages.jpg')],surface('interiors.jpg'),vista);
const kit=cabinToolkit(T,R);
yield;
let lastNote=0;
cottage=cabinPorch(T,R,kit,{
  walking:true,reduced,locked:()=>false,
  enter:()=>go('room'),mail:()=>{keys.clear();openMail()},
  focus:inspectPorch,
  sound(...args){cabinAudio.wake();cabinAudio.sound(...args)},
  windowTone(n,save){
    this.sound(cabinAudio.hz[n+2]*2,'cup',.64);
    if(save){
      const now=performance.now(),dt=clamp((now-lastNote)/1000,.12,.72);
      lastNote=now;return dt;
    }
  }
});
cottage.root.position.y=terrainHeight(0,0);
light(cottage.root,-2.32,4.75,4.81,12,9);
contact(0,-.26,7.76,5.21);
contact(0,2.85,7.91,1.3);
contact(cottage.door.x,3.85,1.71,.85);
contact(cottage.mail.x,cottage.mail.z,.23,.23,0,true);
yield;
for(const [z,side] of [[5.86,-1],[13.8,-1],[17.2,1],[20.6,-1]]){
  const x=trailX(z)+1.49*side;
  contact(x,z,.22,.22,0,true);
  const post=group(p,x,terrainHeight(x,z)-.035,z);
  cyl(post,0,.31,0,.052,.62,0x51453a);
  box(post,0,.69,0,.15,.17,.15,gold);
  box(post,0,.81,0,.21,.07,.21,0x594738);
  for(const a of [-1,1])for(const b of [-1,1])box(post,a*.075,.69,b*.075,.018,.19,.018,wood);
  const lamp=light(post,0,.72,0,3.4,3.8);
  lamp.shadow.mapSize.set(256,256);
  lamp.shadow.camera.near=.04;
  lamp.shadow.autoUpdate=false;
  lamp.shadow.bias=-.0004;
  trailLights.push(lamp);
}
const logs=roadFurniture(T,p,terrainHeight,kit);
yield;village=buildVillage({T,scene:p,height:terrainHeight,contact,box,cyl,egg,group,beam,mesh,light,buildShell,glow});
yield;festival=createFireworks({T,scene:p,root,visit,canvas,toast,cartPosition:village.cartPosition});
wishes=createWishBells(T,village.treeRoot,root,()=>keys.clear(),()=>visit('wishes'));
const rockShape=new T.IcosahedronGeometry(1,1);
for(let i=0;i<135;i++){
 const x=Math.random()*64-32,z=Math.random()*54-15;
 if(sledRoad.closest(x,z).distance<3.1||blueLake.bank(x,z)||(x>-18&&x<-1&&z< -10)||Math.abs(x+10)<2.2||Math.abs(z-9)<1.8||Math.hypot(x+7.5,z+4.5)<3.6||Math.abs(x)<6 || (x>9 && z>1 && z<26) || (z>=26 && Math.abs(x-18)<3.4) || !village.open(x,z))continue;
 const h=terrainHeight(x,z),k=.15+Math.random()**2*.8;
 if(k>.55)stones.push({x,z,r:k*.77});
 const stone=mesh(rockShape,p,x,h-.08,z,k,k*.56,k*.68,0x586176);
 stone.rotation.y=i*1.7;
 contact(x,z,k*2,k*1.36,stone.rotation.y,true);
 const cap=mesh(rockShape,p,x-.025,h+k*.21-.09,z,k*.95,k*.36,k*.66,0xcad4e4);
 cap.rotation.y=stone.rotation.y;
}
// Only solid scenery contributes silhouettes. Light sprites, snow and sky stay transparent.
p.traverse(object=>{
  if(!object.isMesh || object===terrain || !object.material.isMeshStandardMaterial)return;
  object.castShadow=!(object.material.transparent&&object.material.opacity<.25);
  object.receiveShadow=true;
});
// Keep the model’s own shadow exclusions for its moving parts.
p.add(cottage.root);
yield;pawTrail=createPawTrail(p);companion=createCompanion(T,terrainHeight);dog=companion.root;dog.scale.setScalar(1.55);
ball=createFetchBall();ballContact=createBallContact();ball.visible=false;
shadows.actors.add(dog,ball);p.add(shadows.actors,ballContact);
yield;
sled=createSled(T,p,kit,companion,player,terrainHeight,sledSpace,keys,reduced,shadows.actors,pawTrail.stamp,logs);
finds=makeTrailFinds(T,p,kit,terrainHeight,toast,companion);
const leap=action(root,'跃起',()=>{if(sled.active)sled.jump()});
leap.className='sled-leap';leap.ariaLabel='雪橇跳跃 · 空格';
leap.onpointerdown=e=>e.preventDefault();
shadows.actors.traverse(o=>o.layers.enable(2));
lake.setup();
yield;
guide=snowGuide(root,village,terrainHeight,jumpTo,toggleSled);
const litMaterials=new Set();
p.traverse(o=>{
  const m=o.material;
  if(!m?.isMeshStandardMaterial||m===snowMaterial||litMaterials.has(m))return;
  litMaterials.add(m);
  const compile=m.onBeforeCompile,key=m.customProgramCacheKey();
  m.customProgramCacheKey=()=>key+'-local-lamps';
  m.onBeforeCompile=(shader,renderer)=>{
    compile.call(m,shader,renderer);
    shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_begin>',localLights);
  };
});
if(!reduced)p.add(outdoorSnow(false),outdoorSnow(true));
}
let cache={},walkDog,companion;
const velocity=new V(), cameraShift=new V();
const walkSpeed=2.25, backSpeed=1.74, stepLength=.90;
let stepPhase=0, strideWeight=0, companionSpeed=0;
const gravity=11.5, jumpHeight=.5;
let verticalSpeed=null,landingTime=0;
function jump(){
  if(verticalSpeed!==null)return;
  if(seated){seated=false;stopMusic()}
  const ground=walkingHeight(player)+1.62;
  verticalSpeed=Math.sqrt(2*gravity*(jumpHeight+Math.max(0,ground-player.y)));
  landingTime=0;
}
const companionTarget=new V();
function settle(){
  tiltMove=null;north?.hide();
  stopMusic();
  followRise=false;
  seated=false;
  verticalSpeed=null;landingTime=0;
  velocity.set(0,0,0);
  cameraShift.set(0,0,0);
  strideWeight=0;stepPhase=0;companionSpeed=0;
}
function* build(m){out=m==='walk';if(!cache[m]){let p=new T.Scene();p.background=new T.Color(0x142038);p.add(new T.HemisphereLight(out?0xc1daff:0xffebda,out?0x7080a0:0xa36542,out?1.13:1.42));let sun=new T.DirectionalLight(out?0x9cbaff:0xffefd2,out?1.76:1.03);sun.position.set(5,8,6);p.add(sun);if(out){
  R.shadowMap.enabled=true;
  R.shadowMap.type=T.PCFSoftShadowMap;
  // Cover the whole plateau and shore with one stable moon projection.
  sun.target.position.set(0,2,11);
  sun.position.copy(sun.target.position).addScaledVector(moonDirection,70);
  sun.castShadow=true;
  moon=sun;
  outdoorFill=p.children.find(o=>o.isHemisphereLight);
  p.fog=new T.FogExp2(0x52698c,0);
  climate=house.weather();
  sun.shadow.autoUpdate=false;
  sun.shadow.needsUpdate=true;
  const resolution=Math.min(R.capabilities.maxTextureSize,innerWidth<800?2048:3072);
  sun.shadow.mapSize.set(resolution,resolution);
  Object.assign(sun.shadow.camera,{left:-49,right:49,top:37,bottom:-37,near:10,far:130});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias=.018;
  sun.shadow.bias=-.000055;
  p.add(sun.target);
  yield* exterior(p);walkDog=dog
}else{environment(p);interior(p)};cache[m]={p,skyMesh}}
}
let pendingWalk;
function warm(){
  if(cache.walk)return true;
  pendingWalk??=build('walk');
  if(!pendingWalk.next().done)return false;
  pendingWalk=null;
  if(root.hidden&&!active){
    scene=cache.walk.p;dog=walkDog;
    C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix();
    // Compile the final atlas materials once, before the first frame.
    prepareAtlas();
    C.position.set(1,81,49);C.lookAt(1,2,10);
    moon.shadow.needsUpdate=false;
    // Only submit shader work here. A hidden full render forces the GPU
    // to finish before the visitor can rotate the miniature again.
    if(R.extensions.has('KHR_parallel_shader_compile')){
      R.compileAsync(scene,C).catch(err=>console.warn('Map shaders',err));
    }
    moon.shadow.needsUpdate=true;
  }
  return true;
}
function enter(m,map=false){
  if(pendingWalk)while(!warm()){}
  out=m==='walk';
  if(!cache[m])for(const _ of build(m)){}
  if(out)finds.begin();
  scene=cache[m].p;skyMesh=cache[m].skyMesh;dog=walkDog;active=true;resize();if(map)openAtlas();reset();last=performance.now();requestAnimationFrame(loop)}
function reset(){
  sled?.leave();sled?.clear();guide?.collapse();
  keys.clear();settle();festival?.stop();pitch=.16;yaw=-.17;dist=fit();target.set(0,2.59,0);
  if(out){
    pawTrail.clear();
    // Face the door along the last stretch of the trail, clear of the path lights.
    const z=10.92,x=trailX(z);
    player.set(x,terrainHeight(x,z)+1.62,z);
    yaw=Math.atan2(cottage.door.x-x,z-2.85);
    pitch=Math.atan2(cottage.root.position.y+2.15-player.y,z-1);
    const dx=x+3.56*Math.sin(yaw)+2.015*Math.cos(yaw);
    const dz=z-3.56*Math.cos(yaw)+2.015*Math.sin(yaw);
    dog.position.set(dx,terrainHeight(dx,dz),dz);dog.rotation.y=-.68;
    companionTarget.copy(dog.position);goal=null;ball.visible=false;
  }
  render();
}
function fit(){return Math.max(12,7.35/(Math.tan(.48)*C.aspect)+3.8)}
function resize(){
  C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix();
  R.setDrawingBufferSize(innerWidth,innerHeight,Math.min(1.65,devicePixelRatio,Math.sqrt(2200000/(innerWidth*innerHeight))));
  if(!out)dist=fit();
}
function front(){return new V(Math.sin(yaw),0,-Math.cos(yaw))}
function rest(){keys.clear();down=null;sled?.stop()}
function aim(tilt){
  rest();followRise=false;
  if(reduced){pitch=tilt;tiltMove=null;render();return}
  tiltMove={from:pitch,to:tilt,start:performance.now()};
}
function look(){if(sled.active)dismount();north.align(yaw);aim(north.center)}
function lower(){aim(.18)}
let climate,drift=0,outdoorFill;
const weatherFog=[0x52698c,0xc4d9f0,0xc4d9f0,0xc49cb0];
function updateClimate(){
  climate=house.weather();
  const {phase,haze}=climate,sky=outdoorSky.material.uniforms;
  sky.dayPhase.value=phase;
  sky.haze.value=atlas?0:haze;
  scene.fog.density=atlas?0:haze*.069;
  scene.fog.color.setHex(weatherFog[phase]);
  moon.color.setHex([0x9cbaff,0xffe6d7,0xfff1cf,0xff956c][phase]);
  moon.intensity=[1.76,2.35,3.25,2.55][phase]*(1-.8*haze);
  outdoorFill.color.setHex([0xc1daff,0xc2dcff,0xd9edff,0xc7a6f4][phase]);
  outdoorFill.intensity=[1.13,1.94,2.17,1.46][phase]+.35*haze;
}
function render(){
if(out)updateClimate();
if(atlas){drawAtlas();return}
if(out&&tiltMove){
  const t=T.MathUtils.smoothstep(performance.now()-tiltMove.start,0,890);
  pitch=T.MathUtils.lerp(tiltMove.from,tiltMove.to,t);
  if(t>=1)tiltMove=null;
}
if(out)festival.update(player,time);
if(followRise){
  if(!festival.playing)followRise=false;
  else{
    const progress=T.MathUtils.smoothstep(festival.elapsed,0,1.24);
    yaw=T.MathUtils.lerp(followRise.yaw,.074,progress);
    pitch=T.MathUtils.lerp(followRise.pitch,.355,progress);
    if(festival.elapsed>=1.24)followRise=false;
  }
}
if(out){C.position.copy(player).add(cameraShift);outdoorSky.position.copy(C.position);let d=front();d.y=Math.tan(pitch);C.lookAt(C.position.clone().add(d));updateOutdoorLighting()}else{C.position.copy(target).add(new V(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(dist));C.lookAt(target)}
// Widen the sky over the two viewing spots on portrait screens.
const framing=out?(1-T.MathUtils.smoothstep(Math.abs(player.x-18),2.7,5.7))*T.MathUtils.smoothstep(player.z,22.8,25):0;
// Keep the sign and TV in frame on the approach, without backing the
// visitor down the hill. Return to the regular lens at the porch.
const approach=out&&C.aspect<1.34
  ? (1-T.MathUtils.smoothstep(Math.hypot(player.x-5.33,player.z-10.92),.2,5.4))
    *(1-T.MathUtils.smoothstep(Math.abs(pitch),.37,.77)):0;
const wide=clamp(2*Math.atan(.69/C.aspect)*180/Math.PI,55,121);
const fov=55+framing*clamp((.84-C.aspect)*75,0,33)+approach*(wide-55);
if(!(out&&sled.active)&&C.fov!==fov){C.fov=fov;C.updateProjectionMatrix()}
if(out){
  if(sled.active){sled.view(C);outdoorSky.position.copy(C.position)}
  guide.update(player,yaw,sled.active,sled.speed);
}
if(out){north.update(yaw,pitch);shadows.draw();lake.draw(C)}
if(out&&moon.shadow.needsUpdate){
  // Exclude moving silhouettes from the persistent map. Subsequent lamp
  // passes only render the actors, never the whole village six times.
  companion.proxy.castShadow=ball.castShadow=false;
  R.render(scene,C);
  scene.traverse(o=>{if(o.isMesh)o.castShadow=false});
  companion.proxy.castShadow=ball.castShadow=true;
}else R.render(scene,C);
if(out){if(north.focused||sled.active)wishes.hide();else wishes.update(C,time)}}
const clamp=T.MathUtils.clamp;
function walkingHeight(v){return terrainHeight(v.x,v.z)+cottage.floor(v.x,v.z)}
function check(v){v.x=clamp(v.x,-33,25);v.z=clamp(v.z,-15,35.9);return (v.z<=28||Math.abs(v.x-18)<2.55)&&cottage.open(v)&&village.open(v.x,v.z)}
let carryingBall = false,releaseY=0;
function sledSpace(x,z){
  if(x< -33||x>25||z< -15||z>35.9||(z>28&&Math.abs(x-18)>2.55))return false;
  if(Math.abs(x)<2.42&&z< -11.22)return false;
  if(Math.abs(x-16.9)<.77&&Math.abs(z-15.32)<1.08||Math.abs(x-21.3)<.38&&Math.abs(z-14)<1.06)return false;
  if(stones.some(s=>(x-s.x)**2+(z-s.z)**2<s.r*s.r))return false;
  if(trailLights.some(l=>(x-l.parent.position.x)**2+(z-l.parent.position.z)**2<.055))return false;
  return cottage.open({x,z})&&village.open(x,z);
}
function dismount(){
  if(!sled?.active)return;
  sled.leave();rest();companionTarget.copy(dog.position);pitch=-.22;
  player.y=walkingHeight(player)+1.62;toast('');
}
function mount(angle=yaw,hint=true){
  settle();rest();goal=null;ball.visible=false;carryingBall=false;pitch=0;
  if(!sled.board(player.x,player.z,angle)){
    dismount();toast('前面有点挤，换片开阔的雪地再出发',2200);return;
  }
  finds.begin(player);
  yaw=sled.yaw;
  if(hint)rideHint();
}
function rideHint(){
  toast(innerWidth<650?'▲ 前进　◀ ▶ 转向　▼ 刹车　跃起过横木':'W 前进　 A D 转向　 Shift 加速　 S 刹车　 空格跳跃',4200);
}
function toggleSled(){
  if(!active||!out||atlas||panel.open)return;
  guide.collapse();
  if(sled.active)dismount();else mount();
  render();
}
function jumpTo(place){
  if(!active||!out||atlas||panel.open)return;
  const keep=sled.active;
  const arrivals={
    home:[2.45,11.85,-.16,.055,'小屋'],
    deck:[-8.1,-12.57,1.55,.12,'观景台'],
    beacon:[-17.9,-2.52,.443,.08,'灯塔'],
    town:[20.37,20.5,-.018,.12,'山脚小镇'],
    wishes:[8.25,19.9,.49,.12,'圣诞树'],
    meadow:[16.62,24.85,.85,.06,'烟花坪'],
    terrace:[18,34.2,0,.09,'山脊']
  };
  if(place==='home'||keep&&arrivals[place])visit('porch',arrivals[place],keep);
  else visit(place,null,keep);
  if(keep){
    mount(yaw,false);
    if(sled.active)toast('');
    render();
  }
}
function ride(dt){
  sled.tick(dt);
  yaw=sled.yaw;pawTrail.tick(dt);
}
function toss(){if(goal)return;dismount();carryingBall=false;let dir=front(),v=player.clone();for(let i=0;i<24;i++){let n=v.clone().addScaledVector(dir,.31);if(!check(n))break;v=n}v.y=terrainHeight(v.x,v.z)+ballRadius+.004;goal=v;fly=0;releaseY=player.y;ball.position.copy(player);ball.visible=true;toast('小狗去捡球了',1300)}
// The signpost moves the walker around the actual walls. No mode change.
function inspectPorch(i,[name,x,y,z,angle]){
  const d=Math.max([4.2,3.26,3.2,2.25][i],[4.3,2.6,2.76,2.28][i]/C.aspect);
  const px=x+Math.sin(angle)*d,pz=z+Math.cos(angle)*d;
  const tilt=Math.atan2(cottage.root.position.y+y-terrainHeight(px,pz)-1.62,d);
  visit('porch',[px,pz,-angle,tilt,'']);
}
function visit(place,porchView,defer=false){
  if(place==='sky')house.aurora();
  dismount();guide.collapse();
  const stops={
    town:[17.2,22.7,.075,.126,'山脚小镇 · 沿着灯串逛逛吧'],
    meadow:[18.65,25.28,1.45,-.205,'星落烟花坪 · 点圣诞老人或小车放烟花'],
    terrace:[18,34.62,.065,.075,'山脊观烟台 · 脚下是小镇，头顶是星光'],
    wishes:wishes.view,
    ice:[-21.15,11.15,-.04,-.068,'蓝冰湖 · 可以沿冰面走到对岸'],
    woods:[-10,25,0,.14,'雪松林 · 沿林间空地散步'],
    fire:[17.12,15.18,1.01,-.19,'篝火边 · 移动即可起身'],
    beacon:[-7.5,-4.5,-.575,.08,'海角灯塔 · 看光束扫过峡湾'],
    deck:[0,-12.65,.22,.235,'观景台 · 移动即可起身'],
    porch:porchView,
    mail:[cottage.mail.x+.93,cottage.mail.z+2.35,-.38,-.146,document.body.dataset.post==='sent'?'2035 年的回信到了 · 点击红邮箱拆信':'点击红邮箱 · 拆开时光来信或寄明信片'],
    sky:[0,-14,.22,.195,'峡湾岸边 · 拖动看极光']
  };
  const [x,z,heading,tilt,hint]=stops[place];
  keys.clear();settle();seated=place==='deck'||place==='fire';
  if(place==='meadow'&&festival.playing&&!reduced&&festival.elapsed<1.24)followRise={yaw:heading,pitch:tilt};
  if(place==='deck')offerMusic();
  yaw=heading;pitch=tilt;
  if(place==='meadow'&&festival.playing&&!followRise){yaw=.074;pitch=.355}
  player.set(x,terrainHeight(x,z)+(seated?1.13:1.62),z);
  const offset=place==='fire'?1.25:place==='meadow'&&!festival.playing?-1.55:1.55;
  const px=x+offset*Math.cos(yaw)+.6*Math.sin(yaw);
  const pz=z+offset*Math.sin(yaw)-.6*Math.cos(yaw);
  dog.position.set(px,terrainHeight(px,pz),pz);
  companionTarget.copy(dog.position);dog.rotation.y=-yaw-1.12;
  goal=null;ball.visible=false;if(!defer){toast(festival.playing?'':hint,2600);render()}
}
function sky(){visit('sky')}
function advancePlayer(dt,dir,right){
  const forward=Number(keys.has('w'))-Number(keys.has('s'));
  const sideways=Number(keys.has('d'))-Number(keys.has('a'));
  const desired=dir.clone().multiplyScalar(forward).addScaledVector(right,sideways);
  const pressing=desired.lengthSq()>0;
  if(pressing && seated){seated=false;stopMusic()}
  desired.normalize().multiplyScalar(forward<0?backSpeed:walkSpeed);
  const ice=blueLake.on(player.x,player.z);
  velocity.lerp(desired,1-Math.exp(-dt*(ice?(pressing?4.3:2.95):(pressing?8:15))));
  if(velocity.lengthSq()<.0001)velocity.set(0,0,0);
  const before=player.clone();
  for(const axis of ['x','z']){
    const next=player.clone();
    next[axis]+=velocity[axis]*dt;
    if(check(next))player[axis]=next[axis];
    else velocity[axis]=0;
  }
  if(desired.z<0&&Math.abs(player.x-cottage.door.x)<.58&&player.z>=2.78&&player.z<2.95){
    go('room');return;
  }
  const terrain=walkingHeight(player);
  const ground=terrain+(seated?1.13:1.62);
  if(verticalSpeed===null){
    // Follow the snow immediately, smoothing only the change in posture.
    const rise=terrain-walkingHeight(before);
    player.y=T.MathUtils.damp(before.y+rise,ground,12,dt);
  }else{
    // Follow a world-space arc and meet the slope at its current height.
    player.y+=verticalSpeed*dt-.5*gravity*dt*dt;
    verticalSpeed-=gravity*dt;
    if(verticalSpeed<=0 && player.y<=ground){
      player.y=ground;
      verticalSpeed=null;
      landingTime=.18;
    }
  }
  const distance=verticalSpeed===null?Math.hypot(player.x-before.x,player.z-before.z):0;
  stepPhase+=distance*Math.PI/stepLength;
  const weight=Math.min(1,distance/Math.max(dt,.001)/(.9*walkSpeed));
  strideWeight=T.MathUtils.damp(strideWeight,weight,13,dt);
  if(strideWeight<.002)strideWeight=0;
  const amount=reduced?0:strideWeight;
  cameraShift.copy(right).multiplyScalar(.019*Math.sin(stepPhase)*amount);
  cameraShift.y=-.025*Math.cos(2*stepPhase)*amount;
  if(landingTime>0){
    landingTime=Math.max(0,landingTime-dt);
    if(!reduced)cameraShift.y-=.035*Math.sin(Math.PI*landingTime/.18)**2;
  }
}
function walk(dt){let dir=front(),right=new V(-dir.z,0,dir.x);
advancePlayer(dt,dir,right);
if(!active)return;
// The companion keeps its place while the visitor looks around.
if(velocity.lengthSq()>.035 && !goal){
  const ahead=velocity.clone().normalize();
  const shoulder=new V(-ahead.z,0,ahead.x);
  const beside=player.clone().addScaledVector(ahead,2.85).addScaledVector(shoulder,1.35);
  if(check(beside))companionTarget.lerp(beside,1-Math.exp(-dt*4));
  else companionTarget.copy(player);
}
let dest=companionTarget.clone().setY(0);
if(goal){
  fly+=dt;
  if(fly<.68){
    ball.rotation.x-=dt*8;ball.rotation.z+=dt*2;
    ball.position.lerp(goal,dt/(.68-fly+dt));
    ball.position.y=goal.y+(releaseY-goal.y)*(1-fly/.68)+2.4*Math.sin(Math.PI*fly/.68);
  }else if(!carryingBall){
    ball.position.copy(goal);
    dest=goal.clone().setY(0);
    carryingBall=Math.hypot(dog.position.x-dest.x,dog.position.z-dest.z)<.4;
  }else{
    dest=player.clone().setY(0).addScaledVector(dir,1.2);
    if(Math.hypot(dog.position.x-dest.x,dog.position.z-dest.z)<.4){
      goal=null;
      companionTarget.copy(dog.position);
      toast('捡回来啦！',1400);
    }
  }
}
const delta=dest.sub(dog.position).setY(0),distance=delta.length();
const angleToTarget=Math.atan2(delta.x,delta.z)-dog.rotation.y;
const turn=Math.atan2(Math.sin(angleToTarget),Math.cos(angleToTarget));
if(distance>.21)dog.rotation.y+=clamp(turn,-dt*4.8,dt*4.8);
const alignment=Math.max(0,Math.cos(turn));
const desiredSpeed=Math.min(goal?3.15:walkSpeed*1.32,Math.max(0,(distance-.15)*2.4))*alignment;
companionSpeed=T.MathUtils.damp(companionSpeed,desiredSpeed,desiredSpeed>companionSpeed?4:9,dt);
const travel=Math.min(Math.max(0,distance-.14),companionSpeed*dt);
const nextPaw=dog.position.clone();
nextPaw.x+=Math.sin(dog.rotation.y)*travel;
nextPaw.z+=Math.cos(dog.rotation.y)*travel;
const canStep=check(nextPaw);
const travelled=canStep?Math.hypot(nextPaw.x-dog.position.x,nextPaw.z-dog.position.z):0;
if(canStep)dog.position.copy(nextPaw);
dog.position.y=walkingHeight(dog.position);
pawTrail.tick(dt);
companion.animate(dt,dt>0?travelled/dt:0,pawTrail.stamp);
if(goal && carryingBall)companion.ballGrip.getWorldPosition(ball.position);
if(!goal)ball.visible=false}
let pending=0;
let atlas,atlasScene,veil;
function auroraVeil(){
  const m=new T.ShaderMaterial({
    transparent:true,depthTest:false,depthWrite:false,
    uniforms:{seconds:{value:0},fade:{value:0}},
    vertexShader:`varying vec2 q;
    void main(){q=uv*2.-1.;gl_Position=vec4(q,0.,1.);}`,
    fragmentShader:`varying vec2 q;uniform float seconds,fade;
    void main(){
      float t=seconds*.29;
      float d=length(q*vec2(.93,.81));
      float ripple=.044*sin(q.x*9.+t+q.y*3.)+.032*sin(q.y*13.-t);
      float soft=smoothstep(.49,1.06,d+ripple);
      float u=q.x+.18*sin(q.y*3.+t)+.05*sin(q.y*7.-t);
      float flow=.49+.28*sin(7.*u+t)+.18*cos(19.*u-t)+.05*sin(121.*u);
      float w=abs(q.y+.16*sin(q.x*5.+t)-.1*cos(7.*u+t));
      vec3 tint=mix(vec3(.17,.12,.36),vec3(.015,.67,.64),smoothstep(.12,.91,flow));
      float band=exp(-2.8*abs(w-.71))*(.48+.52*flow);
      vec3 col=mix(vec3(.018,.045,.126),tint,band);
      gl_FragColor=vec4(col,fade*soft*(.95-.13*band));
    }`
  });
  const o=new T.Mesh(new T.PlaneGeometry(2,2),m);
  o.frustumCulled=false;o.renderOrder=9000;o.raycast=()=>{};o.visible=false;scene.add(o);return o;
}
const touchMap=new Map(), wave={value:1e4}, rising=[];
const tools=document.createElement('div');
tools.className='atlas-tools';root.append(tools);
const guidance=document.createElement('span');
guidance.textContent='拖动地图 · 点击落脚 · 滚轮或双指缩放';tools.append(guidance);
action(tools,'微缩小屋',()=>go('room',true));
action(tools,'狗拉雪橇',()=>land(null,true),'sled').className='board-sled';
action(tools,'−',()=>atlasZoom(1.3));
action(tools,'全景',()=>{if(!atlas.fly){atlas.center.set(1,2,10);atlas.scale=1;atlas.t=1}});
action(tools,'＋',()=>atlasZoom(.77));
action(tools,'回地面',()=>land(null));
function atlasZoom(k){
  if(!atlas.fly){atlas.t=1;atlas.scale=clamp(atlas.scale*k,.16,1.4)}
}
function prepareAtlas(){
  if(atlasScene===scene)return;
  atlasScene=scene;veil=auroraVeil();
  const patched=new Set();
  for(const o of scene.children){
    if(o===cottage.root||o===outdoorSky)continue;
    if(o.isGroup&&Math.hypot(o.position.x,o.position.z)>6)
      rising.push([o,o.scale.y,Math.hypot(o.position.x,o.position.z)]);
    o.traverse(child=>{
      const m=child.material;
      if(!m||patched.has(m)||!(m.isMeshStandardMaterial||m.isMeshBasicMaterial))return;
      patched.add(m);
      const prev=m.onBeforeCompile,key=m.customProgramCacheKey();
      m.customProgramCacheKey=()=>key+'-atlas';
      m.onBeforeCompile=function(shader,r){
        prev.call(this,shader,r);
        shader.uniforms.waveRadius=wave;
        shader.vertexShader='varying vec2 atlasXZ;\n'+shader.vertexShader.replace('#include <project_vertex>',
          '#include <project_vertex>\natlasXZ=(vec4(mvPosition.xyz-viewMatrix[3].xyz,0.)*viewMatrix).xz;');
        shader.fragmentShader='uniform float waveRadius;varying vec2 atlasXZ;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',
          '#include <clipping_planes_fragment>\nif(waveRadius<700.){ if(length(atlasXZ)>waveRadius)discard;}');
      };
      m.needsUpdate=true;
    });
  }
}
window.addEventListener('keydown',e=>{
  if(active&&out&&!atlas&&!panel.open&&!document.querySelector('dialog[open]')&&e.key==='Escape'&&!document.body.classList.contains('quiet')){
    if(guide.wide){e.stopImmediatePropagation();guide.collapse();return}
    if(sled.active){e.stopImmediatePropagation();dismount();return}
  }
  if(!atlas||e.key!=='Escape')return;
  e.stopImmediatePropagation();e.preventDefault();go('room',true);
},true);
function openAtlas(){
  prepareAtlas();lake.hide();veil.visible=true;down=null;C.far=1600;outdoorSky.scale.setScalar(7);
  atlas={center:new V(1,2,10),scale:1,t:reduced?1:0,last:null,fly:null};
  document.body.classList.add('in-atlas');canvas.style.cursor='grab';
}
function closeAtlas(){
  if(!atlas)return;
  for(const [o,h] of rising)o.scale.y=h;
  veil.visible=false;C.far=400;outdoorSky.scale.setScalar(1);C.updateProjectionMatrix();
  moon.shadow.needsUpdate=true;wave.value=1e4;atlas=null;down=null;touchMap.clear();
  canvas.style.cursor='';document.body.classList.remove('in-atlas');
}
function drawAtlas(){
  const a=atlas,now=performance.now(),step=a.last===null?0:Math.min(.12,(now-a.last)/1000);
  a.last=now;
  const smooth=t=>T.MathUtils.smoothstep(t,0,1);
  if(!a.fly){
    a.t=Math.min(1,a.t+step/2.6);
    const u=smooth(a.t),radius=6.6+60*smooth((a.t-.04)/.95)+550*smooth((a.t-.58)/.42);
    wave.value=radius;
    for(const [o,h,d] of rising)o.scale.y=h*Math.max(.001,smooth((radius-d+1)/6));
    const focus=new V(0,cottage.root.position.y+1.77,0).lerp(a.center,u);
    const distance=T.MathUtils.lerp(Math.max(21.28,28.1/C.aspect),Math.min(360,Math.max(91,88/C.aspect)*a.scale),u);
    const az=.305*(1-u),el=.273+.84*u;
    C.position.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(distance).add(focus);
    C.lookAt(focus);C.fov=30+15*u;
  }else{
    const f=a.fly;
    f.t=reduced?1:Math.min(1,f.t+step/1.38);
    const u=smooth(f.t);if(u>.5)wave.value=1e4;
    C.position.lerpVectors(f.from,f.point,u);
    C.quaternion.slerpQuaternions(f.q,f.end,u);
    C.fov=T.MathUtils.lerp(f.lens,f.targetFov,u);
    if(f.t===1){closeAtlas();if(f.ride)rideHint();render();return}
  }
  C.updateProjectionMatrix();outdoorSky.position.copy(C.position);
  veil.material.uniforms.seconds.value=reduced?0:time;
  veil.material.uniforms.fade.value=a.fly?1-smooth(a.fly.t*1.65):smooth(a.t*1.5);
  // Avoid baking the half-grown houses into the walking shadow map.
  if(!a.shadowsReady){
    moon.shadow.needsUpdate=false;
    if(a.t===1||a.fly){
      a.shadowsReady=true;
      moon.shadow.needsUpdate=true;
      updateOutdoorLighting();shadows.draw();
    }
  }
  R.render(scene,C);
  if(a.t===0)a.last=performance.now();
}
function land(hit,ride=false){
  if(!atlas||atlas.fly)return;
  const goal=hit?.point;
  let home=!goal;
  for(let o=hit?.object;o;o=o.parent)if(o===cottage.root)home=true;
  let spot=new V(1.37,0,7.6);
  if(!home){
    const isGround=hit.object.name==='walk-ground';
    search:for(let i=isGround?0:5;i<36;i++){
      for(let j=0;j<24;j++){
        const a=j*Math.PI/12,v=new V(goal.x+.42*i*Math.sin(a),0,goal.z+.42*i*Math.cos(a));
        if(!check(v))continue;
        // Keep some foreground between the visitor and the wall they chose.
        if(!isGround&&[.65,1.35,2].some(d=>!check(new V(v.x-d*Math.sin(a),0,v.z-d*Math.cos(a)))))continue;
        spot=v;break search
      }
    }
  }
  const start=sledRoad.at(0);
  if(ride)spot.set(start.x,0,start.z);
  player.copy(spot);player.y=walkingHeight(player)+1.62;
  yaw=!home&&Math.hypot(goal.x-spot.x,goal.z-spot.z)>.3?Math.atan2(goal.x-spot.x,spot.z-goal.z):0;
  pitch=home?.09:-.045;
  const end=C.clone();end.position.copy(player);end.lookAt(player.clone().add(front()).add(new V(0,Math.tan(pitch),0)));
  if(ride){
    mount(start.angle,false);
    ride=sled.active;
    if(ride)sled.view(end);
  }
  atlas.fly={ride,targetFov:ride?end.fov:55,point:end.position.clone(),from:C.position.clone(),q:C.quaternion.clone(),end:end.quaternion.clone(),lens:C.fov,t:0};
  wave.value=700;for(const [o,h] of rising)o.scale.y=h;
  if(ride){touchMap.clear();keys.clear();down=null;return}
  const companionPoint=spot.clone().add(new V(1.25,0,1));
  if(!check(companionPoint))companionPoint.copy(spot);
  companionPoint.y=walkingHeight(companionPoint);dog.position.copy(companionPoint);companionTarget.copy(companionPoint);
  touchMap.clear();keys.clear();down=null;
}
function atlasDown(e){
  if(atlas.fly)return;
  canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';
  touchMap.set(e.pointerId,new T.Vector2(e.clientX,e.clientY));
  down=touchMap.size===1?[e.clientX,e.clientY]:null;
}
function atlasMove(e){
  const p=touchMap.get(e.pointerId);if(!p||atlas.fly)return;
  const next=new T.Vector2(e.clientX,e.clientY);
  if(touchMap.size>1){
    const other=[...touchMap.values()].find(v=>v!==p);
    atlasZoom(p.distanceTo(other)/Math.max(1,next.distanceTo(other)));
  }else if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6){
    down=null;atlas.t=1;
    const k=Math.min(360,Math.max(91,88/C.aspect)*atlas.scale)*.83/innerHeight;
    const c=atlas.center;
    c.x=clamp(c.x-(next.x-p.x)*k,-30,30);c.z=clamp(c.z-(next.y-p.y)*k*1.1,-16,39);
  }
  p.copy(next);
}
function atlasUp(e){
  if(!touchMap.delete(e.pointerId))return;
  canvas.style.cursor='grab';
  if(!down||atlas.fly)return;
  down=null;
  const ray=new T.Raycaster();
  ray.setFromCamera(new T.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),C);
  const hit=ray.intersectObjects(scene.children,true).find(({object:o,point})=>{
    if(!o.isMesh||o.material.transparent||Math.abs(point.x)>33||point.z>41||Math.hypot(point.x,point.z)>wave.value)return false;
    for(let p=o;p;p=p.parent)if(!p.visible)return false;
    return true;
  });
  if(hit)land(hit);
}
function loop(t){
  if(!active||t===pending)return;
  pending=t;
  const elapsed=Math.max(0,(t-last)/1000),dt=Math.min(.05,elapsed);
  last=t;time+=dt;
  if(out){
    // Only physics needs the short timestep. The northern lights run in real time.
    if(!reduced){outdoorSky.material.uniforms.seconds.value+=elapsed;drift+=dt*climate.wind*4.2}
    village.animate(reduced?0:time,player,festival.playing);
    cottage.update(dt);
    if(!atlas){
      if(sled.active){if(!panel.open&&dt>0)ride(dt)}
      else walk(dt);
      if(active&&!panel.open)finds.update(dt,player,sled.active,goal?null:companionTarget);
    }
    if(!active)return;
  }else skyMesh.material.uniforms.t.value=reduced?0:time*.12;
  render();
  if(active)requestAnimationFrame(loop);
}
const key=e=>({arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'})[e.key.toLowerCase()]||e.key.toLowerCase();
window.addEventListener('keydown',e=>{
  if(atlas||!active||!out||panel.open||e.defaultPrevented||e.isComposing)return;
  if(e.target.isContentEditable||e.target.matches?.('input,textarea,select'))return;
  if(e.target.closest?.('#north-sky,header')&&(e.key===' '||e.key==='Enter'))return;
  if(key(e)==='m'&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
    if(!e.repeat)guide.fold();return;
  }
  if(key(e)==='e'&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
    if(!e.repeat)toggleSled();return;
  }
  if(sled.active&&(e.code==='Space'||key(e)==='j'||e.key===' ')){
    e.preventDefault();if(!e.repeat)sled.jump();return
  }
  if(e.code==='Space'||e.key===' '){
    e.preventDefault();
    if(!e.repeat)jump();
    return;
  }
  keys.add(key(e));
});
window.addEventListener('keyup',e=>keys.delete(key(e)));window.addEventListener('blur',()=>keys.clear());
document.querySelectorAll('[data-step]').forEach(b=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.step)};b.onlostpointercapture=()=>keys.delete(b.dataset.step)});
canvas.ondblclick=()=>{if(sled?.active)sled.center()};
canvas.onpointerdown=e=>{if(atlas){atlasDown(e);return}tiltMove=null;followRise=false;canvas.setPointerCapture(e.pointerId);down=[e.clientX,e.clientY,yaw,pitch]};
canvas.onpointermove=e=>{if(atlas){atlasMove(e);return}if(!down)return;if(sled?.active){sled.orbit(e.clientX-down[0],e.clientY-down[1]);down[4]=(down[4]||0)+Math.hypot(e.clientX-down[0],e.clientY-down[1]);down[0]=e.clientX;down[1]=e.clientY;return}const dx=e.clientX-down[0],dy=e.clientY-down[1];if(out){yaw=down[2]+dx*.0035;pitch=clamp(down[3]-dy*.0035,-1.1,1.1)}else{yaw=clamp(down[2]-dx*.005,-.65,.65);pitch=clamp(down[3]+dy*.004,-.09,.32)}};
canvas.onpointercancel=()=>{down=null;touchMap.clear()};
canvas.onpointerup=e=>{if(atlas){atlasUp(e);return}if(down&&!(down[4]>6)&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<7){const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),C);
if(out){
if(sled.active){
  if(ray.intersectObject(companion.proxy,false).length)companion.greet();
  down=null;return
}
if(north.focused||wishes.pick(e.clientX,e.clientY)){down=null;return}
let hit=ray.intersectObjects(scene.children,true).find(({object:o})=>{
  if(!o.isMesh||o.material.transparent&&!o.userData.glass)return false;
  for(let p=o;p;p=p.parent)if(!p.visible)return false;
  return true;
})?.object;
while(hit&&hit!==dog&&!hit.userData.press&&!hit.userData.visit)hit=hit.parent;
if(hit===dog)toss();
else if(hit?.userData.press)hit.userData.press();
else if(hit?.userData.visit==='meadow'){festival.play();visit('meadow')}
else if(hit?.userData.visit)visit(hit.userData.visit)}
else{let hit=ray.intersectObjects(Object.values(items),true)[0];if(hit){let obj=hit.object;while(obj&&!obj.userData.id&&!obj.userData.exhibit)obj=obj.parent;if(obj?.userData.exhibit){go('room');cabin.explore(obj.userData.exhibit)}else if(obj?.userData.id==='dog')go('walk');else{target.copy(hit.point);target.y=Math.max(1,target.y);dist=5.6;yaw=clamp(-target.x*.09,-.45,.45);pitch=.16;toast('拖动环顾，点复位查看全屋',2100)}}}}down=null};
canvas.onwheel=e=>{if(sled?.active){e.preventDefault();sled.zoom(e.deltaY);return}if(atlas){e.preventDefault();atlasZoom(Math.exp(e.deltaY*.001));return}tiltMove=null;followRise=false;if(!out)dist=clamp(dist*Math.exp(e.deltaY*.001),4,fit()*1.4);else pitch=clamp(pitch-e.deltaY*.0008,-1.1,1.1)};
return {warm,enter,canvas,reset,resize,render,sky,toss,visit,look,lower,rest,gazing:()=>!!north?.focused,pause(){sled?.leave();guide?.collapse();closeAtlas();tiltMove=null;north?.hide();stopMusic();wishes?.hide();festival?.stop();active=false;keys.clear()}}}
