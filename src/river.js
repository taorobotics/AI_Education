// Draw only the water. Coordinates follow the riverbanks in sky.webp.
(() => {
  'use strict';
  const canvas = document.querySelector('.sky .river');
  const ctx = canvas.getContext('2d');
  if (!ctx || !window.IntersectionObserver) return;
  const sky = document.querySelector('.sky img');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  ctx.translate(-1000, -300);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // A few broken reflections weave between the rocks, gathering speed at the lip.
  const current = [
    ['M1192 319 Q1260 326 1170 339 T1154 357', 2, 44, [13,32,6,52]],
    ['M1154 357 C1134 365 1085 368 1077 388 Q1069 406 1158 414', 3, 68, [21,51,7,37]],
    ['M1124 367 Q1090 377 1095 391 T1160 410', 4, 76, [13,41,26,51]],
    ['M1130 414 C1199 422 1235 432 1256 447 Q1267 454 1263 467', 4, 100, [25,55,10,48]],
    ['M1153 431 Q1231 440 1237 468', 5, 122, [13,44,27,58]],
    ['M1158 444 Q1207 452 1209 472', 3, 114, [17,30,8,48]],
  ].map(([path, width, speed, dash]) => ({ path: new Path2D(path), width, speed, dash }));

  // Pairs of left and right edges at equal time intervals. The water narrows
  // at the spine and widens again in the mist. Its vertical speed increases.
  const banks = [[1173,1264],[1189,1277],[1196,1280],[1196,1278],[1192,1262],[1184,1246],
    [1179,1234],[1170,1225],[1161,1215],[1148,1205],[1117,1190],[1070,1160]];
  const ribbons = Array.from({length: 28}, (_, i) => ({
    x: banks.map(([l,r], j) => l + (r-l)*(i+.5)/28 + 2*Math.sin(3*i + 2*j)),
    speed: 8.1 + (i*37%31)/10, gap: 4.6 + (i*13%21)/10,
    length: 1.2 + (i*17%23)/10, width: 2.5 + i%6,
  }));
  function xAt(line, t) {
    const n = Math.min(10, Math.floor(t));
    return line.x[n] + (line.x[n+1] - line.x[n])*(t-n);
  }
  const yAt = t => 452 + 12*t + t*t;
  // Bend each tapered highlight around its midpoint, following the painted edge.
  function streak(line, tip, length, width) {
    const a = Math.max(0, tip-length), b = Math.min(11, tip);
    const x = xAt(line, a), y = yAt(a), end = xAt(line, b), bottom = yAt(b);
    const mid = 2*xAt(line, (a+b)/2) - (x+end)/2;
    const half = width * (b-a)/length;
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.quadraticCurveTo(mid-half, (y+bottom)/2, end,bottom);
    ctx.quadraticCurveTo(mid+half, (y+bottom)/2, x,y);
    ctx.fill();
  }
  function tint(color) {
    const gradient = ctx.createLinearGradient(0, 452, 0, 697);
    gradient.addColorStop(0, color + '00');
    gradient.addColorStop(.11, color);
    gradient.addColorStop(.58, color);
    gradient.addColorStop(.94, color + '00');
    return gradient;
  }
  const light = tint('#ffffff'), blue = tint('#089dc4');
  function draw(time) {
    ctx.clearRect(1000, 300, canvas.width, canvas.height);
    for (const line of current) {
      ctx.setLineDash(line.dash);
      ctx.lineDashOffset = -time * line.speed;
      ctx.lineWidth = line.width * .84;
      ctx.strokeStyle = '#ffffffbd';
      ctx.stroke(line.path);
    }
    ribbons.forEach((line, i) => {
      const shadow = i%2 === 0;
      ctx.globalAlpha = shadow ? .46 : .94;
      ctx.fillStyle = shadow ? blue : light;
      const length = line.length + (shadow ? 1 : 0);
      for (let tip = (time*line.speed + i*2.37) % line.gap; tip < 11 + length; tip += line.gap) {
        streak(line, tip, length, line.width + (shadow ? 4 : 0));
      }
    });
    // Fine spray separates from the stream at the book's edge.
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 24; i++) {
      const t = (time * (1.15 + .13*(i%5)) + i*.618) % 1;
      const side = i%2 ? 1 : -1;
      const x = 1199 + side*(21 + (24 + i%9*6)*t) - 34*t;
      const y = 582 + (i%4)*18 - (55 + i%3*21)*t + 159*t*t;
      ctx.globalAlpha = Math.sin(Math.PI*t);
      ctx.beginPath();
      ctx.ellipse(x, y, 2 + i%3, 3 + i%4, side*.5, 0, 2*Math.PI);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  let visible = false, frame = 0, last = 0;
  function tick(now) {
    if (now - last >= 16) {
      draw(now / 1000);
      last = now;
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (reduce.matches) ctx.clearRect(1000, 300, canvas.width, canvas.height);
    else if (visible && !document.hidden && sky.naturalWidth) frame = requestAnimationFrame(tick);
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
  sky.addEventListener('load', sync);
  document.addEventListener('visibilitychange', sync);
  reduce.addEventListener('change', sync);
})();
