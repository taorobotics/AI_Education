(() => {
  let serial = 0;
  window.createLight = (svg, onChange) => {
    const id = 'refract-' + ++serial + '-';
    const grad = (name, colors, axis='x2="0" y2="1"') =>
      `<linearGradient id="@${name}" ${axis}>${colors.split(' ').map((c,i,a) =>
        `<stop offset="${i/(a.length-1)}" stop-color="#${c}"/>`).join('')}</linearGradient>`;
    const bubble = (x,y,r) => `<g transform="translate(${x} ${y}) scale(${r/6})">
      <circle r="6" fill="#fff" fill-opacity=".06" stroke="#dafbff" stroke-width=".8"/>
      <path d="M-4 0 Q-4 -3 -1 -4" stroke="white" stroke-width="1.6" fill="none"/></g>`;
    const beam = `<path d="M0 0V1" vector-effect="non-scaling-stroke" stroke="#ffb732" stroke-width="12" opacity=".19"/>
      <path d="M0 0V1" vector-effect="non-scaling-stroke" stroke="#ee9324" stroke-width="5"/>
      <path d="M0 0V1" vector-effect="non-scaling-stroke" stroke="#fff795" stroke-width="2.8"/>`;
    svg.innerHTML = `<defs>
      ${grad('sky','acdff1 e3f6fc fff6de')}
      ${grad('sea','48cbcd 178da6 125982 103457')}
      ${grad('glass','bcefed 78c1d7 95b5e0')}
      ${grad('air','fff6de e3f6fc acdff1')}
      ${grad('gold','a65221 f5ad48 fff1ae f2b94b b46121 5e391f','')}
      ${grad('body','a43725 f16d46 ffa470 ed5535 b94128 7e281e','')}
      <radialGradient id="@shine"><stop stop-color="#ffffee"/><stop offset=".22" stop-color="#ffee87" stop-opacity=".88"/>
        <stop offset="1" stop-color="#ffd65b" stop-opacity="0"/></radialGradient>
      <path id="@fish" d="M0 0Q10 -9 24 -1L31 -6L29 0L31 6L24 1Q10 9 0 0M5 -1a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" fill-rule="evenodd"/>
      <path id="@weed" d="M0 0C-19 -28 2 -51 -13 -90C14 -60 -6 -45 4 -29Q9 -59 25 -57C5 -36 22 -16 5 0M0 0Q-25 -7 -25 -45Q-20 -29 -11 -26Z"/>
      <path id="@arrow" d="M-6 -6L0 6L6 -6L0 -3Z" stroke="#af6224" stroke-width=".9" fill="#fff697"/>
    </defs>
    <rect width="560" height="193" fill="url(#@sky)"/>
    <path fill="white" opacity=".56" d="M354 100Q369 87 393 90C395 78 405 74 419 78C433 44 479 52 483 79Q509 69 521 89Q539 86 560 100Z
      M0 102Q9 91 22 96C31 72 65 80 67 102Q82 93 100 111H0Z"/>
    <rect data-k="lower" y="192" width="560" height="218"/>
    <g data-k="glass">
      <path fill="#fff" opacity=".2" d="M0 192H110L0 353ZM60 410L211 192H238L87 410ZM320 410L472 192H546L394 410ZM418 410L560 205V235L440 410Z"/>
      <path fill="#296eaa" opacity=".16" d="M0 192L23 209V393L0 410ZM0 410L23 393H537L560 410ZM537 209L560 192V410L537 393Z"/>
      <path fill="none" stroke="white" opacity=".55" d="M0 192L23 209H537L560 192M23 209V393H537V209"/>
    </g>
    <g data-k="sea">
      <path fill="#e4fffa" opacity=".15" d="M82 192H129L0 383V311ZM168 192H184L82 410H36ZM220 192H256L232 389ZM335 192H351L501 410H456ZM386 192H451L560 306V403Z"/>
      <path fill="#ecfffb" opacity=".19" d="M0 192H560V201Q520 196 490 206T390 204T275 208T135 205T0 203Z"/>
      <path fill="none" stroke="#d3ffff" stroke-linecap="round" stroke-width="2.6" opacity=".53"
        d="M16 201h50m12 0h64m-64 8h35m35 -8h58m140 0h78m12 0h31m22 0h62m-110 9h64"/>
      <g opacity=".65">${[[65,320,5],[59,289,3],[89,268,7],[110,228,3],[452,372,4],[494,342,8],[510,310,3],[488,291,4],[530,233,6]].map(b=>bubble(...b)).join('')}</g>
      <g fill="#06345b" opacity=".58">
        <use href="#@fish" transform="translate(148 310) scale(-1.2 1.2)"/>
        <use href="#@fish" transform="translate(180 327) scale(-.8 .8)"/>
        <use href="#@fish" transform="translate(116 335) scale(-.67 .67)"/>
        <use href="#@fish" transform="translate(440 267) scale(.8)"/>
        <use href="#@fish" transform="translate(476 251) scale(.5)"/>
      </g>
      <path fill="#0d4565" d="M0 354Q57 355 97 382Q135 400 194 389T298 397Q365 405 474 384Q527 361 560 372V410H0Z"/>
      <g fill="#0c5670"><use href="#@weed" transform="translate(55 413) scale(.8 .74)"/>
        <use href="#@weed" transform="translate(517 415) scale(-.83 .71)"/></g>
      <g fill="#092e4c">
        <use href="#@weed" transform="translate(26 407) scale(1.1 1.2)"/>
        <use href="#@weed" transform="translate(92 415) scale(-.66 .65)"/>
        <use href="#@weed" transform="translate(546 405) scale(-1 1.25)"/>
        <path d="M0 366Q20 365 47 387Q68 377 85 398Q154 390 180 410H0ZM404 410Q466 389 493 394Q526 372 560 383V410Z"/>
      </g>
    </g>
    <g font-family="Noto Sans SC, PingFang SC, Microsoft YaHei, sans-serif" fill="#154562" font-weight="600" font-size="16">
      <text x="22" y="31">空气<tspan dx="10" font-size="13" font-weight="500">n = 1</tspan></text>
      <text x="22" y="232" data-k="title"></text>
      <path stroke="#257699" stroke-width="1.4" d="M0 192H560"/>
      <path stroke="white" d="M0 193H560"/>
      <path d="M280 5V192" stroke="#33617d" stroke-width="1.5" stroke-dasharray="6 5"/>
      <path data-k="normal" d="M280 192V397" stroke-width="1.5" stroke-dasharray="6 5"/>
      <text x="321" y="31" font-size="14" font-weight="500">法线</text>
      <path d="M316 26L300 8H284" stroke="#33617d" fill="none"/>
      <path d="M140 141A149 149 0 0 1 280 43" fill="none" stroke="#236380" opacity=".52" stroke-width="1.4" stroke-dasharray="2 5"/>
      <g transform="translate(280 192)">
        <g data-k="top">
          <g data-k="incoming" transform="translate(0 -130) scale(1 130)">${beam}</g>
          <use data-k="incidentArrow" href="#@arrow" y="-87"/>
          <g data-k="lamp" role="slider" tabindex="0" aria-label="入射角" aria-valuemin="0" aria-valuemax="70"
            transform="translate(0 -149)" style="cursor:grab;touch-action:none">
            <title>拖动光源或使用方向键调节入射角</title>
            <circle r="40" fill="transparent"/><circle r="30" fill="transparent" stroke="#3b799d" stroke-dasharray="3 4" stroke-width="1.3" opacity=".8"/>
            <g stroke="#6f392b" stroke-width="1.2">
              <rect x="-10" y="-23" width="20" height="9" rx="4" fill="url(#@gold)"/>
              <rect x="-13" y="-18" width="26" height="33" rx="7" fill="url(#@body)"/>
              <path d="M-12 6L-18 15H18L12 6Z" fill="url(#@gold)"/>
              <rect x="-19" y="14" width="38" height="6" rx="2.5" fill="url(#@gold)"/>
              <circle cy="-6" r="5.5" fill="url(#@gold)"/>
              <circle cy="-6" r="2.5" fill="#533b3f"/>
            </g>
            <ellipse cy="21" rx="14" ry="3" fill="#fff8b7"/>
            <ellipse cy="24" rx="26" ry="15" fill="url(#@shine)"/>
          </g>
        </g>
        <g data-k="bottom">
          <g data-k="ray">${beam}</g>
          <use data-k="direction" href="#@arrow" y="94"/>
          <g data-k="pulse"><ellipse rx="20" ry="28" fill="url(#@shine)"/><circle r="3" fill="white"/></g>
        </g>
        <g data-k="angles">
          <path data-k="inc" stroke="#a24d19" fill="#ffa631" stroke-width="1.9" fill-opacity=".21"/>
          <path data-k="ref" fill="#ffe38b" stroke-width="1.9" fill-opacity=".22"/>
          <text x="17" y="-49" data-k="a"></text>
          <text x="-17" y="62" text-anchor="end" data-k="b"></text>
        </g>
        <g data-k="impact"><circle r="20" fill="url(#@shine)"/><circle r="4" fill="#fffbe1" stroke="#bd732e"/></g>
      </g>
    </g>`.replaceAll('@',id);

    const el = Object.fromEntries([...svg.querySelectorAll('[data-k]')].map(n=>[n.dataset.k,n]));
    const rad = Math.PI/180, clamp = (x,end) => Math.min(Math.max(0,x),end);
    const indices = {air:1, water:4/3, glass:1.5};
    const defaults = {angle:45, medium:'water'};
    let {angle,medium} = defaults, refracted, p = 1, drag = null;
    const show = (node, yes) => node.style.display = yes ? '' : 'none';
    const sector = (a,y) => a === 0 ? '' :
      `M0 0V${y}A55 55 0 0 0 ${y*Math.sin(a*rad)} ${y*Math.cos(a*rad)}Z`;
    function setProgress(t) {
      p = clamp(Number(t)||0,1);
      const f = Math.max(0,(p-.3)/.7), u = Math.min(1,p/.3);
      show(el.incoming,u>0);
      el.incoming.setAttribute('transform',`translate(0 -130) scale(1 ${130*u})`);
      show(el.incidentArrow,u>.4);
      show(el.impact,u===1);
      show(el.bottom, f>0);
      el.ray.setAttribute('transform',`scale(1 ${178*f})`);
      el.pulse.setAttribute('transform',`translate(0 ${178*f})`);
      show(el.direction, f>.57);
      show(el.angles,p===1);
    }
    function setState(s) {
      if (Object.hasOwn(indices,s.medium)) medium=s.medium;
      if (Number.isFinite(s.angle)) angle=clamp(Math.round(s.angle),70);
      refracted = Math.asin(Math.sin(angle*rad)/indices[medium])/rad;
      const sea = medium==='water', ink = sea ? '#fff' : '#123e5d';
      show(el.sea,sea);
      show(el.glass,medium==='glass');
      el.lower.setAttribute('fill',`url(#${id}${sea?'sea':medium})`);
      el.title.setAttribute('fill',sea?'#083958':ink);
      el.title.innerHTML = `${{air:'空气',water:'水',glass:'玻璃'}[medium]}<tspan dx="10" font-weight="500" font-size="13">n = ${sea?'4/3':indices[medium]}</tspan>`;
      el.normal.setAttribute('stroke',ink);
      el.normal.setAttribute('opacity','.76');
      el.top.setAttribute('transform',`rotate(${-angle})`);
      el.bottom.setAttribute('transform',`rotate(${-refracted})`);
      el.lamp.setAttribute('aria-valuenow',angle);
      el.lamp.setAttribute('aria-valuetext',angle+'度');
      el.inc.setAttribute('d',sector(angle,-55));
      el.ref.setAttribute('d',sector(refracted,55));
      el.ref.setAttribute('stroke',sea?'#ffec95':'#92491e');
      el.a.textContent = '入射角 '+angle+'°';
      el.b.textContent = '折射角 '+Number(refracted.toFixed(1))+'°';
      el.b.setAttribute('fill',ink);
    }
    const getState = () => ({angle,medium,refracted});
    function adjust(value) {
      const next = clamp(Math.round(value),70);
      if (next===angle && p===1) return;
      setProgress(1);
      setState({angle:next});
      onChange?.(getState());
    }
    function position(e) {
      const pt = new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
      return Math.atan2(Math.max(0,280-pt.x),Math.max(0,192-pt.y))/rad;
    }
    el.lamp.onpointerdown = e => {
      if (drag || e.button!==0) return;
      e.preventDefault();
      el.lamp.focus({preventScroll:true});
      el.lamp.setPointerCapture(e.pointerId);
      drag = {id:e.pointerId,offset:angle-position(e)};
      el.lamp.style.cursor='grabbing';
    };
    el.lamp.onpointermove = e => {
      if (drag?.id===e.pointerId) adjust(position(e)+drag.offset);
    };
    el.lamp.onpointerup = el.lamp.onpointercancel = el.lamp.onlostpointercapture = e => {
      if (drag?.id!==e.pointerId) return;
      drag=null;
      el.lamp.style.cursor='grab';
      if (el.lamp.hasPointerCapture(e.pointerId)) el.lamp.releasePointerCapture(e.pointerId);
    };
    el.lamp.onkeydown = e => {
      const d = e.shiftKey?5:1;
      const keys = {ArrowLeft:angle-d,ArrowDown:angle-d,ArrowRight:angle+d,ArrowUp:angle+d,Home:0,End:70};
      if (!Object.hasOwn(keys,e.key)) return;
      e.preventDefault();
      e.stopPropagation();
      adjust(keys[e.key]);
    };
    function reset() { setState(defaults); setProgress(1); }
    reset();
    return { getState, setState, setProgress, getProgress:()=>p, reset };
  };
})();
