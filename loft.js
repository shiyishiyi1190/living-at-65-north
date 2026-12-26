// One physical model, including the hinge and stand, for both desks.
function personalNotebook(kit,parent,display){
  const {group,box,plane,mat,lit,cyl,shadow,draw}=kit;
  const g=group(parent),metal=mat(0xc3c9d2,.34,.48),rubber=mat(0x202532,.74);
  const shell=mat(0x252937,.47,.24);
  shadow(g,0,.01,.69,.46);
  // Folded aluminium rails with open air between the rubber feet.
  for(const side of [-1,1]){
    const x=side*.156;
    box(g,x,.013,-.046,.042,.012,.326,metal,.005);
    box(g,x,.109,-.047,.041,.009,.322,metal,.004);
    box(g,x,.116,-.047,.034,.006,.316,rubber,.002);
    box(g,x,.128,.126,.042,.044,.011,metal,.005);
    box(g,x,.148,.126,.042,.012,.015,rubber,.004);
    for(const z of [-.18,.096]){
      box(g,x,.006,z,.039,.006,.036,rubber,.003);
      const arm=box(g,side*.131,.061,z,.023,.111,.014,metal,.006);
      arm.rotation.z=side*.48;
      for(const [px,py] of [[x,.014],[side*.106,.108]]){
        const joint=group(g,px,py,z);
        joint.rotation.x=Math.PI/2;
        cyl(joint,0,0,0,.014,.022,metal);
        cyl(joint,0,.012,0,.008,.003,rubber);
        cyl(joint,0,.014,0,.004,.002,metal);
      }
    }
    box(g,side*.132,.106,-.04,.055,.01,.296,metal,.003);
  }
  box(g,0,.015,-.19,.312,.011,.025,metal,.004);
  box(g,0,.131,-.052,.56,.024,.346,shell,.009);
  kit.personalKeys??=lit(0xffffff,draw(1024,600,(c,w,h)=>{
    c.fillStyle='#292e3c';c.fillRect(0,0,w,h);
    for(let row=0;row<6;row++)for(let col=0;col<17;col++){
      const x=12+col*59,y=12+row*63;
      c.fillStyle='#a7b2c9';c.fillRect(x,y,55,59);
      c.fillStyle='#414654';c.fillRect(x+2,y+2,51,55);
      c.fillStyle='#efeada';c.fillRect(x+9,y+9,10,6);
    }
    c.fillStyle='#545969';c.fillRect(250,329,345,53);
    c.strokeStyle='#8990a1';c.lineWidth=3;c.strokeRect(265,402,343,178);
  }));
  plane(g,0,.1432,-.052,.544,.319,kit.personalKeys,true);
  for(const side of [-1,1])cyl(g,side*.195,.145,-.213,.012,.112,shell).rotation.z=Math.PI/2;
  const lid=group(g,0,.145,-.213);lid.rotation.x=-.153;
  box(lid,0,.175,0,.56,.35,.015,shell,.008);
  const face=plane(lid,0,.178,.008,.536,.322,display);
  face.userData.memoryScreen=true;
  cyl(lid,0,.344,.008,.0026,.002,rubber).rotation.x=Math.PI/2;
  return {g,face};
}

