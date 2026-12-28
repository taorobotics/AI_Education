
/* 书封小画。统一以 400 见方构图，内联使用时每张封面的色版互不干扰。 */
(() => {
  let count=0;
  const paper='#ffefd0',ink='#213957',ruby='#bc3b31',aqua='#328c94',amber='#eca447';
  const row=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const p=(d,c='none',line='none',w=2)=>`<path d="${d}" fill="${c}" stroke="${line}" stroke-width="${w}"/>`;
  const o=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const at=(x,y,s,svg,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${svg}</g>`;
  const colors={
    科学:['#80cfc9','#e1f5cc','#6ab9b3'],体育与健康:['#6bc5ec','#c8ebfa','#80c097'],
    音乐:['#ffc982','#ffedb7','#eca374'],美术:['#f39885','#ffdbac','#fca151'],
    舞蹈:['#afa0db','#ffe2d3','#a688c3'],戏剧:['#e68878','#f8c18d','#e38768'],
    影视:['#71a3bf','#ffe4b2','#dd824f'],俄语:['#96b3da','#fff3db','#c9d4e3'],
    德语:['#99cbde','#ffe5ac','#a6b880'],日语:['#f8b8c3','#fff3d9','#9cd8d9'],
    法语:['#acbbed','#f5d4cc','#eaac91'],西班牙语:['#efb26b','#ffe0a3','#d08644']
  };
  const cloud=p('M-63 1Q-59 -11 -31 -11C-20 -35 13 -49 27 -17Q49 -18 64 -3L91 4Z','#fff9e5a8');
  const tree=(c,t)=>p('M-5 0L-2 -89L4 -22L11 0Z','#524841')+row(13,i=>o(Math.sin(i*14)*24,-40-i*5,18+i%3*3,i%2?c:t));
  const hill=p('M0 282L63 208L102 242L165 192L245 267L324 190L400 238V400H0Z','#8398ad')+
    p('M0 249Q93 239 216 299L397 232V400H0Z','#698980');
  const sun=o(112,146,59,'#fff0b67a')+o(112,146,41,'#fff5cd');
  const sky=sun+at(66,125,.87,cloud)+at(292,157,1.2,cloud)+at(185,97,.49,cloud)+
    row(4,n=>at(232+25*n,90+Math.sin(n*4)*13,.9-.1*n,p('M-12 -2Q-5 -3 0 3Q3 -3 12 -4','none',ink,2)));
  const grass=rect(0,310,400,90,'#79a777')+p('M0 319L263 335L400 306V356L0 364Z','#a5b869');
  const ripples=rect(0,328,400,72,'#679dab')+row(90,j=>rect((j*53)%398,330+(j*17)%70,j%6*7+6,1+j%3,['#f6d4ac','#327586','#f7e3c9','#508a9a'][j%4]));
  function picture(subject) {
    switch(subject) {
      case '科学':{
        const lens=p('M-42 -125H41V20Q0 39 -42 20Z','url(#@metal)',ink,3)+rect(-50,-121,100,24,ink,3)+
          rect(-34,-164,68,41,'url(#@metal)')+rect(-38,-167,76,18,ink,3)+rect(-40,-75,80,11,aqua)+
          rect(-39,25,77,18,ink,5)+row(3,n=>at(0,39,.85,rect(-12,0,24,41,'url(#@metal)')+rect(-11,36,22,14,ink),n*43-43));
        const blue='#245b9a';
        const molecule=o(0,0,13,amber)+row(3,n=>at(0,0,1,rect(-2,-38,4,30,'#fcfff2')+o(0,-38,10,n===2?ruby:blue),n*120));
        return at(86,109,1.1,molecule,28)+at(337,173,.65,molecule,-42)+
          p('M194 165C352 108 324 312 183 353','none',ink,42)+p('M194 165C345 114 314 317 178 343','none','#57799c',24)+
          at(178,207,.87,lens,24)+rect(63,282,176,16,ink,4)+rect(100,269,92,8,'#edfbf8')+
          rect(143,252,20,17,ruby,2)+o(265,204,33,ink)+o(265,204,27,'url(#@metal)')+o(265,204,17,ink)+o(265,204,8,amber)+
          p('M69 350Q77 327 113 328H264Q322 330 331 361L331 366H62Z','url(#@metal)',ink,3)+rect(57,364,280,15,ink,5);
      }
      case '体育与健康':
        return sky+hill+grass+p('M0 319L400 287V400H0Z','#c45440')+
          row(5,j=>p(`M0 ${342+j*28}L400 ${296+j*13}`,'none',paper,3))+
          at(231,218,1,o(0,0,122,'url(#@ball)')+
            p('M0 -121V121M-121 0H121M-72 -98Q55 0 -72 98M73 -98Q-45 0 73 98','none','#492a2b',7),-23)+
          at(89,297,.85,o(0,0,64,'url(#@white)')+
            p('M0 -26L27 -6L18 27H-17L-27 -6ZM-17 -61H17L0 -51ZM-61 -18L-52 -12L-62 15ZM61 -18L52 -12L62 15ZM-37 51L-28 47L-8 63ZM37 51L28 47L8 63Z',ink)+
            p('M-18 28L-30 48M18 28L30 48M26 -7L54 -12M-26 -7L-54 -12M0 -26V-54','none',ink,2),-13);
      case '音乐':{
        const instrument=p('M0 -15C-90 -56 -100 20 -68 49C-33 83 -82 102 -82 102C-127 182 -67 207 0 207C67 207 127 182 82 102C82 102 33 83 68 49C100 20 90 -56 0 -15Z','url(#@wood)','#652b29',6)+
          rect(-16,-132,32,200,'#4a2532',5)+o(0,-145,19,'#72352a')+row(4,j=>at(j%2?18:-18,-130+j*13,1,o(0,0,8,ink)))+
          p('M-19 139H19L10 201H-10Z',ink)+rect(-28,104,56,5,paper)+row(4,k=>rect(-9+6*k,-125,1.7,270,paper))+
          p('M-39 53q16 0 6 21t-4 33M39 53q-16 0 -6 21t4 33','none','#361c22',7);
        return row(5,n=>p(`M-20 ${109+n*13}Q140 ${199+n*13} 420 ${65+n*13}`,'none','#a16f51',2))+
          at(-35,306,.97,row(15,n=>rect(n*35,0,34,188,'#fff5d6')+rect(n*35+33,0,2,188,ink)+([2,6].includes(n%7)?'':rect(n*35+24,0,19,72,ink,3))),-9)+
          at(205,189,.96,instrument,24)+at(291,217,1,rect(-6,-177,6,332,'#643126')+rect(4,-177,2,331,paper)+rect(-9,130,16,29,ink),-17);
      }
      case '美术':
        return row(46,i=>o((i*179)%400,(i*43+150)%430,3+i%5*3,['#ffe6ac70','#f0946399','#b64e5499'][i%3]))+
          at(189,226,1,p('M-19 -138C-147 -126 -212 12 -116 105Q-77 146 6 133C114 119 56 59 117 36C195 11 147 -139 -19 -138Z','url(#@white)','#ca7641',5)+
            o(54,36,23,'#cb7944')+o(57,39,21,'#ed9961')+
            row(6,n=>at(0,0,1,o(-114,0,22,['#235fa5','#21927b','#f8bc21','#d4472b','#bf5365','#8656ac'][n])+o(-121,-5,8,'#ffffff50'),-41+n*35)),15)+
          at(241,222,1,p('M-13 -81L13 -81L3 179Q0 186 -4 179Z',aqua,ink,2)+rect(-15,-116,30,63,'url(#@metal)')+
            p('M-15 -116C-38 -158 12 -165 6 -194Q40 -149 15 -116Z',ink)+p('M-19 -147Q16 -174 6 -194Q27 -157 20 -145Q-3 -128 -19 -147Z',ruby),34);
    }
  }


  const glint=p('M0 -14L3 -3L11 0L3 3L0 14L-3 3L-11 0L-3 -3Z',paper);
  function stage(subject) {
    if(subject==='舞蹈'){
      const skin='#8e4c5a',dress='#773d86';
      return o(205,223,148,'#fff2df61')+row(21,j=>at(j*59%400,j*101%400,j%3*.4+.36,glint))+
        p('M-23 240C147 108 280 294 403 123Q363 301 140 228C72 197 21 245 -23 279Z','#ffffff90')+
        p('M179 209Q132 207 79 199L28 178L42 194L87 218L175 241L205 233L228 252L238 373L259 387L252 350L259 241L226 198Z',skin)+
        p('M178 207Q202 170 211 141L253 151Q227 182 232 203C254 235 308 236 344 295Q288 261 238 284Q195 252 142 269L97 255Q140 211 178 207Z',dress)+
        p('M204 194Q204 239 162 257L129 257Q175 234 184 205ZM217 204Q238 222 266 267L240 263L213 232Z','#a85ca4')+
        p('M229 151Q220 111 146 120L70 159L63 149Q170 67 217 121C252 105 312 114 365 69L379 71Q300 139 252 141L251 157Z',skin)+
        at(249,104,1,o(0,0,20,skin)+o(-6,-6,18,ink)+o(-24,-14,11,ink))+
        p('M9 287C70 368 407 166 366 88Q432 171 277 266C166 328 36 377 9 287Z','#d15483');
    }
    if(subject==='戏剧'){
      const mask=(c,smile)=>p('M-86 -75Q-5 -42 86 -75L76 0Q59 104 0 109Q-65 98 -82 -11Z',c,'#713b29',4)+
        p('M-62 -13Q-44 -39 -13 -14Q-40 1 -62 -13ZM62 -13Q44 -39 13 -14Q40 1 62 -13Z',ink)+
        p('M-68 -34Q-47 -54 -23 -40M68 -34Q47 -54 23 -40','none','#813632',4)+
        p('M-6 2L-16 22L6 26Z','#642e3e40')+
        p(smile?'M-41 39Q1 56 41 39Q-3 107 -41 39Z':'M-34 69Q0 13 34 69Q0 55 -34 69Z','#612135');
      return p('M0 0H400V306Q362 176 390 20Q245 135 200 53Q143 144 10 20Q69 170 0 321Z','#983734')+
        row(11,k=>at(k*46-28,122+k%3*39,k%2?1:.7,glint))+
        at(266,197,1.06,mask('#e08950',false),15)+at(124,244,1.2,mask('url(#@white)',true),-19)+
        p('M0 358Q121 392 401 314V400H0Z','#b03f36');
    }
    if(subject==='影视'){
      const reel=o(0,0,65,ink)+o(0,0,59,'url(#@metal)')+o(0,0,7,ink)+row(6,n=>at(0,0,1,o(0,-36,14,ink),n*60));
      return p('M314 216L400 73V339Z','#fffbe895')+
        at(133,137,1,reel)+at(264,126,1,reel)+
        p('M107 400L169 276H213L278 400H252L192 309L132 400Z',ink)+rect(180,274,20,126,ink)+
        rect(85,182,201,112,ink,18)+p('M285 207L369 164V306L285 270Z',ink)+rect(349,173,7,123,amber)+
        rect(103,197,145,81,'#437488',7)+o(184,237,24,paper)+o(184,237,18,ruby)+
        at(-35,357,1,rect(0,0,600,52,ink)+row(27,n=>rect(n*17,4,8,5,paper)+rect(n*17,43,8,5,paper))+row(7,n=>rect(n*72,12,65,28,'#95bed1')), -8);
    }
  }

  const houses=(y)=>row(10,n=>at(n*42-9,y+n*11%23,1,
    rect(0,-90,45,90,['#d9ab87','#f1d9ac','#d59e92'][n%3])+p('M-3 -88L8 -108H36L46 -88Z',ink)+
    row(12,j=>rect(5+j%3*13,-80+Math.floor(j/3)*19,6,11,'#685964'))));
  function landscape(subject){
    if(subject==='法语'){
      const frame=p('M-126 35Q-26 -87 -12 -239H12Q20 -87 126 35H78Q0 -73 -78 35ZM-30 -83H30L0 -192Z','#483545')+
        rect(-56,-94,112,13,ink)+rect(-89,-43,178,15,ink)+rect(-22,-229,44,14,ink)+
        rect(-3,-274,6,55,ink)+o(0,-270,5,amber)+
        row(7,n=>p(`M${-14-n*3} ${-200+n*17}l${28+n*6} 12m0 -12l-${28+n*6} 12`,'none','#f2cead',2));
      return sky+houses(325)+at(202,296,.96,frame)+at(22,336,1.22,tree('#448470','#739c58'))+
        at(371,333,1.15,tree('#5f7753','#a2a04f'))+ripples+at(115,366,1,p('M-53 0H52L40 10H-42Z',ruby)+rect(-32,-15,61,14,paper)+rect(-18,-24,37,11,ink));
    }
    if(subject==='日语'){
      const blossom=row(5,j=>at(0,0,1,o(0,-10,8,j%2?'#ffdfe2':'#f397a4'),j*72))+o(0,0,5,amber);
      return sky+p('M-12 260L88 215L215 97L243 98L341 190L411 219V310H0Z','#7189b6')+
        p('M155 151L215 97L243 98L306 157L264 138L279 174L231 123L210 157L211 129L166 179L180 145Z','#fff8e8')+
        p('M0 245Q134 211 202 245Q337 181 400 233V344H0Z','#3e7e83')+
        at(0,-54,1,ripples)+at(0,-18,1,ripples)+ripples+
        at(242,237,1.14,rect(-65,-23,14,135,ruby)+rect(51,-23,14,135,ruby)+rect(-80,4,160,10,ruby)+
          p('M-103 -32Q0 -18 103 -32L88 -11H-88Z',ruby)+p('M-112 -38Q0 -21 112 -38L101 -28Q0 -15 -101 -28Z',ink)+rect(-6,-17,12,28,ruby))+
        p('M-10 159Q19 89 178 54M54 95L73 29M55 103Q133 89 153 129','none','#65394a',8)+row(20,n=>at((n*67)%156,45+(n*23)%79,.65+n%4*.16,blossom));
    }
    if(subject==='德语'){
      return sky+at(27,317,1.17,tree('#3b9166','#679f5a'))+at(377,327,1.45,tree('#6f8b44','#79a547'))+
        rect(56,169,283,153,'#6b5751')+rect(45,138,310,38,'#d6a673')+rect(60,118,280,25,'#efd2a2')+
        row(6,n=>at(50+55*n,167,1,rect(0,0,25,157,'#e6b980')+rect(1,0,9,157,'#ffdfa1')+rect(-5,0,36,11,'#edc68d')+rect(-3,143,34,12,'#f5d39d')))+
        rect(37,154,326,7,'#ffe3ac')+rect(26,319,355,11,'#ffd7aa')+
        at(200,113,1,row(4,n=>at(-43+26*n,0,1,rect(-6,-28,12,27,'#34584f')+o(-2,-32,9,'#34584f')))+p('M-3 -37L-25 -54L0 -51L25 -54L3 -37V-7H-3Z','#34584f'))+
        rect(0,330,400,70,'#dcba91')+row(10,j=>p('M200 330L'+(j*95-250)+' 400','none','#b99577'));
    }
    if(subject==='俄语'){
      const tower=(c)=>rect(-34,-94,68,147,'#b5553b')+rect(-29,-96,58,133,'#f6cb93')+rect(-20,-76,40,90,c,12)+
        p('M-33 -86Q0 -160 33 -86Z',paper)+rect(-25,-147,50,43,ruby)+rect(-37,-111,74,14,paper)+
        p('M-27 -143C-85 -191 -10 -209 0 -248C8 -209 83 -191 27 -143Z',c)+
        p('M-31 -149Q-32 -173 19 -208M-8 -144Q3 -164 36 -179M13 -145Q22 -159 37 -162','none',paper,7)+
        rect(-3,-262,6,30,amber)+o(0,-256,6,amber);
      return sky+at(197,285,.94,tower('#b52a3f'))+at(86,309,.77,tower(aqua))+at(306,309,.84,tower('#568056'))+
        at(151,333,.62,tower('#426089'))+at(251,332,.55,tower(ruby))+
        p('M0 333Q97 314 171 340T400 328V400H0Z','#fff6eb')+at(26,367,.69,tree('#3b6866','#5b8684'))+at(392,368,.94,tree('#3b6866','#5b8684'));
    }
    if(subject==='西班牙语'){
      const mill=p('M-57 0L-39 -152H39L57 0Z',paper)+p('M38 -152L57 0H21L15 -150Z','#e1b98c')+rect(-13,-41,26,41,'#835538',9)+
        p('M-54 -150L0 -209L54 -150Z','#72404b')+at(0,-129,1,row(4,j=>at(0,0,1,rect(-3,-115,6,115,ink)+rect(-21,-111,20,82,'#75483a')+
        row(6,k=>rect(-18,-109+k*14,14,10,'#ecc28c')),j*90+31))+o(0,0,11,amber));
      return sky+hill+at(90,277,.55,mill)+at(271,320,1.05,mill)+
        p('M0 272Q143 284 237 315T400 313V400H0Z','#edb254')+row(20,n=>p('M0 '+(311+n*6)+'Q196 371 400 '+(322+n*11),'none','#bc7338',2))+
        p('M125 400Q270 366 268 314L279 314Q310 368 241 400Z','#ffdaa0');
    }
  }
  window.extraCover = (subject) => {
    if(!Object.hasOwn(colors,subject))return '';
    const key='arts-book-'+(++count)+'-';
    const [a,b,c]=colors[subject], gradient=(id,list)=>`<linearGradient id="@${id}" x2="${id==='sky'?0:1}" y2="${id==='sky'?1:.35}">${list.map((v,i)=>`<stop offset="${i/(list.length-1)}" stop-color="${v}"/>`).join('')}</linearGradient>`;
    const svg=`<svg viewBox="0 0 400 400" width="100%" height="100%" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" stroke-linejoin="round" stroke-linecap="round">
      <defs>${gradient('sky',[a,b,c])}${gradient('wood',['#8d3728','#ec8837','#ffc458','#953b2e'])}
        ${gradient('metal',['#9ebbc5','#f5fbff','#75a5ba','#e4f8fb','#92aabc'])}
        ${gradient('white',['#fffef3','#fff2d6','#fec894'])}
        <radialGradient id="@ball" cx=".34" cy=".27" r=".76"><stop stop-color="#ffcc72"/><stop offset=".6" stop-color="#e56b25"/><stop offset="1" stop-color="#9e3321"/></radialGradient>
        <pattern id="@fleck" width="43" height="47" patternUnits="userSpaceOnUse">${row(18,j=>p(`M${j*17%43} ${j*7%47}l${j%5+1} -1`,'none',j%2?'#ffffff1a':'#3d211415',1))}</pattern>
      </defs>${rect(0,0,400,400,'url(#@sky)')}${picture(subject)||stage(subject)||landscape(subject)}${rect(0,0,400,400,'url(#@fleck)')}</svg>`;
    return svg.replaceAll('@',key);
  };
})();

