(() => {
  const B = {x:140,y:321}, C = {x:420,y:321}, start = {x:243,y:92};
  const PI = Math.PI, deg = 180/PI;
  const clamp = (x,a,b)=>Math.max(a,Math.min(b,x));
  const smooth = t=>t*t*(3-2*t);
  const pair = (point,r,t) => [point.x+r*Math.cos(t),point.y+r*Math.sin(t)].join(' ');
  const path = (at,r,t0,t1)=>'M '+at.x+' '+at.y+' L '+pair(at,r,t0)+' A '+r+' '+r+' 0 0 1 '+pair(at,r,t1)+' Z';
  window.createTriangle = (svg,onChange)=>{
    const g = name=>svg.querySelector('[data-part="'+name+'"]');
    const sector=(key,fill,stroke)=>'<path data-part="'+key+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.6" stroke-linejoin="round"/>';
    svg.innerHTML = `<defs>
      <linearGradient id="wash" x2=".55" y2="1"><stop stop-color="#d5e4fc"/><stop offset="1" stop-color="#e8f0ff"/></linearGradient>
      <pattern id="weave" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M0 0L9 9" stroke="#80a3d8" stroke-width="1" opacity=".33"/></pattern>
      <path id="parallelmark" d="m-6 -5 7 5-7 5m8-10 7 5-7 5" fill="none" stroke="#294562" stroke-width="2.2"/>
    </defs>
    <g data-part="line">
      <path d="M24 0H536" stroke="#526e97" stroke-width="2" stroke-dasharray="8 5"/>
      <use href="#parallelmark" x="298"/><use href="#parallelmark" data-part="bottommark" x="298"/>
      <text x="18" y="-10" font-style="italic" font-size="22">D</text><text x="525" y="-10" font-style="italic" font-size="22">E</text>
    </g>
    <path data-part="paper" fill="url(#wash)" fill-opacity=".82"/>
    <path data-part="texture" fill="url(#weave)"/>
    <g data-part="ghost" opacity="0" stroke-dasharray="4 4">
      ${sector('origB','#d6e4ff','#4f79c8')}${sector('origC','#c5eee6','#239b88')}
    </g>
    <path data-part="outline" fill="none" stroke="#24466e" stroke-width="3" stroke-linejoin="round"/>
    ${sector('A','#ffab7d','#db5824')}
    <g data-part="moveB">${sector('B','#82afff','#375ac2')}</g>
    <g data-part="moveC">${sector('C','#66d3bc','#168571')}</g>
    <g data-part="letters" font-size="22" font-style="italic">
      <text x="116" y="353">B</text><text x="428" y="353">C</text>
      <circle cx="140" cy="321" r="5" fill="#254877"/><circle cx="420" cy="321" r="5" fill="#254877"/>
    </g>
    <g data-part="arrow"><path fill="none" d="M38 -31Q64 -50 90 -36M37 -38L34 -28L44 -28" stroke="#6686ac" stroke-width="2" stroke-linecap="round"/>
    <text x="102" y="-28" font-size="19" style="fill:#456494;font-family:Noto Sans SC,PingFang SC,Microsoft YaHei,sans-serif">拖动 A 点</text></g>
    <g data-part="handle" role="button" class="node" tabindex="0" aria-label="顶点 A，按上下左右方向键移动，按住 Shift 加快">
      <circle r="40" fill="transparent"/><circle r="19" fill="#ff905e" opacity=".22"/>
      <circle class="handle" r="10" fill="#fff" stroke="#dc6026" stroke-width="3.6"/><circle r="4" fill="#f0763a"/>
      <text text-anchor="middle" y="-25" font-style="italic" font-size="24">A</text>
    </g>
    <g data-part="labels" font-size="20" text-anchor="middle" font-weight="600">
      <text data-part="left" style="fill:#164ba5">∠B</text><text data-part="right" style="fill:#066654">∠C</text>
    </g>
    <g data-part="sum">
    <text x="280" y="386" font-size="22" text-anchor="middle" font-weight="bold">∠BAC + ∠B + ∠C = 180°</text></g>`;
    const el = Object.fromEntries(Array.from(svg.querySelectorAll('[data-part]'), n=>[n.dataset.part,n]));
    const attr=(e,key,value)=>e.setAttribute(key,value);
    const trans=(e,x,y)=>attr(e,'transform','translate('+x+' '+y+')');
    const opacity=(e,o)=>attr(e,'opacity',o);
    let A={...start}, p=0, b,c,angles,drag=null;
    function setState(state){
      if(Number.isFinite(state.x))A.x=clamp(state.x,104,456);
      if(Number.isFinite(state.y))A.y=clamp(state.y,90,244);
      const x=A.x,y=A.y,h=B.y-y;
      b=Math.atan2(h,x-B.x); c=Math.atan2(h,C.x-x);
      angles=[b*deg,(PI-b-c)*deg,c*deg];
      const r=Math.min(77,.48*Math.hypot(x-B.x,h),.48*Math.hypot(C.x-x,h));
      const outline='M140 321 L'+x+' '+y+' L420 321 Z';
      for(const item of [el.paper,el.outline,el.texture])attr(item,'d',outline);
      attr(el.A,'d',path(A,r,c,PI-b));
      for(const item of [el.B,el.origB])attr(item,'d',path(B,r,-b,0));
      for(const item of [el.C,el.origC])attr(item,'d',path(C,r,PI,PI+c));
      trans(el.handle,x,y);trans(el.arrow,x,y);trans(el.line,0,y);
      attr(el.bottommark,'y',h);
      attr(el.handle,'aria-label','移动顶点 A，当前角度约 '+angles[1].toFixed(1)+' 度，用方向键调整形状');
      setProgress(p);
    }
    function setProgress(value){
      p=clamp(Number(value)||0,0,1);
      const first=smooth(clamp((p-.12)/.61,0,1)),second=smooth(clamp((p-.33)/.61,0,1));
      opacity(el.line,clamp(p*6,0,1));
      opacity(el.arrow,A.x<=366&&A.x>=180&&A.y<=162?clamp(1-p*7,0,1):0);
      opacity(el.ghost,clamp(p*3,0,1));
      const rotate = (shape,point,a)=>attr(shape,'transform','rotate('+a+' '+(A.x+point.x)/2+' '+(A.y+point.y)/2+')');
      rotate(el.moveB,B,180*first); rotate(el.moveC,C,-180*second);
      opacity(el.labels,clamp((p-.91)/.09,0,1));
      trans(el.left,A.x-53,A.y-11);trans(el.right,A.x+53,A.y-11);
      opacity(el.sum,clamp((p-.91)/.09,0,1));
    }
    const getState=()=>({...A,angles:[...angles]});
    function change(x,y){setState({x,y});onChange(getState())}
    const point=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    const handle=el.handle;
    handle.onpointerdown=e=>{
      if(e.button!==0||drag)return;
      e.preventDefault();
      handle.focus({preventScroll:true});
      handle.setPointerCapture(e.pointerId);
      const at=point(e);
      drag={id:e.pointerId,x:A.x-at.x,y:A.y-at.y};
      onChange(getState());
    };
    handle.onpointermove=e=>{
      if(drag?.id!==e.pointerId)return;
      const at=point(e);
      change(Math.round(at.x+drag.x),Math.round(at.y+drag.y));
    };
    handle.onpointerup=handle.onpointercancel=handle.onlostpointercapture=e=>{
      if(e.pointerId===drag?.id)drag=null;
    };
    handle.onkeydown=e=>{
      const d=e.shiftKey?15:4;
      const direction={ArrowLeft:[-d,0],ArrowUp:[0,-d],ArrowRight:[d,0],ArrowDown:[0,d]};
      if(!Object.hasOwn(direction,e.key))return;
      e.preventDefault();
      const [dx,dy]=direction[e.key];
      change(A.x+dx,A.y+dy);
    };
    function reset(){p=0;setState(start)}
    reset();
    return {setState,getState,setProgress,getProgress:()=>p,reset};
  };
})();