// The near right berth is a staging choice. The proportions are inferred
// from the aisle and straight-on desk references, not measured dimensions.
function buildLoft({T,kit,root,scene,bind,tube,animate,frames,focus,next,chime,pattern,repeat,cloth,pool,lights,tileFloor,air,strip,laptop,screen,reduced,milk,steel,navy,ink,ash,maple}){
  const {group,box,cyl,oval,ring,plane,mat,lit,rod,halo,mesh,lathe,put,grain}=kit;
  const pi=Math.PI,half=pi/2;
  const wall=mat(0xe3dfd5),sand=mat(0xd9cdb3,.61,0,grain),clay=mat(0xa46655),chalk=mat(0xf5eedf),dark=mat(0x372836);
  const plum=mat(0x866677),leaf=mat(0x829b8c),blue=mat(0x879eba),peach=mat(0xe39c8e);
  const paints=[leaf,peach,chalk,blue,plum,sand,navy];
  const key=lights(true,[2,4,-3],[1.38,1.67,3.87],[1.5,.87,3.72]);
  key.intensity=1.14;
  key.color.setHex(0xffc77e);
  put(scene,new T.PointLight(0xffc479,.338,1.34),1.427,1.276,4.08);
  // The camera can turn along the aisle. Extend the entrance alcove past
  // the door so side looks never reveal the unmodelled side of the set.
  put(scene,new T.PointLight(0xffd8a1,1.25,3.5),-1.32,1.44,3.67);
  put(scene,new T.PointLight(0xcbe0ff,3.8,5.3),.15,2.34,1);
  put(scene,new T.PointLight(0xffecd0,1.78,4),.42,2.51,4.43);
  tileFloor(4.1,8.43,.58,'#cec8bb');
  for(const side of [-1,1]){
    box(root,side*2.045,1.53,4.16,.08,3.18,8.32,wall);
    box(root,side*1.994,.079,4.16,.04,.16,8.32,ink);
    box(root,side*1.404,1.5,0,1.238,3,.075,wall);
    box(root,side*.76,1.08,.023,.083,2.3,.19,sand);
    box(root,side*.437,.069,.047,.69,.14,.117,steel);
  }
  box(root,0,2.595,0,1.69,.92,.085,wall);
  box(root,0,3.034,4.17,4.1,.066,8.34,wall).castShadow=false;
  box(root,0,1.502,8.28,4.1,3.15,.08,wall);
  box(root,2.001,1.26,6.41,.088,2.52,1.142,milk);
  for(const z of [5.848,6.972])box(root,1.945,1.269,z,.079,2.55,.067,steel);
  box(root,1.948,2.51,6.41,.08,.063,1.191,steel);
  box(root,1.902,1.075,6.031,.065,.033,.188,navy);
  air(root,0,2.59,.143);
  const sun=lit(0xffffff,kit.draw(300,640,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#9abdda');g.addColorStop(.38,'#fff1cf');g.addColorStop(.79,'#ffd999');g.addColorStop(1,'#b7b3a9');c.fillStyle=g;c.fillRect(0,0,w,h);
    c.fillStyle='#80675c4d';for(let j=0;j<6;j++)c.fillRect(54*j,420,3,240);
    c.fillRect(0,420,w,8);
  }));
  // Leave enough sky behind the jambs for oblique looks from the aisle.
  plane(root,0,1.115,-.093,2.62,2.44,sun);
  const balcony=group(root,0,2.054,.022);
  rod(balcony,[-.72,0,0],[.72,0,0],.013,steel);
  for(let i=0;i<3;i++){
    const g=group(balcony,[-.49,-.021,.469][i],0,.019);
    tube(g,[[0,.006,0],[0,-.079,0],[-.17,-.156,0],[.17,-.156,0],[.015,-.078,0]],.006,steel);
    cloth(g,0,-.519,0,.367,[.78,.56,.72][i],[leaf,0xd4cdbe,peach][i],4,.018);
    bind(g,'晾衣绳',()=>{chime(i);animate(g,2,(_,t)=>g.rotation.z=.22*Math.sin(t*pi*4)*(1-t))});
  }
  halo(root,0,1.21,.13,2.36,0xffdead,.32);
  strip(root,0,2.927,1.31,1.48,true);strip(root,0,2.927,4.08,1.35,true);
  const fan=group(root,0,2.695,2.787);
  cyl(fan,0,.157,0,.036,.31,steel);cyl(fan,0,.013,0,.114,.132,ink);
  const blades=group(fan);
  for(let j=0;j<4;j++){
    const blade=group(blades);blade.rotation.y=j*half;
    box(blade,.218,0,0,.32,.026,.132,leaf,.018).rotation.x=.27;
    ring(fan,0,-.061+j*.038,0,.422-Math.abs(j-1.5)*.007,.005,ink).rotation.x=half;
  }
  for(let j=0;j<18;j++){
    const a=j*pi/9;rod(fan,[0,-.11,0],[.414*Math.sin(a),-.061,.414*Math.cos(a)],.0025,ink,6);
  }
  bind(fan,'吹动衣摆',()=>{
    const from=blades.rotation.y;
    chime(1);animate(fan,4,(_,t)=>{
      blades.rotation.y=from+10*pi*(1-(1-t)**2);
      balcony.children.slice(1).forEach((g,j)=>g.rotation.x=.29*Math.sin(pi*t)*Math.sin(15*t+j));
    });
  },[0,2.68,2.787]);

  const plaid=(a,b,c,d,s=9)=>repeat(128,128,ctx=>{
    ctx.fillStyle=a;ctx.fillRect(0,0,128,128);
    for(let i=0;i<2;i++){
      ctx.fillStyle=b;ctx.fillRect(0,0,62,128);ctx.fillStyle=c;ctx.fillRect(25,0,8,128);ctx.fillStyle=d;ctx.fillRect(68,0,3,128);
      ctx.translate(128,0);ctx.rotate(half);
    }
  },s,Math.max(2,s/3));
  const quilt=plaid('#f4ead3','#597ea960','#37567c56','#ae8555');
  const lemon=plaid('#fff9c7','#fada468c','#f4ce4617','#ffffff59',12);
  const puppies=repeat(260,340,c=>{
    c.fillStyle='#fffbec';c.fillRect(0,0,260,340);
    c.strokeStyle='#99877c';c.fillStyle='#99877c';c.lineWidth=2.3;c.lineCap='round';
    c.beginPath();c.moveTo(52,146);c.bezierCurveTo(18,156,25,104,48,127);c.quadraticCurveTo(69,101,108,124);c.quadraticCurveTo(87,104,103,79);
    c.quadraticCurveTo(91,29,127,65);c.quadraticCurveTo(142,56,167,64);c.quadraticCurveTo(207,29,190,87);
    c.bezierCurveTo(222,126,171,133,179,135);c.quadraticCurveTo(171,200,150,164);c.quadraticCurveTo(125,191,119,156);c.lineTo(93,157);
    c.quadraticCurveTo(81,188,65,165);c.quadraticCurveTo(48,184,52,146);c.stroke();
    for(const [x,y,r] of [[128,90,4],[168,90,4],[148,102,6]]){
      c.beginPath();c.arc(x,y,r,0,pi*2);c.fill();
    }
    c.font='italic 25px Georgia';c.fillText('Puppy',71,266);c.font='32px Georgia';c.fillText('✧',35,59);c.fillText('✧',176,230);
  },1,3);
  function bag(p,x,y,z,m,scale=1){
    const g=group(p,x,y,z);g.scale.setScalar(scale);
    tube(g,[[-.092,.088,0],[-.053,.286,0],[.053,.286,0],[.1,.088,0]],.013,m);
    box(g,0,0,0,.312,.389,.135,m,.065);
    box(g,0,-.05,.074,.251,.19,.05,m,.021);
    box(g,0,.031,.103,.217,.008,.008,steel);
    box(g,.084,.013,.105,.012,.038,.009,kit.gold);
    box(g,0,.103,.071,.05,.031,.009,sand);
    bind(g,'轻推一下',()=>{chime(2);animate(g,1.5,(_,t)=>{g.rotation.z=.25*Math.sin(t*12)*(1-t);g.position.x=x+.27*Math.sin(g.rotation.z)})});
  }
  function chair(p,x,z,i){
    const g=group(p,x,0,z);g.rotation.y=i===3?.16:i%2?-.19:.07;
    pool(g,0,0,.85,.7);
    const m=[navy,steel,leaf,navy][i];
    for(const s of [-1,1]){
      rod(g,[s*.191,0,.2],[s*.18,.78,.179],.016,ink);
      rod(g,[s*.183,0,-.2],[s*.18,.44,-.157],.016,ink);
      rod(g,[s*.18,.424,-.197],[s*.18,.424,.186],.019,ink);
    }
    box(g,0,.445,0,.428,.05,.406,m,.021);
    box(g,0,.736,.179,.413,.309,.056,m,.03);
    const base=g.rotation.y;
    bind(g,'转一下椅子',()=>{chime(0);animate(g,1.08,(_,t)=>g.rotation.y=base+.4*Math.sin(7*t)*(1-t))});
    return g;
  }
  let stool;
  const bunks=[],obstacles=[];
  let notebook;
  function berth(x,z,i){
    const own=i===3,g=group(root,x,0,z);bunks.push(g);g.rotation.y=x<0?half:-half;
    pool(g,0,0,3.66,1.8);
    for(const u of [-1,1]){
      for(const v of [-1,1])box(g,u*1.122,1.423,v*.458,.045,2.846,.051,steel,.009);
      box(g,u*1.109,.872,0,.058,1.648,.898,sand);
      box(g,0,1.771,u*.449,2.29,.089,.047,steel);
      box(g,0,2.83,u*.464,2.265,.028,.041,steel);
    }
    box(g,0,1.773,0,2.251,.044,.901,steel);
    for(let j=-5;j<=5;j++)box(g,j*.2,1.733,0,.034,.048,.872,steel);
    box(g,0,1.872,0,2.22,.154,.887,own?quilt:chalk,.066);
    box(g,-.729,2.006,0,.571,.162,.671,own?quilt:blue,.069);
    box(g,.36,1.968,-.09,1.383,.134,.649,own?quilt:milk,.052);
    if(own){
      const hug=group(g,.131,2.148,.073);hug.rotation.z=-.041;
      box(hug,0,0,0,.879,.277,.357,lemon,.133);
      for(const side of [-1,1]){
        oval(hug,side*.39,.038,0,.128,.114,.155,lemon);
        oval(hug,side*.349,-.071,.114,.127,.078,.116,lemon).rotation.z=side*.48;
      }
      bind(hug,'揉一揉抱枕',()=>{chime(3,'cup');animate(hug,.9,(_,t)=>{hug.scale.y=1-.27*Math.sin(3*pi*t)*(1-t)})});
      strip(g,-.079,2.797,-.292,.342);
      bag(g,.888,1.239,.518,navy,1.12);bag(g,-.851,1.057,.551,blue,.91);
    }
    for(let j=0;j<5;j++)box(g,-.534+j*.35,1.968,.467,.028,.319,.025,steel);
    box(g,.159,2.132,.467,1.441,.033,.034,steel,.011);
    for(let j=0;j<2;j++)box(g,-1.12+j*.38,.915,.536,.041,1.83,.056,steel);
    for(let j=0;j<6;j++)box(g,-.93,.145+j*.298,.53,.37,.033,.117,steel);
    const fabric=own?puppies:[0xa4b4c4,0xb8b9c3,0xb2c1b7][i];
    box(g,0,2.824,0,2.311,.066,1.034,own?chalk:fabric,.024);
    cloth(g,0,2.344,-.453,2.263,.99,fabric,17);
    const ends=[];
    let closed=!own&&i!==0;
    for(const s of [-1,1]){
      const side=group(g,s*1.112,2.81,.537),width=closed?1.09:own?.437:.68;
      const drape=cloth(side,-s*.54,-.579,0,1.08,1.155,fabric,7,.022);
      side.scale.x=width/1.08;ends.push(side);bind(drape,'拉床帘',toggle);
      const end=cloth(g,s*1.127,2.299,0,.927,1.056,fabric,9);
      end.rotation.y=half*s;
    }
    function toggle(){
      const a=ends[0].scale.x;
      closed=!closed;const b=closed?1:(own?.408:.63);
      chime(1);animate(ends,.83,k=>ends.forEach(e=>e.scale.x=a+(b-a)*k));
    }
    box(g,0,.876,-.431,2.209,1.679,.03,milk);
    box(g,.871,.872,-.034,.418,1.661,.772,sand);
    for(let j=0;j<2;j++){
      box(g,.87,.463+j*.821,.366,.415,.813,.035,milk);
      box(g,.729,.764+j*.279,.402,.013,.167,.038,steel,.006);
    }
    const worktop=box(g,-.21,.756,-.05,1.759,.054,.734,sand,.009);
    box(g,.469,.377,-.076,.381,.691,.616,sand);
    for(let j=0;j<3;j++){
      box(g,.469,.15+j*.224,.238,.37,.21,.028,milk);
      box(g,.469,.188+j*.224,.267,.116,.015,.023,steel);
    }
    const desktop=group(g,-.157,.783,-.084);
    box(desktop,-.069,.585,-.152,1.747,.028,.319,ash,.006);
    const lamp=strip(desktop,.415,.9,.126,.556);lamp.rotation.y=.12;
    if(own){
      deskCorner(desktop);
      worktop.userData.keepDesk=true;
      bind(g,'我的床位',()=>focus(1),[.937,1.88,3.62]);
      bind(worktop,'坐到桌前',()=>focus(2));
      bind(desktop,'坐到桌前',()=>focus(2),[1.394,1.041,3.556]);
      bind(lamp,'拉灯换景',next);
    }else{
      for(let j=0;j<14;j++){
        const h=.107+.105*(j%5)/5;
        box(desktop,-.81+j*.046,.599+h/2,-.108,.041,h,.132,paints[(i+j*3)%7]).rotation.z=j===13?-.17:0;
      }
      for(let j=0;j<4;j++)box(desktop,.053+j*.193,.664,-.118,.175,.123,.239,paints[(i+j*2)%7],.013);
      for(let j=0;j<3;j++)box(desktop,-.598,j*.03+.015,.04,.206,.028,.319,paints[j+i]).rotation.y=.05*j;
      box(desktop,0,.012,0,.57,.02,.35,ink,.009);
      box(desktop,-.005,.074,.071,.33,.025,.217,steel,.009);
      cyl(desktop,.457,.092,.067,.044,.184,paints[i]);
      if(i!==1)bag(g,.86,1.19,.467,paints[i]);
      if(i===0)cloth(g,-.646,1.103,.486,.326,.867,plum,5);
    }
    const seat=chair(g,own?-.136:-.22,.539,i);
    if(own){
      stool=seat;
      bind(seat,'坐到桌前',()=>{chime(0);focus(2)});
    }
    // Plan view extents include ladder rungs, hanging bags, and chair backs.
    const side=Math.sign(x);
    obstacles.push([x,z,.697,1.16],
      [x-side*seat.position.z,z+side*seat.position.x,.292,.296]);
  }
  function deskCorner(g){
    const dotted=repeat(80,80,c=>{
      c.fillStyle='#412e33';c.fillRect(0,0,80,80);c.fillStyle='#fff0d3';
      for(let j=0;j<2;j++){c.beginPath();c.arc(20+j*40,20+j*40,4,0,2*pi);c.fill()}
    },14,6);
    const woven=pattern(330,140,c=>{
      c.fillStyle='#372422';c.fillRect(0,0,330,140);
      for(let i=0;i<33;i++)for(let j=-1;j<9;j++){
        const x=10*i,y=18*j+(i%2)*9;
        const grad=c.createLinearGradient(x,y,x+8,y+2);
        grad.addColorStop(0,'#493026');grad.addColorStop(.53,(i+j)%3?'#976447':'#ac8463');grad.addColorStop(1,'#59392a');
        c.fillStyle=grad;c.beginPath();c.roundRect(x,y,9,16,4);c.fill();
        c.fillStyle='#f0c39b55';c.fillRect(x+3,y+1,1,13);
      }
    });
    const berry=repeat(100,180,c=>{
      c.fillStyle='#ffeccc';c.fillRect(0,0,100,180);
      for(let j=0;j<2;j++){
        c.save();c.translate(27+j*48,46+j*90);c.rotate(j?.15:-.26);
        c.fillStyle='#c03640';c.beginPath();c.moveTo(0,24);c.bezierCurveTo(-37,-8,-13,-26,0,-15);c.bezierCurveTo(18,-29,32,-3,0,24);c.fill();
        c.fillStyle='#456f4c';c.beginPath();c.ellipse(3,-14,12,5,-.27,0,pi*2);c.fill();
        c.fillStyle='#ffe5ae';for(let k=0;k<6;k++)c.fillRect((k%3-1)*8,Math.floor(k/3)*10-7,2,4);c.restore();
      }
    },4,2);
    const checks=repeat(64,64,c=>{
      c.fillStyle='#462e32';c.fillRect(0,0,64,64);c.fillStyle='#eee4cb';c.fillRect(0,0,32,32);c.fillRect(32,32,32,32);
    },3,3);
    const bunny=(p,x,y,z,r)=>{
      const b=group(p,x,y,z);b.scale.setScalar(r);
      oval(b,0,0,0,.031,.026,.017,chalk);
      for(const s of [-1,1]){
        oval(b,s*.013,.025,0,.011,.023,.012,chalk).rotation.z=-s*.079;
        oval(b,s*.013,.002,.016,.0027,.0032,.0022,ink);
        rod(b,[-.004,-.009+s*.003,.016],[.004,-.009-s*.003,.016],.001,ink);
        oval(b,-.01+s*.008,.032,.012,.009,.003,.002,dark).rotation.z=s*.58;
      }
    };
    const tag=pattern(1700,38,(c,w,h)=>{
      c.fillStyle='#dcc499';c.fillRect(0,0,w,h);
      c.font='italic bold 27px Georgia';c.fillStyle='#924632';c.fillText('BEAR',215,29);c.fillText('rabbit',577,29);c.fillText('Nice',1273,29);
    });
    plane(g,-.069,.585,.009,1.727,.026,tag);
    const bag=box(g,-.823,.747,-.151,.192,.282,.185,checks,.049);
    bag.rotation.z=.139;
    tube(g,[[-.872,.849,-.13],[-.918,.89,-.142],[-.802,.915,-.148],[-.769,.838,-.122]],.012,dark);
    for(const x of [-.682,-.22,.159])box(g,x,.759,-.168,.018,.334,.278,sand,.008);
    for(let i=0;i<7;i++){
      const h=.211+i%3*.031;
      box(g,-.204+i*.049,.6+h/2,-.147,.046,h,.199,paints[i],.006).rotation.z=-.044;
    }
    for(const [x,w,i] of [[-.452,.401,0],[.309,.251,1],[.59,.293,2]]){
      const b=group(g,x,.599,-.133);
      memoryPart(b,2+i,4-i);
      box(b,0,.076,0,w,.15,.237,woven,.008);
      bunny(b,0,.068,.123,1);
      box(b,0,.152,0,w+.002,.012,.241,dark,.006);
      for(let j=0;j<4;j++){
        const h=.036+.089*((j+i*3)%4)/3,xx=(j-1.5)*w*.23;
        cyl(b,xx,.152+h/2,-.044+(j%2)*.084,.026,h,[chalk,blue,plum,navy,leaf,peach][j+i]);
        cyl(b,xx,.163+h,-.044+(j%2)*.084,.019,.017,j%2?ink:milk);
      }
      if(!i){
        box(b,.079,.199,.049,.128,.094,.088,ink,.028).rotation.z=.17;
        oval(b,-.071,.209,-.043,.048,.106,.057,chalk);
      }
      if(i===2){
        ring(b,.087,.209,-.035,.056,.01,clay);
        cyl(b,.064,.208,0,.056,.117,clay,.043);
        cyl(b,.064,.264,0,.058,.011,milk);
      }
      bind(b,'兔子收纳筐',()=>{chime(i+2,'cup');animate(b,.814,(_,t)=>{b.position.z=-.133+.087*Math.sin(pi*t);b.rotation.z=.056*Math.sin(4*pi*t)*(1-t)})});
    }
    // Under-shelf wire baskets, papers, and two little swaying charms.
    const upper=g;
    g=group(upper,0,.305,0);g.scale.y=.49;
    for(const x of [-.179,.465]){
      const w=x<0?.58:.503;
      for(const u of [-1,1]){
        rod(g,[x+u*w/2,.425,-.212],[x+u*w/2,.425,.062],.0026,milk);
        rod(g,[x+u*w/2,.425,.062],[x+u*w/2,.597,.012],.003,milk);
      }
      for(let j=0;j<8;j++)rod(g,[x-w/2,.425,-.21+j*.038],[x+w/2,.425,-.21+j*.038],.0022,milk,7);
      for(let j=0;j<14;j++)rod(g,[x-w/2+j*w/13,.425,-.21],[x-w/2+j*w/13,.425,.058],.002,milk,7);
      for(let j=0;j<4;j++)box(g,x,.435+j*.016,-.071,w*.8-j*.031,.013,.185,paints[j+(x<0?2:0)]).rotation.y=.06*j;
      box(g,x,.516,-.074,w*.61,.055,.18,x<0?navy:peach,.008);
      for(let j=0;j<3;j++)rod(g,[x-w/2,.427+j*.021,.058],[x+w/2,.427+j*.021,.058],.00165,milk,7);
      for(let j=0;j<16;j++)rod(g,[x-w/2+w*j/15,.425,.058],[x-w/2+w*j/15,.471,.058],.0015,milk,7);
      bunny(g,x-w/2,.48,.063,.54);
    }
    g=upper;
    for(let i=0;i<2;i++){
      const charm=group(g,-.317+i*.067,.515,.036);
      memoryPart(charm,4+i,2+i);
      rod(charm,[0,0,0],[0,-.07,0],.0018,kit.gold);
      box(charm,0,-.094,0,.047,.046,.012,ink,.007);
      box(charm,0,-.101,.008,.033,.021,.005,sand);
      box(charm,0,-.129,0,.034,.026,.012,i?plum:navy);
      for(const side of [-1,1])box(charm,side*.009,-.1,.012,.004,.005,.002,ink);
      bind(charm,'拨动挂件',()=>{chime(3+i,'cup');animate(charm,1.9,(_,t)=>charm.rotation.z=.65*Math.sin(t*15)*(1-t))});
    }
    // Keep the desk in front of the new window after the shelving dissolves.
    const shelves=g;
    g=group(shelves);
    g.userData.keepDesk=true;
    const surface=g;
    box(g,-.02,.003,.081,1.49,.005,.557,dotted);
    for(let i=0;i<2;i++){
      const x=-.758+i*.103;
      cyl(g,x,.069,-.093,.046,.125,blue,.038);
      for(let j=0;j<6;j++)rod(g,[x,.09,-.093],[x+.092*Math.sin(j*2),.206+j*.021,-.09+.064*Math.cos(j)],.006,paints[j]);
    }
    const mirror=group(g,-.455,.015,.041);mirror.rotation.y=.26;
    memoryPart(mirror,3,3);
    box(mirror,0,.016,0,.246,.018,.135,chalk,.008);
    rod(mirror,[0,.021,0],[0,.222,0],.012,milk);
    const glass=pattern(240,265,(c,w,h)=>{
      const grad=c.createLinearGradient(0,0,w,h);['#617180','#e2dbc9','#c4d0dc','#65788b','#fae5cd'].forEach((s,i)=>grad.addColorStop(i/4,s));
      c.fillStyle=grad;c.fillRect(0,0,w,h);
    });
    const wings=[];
    for(let i=-1;i<=1;i++){
      const m=group(mirror,i*.084,.169,.012),w=i?.074:.172;
      m.rotation.y=-i*.68;wings.push(m);
      box(m,i*w/2,0,0,w,.203,.016,chalk,.007);
      plane(m,i*w/2,0,.009,w-.014,.186,glass);
    }
    let folded=false;
    bind(mirror,'折起镜子',()=>{
      folded=!folded;chime(1);const a=wings[0].rotation.y;
      animate(mirror,.55,k=>{wings[0].rotation.y=a+((folded?2.86:.68)-a)*k;wings[2].rotation.y=-wings[0].rotation.y});
    });
    // Raise the keyboard on a stand and keep the front edge of the desk free.
    const pc=personalNotebook(kit,surface,screen(0));
    notebook=pc.g;
    memoryPart(pc.g,1,5);
    pool(g,-.449,.177,.527,.483,.008,.86);
    pool(g,.316,.251,.234,.237,.008,.88);
    pool(g,.601,.258,.411,.227,.009);
    pool(g,.546,-.056,.556,.373,.01);
    // Backboard shadows, under the shelf and the hanging trays.
    g=shelves;
    function shade(x,y,z,w,h,k){
      const darken=new T.MeshBasicMaterial({map:kit.shade,color:0x331516,transparent:true,opacity:k,depthWrite:false});
      plane(g,x,y,z,w,h,darken);
    }
    shade(-.112,.571,-.327,2.89,.527,.98);
    shade(-.14,.42,-.325,1.432,.259,.88);
    shade(.541,.443,-.327,.92,.385,.69);
    shade(-.021,.095,-.325,1.225,.582,.87);
    shade(-.535,.164,-.326,.648,.58,.67);
    shade(-.232,.764,-.325,2.78,.689,.75);
    // White sockets and hanging cord behind the screen.
    box(g,.074,.168,-.313,.663,.086,.018,milk,.008);
    for(let i=0;i<6;i++){
      const x=-.187+i*.104;
      for(const s of [-1,1])box(g,x+.013*s,.17,-.3,.004,.016,.005,ink);
    }
    cyl(g,.283,.169,-.291,.024,.038,ink).rotation.x=half;
    tube(g,[[.684,.88,.029],[.702,.646,-.042],[.692,.411,-.113],[.628,.283,-.167],[.614,.239,-.109]],.0035,clay);
    box(g,.597,.236,-.088,.181,.031,.06,milk,.006);
    for(const x of [.559,.615])box(g,x,.269,-.088,.033,.043,.03,steel,.006);
    const hanger=group(g,-.377,.56,.047);
    memoryPart(hanger,6,6);
    rod(hanger,[0,0,0],[0,-.151,0],.0023,kit.gold);
    // The little 65° tag hanging beside the mirror is also the light pull.
    box(hanger,0,-.183,0,.053,.071,.012,kit.gold,.006);
    plane(hanger,0,-.183,.0062,.046,.063,lit(0xffffff,kit.draw(160,220,(c,w,h)=>{
      const sky=c.createLinearGradient(0,0,w,h);
      sky.addColorStop(0,'#17283f');sky.addColorStop(.67,'#27616b');sky.addColorStop(1,'#71cca9');
      c.fillStyle=sky;c.fillRect(0,0,w,h);
      c.fillStyle='#fff2c9';c.textAlign='center';c.font='bold 69px Georgia';c.fillText('65°',81,136);
      c.beginPath();c.moveTo(0,218);c.lineTo(54,159);c.lineTo(78,185);c.lineTo(125,144);
      c.lineTo(160,180);c.lineTo(w,h);c.fill();
    })));
    oval(hanger,0,-.163,.008,.005,.005,.003,lit(0xfff0ad));
    halo(hanger,0,-.163,.013,.072,0xffd37b,.75);
    ring(hanger,0,-.23,0,.017,.003,kit.gold).userData.memoryLight=true;
    box(hanger,0,-.185,0,.096,.137,.025,new T.MeshBasicMaterial({depthWrite:false,colorWrite:false}));
    bind(hanger,'拉灯 · 冰岛',next,[1.553,1.16,3.201]);
    let channel=0;
    bind(pc.g,'换一帧窗景',()=>{focus(2);pc.face.material=screen(++channel%4);chime(channel%4,'cup')});
    tube(g,[[.279,.131,-.16],[.316,.093,-.17],[.325,.042,-.229],[.283,.169,-.27]],.004,ink);
    g=surface;
    const pad=group(g,-.442,.02,.303);pad.rotation.x=-.89;pad.rotation.y=.13;
    memoryPart(pad,4,2);
    box(pad,0,.076,0,.262,.171,.013,ink,.006);const page=plane(pad,0,.076,.007,.248,.149,screen(2));
    bind(pad,'交换画面',()=>{[page.material,pc.face.material]=[pc.face.material,page.material];chime(2)});
    const flask=group(g,.353,.009,.075);
    memoryPart(flask,5,4);
    pool(flask,0,0,.237,.216,.002,.99);
    cyl(flask,0,.112,0,.052,.214,berry);
    cyl(flask,0,.224,0,.046,.014,steel);
    const lid=group(flask,0,.251,0);
    cyl(lid,0,0,0,.05,.044,clay);cyl(lid,0,.023,0,.037,.005,milk);
    bind(flask,'敲敲草莓杯',()=>{chime(4,'cup');animate(flask,1.04,(_,t)=>{
      lid.position.y=.251+.091*Math.abs(Math.sin(pi*2*t))*(1-t);lid.rotation.y=pi*2*t;
      flask.rotation.z=.084*Math.sin(t*13)*(1-t);
    })});
    oval(g,.333,.026,.246,.04,.028,.068,chalk);oval(g,.333,.054,.219,.006,.006,.012,clay);
    for(let j=0;j<2;j++){
      box(g,.573,.044+j*.165,-.074,.296,.016,.221,dark,.005);
      box(g,.705,.117,-.075,.013,.184,.221,dark);
    }
    for(let i=0;i<4;i++){
      const toy=group(g,.463+i*.072,.054,-.031);
      memoryPart(toy,3+i,4-i);
      oval(toy,0,.029,0,.03,.033,.031,paints[i]);
      oval(toy,0,.073,0,.031,.031,.03,chalk);
      for(const s of [-1,1]){
        oval(toy,s*.021,.096,0,.011,.016,.011,paints[i]);
        oval(toy,s*.012,.073,.029,.003,.004,.003,ink);
      }
      bind(toy,'小摆件',()=>{chime(i+1,'cup');animate(toy,.66,(_,t)=>{toy.position.y=.054+.047*Math.sin(t*pi);toy.rotation.y=t*2*pi})});
    }
    const pencilCase=box(g,.583,.051,.213,.259,.087,.122,dotted,.04);pencilCase.rotation.y=.21;
    const patch=oval(g,.607,.068,.275,.036,.029,.006,milk);patch.rotation.y=.21;
    for(const s of [-1,1])oval(g,.606+s*.012,.071,.282-s*.002,.002,.003,.003,ink);
    rod(g,[.467,.096,.235],[.691,.096,.188],.003,kit.gold);
  }
  for(let i=0;i<4;i++)berth(i%2?1.516:-1.516,i<2?1.346:3.735,i);
  for(let s=0;s<2;s++){
    oval(root,.616+s*.14,.044,2.307,.069,.035,.132,leaf);
    oval(root,.616+s*.14,.065,2.248,.071,.056,.08,milk);
  }
  const startWalk=i=>roomWalker([-1.74,1.62,.55,7.87],obstacles,i===0?[0,6.17]:[.235,3.83]);
  frames.push(
    [[0,1.51,6.17],[0,1.31,1.68],60,1.02],
    [[-.803,1.485,3.756],[1.46,1.472,3.739],76,.92],
    [[.302,1.341,3.577],[1.542,1.119,3.577],46,1.08]
  );
  return {startWalk,notebook,adjust(camera,level){
    bunks[2].visible=level<0||camera.position.x>-.19;
    stool.visible=level<0||camera.position.x<-.17||camera.position.z>4.37;
    stool.position.x=level<0?-.136:-.136+Math.max(0,-camera.position.x)*.31;
  }};
}
