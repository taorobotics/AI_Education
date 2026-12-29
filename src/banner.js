// Small transparent layers in the original coordinate system of sky.webp.
(() => {
  'use strict';
  const sky = document.querySelector('.sky img');
  const water = document.querySelector('.sky .river').getContext('2d');
  const air = document.querySelector('.sky .air').getContext('2d');
  if (!water || !air || !window.IntersectionObserver) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  function makeRiver(ctx) {
    const {canvas} = ctx;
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

    return draw;
  }

  // Sample six cubic curves once, keeping the running distance for smooth travel
  // through the tight loop. This avoids measuring the SVG path hundreds of times.
  function flightPath() {
    const points = [{x:1480, y:175, d:0}];
    function curve(x1,y1,x2,y2,x3,y3) {
      const start = points[points.length-1];
      for (let i=1; i<=40; i++) {
        const t=i/40, u=1-t;
        const x=u**3*start.x + 3*u*u*t*x1 + 3*u*t*t*x2 + t**3*x3;
        const y=u**3*start.y + 3*u*u*t*y1 + 3*u*t*t*y2 + t**3*y3;
        const prev=points[points.length-1];
        points.push({x, y, d:prev.d + Math.hypot(x-prev.x, y-prev.y)});
      }
    }
    curve(1538,128,1590,111,1651,125);
    curve(1712,139,1750,144,1786,106);
    curve(1810,79,1778,66,1752,77);
    curve(1716,91,1725,122,1770,128);
    curve(1828,136,1884,108,1949,88);
    curve(2031,59,2110,19,2186,-32);
    function at(distance) {
      if (distance <= 0) return points[0];
      const i = points.findIndex(p => p.d >= distance);
      if (i < 0) return points[points.length-1];
      const p = points[i-1], q = points[i];
      const f = (distance-p.d)/(q.d-p.d);
      return {x:p.x + (q.x-p.x)*f, y:p.y + (q.y-p.y)*f};
    }
    return {points, at};
  }

  function makeSky(ctx) {
    ctx.translate(-1000, 0);
    ctx.lineJoin = ctx.lineCap = 'round';
    const {sin, cos, PI} = Math;
    const clamp = x => Math.min(1, Math.max(0, x));
    const smooth = x => clamp(x)**2 * (3 - 2*clamp(x));

    // The sky is flat behind the original figures. Feather small patches over
    // those silhouettes only. The untouched picture doubles as the still version.
    const background = document.createElement('canvas');
    background.width = ctx.canvas.width;
    background.height = ctx.canvas.height;
    const base = background.getContext('2d');
    base.translate(-1000, 0);
    function patch(x, y, rx, ry, color) {
      base.save();
      base.translate(x, y);
      base.scale(rx, ry);
      const wash = base.createRadialGradient(0,0,.78,0,0,1);
      wash.addColorStop(0, color);
      wash.addColorStop(1, color + '00');
      base.fillStyle = wash;
      base.fillRect(-1, -1, 2, 2);
      base.restore();
    }
    patch(1167,117,47,41,'#bce5fd');
    patch(1167,148,25,35,'#bce5fd');
    patch(1266,143,34,17,'#bae4fc');
    patch(1306,112,34,20,'#bce6fc');
    patch(1642,180,29,18,'#bee7fc');
    patch(1986,64,115,66,'#bbe4fd');

    const track = flightPath();
    const skyBlue = base.createLinearGradient(1480,0,1940,0);
    skyBlue.addColorStop(0,'#bee6fd');
    skyBlue.addColorStop(1,'#bae4fd');
    base.strokeStyle = skyBlue;
    base.lineWidth = 13;
    base.beginPath();
    for (const p of track.points) if (p.d >= 4 && p.d <= 674) base.lineTo(p.x,p.y);
    base.stroke();

    function plane(time) {
      const age = (time + 8.9) % 14;
      const distance = 24*age + 454*sin(Math.min(1, age/7)*PI/2) + 42*Math.max(0, age-12)**2;
      const near = smooth((distance-470)/200);
      const bank = Math.exp(-(((distance-394)/88)**2));
      const p = track.at(distance);
      const a = track.at(distance-10), b = track.at(distance+10);
      const tilt = Math.atan2(b.y-a.y, b.x-a.x) + near*(.08*sin(time*2)-.1);
      const size = .3 + .18*smooth(distance/300) + .52*near;
      ctx.save();
      ctx.globalAlpha = smooth(age/.48) * smooth((14-age)/1.3);
      ctx.lineWidth = 2.8;
      ctx.strokeStyle = '#ffffffdf';
      ctx.setLineDash([8,8]);
      ctx.lineDashOffset = -time*12;
      ctx.beginPath();
      for (const point of track.points) {
        if (point.d > distance) break;
        ctx.lineTo(point.x, point.y);
      }
      ctx.lineTo(p.x,p.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.translate(p.x, p.y);
      ctx.rotate(tilt);
      ctx.scale(size, size*(1 - .44*bank + .07*sin(time*2)));
      ctx.lineWidth = 1;
      ctx.fillStyle = '#ecf6ff';
      ctx.strokeStyle = '#639dd389';
      ctx.fill(wing);
      ctx.stroke(wing);
      ctx.fillStyle = '#87c1f2';
      ctx.fill(fold);
      ctx.fillStyle = '#3d86db';
      ctx.fill(keel);
      ctx.fillStyle = '#fffcf4';
      ctx.fill(paper);
      ctx.stroke(paper);
      ctx.restore();
    }
    const wing = new Path2D('M-12 -43 L119 0 L10 -18 Z');
    const fold = new Path2D('M10 -18 L119 0 L-4 9 Z');
    const keel = new Path2D('M-4 9 L18 -6 L49 -1 Z');
    const paper = new Path2D('M18 -6 L119 0 L36 25 Z');

    function gull(time, offset) {
      const t = (time/17 + .32 - .12*offset) % 1;
      const beat = time*6.7 + 2.6*offset;
      // Short bouts of flapping alternate with gliding. The tips trail the wrists.
      const active = smooth(.5 + .9*sin(time*1.55 + offset));
      const wrist = -5 + active*7*sin(beat);
      const tip = -10 + active*(9*sin(beat-.65) + 5);
      const scale = (.62 + .54*sin(PI*t)) * (1-.11*offset);
      ctx.save();
      ctx.globalAlpha = smooth(t/.09)*smooth((1-t)/.13);
      ctx.translate(1150 + 486*t, 96 + 38*cos((t-.12)*4.6) + offset*14 + 6*sin(time*1.3+offset) - wrist*.32);
      ctx.rotate(.14*cos(PI*t*2) + .09*sin(time*.9+offset));
      ctx.scale(scale, scale);
      ctx.fillStyle = '#fffcf5';
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(0,1);
        ctx.quadraticCurveTo(8*side, wrist-4, 20*side, tip);
        ctx.quadraticCurveTo(10*side, wrist, 0,4);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.ellipse(0,1,6,2.2,-.12,0,2*PI);
      ctx.fill();
      ctx.restore();
    }

    const canopy = new Path2D('M0 -27 C-32 -27 -43 2 -25 18 Q-8 33 -7 38 H7 Q8 33 25 18 C43 2 32 -27 0 -27Z');
    const panels = new Path2D('M0 -27 Q-27 -23 -3 37 H1 Q-2 0 0 -27 M4 -27 Q34 -18 5 37 H2 Q20 -8 4 -27 M-5 -26 Q-41 -14 -7 35 Q-32 -11 -5 -26 M11 -24 Q47 -5 9 31 Q39 -8 11 -24');
    function balloon(time) {
      ctx.save();
      ctx.translate(1167 + 38*sin(time*.4), 117 - 19*sin(time*.79) + 5*sin(time*1.41));
      ctx.rotate(.055*sin(time*.91));
      const shade = ctx.createLinearGradient(-30,12,26,-15);
      shade.addColorStop(0, '#bc7753');
      shade.addColorStop(.42, '#ffebc3');
      shade.addColorStop(.78, '#fffcf0');
      shade.addColorStop(1, '#f6d5a7');
      ctx.fillStyle = shade;
      ctx.fill(canopy);
      ctx.strokeStyle = '#c96c32';
      ctx.lineWidth = 1.2;
      ctx.stroke(canopy);
      const silk = ctx.createLinearGradient(-29,0,30,-7);
      silk.addColorStop(0,'#bd5828');
      silk.addColorStop(.38,'#e66d30');
      silk.addColorStop(.76,'#ffac58');
      silk.addColorStop(1,'#e87731');
      ctx.fillStyle = silk;
      ctx.fill(panels);
      ctx.fillStyle = '#b46027';
      ctx.fillRect(-7,34,14,4);
      ctx.translate(0,37);
      ctx.rotate(.075*sin(time*.91-1));
      ctx.strokeStyle = '#96602e';
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(-7,0); ctx.lineTo(-5,9); ctx.lineTo(5,9); ctx.lineTo(7,0);
      ctx.stroke();
      ctx.fillStyle = '#b87a33';
      ctx.fillRect(-6.5,9,13,9);
      ctx.fillStyle = '#ffce72';
      ctx.fillRect(-2,10,6,6);
      ctx.fillRect(-7,8,14,2);
      ctx.restore();
    }

    function flag(time) {
      const wave = x => 173 + .19*x + 3.5*sin(.19*x - time*4)*x/34;
      ctx.fillStyle = '#945327';
      ctx.fillRect(1622,168,2,35);
      ctx.save();
      ctx.translate(1624,0);
      ctx.beginPath();
      for (let x=0; x<=34; x+=2) ctx.lineTo(x, wave(x));
      ctx.lineTo(26, wave(26)+5);
      for (let x=34; x>=0; x-=2) ctx.lineTo(x, wave(x)+13-x*.1);
      const fold = ctx.createLinearGradient(0,0,34,0);
      fold.addColorStop(0, '#ec7226');
      fold.addColorStop(.35+.22*sin(time*4), '#ffb340');
      fold.addColorStop(1, '#ef6520');
      ctx.fillStyle = fold;
      ctx.fill();
      ctx.strokeStyle = '#d96825';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }

    return time => {
      ctx.clearRect(1000, 0, ctx.canvas.width, ctx.canvas.height);
      ctx.drawImage(background, 1000, 0);
      gull(time, 1);
      gull(time, 0);
      balloon(time);
      plane(time);
      flag(time);
    };
  }

  const drawWater = makeRiver(water);
  const drawSky = makeSky(air);
  let visible = false, frame = 0, last = 0, elapsed = 0;
  function tick(now) {
    if (!last || now - last >= 16) {
      if (last) elapsed += Math.min(64, now - last) / 1000;
      drawWater(elapsed);
      drawSky(elapsed);
      last = now;
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    const running = visible && !document.hidden && !reduce.matches;
    sky.closest('.banner').classList.toggle('in-view', running);
    if (reduce.matches) {
      water.clearRect(1000, 300, water.canvas.width, water.canvas.height);
      air.clearRect(1000, 0, air.canvas.width, air.canvas.height);
    }
    else if (running && sky.naturalWidth) frame = requestAnimationFrame(tick);
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(sky);
  sky.addEventListener('load', sync);
  document.addEventListener('visibilitychange', sync);
  reduce.addEventListener('change', sync);
})();
