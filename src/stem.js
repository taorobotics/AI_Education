/* Original, edition-independent activities. Geometry is in a 480 × 270 diagram. */
(() => {
  'use strict';
  const ink='#142d46',blue='#285ec2',pale='#d7e7ff',teal='#107865',mint='#c4ecdd',
        red='#bd4b18',amber='#ffa65b',gold='#ffcc60',fine='#92aed0',white='#fff';
  const {sin,cos,PI,sqrt,abs,round,floor,ceil,hypot,atan2}=Math, rad=PI/180;
  const fixed=(n,d=1)=>+n.toFixed(d);
  const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const path=(d,fill='none',s='none',w=2)=>`<path d="${d}" fill="${fill}" stroke="${s}" stroke-width="${w}"/>`;
  const seg=(x,y,X,Y,c=ink,w=2,dash='')=>`<line x1="${x}" y1="${y}" x2="${X}" y2="${Y}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash||'none'}"/>`;
  const box=(x,y,w,h,fill,s='none',r=0,b=1.5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${s}" stroke-width="${b}"/>`;
  const oval=(x,y,rx,ry,fill,s='none',w=2)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${s}" stroke-width="${w}"/>`;
  const dot=(x,y,r,fill,s,w)=>oval(x,y,r,r,fill,s,w);
  const txt=(x,y,t,c=ink,n=18,a='middle')=>`<text x="${x}" y="${y}" fill="${c}" font-size="${n}" font-weight="600" text-anchor="${a}">${t}</text>`;
  const group=(x,y,body,rotation=0,scale=1)=>`<g transform="translate(${x} ${y}) rotate(${rotation}) scale(${scale})">${body}</g>`;
  const arrow=(x,y,X,Y,c=blue,w=3)=>seg(x,y,X,Y,c,w)+group(X,Y,path('M2 0L-10 -5 -8 0 -10 5Z',c),atan2(Y-y,X-x)/rad);
  const grid=(x,y,cols,rows,d)=>many(cols+1,i=>seg(x+i*d,y,x+i*d,y+rows*d,'#b9cee6',1))+many(rows+1,j=>seg(x,y+j*d,x+cols*d,y+j*d,'#b9cee6',1));
  const knob=(x,y)=>dot(x,y,17,'#f679281e')+dot(x,y,10,white,red,2.5)+dot(x,y,4,'#f97927');
  const ball=(x,y,r,fill)=>dot(x,y,r,fill,ink,1.3)+oval(x-r*.28,y-r*.38,.34*r,.19*r,'#ffffff99');
  const arc=(x,y,r,deg)=>path(`M${x} ${y}h${r}A${r} ${r} 0 0 0 ${x+r*cos(deg*rad)} ${y-r*sin(deg*rad)}Z`,'#ffcf8f',red,1.6);
  const sky=()=>box(0,0,480,270,'#e5f4fc')+path('M0 215Q130 125 274 208Q414 166 480 182V270H0Z','#b1dfd1')+path('M0 236Q195 188 480 225V270H0Z','#87c6ab');
  const sun=(x,y,r=27)=>group(x,y,many(12,i=>group(0,0,seg(r+6,0,r+14,0,'#dc8c18',3),i*30))+dot(0,0,r,gold,'#dc8c18'));
  const field=(label,min,max,start,unit='',step=1)=>({label,min,max,start,unit,step});
  const options=(label,list,start=0)=>({...field(label,0,list.length-1,start),list});
  const timed=(control,verb,ms)=>({...control,verb,ms});
  const scenes={};
  // The final tuple is a question, three choices, the correct index and the reasoning.
  function add(code,title,question,intro,prompt,explanation,[q,a,correct,why],controls,draw,drag){
    scenes[code]={title,question,intro,prompt,explanation,quiz:{question:q,answers:a.split('|'),correct,why},mount(el){return mount(el,scenes[code],controls,draw,drag)}};
  }
  const css=`
  .stem-root{color:#142d46;font:500 15px/1.45 "Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif;min-width:0;max-width:100%;font-variant-numeric:tabular-nums}
  .stem-root *{box-sizing:border-box}
  .stem-root .stem-art{display:block;width:100%;height:auto;aspect-ratio:16/9;background:radial-gradient(#dbe5f3 .8px, transparent 1px) 0 0/17px 17px,#f5f9fe;border-radius:10px;overflow:hidden;user-select:none;stroke-linecap:round;stroke-linejoin:round}
  .stem-root .stem-art.stem-drag{cursor:grab;touch-action:none}
  .stem-root .stem-art.stem-drag:active{cursor:grabbing}
  .stem-root .stem-read{display:flex;align-items:center;gap:5px;border-bottom:1px solid #dfe8f3;justify-content:space-between;min-height:46px;margin-bottom:5px}
  .stem-root .stem-value{font-weight:700;color:#204b8c;font-size:clamp(14px,2vw,17px)}
  .stem-root button{color:#214b80;background:#f6f9fe;border:1px solid #c5d6ec;border-radius:7px;cursor:pointer;font:inherit;padding:5px 7px;min-height:35px;touch-action:manipulation;white-space:nowrap}
  .stem-root button:hover{background:#e5efff}
  .stem-root button[aria-pressed=true]{background:#2d60be;color:#fff;border-color:#2d60be}
  .stem-root .stem-reset{border:0;background:none;color:#3f6289;font-size:13px;display:flex;align-items:center;gap:4px}
  .stem-root .stem-reset:hover{color:#163d8a}
  .stem-root :focus-visible{outline:3px solid #e17a29;outline-offset:2px}
  .stem-root .stem-row{display:flex;align-items:center;gap:10px;min-height:40px;margin-top:4px}
  .stem-root .stem-name{flex:none;font-weight:600;font-size:14px}
  .stem-root .stem-row input{min-width:38px;flex:1;width:0;accent-color:#3069ce;height:32px;cursor:pointer;touch-action:pan-y;margin:0}
  .stem-root .stem-row output{font-size:14px;color:#244d91;text-align:right;min-width:48px}
  .stem-root .stem-list{display:flex;flex:1;flex-wrap:wrap;gap:4px}
  .stem-root .stem-list button{padding:4px 6px;flex:1;line-height:1.25;font-size:14px}
  .stem-root .stem-row .stem-play{padding:4px 9px;font-size:14px;background:#285ec2;color:#fff;border-color:#285ec2}
  @media(prefers-reduced-motion:reduce){.stem-root .stem-play{display:none}}
  `;
  function mount(el,lesson,fields,draw,drag){
    if(!document.querySelector('style[data-stem]')){
      const sheet=document.createElement('style');sheet.dataset.stem='';sheet.textContent=css;document.head.append(sheet);
    }
    const root=document.createElement('div');root.className='stem-root';
    root.innerHTML=`<svg viewBox="0 0 480 270" class="stem-art${drag?' stem-drag':''}" role="img" aria-label="${lesson.title}"></svg>
      <div class="stem-read"><span class="stem-value" role="status"></span><button type="button" class="stem-reset" aria-label="复原插图"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2v5h5M2 7a6 6 0 1 1 1 5" stroke="currentColor" stroke-width="1.6" fill="none"/></svg>复原</button></div>`;
    const svg=root.querySelector('svg'),result=root.querySelector('.stem-value');
    let values=fields.map(field=>field.start),previous=[],active=null,frame=0,current=null;
    function pause(){
      if(!current)return;
      cancelAnimationFrame(frame);
      current.textContent=current.dataset.verb;
      result.setAttribute('role','status');
      current=null;
    }
    function play(i,button){
      const same=current===button;
      pause();
      if(same)return;
      const {min,max,step,ms}=fields[i];
      const from=values[i]>=max?min:values[i];
      const begin=performance.now();
      current=button;current.textContent='暂停';result.removeAttribute('role');
      const tick=now=>{
        if(!root.isConnected){pause();return}
        const v=Math.min(max,from+Math.max(0,now-begin)/ms*(max-min));
        const next=+((min+round((v-min)/step)*step).toFixed(4));
        if(next!==values[i]){values[i]=next;render()}
        if(v<max)frame=requestAnimationFrame(tick);
        else pause();
      };
      frame=requestAnimationFrame(tick);
    }
    const rows=fields.map(({label,min,max,step,list,verb},i)=>{
      const row=document.createElement('div');row.className='stem-row';
      row.innerHTML=`<span class="stem-name">${label}</span>`+(list?
        `<div class="stem-list" role="group" aria-label="${label}">${list.map(n=>`<button type="button">${n}</button>`).join('')}</div>`:
        `<input type="range" aria-label="${label}" min="${min}" max="${max}" step="${step}"><output></output>`);
      const slider=row.querySelector('input'),buttons=row.querySelectorAll('button');
      if(slider)slider.oninput=()=>{pause();values[i]=+slider.value;render()};
      buttons.forEach((btn,j)=>btn.onclick=()=>{pause();values[i]=j;render()});
      if(verb){
        const button=document.createElement('button');
        button.type='button';button.dataset.verb=verb;button.textContent=verb;
        button.className='stem-play';button.onclick=()=>play(i,button);
        row.append(button);
      }
      root.append(row);
      return {slider,buttons,output:row.querySelector('output')};
    });
    function render(){
      rows.forEach(({slider,buttons,output},i)=>{
        const v=values[i];
        if(slider){
          slider.value=v;output.textContent=v+fields[i].unit;
          slider.setAttribute('aria-valuetext',output.textContent);
        }else buttons.forEach((button,j)=>button.setAttribute('aria-pressed',String(v===j)));
      });
      const [figure,description]=draw(...values,previous);
      previous=values.slice();
      svg.innerHTML=figure;result.textContent=description;
      svg.setAttribute('aria-label',lesson.title+'。'+description);
    }
    if(drag){
      const move=e=>{
        if(active!==e.pointerId)return;
        const point=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
        const updates=drag(point.x,point.y,...values);
        if(!updates)return;
        const old=values.slice();
        updates.forEach((n,i)=>{
          const {min,max,step}=fields[i];
          if(Number.isFinite(n))values[i]=Math.max(min,Math.min(max,min+round((n-min)/step)*step));
        });
        if(values.some((value,i)=>value!==old[i]))render();
      };
      svg.onpointerdown=e=>{if(e.button!==0||active!==null)return;pause();active=e.pointerId;svg.setPointerCapture(active);move(e)};
      if(!drag.tapOnly)svg.onpointermove=move;
      svg.onpointerup=svg.onpointercancel=svg.onlostpointercapture=e=>{if(active===e.pointerId)active=null};
    }
    root.querySelector('.stem-reset').onclick=()=>{pause();previous=[];values=fields.map(f=>f.start);render()};
    el.replaceChildren(root);render();
    return ()=>{pause();root.remove()};
  }

  // 数学 · 数感与图形
  add('M1a','十颗珠子','一串珠子能分成几颗和几颗？','把隔片左边和右边的珠子合起来数一遍。','拖动橙色隔片，让左边刚好有 6 颗。','每向右移一格，左边多一颗，右边少一颗。两边合起来仍有十颗。',
    ['左边有 7 颗，右边还有几颗？','2 颗|3 颗|4 颗',1,'从 7 接着数，8、9、10，还要数 3 个。'],
    [field('左边',0,10,4,' 颗')],n=>{
      const x=40+40*n;
      return [box(13,65,454,129,'#e8ba7b','#97582f',19,3)+box(24,78,432,103,'#fffaf0','#97582f',10)+
        seg(25,130,455,130,'#9d765b',6)+many(10,i=>ball(60+40*i,130,17,i<n?'#6495fa':'#ffc065'))+
        box(x-4,72,8,118,'#e2682a',red,4)+knob(x,72)+txt(127,240,n+' 颗',blue,25)+txt(353,240,(10-n)+' 颗',red,25),
        n+' ＋ '+(10-n)+' ＝ 10'];
    },x=>[(x-40)/40]);

  add('M1b','十根扎成一捆','怎样一眼看出有多少根小棒？','每数出十根就用绳子扎成一捆，剩下的不满十根，单独摆。','把小棒从 29 根添到 30 根，盯住右边。','十个一可以换成一个十。数的个位写剩下的单根数，十位写整捆数。',
    ['4 捆和 2 根合起来是多少根？','24|42|6',1,'4 个十是 40，再加 2 个一就是 42。'],
    [field('小棒',1,99,36,' 根')],n=>{
      const b=floor(n/10),u=n%10;
      const sticks=(k,x,y)=>many(k,i=>box(x+5*i,y,4,44,'#fcb458','#a3571a',2,1));
      return [seg(270,20,270,248,fine,2,'5 6')+many(b,i=>group(34+i%3*80,30+floor(i/3)*59,sticks(10,0,0)+box(-2,16,52,12,blue,ink,3)))+
        many(u,i=>group(310+i%3*47,30+floor(i/3)*59,sticks(1,0,0),9))+txt(136,241,b+' 个十',blue,22)+txt(371,241,u+' 个一',red,22),
        10*b+' ＋ '+u+' ＝ '+n];
    });

  const flower=(x,y,c)=>group(x,y,many(6,i=>group(0,0,oval(0,-9,5,7,c,'#975524',1),i*60))+dot(0,0,6,'#fff7ca','#8c511f',1));
  add('M2a','排成行的花朵','不用一朵一朵数，怎样知道花朵总数？','每行的花一样多。几行就有几个相同的加数。','拖动花田右下角，把花摆成 4 行，每行 6 朵。','每行朵数乘行数，就是花朵总数。交换两个数，花田的形状会变，总数不变。',
    ['每行 5 朵，3 行共有几朵？','8 朵|10 朵|15 朵',2,'5 ＋ 5 ＋ 5 ＝ 15。'],
    [field('每行',1,9,6,' 朵'),field('行数',1,5,3,' 行')],(n,m)=>[
      box(48,22,384,222,'#deefe6','#9cbfae',17)+many(45,i=>dot(80+i%9*40,52+floor(i/9)*40,3,'#abc9b7'))+
      many(m,j=>many(n,i=>flower(80+40*i,52+40*j,j%2?gold:'#ff965d')))+knob(60+n*40,32+m*40),n+' × '+m+' ＝ '+n*m+'（朵）'
    ],(x,y)=>[(x-60)/40,(y-32)/40]);
  add('M2b','分一分小橘子','12 个橘子，要让每盘一样多，能怎么摆？','每次给每个盘子放一个，直到刚好分完。','先用 3 个盘子，再改成 4 个，看看每盘少几个。','总个数除以盘子数，就是每盘分到的个数。可以用乘法检查。',
    ['分给 6 个小伙伴，每人几个？','2 个|3 个|6 个',0,'6 个 2 恰好是 12。'],
    [options('盘子',['2 盘','3 盘','4 盘','6 盘'],1)],i=>{
      const n=[2,3,4,6][i],k=12/n,c=n===4?2:Math.min(3,n);
      return [many(n,j=>group(240+(j%c-(c-1)/2)*148,n>3?75+floor(j/c)*120:135,oval(0,6,66,52,'#abc7ed',blue)+oval(0,0,66,52,white,blue)+
        many(k,l=>group((l%3-(Math.min(k,3)-1)/2)*32,k>3?floor(l/3)*32-16:0,ball(0,0,14,'#ffad33')+oval(5,-13,6,3,teal),-10)))),`12 ÷ ${n} ＝ ${k}（个）`];
    });
  add('M3a','一块饼的几分之一','同样大的饼，哪一种分法能让你吃到更大的一份？','把一整块饼平均分成几份，其中的一份就是这块饼的几分之一。','换一种切法，比较深橙色那一块的大小。','同样大的饼，平均分的份数越多，每一份就越小。',
    ['同样大的饼，哪份最大？','1/8|1/4|1/6',1,'每次都只拿一份，分成 4 份时每份最大。'],
    [options('平分',['2 份','3 份','4 份','6 份','8 份'],2)],i=>{
      const n=[2,3,4,6,8][i],a=360/n;
      return [dot(172,137,116,'#eaf1fb',fine)+dot(172,134,103,'#f8da9d','#c97b37',4)+
        group(172,134,many(n,j=>group(0,0,path(`M0 0V-103A103 103 0 0 1 ${103*sin(a*rad)} ${-103*cos(a*rad)}Z`,j?'#ffde9c':'#ff9850','#aa5c2a',2)+
          group(0,0,oval(0,-75,3,7,'#fff3cc')+oval(7,-54,3,6,'#d99441'),a/2),j*a)))+
        txt(378,99,1,red,39)+seg(349,116,407,116,ink,3)+txt(378,160,n,ink,39)+txt(378,203,'这一份',red),`平均分成 ${n} 份，取 1 份`];
    });
  add('M3b','长方形里的方格','怎样用一把尺子算出长方形的面积？','每个小正方形的边长是 1 厘米，面积就是 1 平方厘米。','拖动右下角，把长方形变成两种面积都是 12 平方厘米的样子。','横着看每行的格数，竖着看行数。长方形的面积等于长乘宽。',
    ['长 6 厘米、宽 3 厘米，面积是多少？','9 平方厘米|12 平方厘米|18 平方厘米',2,'每行 6 格，3 行一共 18 格。'],
    [field('长',1,10,6,' cm'),field('宽',1,6,4,' cm')],(a,b)=>[
      box(80,42,a*32,b*32,pale)+grid(80,42,10,6,32)+box(80,42,a*32,b*32,'none',blue,0,2.5)+txt(80+16*a,30,a+' cm',blue)+txt(47,48+16*b,b+' cm',teal)+knob(80+32*a,42+32*b),`${a} × ${b} ＝ ${a*b}（平方厘米）`
    ],(x,y)=>[(x-80)/32,(y-42)/32]);

  add('M4a','转一转量角器','角的两条边张开多少，怎样量？','把中心对准顶点，一条边和 0° 刻度线重合。看另一条边对着哪个刻度。','沿半圆拖动橙点，分别量出 45°、90° 和 135°。','角的大小取决于两条边张开的程度，和画出的边有多长无关。',
    ['从 0° 转到 120°，得到什么角？','锐角|直角|钝角',2,'120° 大于 90°，小于 180°。'],
    [field('角度',5,180,55,'°',5)],a=>[
      path('M40 230A200 200 0 0 1 440 230Z','#e0edfc',blue)+many(37,i=>group(240,230,seg(i%6?189:179,0,200,0,blue,i%6?1.4:3),-5*i))+
      arc(240,230,70,a)+seg(240,230,453,230,ink,3)+group(240,230,seg(0,0,205,0,red,3)+knob(205,0),-a)+dot(240,230,5,ink)+
      '<g stroke="#e0edfc" stroke-width="5" paint-order="stroke">'+many(7,i=>txt(240+156*cos(i*PI/6),236-156*sin(i*PI/6)+(i%6?0:20),i*30,ink,17))+'</g>',
      a+'° · '+(a<90?'锐角':a===90?'直角':a<180?'钝角':'平角')
    ],(x,y)=>[atan2(Math.max(0,230-y),x-240)/rad]);
  add('M4b','小数的方格纸','0.3 和 0.30 表示的大小相同吗？','把大正方形平均分成 100 格。每格是 0.01，一整行是 0.1。','在方格里点一下，涂到第 3 行最后一格，再多涂 1 格。','10 个百分之一合起来是一个十分之一。涂满 30 格就是 0.30，也就是 0.3。',
    ['0.45 对应多少格？','45 格|4 格|54 格',0,'4 个十分之一占 40 格，再加 5 个百分之一。'],
    [field('涂色',0,100,36,' 格')],n=>[
      box(48,25,220,220,white)+box(48,25,220,22*floor(n/10),pale)+box(48,25+22*floor(n/10),n%10*22,22,'#ffd09a')+
      grid(48,25,10,10,22)+box(48,25,220,220,'none',blue)+txt(370,116,(n/100).toFixed(2),blue,40)+txt(370,163,n+' / 100',red,24),
      n+' 个 0.01 ＝ '+(n/100).toFixed(2)
    ],(x,y)=>[10*Math.min(9,Math.max(0,floor((y-25)/22)))+Math.min(10,Math.max(0,ceil((x-48)/22)))]);
  add('M5a','把斜边剪下来','平行四边形能变成长方形吗？','沿一条高把左边的三角形剪下，平移到右边。整个过程没有添上或去掉任何一块。','向右拖橙色三角形，直到它和右边的斜边贴合。','拼成长方形后，长等于原来的底，宽等于原来的高。平行四边形的面积等于底乘高。',
    ['底是 8 cm，高是 5 cm，面积是多少？','13 cm²|40 cm²|20 cm²',1,'底和高对应拼成的长方形的长与宽。'],
    [timed(field('平移',0,100,0,'%'),'剪拼',1800)],t=>[
      path('M64 210L144 70H368L288 210Z','none',fine)+seg(144,70,144,210,blue,2,'4 4')+path('M144 70H368L288 210H144Z',pale,blue)+
      path('M144 198h12v12','none',blue)+seg(40,70,40,210,blue)+txt(40,53,'高 5',blue)+seg(64,229,288,229,ink)+txt(176,254,'底 8')+
      group(t*2.24,0,path('M64 210L144 70V210Z','#ffcd8b',red)+knob(117,167)),t===100?'拼好了！8 × 5 ＝ 40':'底 8 · 高 5 · 面积 40'
    ],x=>[(x-117)/2.24]);
  const cube=(x,y,c)=>group(x,y,path('M0 0l24 -12 24 12 -24 12Z',c,ink,1.2)+path('M0 0l24 12v26L0 26Z','#7aa9f2',ink,1.2)+path('M24 12L48 0V26L24 38Z','#527ec0',ink,1.2));
  add('M5b','一层有多少个方块','看不见的方块也算在体积里吗？','用棱长 1 厘米的正方体紧密地摆成长方体。每层摆 3 排。','从一层开始，增加层数。想一想，藏在里面的方块有多少？','每层的方块数等于长乘宽，再乘层数，就得到长方体的体积。',
    ['每层有 12 块，4 层共有几块？','16 块|36 块|48 块',2,'每层都是 12 块，4 层就是 12 × 4。'],
    [field('每排',2,6,5,' 块'),field('层数',1,5,3,' 层')],(a,b)=>[
      many(b,k=>many(3,j=>many(a,i=>cube(194-12*(a-5)+(i-j)*24,128+(i+j)*12-k*26-6*(a-5),k===b-1?'#ffda94':pale)))),
      a+' × 3 × '+b+' ＝ '+(a*3*b)+'（cm³）'
    ]);
  add('M6a','滚一圈有多远','车轮转过一整圈，前进了几个直径？','圆沿直线滚动时，如果没有打滑，轮缘走过的弧长就等于前进的距离。','拖轮子到终点。比较地上的蓝色线段和下方的直径刻度。','一圈的长度是圆的周长，它约等于直径的 3.14 倍。这个比值叫圆周率，记作 π。',
    ['直径扩大 2 倍，周长怎样变？','扩大 2 倍|扩大 4 倍|不变',0,'周长 C ＝ πd，直径乘 2，周长也乘 2。'],
    [timed(field('转过',0,360,115,'°'),'滚动',3200)],a=>{
      const x=77+52*a*rad;
      return [seg(26,174,454,174,ink,3)+seg(77,174,x,174,blue,6)+many(4,i=>seg(77+104*i,187,77+104*i,201,ink)+txt(77+104*i,225,i+'d',blue))+
        group(x,122,dot(0,0,52,white,ink,5)+many(8,i=>group(0,0,seg(0,0,0,50,blue,2),45*i))+dot(0,0,7,ink)+dot(0,52,8,amber,red),a)+
        txt(240,40,'直径为 d 的车轮',ink,19),`前进约 ${(a*rad/2).toFixed(2)} 个直径`];
    },x=>[(x-77)/52/rad]);
  add('M6b','圆锥和圆柱','一个圆柱能装下几满锥水？','左边是装水的圆锥形杯，右边是圆柱形杯。两个杯子底面一样大，高也相同。','每次倒入一满锥水，观察右边水面到了哪条刻度。','同底等高的圆锥体积是圆柱体积的三分之一。改变底或高，这个比较条件就变了。',
    ['同底等高的圆柱体积是 90 cm³，圆锥呢？','45 cm³|30 cm³|270 cm³',1,'把 90 平均分成 3 份，每份是 30。'],
    [options('倒入',['0 杯','1 杯','2 杯','3 杯'],1)],n=>[
      path('M50 52L126 217L202 52Z','#78bfee',blue)+oval(126,52,76,18,'#afe6fb',blue)+seg(126,52,126,217,blue,1.5,'4 5')+
      arrow(218,128,254,128,red)+oval(347,217,76,18,pale,blue)+box(271,52,152,165,'#d9f1fd88')+
      (n?box(271,217-55*n,152,55*n,'#7fc2f2')+oval(347,217,76,18,'#7fc2f2',blue)+oval(347,217-55*n,76,18,'#bceaff',blue):'')+
      seg(271,52,271,217,blue)+seg(423,52,423,217,blue)+oval(347,52,76,18,'none',blue)+many(3,i=>seg(405,162-55*i,430,162-55*i,ink)+txt(447,169-55*i,i+1)),
      '已装入圆柱容积的 '+n+'/3'
    ]);
  add('M7a','数轴上的两次行走','先向左走，再向右走，最后会停在哪里？','规定向右为正、向左为负。第一个数决定出发后的第一段路，第二个数决定接着往哪里走。','拖动橙色终点，使两次行走后恰好回到原点。','两个数互为相反数时，方向相反而距离相等，它们的和是 0。',
    ['从 −3 出发，向右走 5 格，到哪里？','−8|−2|2',2,'先走 3 格到 0，再走 2 格到 2。'],
    [field('第一段',-5,5,-3),field('第二段',-5,5,5)],(a,b)=>{
      const x=240+21*a,y=x+21*b;
      return [arrow(14,182,469,182,ink,2)+many(21,i=>seg(30+21*i,173,30+21*i,187,ink)+(!(i%2)?txt(30+21*i,211,i-10,ink,15):''))+
        seg(x,80,x,182,fine,1.5,'5 5')+seg(y,136,y,182,red,1.5,'5 5')+(a?arrow(240,80,x,80,blue,4):dot(x,80,5,blue))+
        (b?arrow(x,136,y,136,red,4):'')+knob(y,136)+txt((x+240)/2,61,a,blue,22)+txt((y+x)/2,118,b,red,22)+dot(y,182,6,red),
        a+' ＋ '+(b<0?'('+b+')':b)+' ＝ '+(a+b)];
    },(x,y,a)=>[a,(x-240)/21-a]);
  add('M7b','坐标里的平移','一艘小船向右再向上移动，船上每个点会怎样变？','在平面直角坐标系里，水平平移改变横坐标，竖直平移改变纵坐标。','拖动桅杆下方的橙点，看船的大小和朝向有没有变化。','从起点 (2, 1) 出发，向右移 a 格、向上移 b 格，新坐标为 (2＋a, 1＋b)。',
    ['点 (2, 1) 向右 3 格、向上 2 格后在哪？','(5, 3)|(3, 5)|(5, 1)',0,'横坐标加 3，纵坐标加 2。'],
    [field('向右',0,8,5,' 格'),field('向上',0,4,3,' 格')],(a,b)=>{
      const x=120+30*a,y=200-30*b;
      const boat=(x,y,c)=>group(x,y,path('M-36 0H36L20 17H-20Z',c,ink)+path('M0 -45L28 -7H0Z',gold,ink)+seg(0,-49,0,0,ink,3));
      return [grid(60,20,12,7,30)+arrow(60,230,444,230,ink,2)+arrow(60,230,60,9,ink,2)+txt(39,28,'y')+txt(455,236,'x')+txt(44,250,'O')+
        '<g opacity=".32">'+boat(120,200,blue)+'</g>'+seg(120,200,x,200,red,2,'5 4')+seg(x,200,x,y,red,2,'5 4')+boat(x,y,'#72afea')+knob(x,y)+txt(x,255,a+2,blue)+txt(38,y+5,b+1,blue),
        `(2, 1) → (${2+a}, ${1+b})`];
    },(x,y)=>[(x-120)/30,(200-y)/30]);
  add('M8a','等腰三角形的两侧','改变顶角，两边的底角还会相等吗？','固定底边，让顶点只沿底边的垂直平分线移动。此时两条腰始终相等。','上下拖动顶点 A，观察两只底角和中间虚线。','沿虚线对折，两个半三角形完全重合。因此两个底角相等，顶角平分线也是底边上的高和中线。',
    ['顶角为 40° 时，一个底角多大？','40°|70°|140°',1,'剩下 140°，由两个相等的底角平分。'],
    [field('高',40,170,137)],h=>{
      const a=atan2(h,140)/rad;
      return [path('M100 215L240 '+(215-h)+'L380 215Z',pale,blue,3)+seg(240,30,240,228,teal,2,'4 5')+path('M240 202h13v13','none',teal)+
        arc(100,215,46,a)+'<g transform="translate(480 0) scale(-1 1)">'+arc(100,215,46,a)+'</g>'+knob(240,215-h)+txt(240,194-h,'A')+
        txt(99,246,fixed(a)+'°',red)+txt(381,246,fixed(a)+'°',red),`顶角约 ${fixed(180-2*a)}° · 底角约 ${fixed(a)}°`];
    },(x,y)=>[215-y]);
  const axes=()=>grid(40,15,20,12,20)+arrow(30,135,453,135,ink,2)+arrow(240,257,240,7,ink,2)+txt(463,141,'x')+txt(222,22,'y')+txt(226,155,'O',ink,15)+txt(340,154,'5',ink,15)+txt(224,40,'5',ink,15);
  const curve=f=>path(many(201,i=>(i?'L':'M')+(40+i*2)+' '+(135-20*f(i/10-10))),'none',blue,3.5);
  const plus=a=>a===0?'':a<0?' − '+abs(a):' ＋ '+a;
  add('M8b','一次函数的斜率','直线向右上升还是下降，谁说了算？','在 y = kx + b 中，k 决定直线的倾斜情况，b 决定它与 y 轴的交点。','换一个 k，再拖动纵轴上的点。观察横坐标每增加 1 时，纵坐标的变化。','k 为正，直线从左往右上升。k 为负，直线从左往右下降。只改变 b 时，直线平行移动。',
    ['哪一条直线向右下降？','y = 2x|y = x − 3|y = −2x + 3',2,'直线下降看的是 x 前面系数的符号。'],
    [options('斜率 k',['−2','−1','1','2'],2),field('截距 b',-3,3,1)],(i,b)=>{
      const k=[-2,-1,1,2][i],y=135-b*20;
      return [axes()+curve(x=>k*x+b)+seg(240,y,260,y,red,2)+seg(260,y,260,y-k*20,red,2)+knob(240,y)+dot(260,y-k*20,5,red),
        'y = '+['−2','−','','2'][i]+'x'+plus(b)+'　Δy = '+k];
    },(x,y,i)=>[i,(135-y)/20]);
  add('M9a','抛物线的顶点','怎样让抛物线的最低点落在指定位置？','观察 y = (x − h)² + k。平方项最小为 0，此时横坐标正好等于 h。','拖动橙点越过纵轴，留意括号里的符号。','顶点是 (h, k)，对称轴是直线 x = h。改变 h 或 k 只会平移这条抛物线。',
    ['y = (x + 2)² − 3 的顶点在哪？','(−2, −3)|(2, −3)|(−2, 3)',0,'当 x 为 −2 时平方项为零，函数值最小，为 −3。'],
    [field('横坐标 h',-6,6,-3),field('纵坐标 k',-5,3,-2)],(h,k)=>[
      axes()+seg(240+20*h,10,240+20*h,255,red,2,'5 5')+curve(x=>(x-h)**2+k)+knob(240+20*h,135-20*k),
      'y = '+(h?'(x'+plus(-h)+')':'x')+'²'+plus(k)
    ],(x,y)=>[(x-240)/20,(135-y)/20]);
  add('M9b','坡道的倾斜程度','坡道升高同样的高度，水平距离越长会越陡吗？','把坡道看成直角三角形的斜边。坡角的正切值等于竖直高度与水平距离的比。','拖动坡道顶端，保持高度不变，试着把水平距离扩大到两倍。','水平距离加倍而高度不变，坡角的正切值减半。坡角本身通常不会减半。',
    ['升高 3 m，水平走了 4 m，tan α 是多少？','3/5|3/4|4/3',1,'正切值取对边与邻边的比，斜边不参与。'],
    [field('水平距离',4,12,9,' m'),field('高度',1,6,4,' m')],(a,b)=>{
      const x=70+26*a,y=218-26*b;
      return [path('M70 218H'+x+'V'+y+'Z',pale,blue)+seg(70,218,x,y,ink,5)+path('M'+(x-14)+' 218v-14h14','none',blue)+
        arc(70,218,54,atan2(b,a)/rad)+knob(x,y)+txt(x+34,(218+y)/2+6,b+' m',red)+txt((70+x)/2,249,a+' m',blue)+txt(52,209,'α',red,23),
        `tan α = ${b}/${a}　α ≈ ${fixed(atan2(b,a)/rad)}°`];
    },(x,y)=>[(x-70)/26,(218-y)/26]);


  // 物理与化学 · 定量模型
  add('P8a','声音的往返','隔着山谷喊一声，回声走了多远？','声音从人所在处传到峭壁，再沿原路传回。用 340 m/s 作为空气中声速的近似值。','拖动时间，追踪橙色声波。把距离改成 170 m，看看几秒能回来。','从发声到听见回声，声音往返一次，路程是到峭壁距离的两倍。用声速乘往返时间，再除以 2 就得到距离。',
    ['发声后 2 s 听到回声，峭壁约有多远？','170 m|340 m|680 m',1,'340 × 2 ÷ 2 ＝ 340 m。'],
    [field('距离',85,340,255,' m',85),timed(field('往返进度',0,100,0,'%'),'发声',3200)],(d,p)=>{
      const end=80+d,x=80+d*(1-abs(1-p/50)),out=p<=50;
      return [sky()+path(`M${end} 219V42L${end+25} 12 480 23V231Z`,'#7a92a6',ink)+many(3,i=>seg(end+4,75+i*48,end+35,60+i*48,'#aec6cc',4))+
        dot(60,117,13,'#f7bc8d',ink)+path('M60 132V174L45 207M60 174L73 207M60 136L80 126M61 139L77 112','none',ink,6)+
        arrow(83,101,end-4,101,blue)+arrow(end-4,146,83,146,teal)+txt((end+80)/2,78,d+' m')+
        group(x,out?101:146,many(3,i=>path('M'+(i*6-6)+' -19q13 19 0 38','none',red,3)),out?0:180)+
        txt(240,250,p===100?'回到原处':p===50?'到达峭壁':out?'传向峭壁':'返回途中',ink),`经过 ${fixed(2*d*p/34000,3)} s · 路程 ${fixed(2*d*p/100)} m`];
    });
  add('P8b','让杠杆平衡','轻一点的砝码，有没有办法托住更重的砝码？','支点左边 2 格处挂 3 N 的砝码。右边的砝码可以移动。假设杠杆自重不影响平衡，各格等长。','拖动右侧挂点，找到使杠杆水平平衡的位置。试试更换砝码。','杠杆水平平衡时，两边的力与力臂的乘积相等。图中倾斜只表示转动趋势。',
    ['左边 3 N 挂在第 2 格，右边 2 N 要挂在哪？','第 1 格|第 2 格|第 3 格',2,'3 × 2 ＝ 2 × 3，两边对支点的转动效果相抵。'],
    [field('右侧位置',1,6,4,' 格'),options('右侧重力',['1 N','2 N','3 N'],1)],(pos,i)=>{
      const r=pos*(i+1),ang=Math.sign(r-6)*9;
      const weight=(x,n,c)=>group(x,0,seg(0,0,0,44,ink)+box(-22,38,44,15*n+17,c,ink,5)+txt(0,52+n*7.5,n+' N',ink,16),-ang);
      return [seg(26,104,454,104,fine,2,'4 5')+path('M240 103L207 212H273Z','#b9cbe0',ink)+box(192,210,96,12,ink,ink,3)+
        group(240,104,box(-215,-10,430,20,'#ffd89f',ink,6)+many(13,j=>dot((j-6)*32,0,4,ink))+weight(-64,3,'#8db7f6')+weight(pos*32,i+1,'#ffc16f')+knob(pos*32,0)+dot(0,0,8,white,ink),ang)+
        txt(240,35,r===6?'恰好平衡':r<6?'左侧下沉':'右侧下沉',r===6?teal:blue,21),`3 × 2  ${r===6?'＝':r>6?'＜':'＞'}  ${i+1} × ${pos}`];
    },(x,y,n,i)=>[(x-240)/32,i]);
  add('P9a','电流表的指针','电压不变时，把电阻加倍，电流怎样变化？','理想电路中只有一只定值电阻和电流表。忽略电源内阻，在温度不变时比较几只不同阻值的电阻。','保持电压 6 V，把 10 Ω 电阻换成 20 Ω，观察电流表示数。','对这类导体，电流等于电阻两端的电压除以电阻。电压相同时，电阻越大，电流越小。',
    ['电压 6 V，电阻 15 Ω，电流是多少？','0.4 A|2.5 A|90 A',0,'I = U/R = 6 ÷ 15 = 0.4 A。'],
    [field('电压',0,12,6,' V'),options('电阻',['10 Ω','15 Ω','20 Ω','30 Ω'])],(u,i)=>{
      const r=[10,15,20,30][i],a=u/r;
      return [path('M226 218H60V125H420V218H254','none',ink,3)+seg(226,196,226,240,ink,4)+seg(254,207,254,229,ink,6)+txt(206,209,'＋',red)+txt(273,209,'−')+
        txt(240,257,u+' V',blue)+box(313,110,74,30,'#ffdb9d',ink,3)+txt(350,92,r+' Ω',red)+box(101,26,183,144,'#f8f4eb',ink,16,3)+
        path('M120 113A78 78 0 0 1 265 113','none',fine,2)+many(13,j=>group(192.5,142,seg(0,-69,0,-78,ink,j%3?1.3:3),-68+136*j/12))+
        txt(120,136,'0',ink,15)+txt(261,136,'1.2',ink,15)+txt(192,111,'A',blue,18)+group(192,142,seg(0,0,0,-68,red,3)+dot(0,0,6,ink),-68+136*a/1.2),`I = ${u} ÷ ${r} = ${fixed(a,2)} A`];
    });
  add('P9b','电能表上的一度电','同样开一小时，用电量一定一样吗？','让设备以恒定功率工作。功率用千瓦、时间用小时，两者相乘就得到以千瓦时为单位的用电量。','分别选择 500 W 和 1000 W，试一试多久能用掉一度电。','1 千瓦时就是一度电。功率加倍时，消耗同样多电能只需要一半时间。',
    ['500 W 连续工作 4 小时，用了几度电？','1 度|2 度|4 度',1,'0.5 kW × 4 h = 2 kW·h。'],
    [options('功率',['250 W','500 W','1000 W','2000 W'],1),field('时间',0,4,2,' h',0.5)],(i,h)=>{
      const p=[.25,.5,1,2][i],e=p*h;
      return [box(66,32,348,196,pale,ink,14)+box(96,54,288,74,ink,blue,6)+txt(240,103,e.toFixed(3)+' kW·h',white,32)+
        many(8,j=>box(97+36*j,158,32,36,white,fine,3)+box(97+36*j,158,32*Math.min(1,Math.max(0,e-j)),36,blue,'none',3))+
        txt(240,254,'每一格表示一度电',ink,17),p+' kW × '+h+' h ＝ '+e+' 度'];
    });
  const water=(x,y)=>group(x,y,seg(-21,18,0,0,ink,7)+seg(0,0,21,18,ink,7)+ball(0,0,19,'#ff855c')+txt(0,6,'O',ink,15)+many(2,i=>ball(i?22:-22,18,13,white)+txt(i?22:-22,23,'H',ink,14)));
  add('C9a','水分子里的原子','水分子变多时，其中氢、氧原子个数的比会变吗？','每个水分子含两个氢原子和一个氧原子。化学式 H₂O 中的小数字 2 写在 H 的右下角。图为球棍示意。','改变分子个数，数一数白球与橙球。','水分子个数变化时，氢、氧原子个数之比始终是 2∶1。原子个数比不能直接当作质量比。',
    ['5 个水分子共有几个原子？','5 个|10 个|15 个',2,'每个水分子有 3 个原子，5 × 3 ＝ 15。'],
    [field('水分子',1,8,5,' 个')],n=>[
      many(n,i=>water(240+95*(i%4-(Math.min(4,n-4*floor(i/4))-1)/2),n<=4?105:63+87*floor(i/4)))+
      txt(145,238,'氢原子 × '+n*2,blue,21)+txt(335,238,'氧原子 × '+n,red,21),`${n} H₂O · 共 ${3*n} 个原子`
    ]);
  add('C9b','稀释一杯盐水','不增减盐，只往盐水里加水，什么量保持不变？','一杯 100 g 的盐水含 10 g 食盐。溶质质量分数等于溶质质量除以溶液质量，再乘 100%。','加入 100 g 水，对比稀释前后的溶质质量分数。','加水后食盐质量不变，溶液总质量增大，溶质质量分数减小。图中小点只用于表示相同的盐量。',
    ['加水到溶液总质量为 200 g，食盐占多少？','5%|10%|20%',0,'10 ÷ 200 × 100% = 5%。'],
    [field('加水',0,200,100,' g',10)],n=>{
      const cup=(x,v)=>group(x,216,box(-66,-v*.58,132,v*.58,'#a8daf7')+seg(-66,-v*.58,66,-v*.58,blue)+
        many(10,i=>dot(-50+(i*47)%105,-(i+.5)*.058*v,4,blue))+path('M-66 -188V0H66V-188','none',ink,3)+txt(0,31,v+' g'));
      return [cup(121,100)+arrow(208,128,274,128,teal)+cup(360,100+n),`食盐 10 g · 质量分数约 ${fixed(1000/(100+n),2)}%`];
    });
  // 生物学 · 结构、功能与遗传
  add('B7a','走进植物细胞','成熟植物细胞里，哪一部分占了很大的空间？','这是一幅植物叶肉细胞的简图。靠外是细胞壁和细胞膜，细胞内部有液泡、细胞核与叶绿体等结构。','选择下方的名称，在图中找出相应结构。','细胞壁支持、保护细胞，细胞核含有遗传物质，液泡中有细胞液，叶绿体是绿色植物进行光合作用的主要场所。',
    ['细胞液主要存在于哪里？','细胞壁|液泡|细胞核',1,'成熟植物细胞的大液泡中含有细胞液。'],
    [options('观察',['细胞壁','细胞核','液泡','叶绿体'],2)],i=>{
      const colors=j=>j===i?red:teal;
      const selected=['细胞壁','细胞核','液泡','叶绿体'][i];
      const target=[[49,179],[122,156],[277,171],[368,194]][i];
      return [group(24,-5,box(49,21,382,224,mint,colors(0),43,9)+box(59,31,362,204,'#f9fad7',teal,35,2)+
        path('M174 72Q234 50 339 80C405 99 370 199 279 198Q135 205 174 72Z','#aee4f9',colors(2),i===2?5:2)+
        dot(122,148,33,'#d4b7ea',i===1?red:'#643e8b',i===1?5:2)+dot(119,147,13,'#9364bd')+
        [[112,76],[185,52],[263,48],[366,61],[394,135],[374,196],[139,209],[241,216]].map(([x,y],j)=>group(x,y,oval(0,0,21,10,'#85cd70',colors(3),i===3?4:2)+many(4,a=>seg(-12+a*8,-5,-12+a*8,5,teal,2)),j*34%90-32)).join('')+
        arrow(target[0],259,target[0],target[1],red,3)+
        txt(target[0]+16,275,selected,red,22),0,.9),['最外侧的支持层','储存遗传信息','内含细胞液','含有叶绿素'][i]];
    });
  add('B7b','呼吸时的膈','吸气时，膈顶向上还是向下移动？','肺位于胸腔内。吸气时膈肌收缩，膈顶下降，胸腔容积扩大。图中只突出膈的作用。','拖动橙点改变膈顶高度，比较两个方向的气流。','平静呼气时，膈肌舒张，膈顶上升，胸腔容积缩小，空气从肺中排出。',
    ['平静吸气时，膈顶怎样移动？','上升|不变|下降',2,'膈肌收缩使膈顶下降，胸腔容积扩大。'],
    [field('膈顶下降',0,100,65,'%')],(p,previous)=>{
      const h=154+.54*p;
      const inhale=previous[0]===undefined||p>previous[0];
      const lung=path(`M-13 105Q-38 33 -71 84Q-118 139 -99 ${h+2}Q-65 ${h-13} -15 ${h-10}Z`,'#ffc2b0','#b34641',2.5)+path('M0 83L-54 123M-36 109L-62 104M-40 113L-42 137','none','#b34641',5);
      return [path('M117 235Q83 47 211 48H269Q397 47 363 235','#ecf1f7',fine)+seg(240,26,240,87,'#be8574',16)+
        group(240,0,lung+'<g transform="scale(-1 1)">'+lung+'</g>')+path(`M111 231Q240 ${2*h-231} 369 231`,'none',blue,7)+
        knob(240,h)+txt(240,255,'膈',blue,22)+(inhale?arrow(209,18,209,58,teal)+txt(165,27,'吸气',teal):arrow(271,58,271,18,red)+txt(315,27,'呼气',red)),
        p<50?'膈顶较高 · 肺容积较小':'膈顶较低 · 肺容积较大'];
    },(x,y)=>[(y-154)/.54]);
  add('B8a','肘关节弯起来','前臂抬起时，哪一侧的肌肉变短？','屈肘时，肱二头肌主要负责收缩牵拉前臂。伸肘时，肱三头肌起主要作用。图示简化了肌肉和骨的形状。','拖动手腕的橙点，比较弯曲前后的红色肌肉。','肌肉收缩能牵拉骨。屈肘和伸肘需要不同肌肉协调配合。',
    ['屈肘时主要收缩的是哪块肌肉？','肱二头肌|肱三头肌|两者都不动',0,'肱二头肌收缩，通过肌腱牵拉前臂。'],
    [field('屈肘',0,115,72,'°')],a=>{
      const p=a/115,ex=225,ey=191,x=ex+155*cos((25-a)*rad),y=ey+155*sin((25-a)*rad);
      const bone=(x,y,X,Y)=>seg(x,y,X,Y,ink,21)+seg(x,y,X,Y,'#fff0ca',17)+dot(x,y,13,'#fff0ca',ink)+dot(X,Y,13,'#fff0ca',ink);
      return [bone(93,129,ex,ey)+bone(ex,ey,x,y)+path(`M96 120Q${180+p*19} ${101-p*55} ${ex+(x-ex)*.24} ${ey+(y-ey)*.24}Q175 157 96 120Z`,'#f68a79','#ac4536')+
        path('M82 135Q95 208 220 200Q126 166 82 135Z','#91b9ef',blue)+txt(95,228,'肱三头肌',blue)+txt(126,49,'肱二头肌',red)+seg(135,60,161,125,red,1.5,'3 4')+knob(x,y),
        '屈肘角度 '+a+'° · 红色为肱二头肌'];
    },(x,y)=>[25-atan2(y-191,x-225)/rad]);
  add('B8b','豌豆的高与矮','两株高茎豌豆的后代可能出现矮茎吗？','在这个单基因模型中，D 表示高茎显性基因，d 表示矮茎隐性基因。子代从两个亲本各得到一个基因。','固定一个亲本为 Dd，更换另一个亲本，查看四种等可能组合。','只有 dd 表现为矮茎。表格给出的是概率，实际少量子代中各种性状的数量可能有差异。',
    ['Dd 和 Dd 的后代出现 dd 的概率是多少？','1/2|1/4|3/4',1,'两个亲本各有一半机会传递 d，两者同时发生的概率是 1/4。'],
    [options('另一亲本',['DD','Dd','dd'],1)],i=>{
      const allele=['DD','Dd','dd'][i];
      return [many(2,j=>txt(213+103*j,41,allele[j],blue,23)+txt(126,104+94*j,'Dd'[j],blue,23))+
        many(4,j=>{
          const gt=[allele[j%2],'Dd'[floor(j/2)]].sort().join(''),low=gt==='dd';
          return group(164+j%2*103,51+floor(j/2)*94,box(0,0,98,89,low?'#ffdfb6':mint,low?red:teal,8)+txt(49,36,gt,ink,25)+txt(49,66,low?'矮茎':'高茎',low?red:teal));
        }),`Dd × ${allele} · 矮茎概率 ${25*i}%`];
    });


  // 小学科学 · 从身边的观察出发
  const leaf=(x,y,w,h,c,i)=>group(x,y,
    path(`M0 ${-h}Q${w*2} 0 0 ${h}Q${-w*2} 0 0 ${-h}Z`,c,'#226443',2.5)+seg(0,-h*.9,0,h+25,'#215b40',3)+
    many(5,j=>many(2,k=>seg(0,(j-2)*h*.3+12,(k?1:-1)*w*(.83-.115*abs(j-2)),(j-2)*h*.3-9,'#478455',1.8))),i);
  add('S1a','叶子的样子','两片绿色的叶子，哪里长得不一样？','看一片叶子，可以先看它的外形，再找一找中间那条长长的叶脉。','换一片叶子，看看右边的叶片比左边更宽还是更窄。','叶片有的细长，有的宽大。叶脉在叶片上分出许多小枝。',
    ['想比较两片叶子的宽窄，应该看哪里？','叶片|树根|树皮',0,'比较两片叶子最宽的地方。'],
    [options('右边',['窄叶','宽叶','短叶'],1)],i=>[
      leaf(120,118,47,93,'#aed583',-17)+leaf(352,118,[19,76,46][i],[100,93,59][i],'#8ccd93',17)+
      arrow(50,128,102,124,ink,2)+txt(40,117,'叶脉',ink,17)+txt(240,250,'观察叶形',teal,19),
      ['右边更细长','右边更宽','右边更短'][i]
    ]);
  add('S1b','什么在水面上','把木块和铁块放进水里，会看到什么？','把三种实心小物体轻轻放进水里。看看它最后停在哪里。','点一点物体名称，看看哪些浮在水面，哪些落到底部。','图里的干松木块和软木塞浮起来，实心铁块沉下去。不同材料制成的物体，在水中的表现会不同。',
    ['图中哪一个沉到底了？','干松木块|实心铁块|软木塞',1,'实心铁块最后停在了容器底部。'],
    [options('放入',['松木块','铁块','软木塞'])],i=>[
      box(64,110,352,126,'#9bd9f4')+group(240,[110,206,92][i],
        i===2?box(-30,-37,60,74,'#e4b074',ink,8)+many(9,k=>dot(k*11%43-19,k*17%58-27,2,'#975934')):
        box(-57,-30,114,60,i?'#899caa':'#efb16d',ink,4)+
        (i===1?path('M-45 20L0 -23M-23 20L21 -23','none','#d5e4f2',6):many(3,j=>path(`M-46 ${j*16-16}q32 -8 59 0t34 -3`,'none','#b8703a'))))+
      box(64,110,352,126,'#79c7ed40')+seg(64,110,416,110,blue,2)+path('M64 35V236H416V35','none',ink,4)+txt(122,96,'水面',blue),
      i===1?'铁块沉到水底':'物体浮在水面'
    ]);
  add('S2a','月亮变圆了','从弯弯的月牙到圆圆的月亮，亮的部分怎么变？','月亮本身不发光。太阳照亮它的一面，我们从地球上看见亮面的一部分。这里观察从新月到满月的变化。','从左往右慢慢移动滑块，看看什么时候亮面像半个圆。','月亮的形状没有变。随着月球绕地球运动，我们看到的亮面会改变。图中的方向只是示意。',
    ['看到半圆形的月亮，月球本身是什么形状？','半个球|平圆片|球形',2,'我们这时只能看见月球朝向我们的那一面有一半被照亮。'],
    [timed(field('可见亮面',0,100,32,'%'),'观察',4400)],n=>{
      const r=93,t=(1-n/50)*r;
      const lit=n===0?'':n===100?dot(240,127,r,'#ffe5a6'):path(`M240 34A93 93 0 0 1 240 220A${abs(t)} 93 0 0 ${t<0?1:0} 240 34`,'#ffe5a6');
      return [box(0,0,480,270,'#142d46')+many(55,j=>dot(j*83%480,j*59%270,j%3===1?1.6:1,'#b6d6ff'))+dot(240,127,r,'#253c59','#6190bc')+lit+
        txt(240,252,n===0?'新月':n===50?'上弦月':n===100?'满月':n<50?'娥眉月':'盈凸月',white,20),`从新月到满月 · 亮面 ${n}%`];
    });
  const magnet=(x,y,swap,angle=0)=>group(x,y,
    box(-75,-26,150,52,'#4486d7',ink,5)+box(swap?0:-75,-26,75,52,'#dc5d45',ink,4)+
    txt(-39,9,swap?'S':'N',white,24)+txt(39,9,swap?'N':'S',white,24),angle);
  add('S2b','磁铁的两端','让两块磁铁的端头靠近，会发生什么？','每块条形磁铁都有两个磁极。图中红色的 N 是北极，蓝色的 S 是南极。','调转右边的磁铁，再拉近它们。箭头表示受力方向。','靠近的两个磁极不同，磁铁互相吸引。靠近的两个磁极相同，磁铁互相排斥。',
    ['把两个 N 极靠在一起会怎样？','互相排斥|互相吸引|没有作用',0,'两个 N 极是同名磁极。'],
    [options('右边朝左',['N 极','S 极']),field('间隔',20,140,68)],(i,d)=>{
      const x=165-d/2,y=315+d/2,v=(i?-1:1)*(76-d/4);
      return [magnet(x,134,false)+magnet(y,134,i)+arrow(x,70,x+v,70,red,4)+arrow(y,70,y-v,70,red,4)+
        txt(x+45,197,'S',blue,24)+txt(y-45,197,i?'S':'N',i?blue:red,24)+txt(240,242,i?'相互排斥':'相互吸引',ink,22),
        i?'同极相斥':'异极相吸'];
    },(x,y,i)=>[i,2*abs(x-240)-150]);
  add('S3a','雨量筒的刻度','同一场雨，用宽、窄两个直筒接雨，水会一样深吗？','雨量常用毫米表示。把两个上下同宽的直筒放在同一空旷处，假设降雨均匀，忽略飞溅和蒸发。','改变雨量，对比两个直筒里的水面。','大口径直筒接到的水更多，但底面积也更大。所以两个直筒里积水的深度相同。',
    ['窄直筒水深 12 mm，宽直筒水深多少？','6 mm|12 mm|24 mm',1,'比较的是水的深度。'],
    [field('雨量',0,30,16,' mm')],n=>{
      const gauge=(x,w)=>group(x,225,box(-w/2,-n*5,w,n*5,'#7ec7f0')+path(`M${-w/2} -166V0H${w/2}V-166`,'none',ink,3)+
        many(7,j=>seg(w/2-16,-j*25,w/2,-j*25,ink)+txt(w/2+22,5-j*25,j*5,ink,16)));
      return [many(16,j=>seg(30+j*28,18+j*17%24,25+j*28,30+j*17%24,blue,2))+gauge(112,80)+gauge(322,162)+
        seg(43,225-5*n,416,225-5*n,red,1.8,'5 5')+txt(240,255,'单位 · 毫米',blue,17),`两处水深均为 ${n} mm`];
    },(x,y)=>[(225-y)/5]);
  add('S3b','阳光下的影子','同一根竖直木杆，什么时候影子更长？','光沿直线传播。木杆挡住一部分阳光，地面上就出现了影子。图中太阳始终在木杆左边。','把太阳向上拖，看影子的尖端往哪里移。','木杆高度不变时，太阳在天空中越高，地面上的影子就越短。',
    ['哪种情况下影子较短？','太阳刚升起时|太阳快落下时|太阳升得很高时',2,'太阳升得越高，经过杆顶的光线越接近竖直方向。'],
    [timed(field('太阳高度角',20,80,38,'°'),'升起',3500)],a=>{
      const x=221-111*cos(a*rad),y=143-111*sin(a*rad),end=221+73/Math.tan(a*rad);
      return [sky()+box(0,216,480,54,'#8fc9ad')+seg(221,218,end,218,'#376a71',8)+
        seg(x,y,end,216,'#d67417',2,'7 4')+box(215,143,12,73,'#d88b53',ink,2)+sun(x,y,20)+txt(150,247,'木杆',ink)+txt(331,247,'影子',ink),a>55?'太阳高，影子短':'向上移动太阳，比较影长'];
    },(x,y)=>[atan2(143-y,221-x)/rad]);
  add('S4a','看见振动','声音的高低和振动快慢有什么关系？','把振动的轨迹展开在相同的一段时间内。曲线完成一次上下往返，表示振动一次。','调快振动，再单独调大振幅。哪一种操作会让波峰排得更密？','相同时间内振动次数越多，音调越高。只改变振动幅度，音调不变。图示为慢放简图。',
    ['只把振动次数从 3 次增到 6 次，时间相同，音调怎样变？','变高|变低|不变',0,'单位时间内振动次数增加，频率升高。'],
    [field('振动次数',1,8,4,' 次'),field('振幅',15,76,56)],(n,a)=>[
      grid(40,35,20,10,20)+seg(40,135,440,135,ink,1.5)+path(many(401,i=>(i?'L':'M')+(40+i)+' '+(135-a*sin(i*PI*n/200))),'none',blue,3)+
      many(n,i=>dot(40+(i+.25)*400/n,135-a,5,red))+txt(240,258,'相同的一段时间',ink,17),n+' 次振动 · '+n+' 个波峰'
    ]);
  add('S4b','灯泡亮起来','为什么开关的一小段缝隙会让灯泡熄灭？','在这个简单电路中，电池、导线、开关和灯泡连接成一条路径。图中是理想电路。','点开关的位置，让金属片接通或断开。','闭合开关时，电路形成通路，灯泡发光。开关断开后，电路某处不连通，灯泡熄灭。',
    ['开关断开时，灯泡怎样？','更亮|不亮|亮度不变',1,'开关处的空隙切断了电流的路径。'],
    [options('开关',['断开','闭合'],1)],i=>[
      path('M187 212H73V149M73 73H160V97H200M280 97H407V212H291','none',ink,5)+box(187,192,104,40,'#3b5875',ink,6)+box(187,192,36,40,amber,ink,5)+txt(205,219,'+',ink,24)+txt(267,219,'−',white,23)+
      (i?many(10,j=>group(240,97,seg(49,0,61,0,'#f2a318',4),j*36))+dot(240,97,48,'#ffcc463d'):'')+dot(240,97,40,i?'#ffe77d':white,ink,3)+
      path('M202 97H220L225 86L235 108L245 86L255 108L260 97H279','none',red,3)+
      seg(73,149,i?73:132,i?73:100,red,6)+dot(73,149,7,ink)+dot(73,73,7,ink)+txt(130,164,'开关',blue),
      i?'通路 · 灯泡亮':'断路 · 灯泡灭'
    ],Object.assign((x,y,i)=>x<169&&y<184?[1-i]:null,{tapOnly:true}));
  add('S5a','食物链的箭头','草、蚱蜢和青蛙，谁把能量传给谁？','在这个草地模型中，蚱蜢吃草，青蛙吃蚱蜢。食物链中的箭头从被吃的生物指向吃它的生物。','从小草开始，依次接上蚱蜢和青蛙，读一读箭头的方向。','这条食物链里，小草通过光合作用储存能量。一部分能量通过取食传给蚱蜢，再传给青蛙。',
    ['草与蚱蜢之间的箭头朝向谁？','太阳|小草|蚱蜢',2,'蚱蜢从草中获取能量，箭头指向蚱蜢。'],
    [options('接入',['小草','蚱蜢','青蛙'],1)],i=>{
      const grass=many(7,j=>group(84,178,path('M0 0Q-11 -44 0 -88Q14 -35 0 0Z',j%2?mint:'#58ae72',teal),j*15-45));
      const bug=group(237,128,path('M16 5L-6 -25 -38 23M10 3L23 23M29 -5L45 -28M32 -5L52 -20','none',ink,3)+oval(0,0,37,13,'#b3dc6e',teal)+dot(29,-6,13,'#a6d655',teal)+dot(33,-8,3,ink));
      const frog=group(399,138,oval(0,10,45,31,'#8ec265',teal)+oval(0,19,29,19,'#ffe69e')+many(2,j=>dot(j?24:-24,-15,15,'#80be66',teal)+dot(j?24:-24,-17,9,white)+dot(j?24:-24,-18,5,ink))+path('M-16 0Q0 15 16 0','none',ink));
      return [sky()+sun(47,41,17)+grass+txt(84,212,'小草')+(i>0?bug+arrow(135,131,182,131,red)+txt(237,212,'蚱蜢'):'')+(i>1?frog+arrow(294,131,340,131,red)+txt(399,212,'青蛙'):''),
        ['小草储存能量','小草 → 蚱蜢','小草 → 蚱蜢 → 青蛙'][i]];
    });
  add('S5b','谁摆得快','两只摆从相同的小角度松开，摆长不同会怎样？','橙摆长 25 厘米，蓝摆长度可以改变。用从一端出发再回到这一端表示摆动一次。这里采用小角度理想模型。','把蓝摆调到 100 厘米，再慢慢推进时间，看哪一只先回到起点。','小角度下，摆越长，摆动一次所需时间越长。摆长变为 4 倍，摆动一次的时间约为原来的 2 倍。',
    ['哪一只摆完成一次往返更快？','25 cm 的摆|100 cm 的摆|一样快',0,'在相同条件下，较短的摆周期较短。'],
    [field('蓝摆长度',25,100,75,' cm',5),timed(field('时间',0,4,0,' s',0.02),'摆动',4000)],(l,t)=>{
      const period=n=>2*PI*sqrt(n/980);
      const pend=(x,n,c)=>group(x,40,seg(0,0,0,n*1.6,fine,2,'4 5')+group(0,0,seg(0,0,0,n*1.6,ink,2.5)+ball(0,n*1.6,15,c),10*cos(2*PI*t/period(n)))+dot(0,0,6,ink)+txt(0,205,n+' cm'));
      return [box(42,22,396,18,'#e5b375',ink,6)+pend(140,25,amber)+pend(340,l,'#78a4f4'),`周期约 ${fixed(period(25),2)} s 和 ${fixed(period(l),2)} s`];
    });
  add('S6a','凸透镜下的字','物体放在放大镜的什么位置，可以看清放大的正像？','这里用一枚焦距为 10 cm 的理想薄凸透镜。物体在焦点以内时，从另一侧观察能看到正立、放大的虚像。','逐渐增大物体与透镜的距离，比较原字和放大后的字。','在焦点以内，物体越接近焦点，正立虚像的放大倍数越大。图中只比较字的大小，不表示像的位置。',
    ['本图中物体到透镜的距离为多少时，放大倍数最大？','1 cm|8 cm|4 cm',1,'8 cm 最接近焦距 10 cm，仍在焦点以内。'],
    [field('物距',1,8,6,' cm')],n=>{
      const m=10/(10-n);
      return [group(124,121,box(-65,-69,130,143,white,fine,5)+many(6,i=>seg(-49,i*23-54,49,i*23-54,pale))+txt(0,10,'光',ink,28))+
        seg(365,189,416,243,ink,23)+seg(365,189,416,243,'#a06d41',13)+dot(317,117,95,'#e4f6fa',ink,7)+dot(317,117,87,'none',fine)+
        txt(317,117+10*m,'光',blue,28*m)+txt(124,229,'原字'),`像高约为原字的 ${fixed(m,2)} 倍`];
    });
  add('S6b','地球上的昼与夜','同一个地方为什么会从白天进入黑夜？','阳光只能照亮地球的一半。地球自转时，同一地点会转入向阳面，也会转到背阳面。图示从北极上空俯视。','让地球沿逆时针方向转动，跟踪赤道上的橙色地点。','地球自转使昼夜交替。这个简化模型中，赤道上的地点约每 24 小时经历一次昼夜交替。',
    ['造成地球昼夜交替的主要原因是什么？','月球绕地球转|地球公转|地球自转',2,'地球自转带着地表地点轮流进入向阳面和背阳面。'],
    [timed(field('经过',0,24,9,' 小时',0.25),'自转',5200)],h=>{
      const p=(h*15+180)*rad;
      return [box(0,0,480,270,ink)+sun(51,132,30)+many(5,i=>arrow(104,68+32*i,188,68+32*i,gold,2))+
        dot(312,134,103,'#2e619c','#c6e5ff')+group(312,134,path('M-81 -29L-70 -45 -38 -46 -20 -15 -39 4 -65 35 -88 9Z M43 -74L75 -38 39 19 14 -15Z M6 40L43 58 20 81 -17 65Z','#71bda4'),-15*h)+
        path('M312 31A103 103 0 0 1 312 237Z','#071331a8')+seg(312,31,312,237,white,1.3,'4 5')+dot(312,134,8,white)+knob(312+103*cos(p),134-103*sin(p))+
        txt(251,140,'昼',white,22)+txt(370,140,'夜',white,22),h===6||h===18?'经过昼夜分界线':cos(p)<0?'橙点朝向太阳 · 白天':'橙点背向太阳 · 黑夜'];
    });
  // 综合科学也可从分科活动中选取与该学段相符的主题。
  Object.assign(scenes,{S7a:scenes.B7a,S7b:scenes.B7b,S8a:scenes.P8a,S8b:scenes.P8b,S9a:scenes.P9a,S9b:scenes.C9b});
  window.STEM=function(book){
    const code=({数学:'M',物理:'P',化学:'C',生物学:'B',生物:'B',科学:'S'})[book?.subject];
    if(!code||!Number.isInteger(book.grade)||book.grade<1||book.grade>9)return null;
    let grade=book.grade;
    if(code==='B')grade=grade<=7?7:8;
    if(code==='P')grade=grade<=8?8:9;
    if(code==='C')grade=9;
    return scenes[code+grade+(book.term==='下册'?'b':'a')]||null;
  };
})();

