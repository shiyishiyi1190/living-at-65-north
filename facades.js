// Apertures measured in pixels from the top left of each facade tile.
// [left, top, right, bottom, columns, rows, optional arch rise]
function createFacades(T,boards,fronts,rooms,vista){
  const layouts=[
    [[65,168,321,442,4,3]],
    [[241,261,583,481,6,1],[57,279,139,423,2,2],[106,35,229,186,2,2],[402,35,528,186,2,2]],
    [[53,189,359,439,3,1,82],[448,163,551,380,2,3]],
    [[44,129,162,267,2,2],[467,129,582,267,2,2]],
    [[286,144,573,459,4,4],[76,181,185,402,2,3]],
    [[35,102,112,195,2,2]],
    [[94,46,215,211,2,3],[420,46,541,211,2,3],[58,333,176,517,2,2],[456,333,576,517,2,2]],
    [[322,150,580,416,3,3]],
    [[136,184,361,615,2,3],[543,184,767,615,2,3],[950,184,1173,615,2,3],[1400,199,1584,480,2,3]]
  ];
  // Door leaf bounds, handle position and handedness.
  const doors=[
    [413,189,578,607,424,386,1],[39,260,157,587,148,432,-1],
    [419,136,581,601,433,381,1],[226,130,397,602,386,325,-1],
    [46,155,210,610,200,402,-1],[183,171,588,617,378,394,1],
    [254,324,381,618,266,483,1],[86,158,247,612,236,374,-1],
    [1361,153,1625,869,1379,514,1]
  ];
  // Center, half width, top, bottom and adjacent siding for each raised light.
  const lanterns=[
    [[501,99,36,7,149,437,463]],[[197,315,18,260,363,177,178]],[],[],
    [[132,89,31,24,129,164,212]],[],
    [[220,364,19,316,408,201,202],[414,364,19,316,408,434,435]],
    [[161,93,28,13,133,191,233]],[[1282,291,39,191,376,1220,1242],[1711,291,39,191,376,1751,1770]]
  ];
  const plain=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const painted=map=>new T.MeshBasicMaterial({map,vertexColors:true});
  const decor=painted(rooms),timber=painted(boards);
  const ivory=painted(fronts[0]);
  const bloom=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      varying vec2 vUv;
      void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
    fragmentShader:`
      varying vec2 vUv;
      void main(){
        float d=length(vUv-.5)*2.;
        float glow=pow(max(0.,1.-d),3.);
        gl_FragColor=vec4(1.,.51,.14,.52*glow);
      }`
  });
  const glass=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{sky:{value:vista}},
    vertexShader:`
      varying vec3 world, outward;
      void main(){
        world=(modelMatrix*vec4(position,1.)).xyz;
        outward=mat3(modelMatrix)*normal;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader:`
      uniform sampler2D sky;
      varying vec3 world, outward;
      void main(){
        vec3 ray=normalize(world-cameraPosition), n=normalize(outward);
        vec3 r=reflect(ray,n);
        vec2 uv=vec2(atan(r.z,-r.x)*.159155, .5+asin(clamp(r.y,-1.,1.))*.31831);
        float rim=pow(1.-abs(dot(n,ray)),3.);
        vec3 light=texture2D(sky,uv).rgb*1.65+vec3(.04,.072,.117);
        gl_FragColor=vec4(light,.125+.65*rim);
        #include <colorspace_fragment>
      }`
  });
  const cube=new T.BoxGeometry(), bulb=new T.SphereGeometry(1,16,10);
  const tube=new T.CylinderGeometry(1,1,1,16);
  const brassShade=new T.LatheGeometry([[1,.18],[.98,.24],[.79,.53],[.60,.72],[.4,.83],[.26,.88],[.22,1.1],[.01,1.1]].map(p=>new T.Vector2(...p)),32);
  const shade=new T.CylinderGeometry(.62,1,1,32,1,true);
  const leaf=new T.SphereGeometry(1,8,5);
  const point=new T.Vector3(),normal=new T.Vector3(),color=new T.Color();
  const matrix=new T.Matrix4(),q=new T.Quaternion(),scale=new T.Vector3(),normalMatrix=new T.Matrix3();
  const rect=(l,b,r,t)=>[[l,b],[r,b],[r,t],[l,t]];
  function cut(outline,holes=[]){
    const path=points=>points.map(p=>new T.Vector2(...p));
    const shape=new T.Shape(path(outline));
    shape.holes=holes.map(h=>new T.Path(path(h)));
    return new T.ShapeGeometry(shape);
  }
  // Batch each static room by finish, baking warm lighting into the vertices.
  // No extra shadow maps or per-object draw calls for the individual props.
  return function buildShell(house,w,d,top,id,siding){
    const home=id===8,base=home?0:.1,split=id===1?3.13:2.52;
    // Embed framing just inside the lining so no end grain shares the siding plane.
    const wallThickness=.152, inset=wallThickness-.03;
    const exterior=painted(home?boards:fronts[id>>2]);
    const batches=new Map();
    let yaw=0,depth=d/2;
    function add(geo,x,y,z,sx,sy,sz,tint,mat=plain,uv=null,rz=0,rx=0,ry=0,lit=true){
      if(!batches.has(mat))batches.set(mat,{p:[],c:[],uv:[],n:[],i:[]});
      const batch=batches.get(mat),offset=batch.p.length/3;
      const a=geo.attributes,cos=Math.cos(yaw),sin=Math.sin(yaw);
      q.setFromEuler(new T.Euler(rx,ry,rz));
      matrix.compose(point.set(x,y,z),q,scale.set(sx,sy,sz));
      normalMatrix.getNormalMatrix(matrix);
      color.set(tint);
      for(let i=0;i<a.position.count;i++){
        point.fromBufferAttribute(a.position,i).applyMatrix4(matrix);
        normal.fromBufferAttribute(a.normal,i).applyMatrix3(normalMatrix).normalize();
        batch.p.push(cos*point.x+sin*(point.z+depth),point.y,-sin*point.x+cos*(point.z+depth));
        batch.n.push(cos*normal.x+sin*normal.z,normal.y,-sin*normal.x+cos*normal.z);
        const f=lit ? .31+.71*Math.max(0,normal.y*.8+normal.z*.49-normal.x*.31)+.18*normal.y : 1;
        batch.c.push(color.r*f,color.g*f,color.b*f);
        const u=a.uv.getX(i),v=a.uv.getY(i);
        if(uv)batch.uv.push(...uv(u,v,point));
        else batch.uv.push(u,v);
      }
      if(geo.index)for(const index of geo.index.array)batch.i.push(index+offset);
      else for(let i=0;i<a.position.count;i++)batch.i.push(offset+i);
    }
    const block=(x,y,z,w,h,d,c,rz=0)=>add(cube,x,y,z,w,h,d,c,plain,null,rz);
    const round=(x,y,z,r,h,c)=>add(tube,x,y,z,r,h,r,c);
    const oval=(x,y,z,a,b,c,t,rz=0)=>add(bulb,x,y,z,a,b,c,t,plain,null,rz);
    const glow=(geo,x,y,z,a,b,c,t)=>add(geo,x,y,z,a,b,c,t,plain,null,0,0,0,false);
    function pool(x,y,z,r){
      panel(rect(x-r,y-r,x+r,y+r),z,bloom,(u,v,p)=>[(p.x-x)/(2*r)+.5,(p.y-y)/(2*r)+.5]);
    }
    // Project a small region of the cabinetry atlas onto a curved object.
    function glazed(geo,x,y,z,a,b,c,u,v,du,dv,tint=0xffffff,angle=0){
      add(geo,x,y,z,a,b,c,tint,decor,(_,__,p)=>{
        const dx=p.x-x,dy=p.y-y;
        const s=(dx*Math.cos(angle)+dy*Math.sin(angle))/a;
        const t=(dy*Math.cos(angle)-dx*Math.sin(angle))/b;
        return [(u+s*du)/1536,1-(v-t*dv)/1024];
      },angle);
    }
    function wood(x,y,z,a,b,c,finish=0xffffff,rz=0){
      // The lower door panels provide real grain, turned along each rail.
      add(cube,x,y,z,a,b,c,finish,timber,(u,v)=>a>b?[.797+.029*v,.13+.24*u]:[.797+.029*u,.13+.24*v],rz);
    }
    function panel(polygon,z,material,map,tint=0xffffff,holes=[]){
      const geometry=cut(polygon,holes);
      add(geometry,0,0,z,1,1,1,tint,material,map,0,0,0,false);
    }
    function rail(a,b,size,z,thick,tint){
      const dx=b[0]-a[0],dy=b[1]-a[1];
      wood((a[0]+b[0])/2,(a[1]+b[1])/2,z,Math.hypot(dx,dy)+.008,size,thick,tint,Math.atan2(dy,dx));
    }
    const floorHeight=top>4?split:top;
    const roomType=[1,2,0,3,3,3,1,1,1][id];
    function backdrop(x,y,z,width,h,kind,angle=0){
      const map=(u,v)=>[(kind%2)*.5+.004+u*.492,(kind<2?.5:0)+.005+v*.49];
      add(new T.PlaneGeometry(),x,y,z,width,h,1,0xffebd8,decor,map,0,0,angle,false);
    }
    function partition(low,high,kind){
      const h=high-low,mid=(low+high)/2;
      // Built-ins project into the room. The middle wall closes the view
      // through the house, while side windows look into the same spaces.
      const count=w>6?2:1, span=w-2*inset;
      for(let j=0;j<count;j++){
        const x=(j+.5)*span/count-span/2;
        backdrop(x,mid,-depth+.14,(span-.04)/count,h,j===0&&count===2?2:kind);
        for(const side of [-1,1])wood(x+side*(span/count-.08)/2,mid,-depth+.18,.08,h,.12);
      }
      wood(0,low+.08,-depth+.2,w-.06,.16,.15);
      wood(0,high-.13,-depth+.21,w-.06,.21,.19);
      for(const side of [-1,1]){
        // Bookcases on the returns stop short of the side windows.
        const len=depth*.29;
        backdrop(side*(w/2-.22),mid,-depth+.14+len/2,len,h,kind===0?0:2,-side*Math.PI/2);
        wood(side*(w/2-.14),mid,-depth+.14+len,.20,h,.06);
      }
      const beamLength=depth-inset;
      for(let n=-1;n<=1;n++)wood(n*w*.32,high-.08,-depth+beamLength/2,.115,.17,beamLength);
    }
    const frontW=home?1774:627,frontH=home?887:627,margin=home?0:5;
    const px=u=>w*((u-margin)/(frontW-2*margin)-.5);
    const py=v=>top-(top-base)*(v-margin)/(frontH-2*margin);
    const faceUV=(u,v,p)=>{
      const s=p.x/w+.5,t=(p.y-base)/(top-base);
      return home?[s,t]:[(id%2)*.5+.004+s*.492,(id%4<2?.5:0)+.004+t*.492];
    };
    function opening(l,t,r,b,cols,rows,rise=0,door=false){
      const x=(l+r)/2,y=(t+b)/2,a=r-l,h=t-b;
      const shape=rect(l,b,r,t);
      if(rise)for(let i=1;i<24;i++){
        const theta=i*Math.PI/24;
        shape.splice(-1,0,[x+a/2*Math.cos(theta),t+rise*Math.sin(theta)]);
      }
      return {l,t,r,b,x,y,a,h,cols,rows,rise,door,shape};
    }
    function windowTrim(win,front){
      const {l,t,r,b,x,y,a,h,cols,rows,rise,door,shape}=win;
      const white=front&&!door&&[0,2,4].includes(id);
      const blue=front&&id===1&&y<3;
      const bar=(x,y,z,w,h,d)=>{
        if(white)add(cube,x,y,z,w,h,d,0xffffff,ivory,(u,v)=>[(24+15*(w>h?v:u))/1254,1-(884+170*(w>h?u:v))/1254]);
        else if(blue)block(x,y,z,w,h,d,0x243948);
        else wood(x,y,z,w,h,d,0xfdd1b0);
      };
      const thick=door ? .033 : .041;
      // Solid wall reveals, exterior casing, inset sash, glazing and sill.
      for(const i of [-1,1]){
        const edge=x+i*a/2;
        bar(edge,y,-.061,.056,h+.046,.244);
        bar(edge+i*.028,y,.062,.054,h+.127,.034);
        bar(edge-i*.027,y,-.025,.021,h,.082);
      }
      if(!rise){
        bar(x,t,-.055,a+.11,.063,.23);
        bar(x,t+.045,.071,a+.159,.043,.064);
        if(!door){
          bar(x,t+.083,.056,a+.192,.042,.148);
          bar(x,t+.11,.071,a+.245,.027,.168);
          block(x,t+.053,.103,a+.161,.013,.042,0x432518);
        }
      }else{
        for(let i=2;i<shape.length-1;i++)rail(shape[i],shape[i+1],.04,-.049,.205,0xffe6c4);
        bar(x,t,-.036,a,.042,.068);
        for(const dx of [-.72,0,.72])rail([x+dx*.37,t],[x+dx*a*.5,t+rise*Math.sqrt(1-dx*dx)],.025,-.06,.048,0xffcb92);
      }
      bar(x,b,-.05,a+.078,.068,.265);
      if(!door){
        bar(x,b-.046,.044,a+.21,.075,.285);
        block(x,b-.091,.031,a+.146,.025,.17,0x422417);
        block(x,b+.002,.128,a+.167,.026,.108,0xcfdef5);
      }
      for(let i=1;i<cols;i++)bar(l+a*i/cols,y,-.043,thick,h,.078);
      for(let i=1;i<rows;i++)bar(x,b+h*i/rows,-.043,a,thick,.079);
      if(blue&&!door)bar(x,t-.43,-.043,a,.046,.079);
      panel(shape,-.083,glass);
    }
    function lantern(u,v,half,start,end,left,right){
      const x=px(u),y=py(v),z=.164,bronze=0x603617;
      const lo=px(u-half),hi=px(u+half);
      panel(rect(lo,py(end),hi,py(start)),.002,exterior,(_,__,p)=>{
        const t=(p.x-lo)/(hi-lo);
        return faceUV(0,0,{x:px(left+(right-left)*t),y:p.y});
      });
      pool(x,y,.008,.48);
      // The pool of light on the original boards sits behind the bracket.
      block(x,y-.076,.062,.038,.049,.163,bronze);
      round(x,y-.122,z,.098,.026,bronze);
      round(x,y-.154,z,.053,.046,bronze);
      glow(new T.CylinderGeometry(.098,.074,.214,8),x,y,z,1,1,1,0xffda82);
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3;
        round(x+.103*Math.cos(a),y,z+.103*Math.sin(a),.009,.227,bronze);
      }
      round(x,y+.111,z,.144,.018,bronze);
      add(new T.CylinderGeometry(.056,.144,.086,8),x,y+.161,z,1,1,1,0x945128);
      round(x,y+.23,z,.02,.066,bronze);
      oval(x,y+.261,z,.031,.032,.031,0xa87029);
      pool(x,y,z+.106,.47);
    }
    function entry(){
      const [u,v,s,t,hx,hy,side]=doors[id];
      const l=px(u),r=px(s),b=py(t),head=py(v),x=px(hx),y=py(hy);
      const a=r-l,h=head-b;
      const rim=rect(l,b,r,head);
      for(const edge of [l,r])wood(edge,(head+b)/2,.039,.059,h+.11,.096);
      wood((l+r)/2,head,.043,a+.127,.077,.118);
      wood((l+r)/2,b,.054,a+.09,.05,.147);
      if(id===5){
        for(const dx of [-.13,.13])round(x+dx,y,.092,.024,.29,0x33211d);
        wood((l+r)/2,(head+b)/2,.035,.046,h,.08);
      }else{
        block(x,y-.03,.043,.068,.226,.04,0x996127);
        oval(x,y,.092,.042,.042,.059,0xc7883c);
        add(tube,x+side*.084,y,.135,.016,.171,.016,0xe2a753,plain,null,Math.PI/2);
        oval(x,y-.089,.067,.01,.015,.008,0x291910);
        for(const dy of [.18,.79])round(side>0?r:l,b+h*dy,.085,.016,.15,0xd28940);
      }
      return rim;
    }
    function pendant(x,level,z,ceiling,metal=false){
      const cord=ceiling-level;
      round(x,level+cord/2,z,.009,cord,0x362018);
      if(metal){
        glazed(brassShade,x,level,z,.238,.19,.238,385,351,44,42);
        round(x,level+.206,z,.045,.089,0x965123);
        glow(tube,x,level+.034,z,.238,.014,.238,0xffcb57);
        glow(bulb,x,level+.026,z,.055,.059,.055,0xfff2b3);
        pool(x,level+.012,z+.24,.45);
      }else{
        oval(x,level+.195,z,.052,.052,.052,0x9d602a);
        add(bulb,x,level,z,.197,.19,.197,0xffffff,timber,(_,__,p)=>[(275+18*(p.x-x)/.197)/1774,1-(284-24*(p.y-level)/.19)/887],0,0,0,false);
        for(let i=-5;i<=5;i++){
          const r=.198*Math.sqrt(1-i*i/36);
          round(x,level+i*.0316,z,r,.004,0xffca76);
        }
        pool(x,level,z+.2,.59);
      }
    }
    function deskLamp(x,base,z){
      round(x,base+.021,z,.109,.042,0x8a481e);
      oval(x,base+.12,z,.086,.104,.086,0xb36928);
      round(x,base+.237,z,.018,.26,0xc08945);
      add(shade,x,base+.421,z,.167,.225,.167,0xffffff,decor,(_,__,p)=>[(970+205*(p.x-x))/1536,1-(243-212*(p.y-base-.421))/1024],0,0,0,false);
      glow(tube,x,base+.312,z,.169,.012,.169,0xffe698);
      oval(x,base+.554,z,.027,.036,.027,0xdea055);
      pool(x,base+.4,z+.173,.49);
    }
    function stack(x,y,z,n){
      for(let j=0;j<n;j++){
        const c=[0x943420,0x3a5138,0xac6831,0x394353,0x632818][j%5];
        const dx=.021*Math.sin(j*7+x);
        for(const a of [-1,1])block(x+dx,y+.033+j*.068+a*.028,z,.283,.011,.187,c);
        block(x+dx,y+.033+j*.068,z,.268,.05,.172,0xf3c888);
        block(x+dx,y+.033+j*.068,z+.087,.283,.057,.02,c);
        for(const a of [-1,1])block(x+dx+a*.115,y+.033+j*.068,z+.098,.007,.049,.005,0xeeb560);
      }
    }
    function plant(x,y,z){
      glazed(bulb,x,y+.109,z,.111,.132,.111,55,329,40,26);
      round(x,y+.219,z,.077,.062,0xcba26c);
      for(let j=0;j<21;j++){
        const a=j*2.39,b=Math.sin(a)*(.12+j*.004);
        const h=.277+.15*(j%5)/5;
        glazed(leaf,x+b*.77,y+h,z+.103*Math.cos(a),.036,.094,.028,1295+j%3*12,316,16,19,0xffedca,-b*8);
      }
    }
    function curtains({x,b,t,a,h}){
      for(const side of [-1,1]){
        const cloth=new T.PlaneGeometry(1,1,36,12),att=cloth.attributes.position;
        for(let i=0;i<att.count;i++){
          const u=att.getX(i)+.5,v=att.getY(i)+.5;
          const gather=Math.pow(Math.abs(v-.34),1.36);
          const edge=.092+.36*gather;
          att.setXYZ(i,x+side*a*(.55-u*edge),b+v*h,-.237+.029*Math.sin(u*28+v*.64)*(1+gather));
        }
        cloth.computeVertexNormals();
        if(side===1){
          const indices=cloth.index.array;
          for(let i=0;i<indices.length;i+=3)[indices[i],indices[i+1]]=[indices[i+1],indices[i]];
          cloth.computeVertexNormals();
        }
        add(cloth,0,0,0,1,1,1,id===7?0xc07644:0xffffff,timber,(u,v)=>[(147+47*u+14*v)/1774,1-(307-115*v)/887]);
        block(x+side*a*.482,b+h*.34,-.192,a*.148,.028,.015,0xdda658);
      }
    }
    function bread(x,y,z,r,variant){
      // Round crust with pale scores, resting on the board.
      oval(x,y+.006,z,r,.009,r*.78,0x50230b);
      const sample=[[483,145,32,21],[395,154,33,13],[510,224,25,18],[577,226,32,15]][variant];
      glazed(bulb,x,y+.046,z,r,.098,r*.79,...sample);
    }
    function bakery({l,r,x,b,a}){
      const y=b+.09;
      wood(x,y/2,-.66,a+.17,y,.67);
      wood(x,y-.023,-.64,a+.25,.065,.769,0xffe6ce);
      for(let i=0;i<2;i++){
        const level=y+.055+i*.293;
        const center=x-.29;
        wood(center,level-.03,-.68-i*.156,1.43,.057,.343,0xffedbc);
        for(const side of [-1,1])round(center+side*.67,y+.161,-.793,.023,.39,0xba7c39);
        for(let j=0;j<4;j++)bread(center+(j-1.5)*.333,level,-.68-i*.156,.145+i*.01,(j+i*2)%4);
      }
      const bx=r-.389;
      glazed(new T.CylinderGeometry(.23,.16,.24,24),bx,y+.12,-.596,1,1,1,679,258,164,237);
      round(bx,y+.237,-.596,.236,.018,0xb1682c);
      for(let i=-1;i<=1;i++){
        const dx=i*.135;
        glazed(bulb,bx+dx,y+.368,-.567,.062,.383,.064,483,145,13,20,0xffe5b3,-dx*2.26);
        for(let j=0;j<4;j++)oval(bx+dx*(1.13+j*.14),y+.445+j*.068,-.515-.009*j,.04,.008,.008,0xffc171,.43);
      }
      plant(l+.14,y,-.54);
      for(let i of [-1,1])pendant(x+i*.504,1.817,-.886,top,true);
    }
    function furnish(win,j,front){
      const {x,y,b,a,t,h}=win,upper=b>split;
      const ceil=upper?top:floorHeight;
      if(win.door)return;
      if(front&&id===2){bakery(win);return}
      if(front&&id===1&&!upper){
        wood(x,b/2,-.61,a+.18,b+.12,.45);
        wood(x,b+.083,-.61,a+.29,.07,.57);
        for(let i=0;i<6;i++)stack(x+(i-2.5)*.364,b+.118,-.59,2+(i*3)%5);
        deskLamp(x-.55,b+.118,-.86);
        for(const i of [-1,1])pendant(x+i*.6,t-.366,-1.1,ceil,true);
        return;
      }
      if(a>.85&&![3,4,5].includes(id))curtains(win);
      const level=b+.045;
      wood(x,level-.043,-.49,a+.103,.082,.512,0xfff0ce);
      const low=upper?split:base;
      for(const i of [-1,1])wood(x+i*(a/2-.063),(level+low)/2,-.49,.073,level-low,.247);
      if(front&&id===4){
        for(let sign of [-1,1])wood(x+.19+sign*.21,level+.472,-.929,.05,1.036,.055,0xf5d090,sign*.28);
        backdrop(x+.19,level+.655,-.875,.79,.614,1);
        wood(x+.19,level+.327,-.85,.88,.06,.13);
      }
      if((j+id)%3===0||id===5)deskLamp(x-a*.21,level,-.499);
      else stack(x-a*.19,level,-.49,2+(j%3));
      if(a>.72&&(j+id)%3!==2)plant(x+a*.234,level,-.53);
      if(h>1.1||!front)pendant(x+a*(j%2?.135:-.159),Math.min(ceil-.32,t-.23-j%2*.076),-1.047,ceil,id===4||id===5);
    }
    for(let face=0;face<4;face++){
      yaw=face*Math.PI/2;
      const end=face%2===1,front=face===0;
      depth=(end?w:d)/2;
      const width=end?d:w;
      const wins=[];
      if(front){
        layouts[id].forEach(([l,t,r,b,c,n,rise],j)=>{
          const door=id===8?j===3:[1,2,4].includes(id)&&j===1;
          wins.push(opening(px(l),py(t),px(r),py(b),c,n,rise?py(t-rise)-py(t):0,door));
        });
      }else{
        const count=end?2:home?3:1;
        for(let i=0;i<count;i++){
          const x=(i-(count-1)/2)*width*.93/count;
          const a=home?1.06:end?.78:1.35;
          wins.push(opening(x-a/2,home?2.74:1.99,x+a/2,.96,2,home?3:2));
          if(top>4)wins.push(opening(x-.355,4.21,x+.355,3.37,2,2));
        }
      }
      const wall=rect(-width/2,base,width/2,top);
      if(front){
        const door=entry();
        lanterns[id].forEach(args=>lantern(...args));
        panel(wall,0,exterior,faceUV,0xffffff,[...wins.filter(v=>!v.door).map(v=>v.shape),door]);
        panel(door,.018,exterior,faceUV,0xffffff,wins.filter(v=>v.door).map(v=>v.shape));
      }else{
        panel(wall,0,siding,(u,v,p)=>[p.x/width+.5,(p.y-base)/(top-base)],0xffffff,wins.map(v=>v.shape));
      }
      // A warm interior lining with identical apertures, also visible from the sides.
      panel(wall,-wallThickness,plain,null,0x623118,wins.map(v=>v.shape));
      wins.forEach((win,j)=>{
        windowTrim(win,front);
        if(!end)furnish(win,j,front);
      });
      if(!end){
        partition(base,floorHeight,front?roomType:(roomType+2)%4);
        if(top>4)partition(split,top,2);
      }
    }
    yaw=depth=0;
    for(const h of [base,top,...(top>4?[split]:[])])
      wood(0,h===top?h-.033:h+.012,0,w-.01,.064,d-.01);
    for(const [material,batch] of batches){
      const geo=new T.BufferGeometry();
      for(const [name,data,size] of [['position',batch.p,3],['normal',batch.n,3],['uv',batch.uv,2],['color',batch.c,3]]){
        geo.setAttribute(name,new T.Float32BufferAttribute(data,size));
      }
      geo.setIndex(batch.i);
      const mesh=new T.Mesh(geo,material);
      mesh.castShadow=!material.transparent;
      if(material===bloom){mesh.renderOrder=1;mesh.raycast=()=>{}}
      house.add(mesh);
    }
  };
}
