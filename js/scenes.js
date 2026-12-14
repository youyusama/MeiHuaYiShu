// 仅绘制装饰图案，排盘不依赖画布。
(() => {

  const turn = Math.PI*2;
  // 固定随机种子，调整尺寸或切换风格时保持同一幅山水。
  function brush(ctx) {
    let seed = 3471;
    function random() {
      seed = (1664525*seed+1013904223)>>>0;
      return seed/4294967296;
    }
    function stroke(coords, color, weight=1) {
      ctx.beginPath();
      coords.forEach(([x,y],i)=>i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
      ctx.strokeStyle=color;
      ctx.lineWidth=weight;
      ctx.stroke();
    }
    function oval(x,y,rx,ry,angle,color) {
      ctx.beginPath();
      ctx.ellipse(x,y,rx,ry,angle,0,turn);
      ctx.fillStyle=color;
      ctx.fill();
    }
    function shading(y1,y2,start,end) {
      const g=ctx.createLinearGradient(0,y1,0,y2);
      g.addColorStop(0,start);
      g.addColorStop(1,end);
      return g;
    }
    function peaks(w,profile,roughness,fill,edge) {
      const ridge=[];
      function divide(x0,y0,x1,y1,noise) {
        if (x1-x0<1.1) { ridge.push([x0,y0]); return; }
        const midX=(x0+x1)/2;
        const midY=(y0+y1)/2+(random()-.5)*noise;
        divide(x0,y0,midX,midY,noise*.59);
        divide(midX,midY,x1,y1,noise*.59);
      }
      for (let i=1;i<profile.length;i++) {
        const [x0,y0]=profile[i-1], [x1,y1]=profile[i];
        divide(x0*w,y0,x1*w,y1,roughness);
      }
      const base=profile.reduce((max,p)=>Math.max(max,p[1]),0)+170;
      ctx.beginPath();
      ctx.moveTo(0,base);
      ridge.forEach(([x,y])=>ctx.lineTo(x,y));
      ctx.lineTo(w,base);
      ctx.fillStyle=fill;
      ctx.fill();
      if (edge) stroke(ridge,edge,.6);
    }
    return {random,stroke,oval,shading,peaks};
  }
  function plum(ctx,tools) {
    const {random:r,stroke,oval}=tools;
    const bark='#332c25';
    const shadow='#171b19';
    function twig(points,weight) {
      let [x,y]=points[0];
      ctx.lineCap='round';
      for (let i=1;i<points.length;i++) {
        const [ex,ey]=points[i];
        const count=Math.ceil(Math.hypot(ex-x,ey-y)/3);
        const ox=x,oy=y;
        for (let j=1;j<=count;j++) {
          const t=(i-1+j/count)/(points.length-1);
          const width=weight*(1-.95*t)*(.82+r()*.3);
          const nx=ox+(ex-ox)*j/count+(r()-.5)*Math.min(3,width);
          const ny=oy+(ey-oy)*j/count+(r()-.5)*Math.min(3,width);
          ctx.globalAlpha=.7+r()*.3;
          stroke([[x,y],[nx,ny]],bark,Math.max(.35,width));
          if (weight>3) {
            ctx.globalAlpha=.6;
            stroke([[x,y+.29*width],[nx,ny+.21*width]],shadow,Math.max(.32,width*.3));
            ctx.globalAlpha=.26;
            if (r()<.8) stroke([[x,y-.14*width],[nx,ny-.12*width]],'#ebd2ad',width*.16);
            oval(x+(r()-.5)*width*1.3,y+(r()-.5)*width*1.4,.5+r()*1.3,.4+r()*1.2,0,bark);
          }
          x=nx; y=ny;
        }
      }
      ctx.globalAlpha=1;
    }
    twig([[-24,2],[18,19],[34,33],[57,35],[79,55],[99,63],[125,62],[143,71],[178,75],[196,72],[225,86],[259,85],[282,96],[322,86],[359,86]],16);
    twig([[44,33],[77,22],[118,26],[147,19],[169,4],[187,-4]],6);
    twig([[90,58],[109,81],[120,107],[134,130],[164,137],[178,150],[210,168]],5.6);
    twig([[119,105],[115,126],[125,151],[133,158]],2.7);
    twig([[121,107],[160,103],[178,92],[196,93]],2.6);
    twig([[133,68],[185,46],[213,45],[238,28],[271,21],[279,13],[309,5]],5);
    twig([[179,49],[195,25],[213,6]],2.4);
    twig([[200,44],[230,53],[268,50]],2);
    twig([[242,86],[279,69],[300,47],[335,40],[352,26],[388,17]],3);
    twig([[300,47],[321,24],[345,14]],1.7);
    twig([[267,90],[295,105],[318,129],[350,131],[376,145],[396,144]],3.3);
    twig([[304,115],[343,110],[364,116]],1.7);
    twig([[279,96],[347,72],[392,70],[424,57],[452,61]],2.9);
    twig([[348,72],[369,50],[401,44]],1.5);
    twig([[51,39],[51,64],[38,97],[42,112],[31,133]],3.7);
    twig([[4,8],[11,45],[0,81]],5);
    for (const [x,y,dx,dy] of [[56,36,-6,-20],[111,25,14,-23],[85,54,-20,24],[126,63,15,-23],[140,71,15,14],[179,75,19,9],[198,72,21,-9],[240,85,11,26],[258,85,20,19],[82,24,16,-26],[157,104,-2,18],[130,122,-17,-14],[43,90,23,7],[350,132,4,17],[375,69,27,11],[336,40,14,10],[224,37,10,-22]]) {
      twig([[x,y],[x+dx*.65,y+dy*.38],[x+dx,y+dy]],1.9);
    }
    const reds=['#b02e22','#c84635','#922622','#b32c23','#de725f'];
    const hue=()=>reds[Math.floor(r()*reds.length)];
    function blossom(x,y,size) {
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(r()*turn);
      const red=hue();
      for(let i=0;i<5;i++) {
        ctx.rotate(turn/5);
        const radius=(.49+r()*.17)*size;
        for(let j=0;j<4;j++) {
          ctx.globalAlpha = j === 0 ? .57 : .31;
          oval((r()-.5)*.23*size,size*(.5+r()*.12),radius*(.78+r()*.18),radius,(r()-.5)*.42,j>1?hue():red);
        }
      }
      ctx.globalAlpha=.68;
      oval(0,0,size*.25,size*.25,0,'#78211a');
      ctx.globalAlpha=.94;
      for(let j=0;j<9;j++) {
        const a=turn*r(), length=size*(.16+r()*.3), dx=Math.cos(a)*length,dy=Math.sin(a)*length;
        stroke([[0,0],[dx,dy]],'#f9d3a2',.42);
        oval(dx,dy,.62,.64,0,'#ffe4a4');
      }
      ctx.restore();
    }
    for (const [x,y,s] of [[20,12,9],[46,27,11],[66,37,7],[90,17,9],[112,26,6],[146,14,8],[70,66,10],[48,85,8],[33,96,6],[128,65,10],[147,53,6],[166,82,8],[193,44,10],[207,48,6],[209,18,7],[241,25,6],[230,87,6],[260,78,10],[280,93,7],[290,100,5],[304,48,8],[330,39,5],[344,74,9],[359,65,5],[382,70,5],[403,65,6],[317,121,9],[344,132,5],[133,121,10],[145,131,7],[165,101,6],[112,97,6],[121,142,5],[177,148,6]]) {
      blossom(x,y,s);
      for (let j=0;j<3;j++) {
        const a=turn*r();
        const x1=x+Math.cos(a)*s*(1.1+r()*.6), y1=y+Math.sin(a)*s*(1.2+r()*.5);
        stroke([[x,y],[x1,y1]],bark,.65);
        oval(x1,y1,s*.29,s*.37,a,hue());
      }
    }
    for (const [x,y] of [[368,29],[248,53],[33,124],[271,22],[325,26],[375,142],[442,57],[369,50],[196,157],[253,107],[144,79],[172,6],[195,27],[24,46],[152,111]]) {
      oval(x,y,2.5,3.6,r()*turn,hue());
    }
    for(const [x,y] of [[223,126],[65,140],[189,124],[411,102],[304,147],[235,115],[67,116]]) {
      ctx.globalAlpha=.65;
      oval(x,y,2,4,r()*turn,hue());
    }
    ctx.globalAlpha=1;
  }
  function ink(ctx,w,h) {
    const tools=brush(ctx);
    const {random:r,oval,stroke,peaks,shading}=tools;
    const base=w<=680?160:180;
    const wash='#606f6b';
    ctx.fillStyle=shading(0,base,'#f9f4e9','#f2ede1');
    ctx.fillRect(0,0,w,base);
    ctx.save();
    ctx.translate(0,base-180);
    const x = w < 540 ? .59 * w : Math.max(w * .515, w - 560);
    const rad = Math.min(33, .044 * w);
    oval(x,96,rad,rad,0,shading(74,126,'#de9066cc','#eab49766'));
    peaks(w,[[0,182],[.25,160],[.4,126],[.48,137],[.6,95],[.66,110],[.77,91],[.9,146],[1,121]],22,shading(92,167,wash+'44',wash+'00'));
    peaks(w,[[0,158],[.22,182],[.4,155],[.46,125],[.51,140],[.54,133],[.69,168],[.79,145],[.97,135],[1,128]],15,shading(124,184,wash+'49',wash+'00'));
    peaks(w,[[0,139],[.09,166],[.2,179],[.34,176],[.41,167],[.58,156],[.66,116],[.76,146],[.92,172],[1,160]],23,shading(129,186,wash+'77',wash+'00'));
    peaks(w,[[0,164],[.15,203],[.37,179],[.54,188],[.64,168],[.8,146],[.9,162],[1,119]],18,shading(137,238,wash+'7d',wash+'00'));
    if (w>610) {
      for(const [dx,y,s] of [[-83,100,7],[-69,92,5],[-55,96,4],[-44,87,3]]) {
        const tx=x+dx*w/950;
        stroke([[tx-s,y-s*.48],[tx-s*.48,y-s*.4],[tx,y],[tx+s*.45,y-s*.6],[tx+s,y-s*.75]],'#443d32',s*.2);
      }
    }
    ctx.restore();
    ctx.save();
    const scale = Math.min(1.13, w * (w < 365 ? .42 : .46) / 440);
    ctx.translate(w+4,w<530?41:0);
    ctx.scale(-scale,Math.min(1,scale*(w<540?1.23:1.35)));
    plum(ctx,tools);
    ctx.restore();
    const fiber=ctx.createImageData(160,160);
    for (let i=0;i<fiber.data.length;i+=4) {
      const v=r()>.56 ? 255:24;
      fiber.data[i]=fiber.data[i+1]=fiber.data[i+2]=v;
      fiber.data[i+3]=Math.floor(12*r());
    }
    const tile=document.createElement('canvas');
    tile.width=tile.height=160;
    tile.getContext('2d').putImageData(fiber,0,0);
    ctx.fillStyle=ctx.createPattern(tile,'repeat');
    ctx.fillRect(0,0,w,h);
  }
  function jade(ctx,w,h) {
    const {oval,stroke,shading}=brush(ctx);
    const start = w * (h < 95 ? .72 : .38);
    const span=w-start;
    const sea='#1a9689';
    const light='#fcf9ed';
    oval(start+.55*span,h*.32,h*.115,h*.115,0,light);
    for(let i=0;i<4;i++){
      const shape=[];
      for(let x=0;x<=span+1;x++) {
        const k=x/span;
        const y=h*(1.06-.73*k+.13*i+Math.sin(9*k-1.5*i)*.07+Math.cos(13*k+.7*i)*.055);
        shape.push([x+start,y]);
      }
      ctx.beginPath();
      ctx.moveTo(start,h);
      shape.forEach(([x,y])=>ctx.lineTo(x,y));
      ctx.lineTo(w,h);
      ctx.fillStyle=shading(h*.2,h*1.1,sea+(i%2?'80':'51'),sea+'17');
      ctx.fill();
      for(let j=0;j<18;j++){
        stroke(shape.map(([x,y])=>[x,y+j*4]),j===0?light+'b0':light+'6b',.75);
      }
    }
  }
  function dial(ctx) {
    const {stroke,oval}=brush(ctx);
    ctx.translate(260,260);
    const gold='#f4d59d';
    for (const [radius,alpha] of [[116,'c2'],[124,'6e'],[141,'80'],[206,'94'],[214,'36'],[240,'80']]){
      ctx.beginPath(); ctx.arc(0,0,radius,0,turn);
      ctx.strokeStyle=gold+alpha;ctx.lineWidth=1.65;ctx.stroke();
    }
    for (let n=0;n<120;n++) {
      ctx.rotate(turn/120);
      const major=n%5===4;
      stroke([[0,232],[0,major?217:226]],gold+(major?'bb':'79'),major?2.3:1.5);
    }
    ctx.fillStyle=gold;
    ['111','110','010','100','000','001','101','011'].forEach((code,i)=>{
      ctx.save(); ctx.rotate(i*turn/8);
      oval(0,-240,i%2?4:6,i%2?4:6,0,gold);
      [...code].forEach((v,j)=>{
        const y=-192+j*15;
        if (v==='1') ctx.fillRect(-34,y,68,8);
        else {
          ctx.fillRect(-34,y,28,8);
          ctx.fillRect(6,y,28,8);
        }
      });
      ctx.rotate(turn/16);
      stroke([[0,-141],[0,-204]],gold+'50',1.7);
      oval(0,-172,3.5,3.5,0,gold);
      ctx.restore();
    });
  }
  function night(ctx,w,h) {
    const {random:r,stroke,oval,peaks,shading}=brush(ctx);
    const y=w<=530?140:w<=680?152:171;
    const radius=w<=530?78:w<=680?89:103;
    const horizon=w<=530?310:w<=680?295:330;
    const glow=ctx.createRadialGradient(w*.5,y,15,w*.5,y,Math.min(w*.59,800));
    glow.addColorStop(0,'#343f58');glow.addColorStop(.44,'#162a47');glow.addColorStop(1,'#0b1427');
    ctx.fillStyle=glow;
    ctx.fillRect(0,0,w,h);
    ctx.fillStyle=shading(horizon-160,horizon+20,'#0d182d00','#0b1427');
    ctx.fillRect(0,horizon-160,w,h);
    const gold='#eed7ac';
    ctx.save();
    ctx.beginPath();
    ctx.rect(0,0,w,horizon);
    ctx.clip();
    for(let i=0;i<7;i++){
      ctx.beginPath();
      ctx.ellipse(w*.5,y,radius*(1.3+i*.6),radius*(1.15+i*.45),-.2,0,turn);
      ctx.strokeStyle=i===0?'#e2d6b72e':'#d0dccb12';
      ctx.lineWidth=.72;
      ctx.stroke();
    }
    for(let i=0;i<w*.38;i++){
      const x=r()*w, sy=r()*(horizon-28);
      if(Math.hypot(x-w*.5,sy-y)<radius) continue;
      const size=.24+r()**5*1.15;
      ctx.globalAlpha=.19+r()*.7;
      oval(x,sy,size,size,0,gold);
      if(size>1.23){
        stroke([[x-3,sy],[x+3,sy]],gold,.62);
        stroke([[x,sy-5],[x,sy+5]],gold,.67);
      }
    }
    ctx.globalAlpha=1;
    if (w>680) {
      for(const points of [[[.06,173],[.1,130],[.13,142],[.165,111],[.205,107],[.244,74],[.267,87],[.248,112],[.205,107]],[[.75,86],[.816,96],[.85,79],[.892,109],[.932,98],[.96,137]]]){
        stroke(points.map(([x,y])=>[x*w,y]),'#e4cfad47',.8);
        points.forEach(([x,y])=>oval(x*w,y,1.8,1.8,0,gold+'d1'));
      }
    }
    ctx.restore();
    ctx.save();ctx.translate(0,horizon);
    peaks(w,[[0,-135],[.15,-91],[.2,-101],[.38,-64],[.47,-58],[.6,-44],[.67,-77],[.76,-69],[.95,-131],[1,-115]],18,shading(-130,-10,'#354767','#0b1427'),'#8595ae44');
    peaks(w,[[0,-97],[.12,-98],[.26,-63],[.4,-14],[.52,-29],[.67,-51],[.8,-57],[.89,-96],[1,-95]],16,shading(-134,-16,'#1d2f50','#0b1427'),'#eacd8c50');
    peaks(w,[[0,-83],[.19,-32],[.42,-3],[.71,-20],[.83,-51],[.89,-55],[1,-90]],17,'#0b1427','#eacd8c30');
    ctx.restore();
  }
  const landscape = document.querySelector('.landscape');
  const hills = document.querySelector('.hills');
  const wheel = document.querySelector('.dial');
  dial(wheel.getContext('2d'));

  function paint(canvas) {
    const w = canvas.offsetWidth, h = canvas.offsetHeight;
    if (!w || !h) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * ratio;
    canvas.height = h * ratio;
    const ctx = canvas.getContext('2d');
    ctx.scale(ratio, ratio);
    const draw = canvas === hills ? jade : document.documentElement.classList.contains('night') ? night : ink;
    draw(ctx, w, h);
  }

  const observer = new ResizeObserver(entries => entries.forEach(entry => paint(entry.target)));
  observer.observe(landscape);
  observer.observe(hills);
  document.querySelector('#theme-select').addEventListener('change', () => paint(landscape));
})();
