/* 原创课堂小实验。每条记录的自测答案先写正确项，展示时轮换位置。 */
(() => {
  'use strict';
  const rows = s => s.trim().split('\n').map(t => t.trim().split('|'));
  const zh = rows(`
  glyph|山水变成字|你能在画里找到汉字的样子吗？|古人用简练的线条记下事物的样子。看看轮廓，再读今天的字。|山 水 日|山峰有高有低。~水流向两旁分开。~太阳圆圆，发着光。|哪个字让你想到高低起伏的山峰？|山 水 日|山字中间高，两边低，像并排的山峰。
  radical|给「青」找朋友|同一个「青」，换个偏旁会怎样？|青可以提示读音，左边的偏旁常常提示字义。把新字放进词里读一读。|氵 日 忄|清水，清清的水。~晴天，有太阳的日子。~心情，心里的感受。|「雨过天（　）」该选哪个字？|晴 清 情|晴与天气有关，日字旁是线索。
  count|量词小码头|小船、白云和飞鸟，各用哪个量词？|数东西时，数字和事物名称之间常常要请来一个量词。|小船 白云 飞鸟|一艘小船~两朵白云~三只飞鸟|「一（　）小船」最合适填什么？|艘 朵 只|艘常用来数船。云可以用朵，鸟可以用只。
  punctuation|句末的声音|同样几个字，为什么能读出三种口气？|句号、问号和感叹号写在末尾。试着带着不同的心情读出声。|告诉 询问 惊喜|小船来了。~小船来了？~小船来了！|想确认船来了没有，末尾用什么？|问号 句号 感叹号|问号提示读者，这句话在发问。
  wind|让风现身|如果不写「风」，怎么让人知道起风了？|抓住身边东西的变化，就能把看不见的风写具体。|树梢 风筝 水面|柳枝斜斜地摆起来。~风筝挣着线往上蹿。~水面挤满了细细的波纹。|哪一句用身边的变化写风？|窗帘鼓起来了。 今天有风。 风好大啊！|窗帘鼓起来是可以看到的变化，能让人想象风的力量。
  lake|把句子写具体|一句「船在走」，还可以添哪些细节？|可以写在哪里、怎样走，也可以补充眼睛看到的痕迹。每添一笔，读一遍。|地点 样子 痕迹|船在湖面上走。~小船在湖面上慢慢地走。~小船缓缓驶过，身后拖出两道水纹。|「缓缓」写出了什么？|速度 颜色 方向|缓缓写出动作很慢，读起来也让人感到从容。
  moon|月亮像什么|为什么有人觉得月亮像小船，有人说像圆盘？|打比方，要先找到两样东西相像的地方。看看月亮的轮廓。|月牙 半月 满月|月牙像一叶弯弯的小船。~半轮月亮像切开的瓜。~满月像一只银盘。|把满月比作银盘，主要抓住什么？|形状和光泽 大小和重量 位置和方向|圆圆的轮廓和银白的光泽把两样事物联系起来。
  path|沿着小路写游记|不看地图，怎样让人跟上你的脚步？|把游览路线串起来，在地点变化的地方交代移动的方向或经过的地方。|入口 石桥 山亭|走进园门，迎面是一条小路。~沿小路向前，我踏上石桥。~过桥上山，亭子就在眼前。|从桥上转到山亭，哪句衔接清楚？|过桥上山，便到了亭子。 亭子有六根柱子。 石桥已经很老了。|过桥上山交代了从哪里来，又往哪里去。
  sunset|把时间写进景物|怎样用三幅画写完一场日落？|选择几个有变化的时刻，抓住太阳的位置和光线的颜色，按顺序写下来。|起初 转眼 最后|起初，山尖还托着白亮的太阳。~转眼，橘红的光漫过山坡。~最后，山脊只剩一线余晖。|哪一个词最适合写短时间里的变化？|转眼 一向 从前|转眼强调变化发生得快，一向强调持续如此。
  boat|用动作写出心情|不写「着急」，可以让读者感到着急吗？|给动作加上次数、方向或速度，人物的心情就有了可观察的线索。|张望 等候 追赶|他踮起脚，望向码头。~他第三次抬手看表。~船一靠岸，他便冲了出去。|哪句话最能暗示等待中的焦急？|他又看了一眼表。 他戴着一块表。 这块表是蓝色的。|「又」写出反复看表，暗示他在意时间。
  view|点和面怎样配合|一场帆船赛，怎样既有气势又有细节？|面写整个场面的气氛，点写其中一个有代表性的细节。|看全景 找一点 拉开看|三艘小船并排冲过起点。~金黄的三角帆兜住了风。~蓝船一马当先，红帆与黄帆紧随其后。|下面哪一句属于点的描写？|舵手抿紧了嘴。 人群齐声呐喊。 河面上百舸争流。|镜头落在一个人的细小动作上，场景因而更具体。
  willow|景色里的心情|同一棵柳树，怎样写出不同的心情？|景物可以相同。选择不同的动词、形容词，就会改变读者感到的气氛。|轻快 留恋 低落|柳梢跳着，给我带路。~柳丝轻轻钩住我的衣角。~一树柳条无力地垂着。|哪个动作最能写出依依不舍？|钩住 跳起 冲出|钩住有挽留的意味，让柳枝也仿佛舍不得人走。
  wind|描写的感官层次|同一阵风，眼睛、耳朵和皮肤各知道什么？|给自己换一个观察角度。调动不同感官，可以让平面的画面多出声音与温度。|视觉 听觉 触觉|枝梢一齐朝河面倾斜。~叶子沙沙响，一阵紧过一阵。~风从袖口钻进去，手腕一凉。|「一阵清凉贴上面颊」主要运用了什么感觉？|触觉 视觉 听觉|面颊感受到了温度和接触，这是触觉。
  path|一件小事的详略|写一次迷路，应该把笔墨集中在哪里？|根据想表达的中心安排篇幅。如果要写如何找到出路，就让关键判断慢下来。|起因 关键 结果|岔路口，我走错了方向。~我停住脚，回想桥的位置，又把路线图转了半圈。~天黑前，我回到了山亭。|若要突出冷静判断，哪里最值得展开？|辨认方向的过程 出门前的早餐 亭子的油漆颜色|详略服从表达目的，能体现判断过程的动作值得细写。
  sunset|把事实和感受分开|一句话里，哪些可以核实，哪些属于评价？|记录观察时，先描述可见的现象，再表明从中作出的推测或个人感受。|观察 推测 感受|太阳的一部分落到了山后。~山那边可能已经看不见太阳了。~这是我见过最温柔的黄昏。|哪一句明显表达个人评价？|今天的晚霞最动人。 天边有一片云。 太阳落到山后了。|「最动人」取决于个人感受，不能单靠测量判定。
  view|说明的三种办法|怎样让没见过这条船的人想象它的样子？|列数字给出尺度，作比较建立参照，打比方借助熟悉的形象。图中的尺寸是假设值。|列数字 作比较 打比方|这条模型船长三十厘米。~它比旁边的模型船长十厘米。~弯弯的船身像一片柳叶。|「船身像弯月」主要用了什么说明方法？|打比方 列数字 分类别|用弯月的形状帮助理解船身的轮廓，是打比方。
  moon|意象与情境|月亮一出现，就一定是在写思乡吗？|把意象放回语境。人物、动作和周围的景物，都会影响一个形象传达的情绪。|盼归 团聚 独行|他把空椅子转向月光，等远行的人。~一家人的笑声撞碎了水中的月亮。~月影陪我沿空街走到尽头。|判断月亮寄托的情感，最可靠的做法是？|联系全篇语境 固定解释为思乡 只数月亮出现几次|相同的意象能承载不同情绪，需要结合上下文解释。
  boat|论据如何支持观点|「渡口应该增开晚班船」，怎样让建议更有说服力？|论点提出主张，论据提供依据，推理说明两者如何相连。这里用虚构的渡口记录练习。|提出主张 摆出依据 建立联系|建议试开一班晚船。~连续五天，末班船后仍有乘客来候船。~晚到的人有乘船需求，可试开晚班并记录乘坐人数。|哪条信息与增开晚班最相关？|末班后候船人数 河水的颜色 渡船的建造年份|候船人数直接反映未满足的出行需求，是否增开还应评估成本。
`);
  const en = rows(`
  sunset|一天的问候|早上见面和晚上见面，打招呼一样吗？|看太阳的位置，跟着图画说一句英语问候。|早上 下午 晚上|Good morning!~Good afternoon!~Good evening!|早晨见到老师，怎么问好？|Good morning!~Good evening!~Good night!|早晨见面说 Good morning!
  bird|小鸟有几只|Can you count the birds?|试着一边指着小鸟，一边从 one 数到 three。|一只 两只 三只|One bird.~Two birds.~Three birds.|两只小鸟用英语怎么说？|Two birds.~One bird.~Three birds.|two 是二。这里 bird 后面还要加 s。
  colour|给船帆上色|What colour is the sail?|选择一种颜色。注意看帆的颜色，用英语读出它的名字。|红色 蓝色 黄色|Red.~Blue.~Yellow.|蓝色用哪个词？|blue red yellow|blue 是蓝色，red 是红色，yellow 是黄色。
  animal|谁会飞|What can a bird do?|can 后面可以直接跟表示动作的词。观察小动物有什么本领。|鸟 鱼 兔子|A bird can fly.~A fish can swim.~A rabbit can hop.|选一个表示游泳的单词。|swim fly hop|swim 表示游泳，fly 表示飞，hop 表示跳。
  size|大船和小船|Is it a big boat?|big 和 small 可以放在名词前。比较帆船的大小，试着说出完整的词组。|小船 中号船 大船|a small boat~a medium-sized boat~a big boat|一艘大船怎么说？|a big boat~a small boat~a red bag|big 放在 boat 前面，说明船的大小。
  preposition|小鸟藏在哪儿|Where is the bird?|看小鸟和木箱的位置。in 表示在里面，on 表示在上面，under 表示在下面。|in on under|It is in the box.~It is on the box.~It is under the box.|小鸟站在箱顶时选哪个词？|on in under|接触箱子的上表面用 on。
  clock|看钟说时间|What time is it?|整点时，时针指向几，就用数字加 o’clock 来回答。|7:00 9:00 4:00|It’s seven o’clock.~It’s nine o’clock.~It’s four o’clock.|时针指向九、分针指向十二，怎么说？|nine o’clock~seven o’clock~four o’clock|分针指向十二表示整点，时针指向九表示九点。
  weather|今天的天气|What’s the weather like?|用 It’s 加描述天气的词。看看太阳、云和雨是怎样变化的。|sunny cloudy rainy|It’s sunny.~It’s cloudy.~It’s rainy.|下雨时选哪一句？|It’s rainy.~It’s sunny.~It’s cloudy.|rainy 表示下雨的，cloudy 表示多云的。
  bird|树上有小鸟|How many birds are there?|There is 后可以接一个单数名词。说两只或更多小鸟时，用 There are。|one two three|There is one bird.~There are two birds.~There are three birds.|There ___ two birds.|are is am|two birds 是复数，这里用 are。
  action|动作正在发生|What is the bird doing?|说正在发生的动作，要用 be 动词和动词的 -ing 形式。|飞翔 站立 睡觉|It is flying.~It is standing.~It is sleeping.|It is ___ now. 选「正在飞」。|flying fly flies|is flying 表示正在飞，不能省掉词尾 -ing。
  path|沿路指方向|How can I get to the bridge?|用简短的祈使句给同伴指路。left 和 right 要按行进方向判断。|直行 左转 右转|Go straight.~Turn left.~Turn right.|向右转怎么说？|Turn right.~Turn left.~Go straight.|right 在这里表示右边，turn 表示转向。
  size|形容词的比较|Which boat is bigger?|把右边的船与左边固定的船相比。比较级常搭配 than，大小相同可用 as big as。|更小 相同 更大|It’s smaller than mine.~It’s as big as mine.~It’s bigger than mine.|哪一句表示两艘船大小一样？|It’s as big as mine.~It’s smaller than mine.~It’s bigger than mine.|as 加形容词原级再加 as，在这里表示大小相等。
  clock|把日常写成英语|When does Mia read?|用一般现在时描述习惯。主语是第三人称单数时，留意动词结尾。|I Mia We|I read at seven.~Mia reads at nine.~We read at four.|Mia ___ every morning.|reads read reading|Mia 是第三人称单数，read 在这里要加 s。
  trip|昨天去了哪里|Where did Leo go yesterday?|一般过去时可以用 came、saw、went 等不规则变化。用 did 提问时，后面的动词回到原形。|come see go|Leo came to the gate.~He saw a bridge.~He went up the hill.|Where did Leo ___ yesterday?|go went goes|did 已经表示过去，后面的 go 用原形。
  weather|给计划加一个条件|What will you do if it rains?|预测未来时，if 引导的条件从句常用一般现在时，主句可用 will 加动词原形。|sun cloud rain|If it’s sunny, I’ll sail.~If it’s cloudy, I’ll walk.~If it rains, I’ll stay home.|If it ___, I’ll take a coat.|gets cold~will get cold~got cold|这里 if 从句用一般现在时，第三人称单数 it 对应 gets。
  path|去过还是去了|Has Mia come back yet?|has gone to 常提示人去了某地还没回来，has been to 常表示去过某地的经历。|出发 到达 返回|Mia has gone to the park.~She is still at the park.~Mia has been to the park.|Mia is home now. She has ___ to the park.|been gone went|题目说明人已经回家，这里讲经历，用 has been to。
  colour|换个主角说同一件事|Who painted the sail?|被动语态把承受动作的事物放到主语位置。一般过去时用 was 或 were 加过去分词。|红帆 蓝帆 黄帆|Mia painted the sail red.~The sail was painted blue.~It was painted yellow by Mia.|The sail ___ painted yesterday.|was is has|yesterday 表示过去，单数主语 the sail 搭配 was painted。
  view|把两句连起来|Which boat belongs to Mia?|定语从句补充说明名词。事物可以用 that 或 which 引导的从句来限定。|左侧 小船 右侧|The boat that is red is Mia’s.~I see a boat that is small.~The boat which is blue is mine.|The boat ___ has a blue sail is mine.|which who where|boat 是事物，关系词在从句里作主语，可以用 which。
`);

  // 课后观察与自测提示分开，便于读者先归纳，再独立作答。
  const conclusions={
    语文:[
      '山峰、水流和太阳都有自己的轮廓。古人把复杂的样子画得简单，后来字形又慢慢变了。',
      '清、晴、情的右边都是青。看左边的偏旁，可以猜一猜这个字跟什么有关。',
      '船、云、鸟前面的量词不同。把量词换一换，再读一读，就能听出差别。',
      '文字没有变，句末的符号却让「小船来了」有了三种读法。',
      '树梢、风筝、水纹都能留下风的踪迹。写一件东西，也能让人想到另一件东西。',
      '把地点、动作和痕迹放进句子，小船经过的画面就更清楚了。',
      '月亮的外形变了，适合用来打比方的事物也会改变。',
      '入口、石桥、山亭连成了一条游览路线，表示移动的词把三处景物串在一起。',
      '日落是连续变化的。挑出三个有差别的时刻，就能写出一段变化过程。',
      '同一个动作反复出现，能让读者体会到人物心里的变化。',
      '先写全景，再聚焦一张帆，最后回到整场比赛。读者既能看到细节，也能感受赛况。',
      '跳、钩、垂都是动词，换一个动词，柳枝就像有了另一种心情。',
      '看枝梢、听叶声、感受凉意，这三种感受能互相补充。',
      '从经过岔路到回到山亭，辨认方向用的笔墨最多，因为这一段最能表现人物的判断。',
      '「可能」提醒读者这里含有推测。「我见过最温柔的」则表达了个人的感受。',
      '长度适合用数字交代，大小差异适合比较，形状可以借熟悉的东西来说明。',
      '椅子、笑声和空街改变了月亮所处的情境，也让月光有了不同的意味。',
      '从候船记录到试开建议，中间需要说明为什么晚到的乘客代表一种出行需求。'
    ],
    英语:[
      '英语问候会随时间变化。早晨用 morning，下午用 afternoon，晚上用 evening。',
      '一只小鸟说 one bird。数到两只、三只时，bird 变成 birds。',
      '试着指着身边的东西说说颜色。red、blue、yellow 也可以放在名词前。',
      '三个句子里的 can 都没有变，后面接的动作词分别是 fly、swim 和 hop。',
      '说一个东西的大小，可以把形容词放在冠词和名词之间。',
      '小鸟相对箱子的位置变化时，句中要更换的词是 in、on 或 under。',
      '整点的三幅图里，长针都指向十二，短针告诉你应当读哪个数字。',
      '三句都以 It’s 开头。比较 sunny、cloudy、rainy 和 sun、cloud、rain 的词形。',
      '看清小鸟数量，句子中的 is、are 和 bird、birds 就能一起选对。',
      '动作在变化，三句话都保留了 It is 和动作词结尾的 -ing。',
      '先确定自己面朝哪里。转过身后，自己左右两边对应的事物也会改变。',
      'bigger 和 smaller 后面用 than。相同大小可以用 as big as。',
      'I 和 We 后面是 read，Mia 后面是 reads。动作相同，主语会影响动词形式。',
      '陈述过去的事情时可以用 came、saw、went。含 did 的疑问句里用动词原形。',
      '三个例句都把条件写在 if 后面，把可能的计划写在 I’ll 后面。',
      '结合人现在的位置读句子。去了还没回来和已经去过，表达的重点不同。',
      'Mia painted 描写人做了什么。The sail was painted 则把注意力放在船帆上。',
      '先找到 boat，再读后面的小句。颜色或大小可以帮助听者识别所说的那艘船。'
    ]
  };
  const ink='#142d46', blue='#3069ce', orange='#eb7941', coral='#c34930';
  const swatch=[coral,blue,'#efab15'];
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const path=(d,c='none',line='none',w=2)=>`<path d="${d}" fill="${c}" stroke="${line}" stroke-width="${w}"/>`;
  const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const at=(x,y,s,svg,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${svg}</g>`;
  const box=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const text=(x,y,t,size=25,c=ink)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-weight="650" font-size="${size}">${t}</text>`;
  const motion=(name,svg)=>'<g class="arts-'+name+'">'+svg+'</g>';
  const boat=(c)=>path('M-48 0H52L35 18H-28Z',ink)+path('M-35 8H43L38 13H-30Z','#fff4d9')+
    path('M0 -73V0','none',ink,3)+path('M-5 -67V-6H-48Z',c)+path('M5 -52V-6H36Z','#fffaf0')+path('M0 -76L21 -69L0 -62Z',orange);
  const cloud=path('M-46 0Q-40 -14 -26 -12C-21 -40 19 -46 23 -17Q41 -21 50 0Z','#fff');
  const bird=(f=false,sleep=false)=>path('M-15 -1L-42 -5L-27 7L-13 12Z',blue)+
    path('M-25 1Q-7 -2 0 -17C7 -31 29 -22 26 -6Q28 17 6 18Q-19 18 -25 1Z','#436fd1')+
    path('M-13 10Q8 12 12 -2L26 -3Q26 19 5 18Q-9 17 -13 10Z','#ffda98')+
    path(f?'M6 -1Q-6 -32 -31 -34Q-23 -1 6 -1Z':'M5 -2Q-8 -13 -26 4Q-10 13 5 -2Z','#8cc8ec')+
    (sleep?path('M12 -14q3 5 7 0','none',ink):dot(16,-14,2.7,ink))+path('M25 -15L36 -11L26 -8Z',orange);
  const pine=path('M-3 -34H3V5H-3Z',ink)+path('M0 -72L-18 -28H-11L-23 -9H22L11 -28H17Z','#42887b')+path('M0 -72V-9H22L11 -28H17Z','#296a62');
  const wall=path('M0 137L75 55L113 97L154 73L202 118L284 58L337 112L413 55L480 105V255H0Z','#9dc6d9')+
    path('M0 93Q83 161 148 118T292 126T480 93V252H0Z','#72abac');
  const water=box(0,150,480,110,'#7dc9dd')+many(35,j=>box((j*151)%473,153+(j*23)%99,14+j%4*8,2,j%5?'#afe2e8':'#468eb5',1));
  const ground=path('M0 173Q70 124 213 157T480 135V260H0Z','#a6cd95')+path('M0 201Q136 171 291 193T480 179V260H0Z','#75af97');
  const sky=(i=0)=>box(0,0,480,260,['#dbeff9','#ffe0b7','#abbce2'][i])+
    at(85,62,.78,cloud)+at(412,45,.55,cloud);
  const sun=(x=344,y=61)=>dot(x,y,35,'#ffe9a1')+dot(x,y,27,'#ffab47');
  const willow=(i)=>at(69,208,1,path('M-8 0C10 -55 -17 -130 2 -145H11Q16 -54 8 1Z','#854f37')+
    many(13,j=>at(5,-139,1,path(`M0 0Q${(j-6)*16} -40 ${(j-6)*11} ${50+j%5*11}`,'none',j%2?'#468858':'#589952',5),-15*i))+
    many(16,j=>dot((j*33)%124-59,(j*17)%36-152,15+j%5,j%2?'#52884e':'#83aa52')));
  const token=(x,y,c,n)=>dot(x,y,19,'#fff')+dot(x,y,16,c)+text(x,y+6,n,19,'white');
  function scene(mode,i,words,example,lang) {
    const boatAt=(x,y,s,c=swatch[i])=>at(x,y,s,motion('float',boat(c)));
    const lake=sky()+sun()+wall+water;
    if(mode==='glyph') {
      const mark=[path('M7 129L75 55L113 97L154 73L202 118L260 76','none',coral,5),
        path('M66 169Q123 150 191 169M130 186Q174 174 243 189M60 203Q99 192 136 200','none',blue,6),sun(144,51)][i];
      return sky()+wall+water+mark+box(277,19,182,182,'#fffcf3',7)+
        path('M368 19V201M277 110H459M277 19L459 201M459 19L277 201','none','#edd5b9',1)+text(368,161,words[i],128,ink);
    }
    if(mode==='radical')return sky()+[water,sun(411,73),at(398,89,.8,path('M0 45C-90 -13 -26 -53 0 -18C25 -54 90 -10 0 45Z',orange))][i]+
      box(107,20,193,193,'#fffcf3',7)+path('M107 116H300M203 20V213M107 20L300 213M107 213L300 20','none','#e9cdb0',1)+
      text(207,162,example[0],131,ink)+text(58,139,words[i],55,coral)+text(380,197,example.slice(0,2),28,blue);
    if(mode==='clock')return sky()+sun(406,57)+dot(235,129,119,ink)+dot(235,129,111,'#fffcf4')+
      many(60,k=>at(235,129,1,box(-1,-106,2,k%5?4:9,k%5?'#b4c9db':ink),6*k))+
      many(12,k=>text(235+82*Math.sin(k*Math.PI/6),136-82*Math.cos(k*Math.PI/6),k||12,20))+
      at(235,129,1,box(-4,-62,8,72,blue,5),[210,270,120][i])+box(232,45,6,92,orange,5)+dot(235,129,8,ink);
    if(mode==='weather')return sky()+sun(244,64)+(i?at(199,115,2.6,cloud)+at(293,141,2.7,cloud):'')+
      (i===2?motion('fall',many(16,n=>path(`M${116+(n*43)%236} ${147+n%4*13}l-6 12`,'none',blue,3))):'')+
      path('M0 199Q72 168 240 211T480 195V260H0Z','#9cc58c')+at(82,203,1.06,pine)+at(45,211,.73,pine)+at(395,228,1,pine);
    if(mode==='moon')return box(0,0,480,261,'#132f61')+many(40,n=>dot(n*107%480,n*59%138,n%3?.94:1.8,'#ffe2b6'))+
      dot(248,84,57,'#fff4be')+(i===0?dot(224,74,55,'#132f61'):i===1?box(190,24,58,120,'#132f61'):'')+
      path('M0 94L77 150L143 111L221 174L315 140L386 159L480 110V260H0Z','#1d4777')+
      box(0,181,480,80,'#295784')+many(13,n=>box(230-n%4*9,183+n*6,16+n%4*22,2,'#e4deae'))+boatAt(120,214,.84,'#769cd2');
    if(mode==='sunset')return sky(i)+sun(243,[49,109,168][i])+wall+water+
      many(7,n=>box(205+n%3*8,161+n*10,73-n*6,3,i===2?'#b6cfe6':'#ffdc9c'))+boatAt(94,193,.76);
    if(mode==='wind'||mode==='willow')return sky()+sun()+wall+water+willow(mode==='willow'?2-i:i)+
      motion('lift',at(232+i*37,119-i*29,1,path('M0 0Q12 58 -84 121','none',ink,1.2)+path('M0 -35L34 0L0 44L-34 0Z',orange)+path('M0 -35L-34 0H0L34 0L0 44Z','#ffd780')))+
      many(i+2,j=>path(`M${132+j*16} ${35+32*j}q64 9 111 -5`,'none','#fffaed',3));
    if(['path','trip'].includes(mode)){
      if(lang&&mode==='path'&&words[0]==='直行')return box(0,0,480,261,'#e0eee7')+
        path('M240 270V0M0 129H480','none','white',73)+many(7,j=>at(j%2?74:397,40+j*31,.61,pine))+
        path('M240 221V129'+['V43','H124','H356'][i],'none',blue,8)+
        at([240,124,356][i],[43,129,129][i],1,path('M0 -17L-14 10H14Z',blue),[0,-90,90][i])+dot(240,221,9,orange);
      const k=words[0]==='出发'?[1,2,0][i]:i;
      return sky()+wall+ground+path('M198 260Q173 201 226 155T275 96','none','#70bfd7',38)+
        path('M6 257Q104 211 154 185L247 185Q331 173 384 108','none','#ffe4a3',14)+
        path('M146 194H251V172H146Z','#b66a40')+many(8,j=>box(153+j*13,172,2,22,'#e6ab6d'))+
        many(2,j=>box(345+64*j,80,7,43,coral))+path('M324 81Q365 75 380 41Q395 75 435 81Z',ink)+
        at(45,208,1,pine)+at(447,194,.87,pine)+at(124,209,.6,pine)+token([78,196,381][k],[206,160,99][k],coral,k+1);
    }
    if(mode==='animal')return sky()+sun()+wall+water+
      (i===0?at(230,81,2.4,bird(true)) : i===1 ? at(255,192,1.2,path('M-53 0Q-14 -42 37 0Q-14 39 -53 0L-82 19V-19Z',orange)+dot(13,-4,4,ink)) :
      ground+at(216,183,1.6,dot(0,-10,31,'#fff6e9')+dot(-33,-4,12,'#fff')+box(6,-91,13,51,'#fff6e9',9)+box(24,-88,12,48,'#fff6e9',9)+dot(26,-39,23,'#fff6e9')+dot(33,-44,3,ink)));
    if(mode==='preposition')return sky()+ground+box(157,105,166,75,'#a8663e',4)+
      box(158,174,15,54,'#986034')+box(307,174,15,54,'#986034')+
      (i===0?at(240,109,1.26,bird()):at(240,i===1?80:211,1.22,bird()))+box(157,121,166,59,'#edaf64',4)+
      many(4,n=>box(157,124+n*16,166,2,'#cc8348'))+box(152,113,176,10,'#ffcd86',3);
    if(mode==='bird'||mode==='action')return sky()+sun(400,49)+ground+path('M31 139Q211 176 480 137','none','#885637',11)+
      (mode==='bird'?many(i+1,n=>at(240+(n-i*.5)*117,131-n%2*3,1.45,bird())):at(228,i===0?69:127,1.6,bird(!i,i===2)));
    if(mode==='size')return lake+boatAt(132,181,.92,orange)+boatAt(338,181,[.55,.92,1.6][i],blue);
    if(mode==='count')return sky()+wall+water+(i===0?boatAt(228,184,1.24):i===1?at(186,104,1.4,cloud)+at(303,106,1.2,cloud):many(3,j=>at(122+j*114,91-30*(j%2),1.35,bird(true))));
    if(mode==='view'&&!lang){
      if(words[0]==='列数字')return lake+boatAt(102,184,.8,orange)+boatAt(325,184,1.2,blue)+
        text(102,232,'20 cm',20)+text(325,232,'30 cm',20)+token(i===1?102:325,61,blue,i+1);
      if(i===1)return lake+boatAt(240,220,2.5,swatch[2]);
      return lake+many(3,j=>boatAt(89+j*(i===0?150:167),186-i*14+j*i*10,.94,swatch[[0,2,1][j]]));
    }
    if(mode==='view')return lake+many(3,j=>boatAt(100+j*140,167+(i===j?33:5),[1,.68,1][j],swatch[[0,2,1][j]]))+token(100+i*140,48,blue,i+1);
    return lake+boatAt(['boat','lake'].includes(mode)?111+120*i:230,184,1.34,mode==='colour'?swatch[i]:blue)+
      (mode==='punctuation'?dot(328,70,36,'#fff')+text(328,85,['。','？','！'][i],40,coral):'');
  }


  const commonStyles = `
    .arts-pane{color:#142d46;font:15px/1.5 "Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif;isolation:isolate;min-width:0}
    .arts-figure{display:block;position:relative;width:100%;box-sizing:border-box;background:#f0f6fa;overflow:hidden;border-radius:12px;padding:0;border:0;cursor:pointer}
    .arts-pane svg{display:block;width:100%;height:auto;pointer-events:none;stroke-linejoin:round;stroke-linecap:round;font-family:"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif}
    .arts-note{display:flex;align-items:center;justify-content:center;min-height:54px;text-align:center;line-height:1.48;padding:10px 3px;color:#142d46;font-size:clamp(15px,1.45vw,18px);font-weight:600;text-wrap:pretty}
    .arts-picks{display:flex;gap:7px}
    .arts-picks button{cursor:pointer;flex:1;min-width:0;border-radius:12px;padding:6px 3px;min-height:42px;box-sizing:border-box;color:#245599;border:1px solid #b5cbe8;background:#f7fbff;font:600 15px/1.25 "Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif;overflow-wrap:anywhere}
    .arts-picks button[aria-pressed=true]{background:#3069ce;border-color:#3069ce;color:white}
    .arts-pane button:focus-visible{outline:3px solid #f79b53;outline-offset:2px}
    .arts-pane button:hover{box-shadow:0 1px 6px #193d7e22}
    @media (prefers-reduced-motion:no-preference){.arts-enter{animation:arts-rise .24s cubic-bezier(.23,1,.32,1)}@keyframes arts-rise{from{opacity:.44;transform:translateY(3px)}}}
    @media (prefers-reduced-motion:no-preference){
      .arts-float{animation:arts-drift 1.6s ease-out}
      .arts-lift{animation:arts-lift .85s ease-out}
      .arts-fall{animation:arts-fall .6s linear 3}
      @keyframes arts-drift{from{transform:translate(-17px,3px) rotate(-2deg)}45%{transform:translate(-6px,-3px) rotate(2deg)}}
      @keyframes arts-lift{from{transform:translate(-8px,20px) rotate(-2deg)}}
      @keyframes arts-fall{from{transform:translate(8px,-14px);opacity:.4}to{transform:translate(-8px,14px)}}
    }
  `;
  const wordsOf=s=>s.split(s.includes('~')?'~':' ');
  function mount(el, item, language) {
    if(!document.querySelector('style[data-arts]')){
      const style=document.createElement('style');
      style.dataset.arts='';
      style.textContent=commonStyles;
      document.head.appendChild(style);
    }
    const [mode,title,,,labels,sentences]=item;
    const labelsList=wordsOf(labels), notes=sentences.split('~');
    const pane=document.createElement('div');
    pane.className='arts-pane';
    pane.innerHTML=`<button type="button" class="arts-figure" aria-label="${title}，点击切换下一幅"></button>
      <div class="arts-note" aria-live="polite"></div>
      <div class="arts-picks" role="group" aria-label="切换观察">${labelsList.map(s=>`<button type="button">${s}</button>`).join('')}</div>`;
    el.replaceChildren(pane);
    const figure=pane.firstElementChild, note=figure.nextElementSibling, opts=[...pane.lastElementChild.children];
    let current=0;
    function choose(i) {
      current=i;
      const words=notes[i];
      const drawing=illustration(mode,i,labelsList,words,item)||scene(mode,i,labelsList,words,language);
      figure.innerHTML=`<svg viewBox="0 0 480 260" class="arts-enter" aria-hidden="true">${drawing}</svg>`;
      opts.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
      note.textContent=words;
    }
    choose(0);
    figure.onclick=()=>choose((current+1)%3);
    opts.forEach((b,i)=>b.onclick=()=>choose(i));
    pane.onkeydown=e=>{
      const d=({ArrowLeft:-1,ArrowRight:1})[e.key];
      if(!d)return;
      e.preventDefault(); e.stopPropagation();
      choose((current+d+3)%3);
      if(e.target!==figure)opts[current].focus({preventScroll:true});
    };
    return ()=>pane.remove();
  }

  window.ARTS = book => {
    const g=Math.min(9,Math.max(1,parseInt(book.grade,10)||1)), half=String(book.term).includes('下')?1:0;
    const idx=(g-1)*2+half, sub=book.subject;
    const item=(sub==='语文'?zh[idx]:sub==='英语'?en[idx]:other(book,g,half,idx));
    const [mode,title,question,intro,,,test,answers,why]=item;
    const options=wordsOf(answers), correct=(g*2+half+title.length)%3;
    const explanation=conclusions[sub]?.[idx]||item[9]||item[5].split('~').join('');
    const prompts={
      glyph:'切换汉字，双眼沿着图中的线条走一遍。',radical:'换一个偏旁，读读新字和词语。',
      rhythm:'点选小节数，跟着圆点从左向右数拍。',beat:'点选不同拍位，看看两小节中同时亮起的圆点。',
      team:'按顺序点选，留意场地上的橙色标记。',era:'点击年份，从左向右读出事件的先后。',
      rain:'切换月份，读橙色柱子上方的数字。',globe:'点选纬线，比较橙线与赤道的距离。',
      clock:'切换选项，读读钟面上时针指向的数字。',care:'依次点选，和同伴轮流说出自己的想法。',
      direction:'旋转地图，找出红色指针右转九十度的方向。',camera:'换个景别，说说新出现的细节。'
    };
    return {title,question,intro,prompt:prompts[mode]||'点图切换，也可以按下方三个选项对照观察。',explanation,
      quiz:{question:test,answers:options.map((_,k)=>options[(k+3-correct)%3]),correct,why},
      mount(el){return mount(el,item,sub==='英语');}};
  };


  const history = rows(`
  era|公元前的时间轴|公元前的数字越大，离今天越近吗？|从左向右读时间轴。公元前的年份越往后，数字越小。图中按先后排列，不按间距换算年数。|前221年 前209年 前202年|秦统一六国。~陈胜、吴广在大泽乡起义。~西汉建立。|三个年份中最早的是哪一个？|前221年 前209年 前202年|公元前的年份数字越大，年代越早。
  era|朝代交替的先后|隋、唐、北宋，先后怎样衔接？|把长时段的历史放在一条线上，先抓住几个建立年份。三个节点之间还有其他政权，间隔不按比例。|581年 618年 960年|隋朝建立。~唐朝建立。~北宋建立。|唐朝建立在哪个世纪？|7世纪 6世纪 8世纪|公元601年至700年属于7世纪，618年在其中。
  era|把事件放回年代|相隔几十年的事件，怎样理出先后？|用一条简化的时间轴，对照十九世纪和二十世纪初中国历史上的三个节点。间隔不按比例。|1840年 1898年 1911年|鸦片战争爆发。~戊戌变法。~辛亥革命爆发。|哪个事件发生在20世纪？|辛亥革命 戊戌变法 鸦片战争爆发|20世纪从1901年开始，到2000年结束。
  era|从年代读变迁|同在二十世纪，三个节点相隔多久？|先排顺序，再比较相隔的年数。时间轴上的圆点只表示先后顺序，计算时要读年份。|1949年 1978年 1997年|中华人民共和国成立。~中共十一届三中全会召开。~香港回归祖国。|1978年和1997年的年份相差多少？|19年 29年 48年|用1997减去1978，年份相差19。
  era|从航路到工业|把新航路开辟和工业革命放在一起看，会发现什么？|不同地区发生的事件也可以按时间比较。先后关系不能单独证明因果关系。间隔不按比例。|1492年 1498年 18世纪|哥伦布率船队到达美洲。~达·伽马率船队绕过非洲南端到达印度。~18世纪中期，工业革命在英国兴起。|哪件事发生得最晚？|英国工业革命兴起 哥伦布到达美洲 达·伽马到达印度|前两次航行发生在15世纪末，工业革命兴起于18世纪。
  era|理解二十世纪|两次世界大战在时间线上怎样分布？|用开始和结束两个年份表示一段时期。先看一战起止，再看二战全面爆发的节点。间隔不按比例。|1914年 1918年 1939年|第一次世界大战爆发。~第一次世界大战结束。~德国入侵波兰，第二次世界大战全面爆发。|怎样计算一战起止年份的差？|1918−1914 1939−1918 1939−1914|只取同一场战争的起止年份，年份差为4。
`);
  const geo=rows(`
  direction|面向哪个方向|地图上的指北针转了，东方还在右边吗？|先看红色的北向箭头，再顺时针转四分之一圈找到东。这里让整张地图一起旋转。|北朝上 北朝右 北朝下|东方在画面右边。~东方在画面下边。~东方在画面左边。|指北针指向画面右边，南在何处？|左边 上边 下边|南与北相反，所以南在画面左边。
  globe|纬线在哪里|离赤道越远，纬度的数值怎样变化？|把赤道看成纬度的起点。向北是北纬，向南是南纬，数值从0°逐渐增加到90°。|赤道 北纬 南纬|赤道的纬度是0°。~北纬30°在赤道以北。~南纬60°在赤道以南。|哪条纬线距赤道最远？|南纬60° 北纬30° 赤道|比较纬度的绝对值。60°大于30°，离赤道更远。
  rain|半年雨量怎么读|月降水量柱状图中，最高的柱表示什么？|比较一座虚拟城市七至十二月的降水记录。读图时先找月份，再看柱顶的数字，单位为毫米。|七月 九月 十二月|七月记录到120毫米降水。~九月为80毫米，比七月少40毫米。~十二月为20毫米，比七月少100毫米。|这半年里哪个月的降水量最大？|八月 九月 十二月|八月的柱最高，为150毫米。这一年的记录不能直接代表多年气候。
  scale|地图上的距离|同一段道路画在不同的地图上，有什么不同？|假设道路实际长三千米。比较每一格代表的距离，看看画出这段路需要多少格。|每格1千米 每格500米 每格250米|三格表示三千米。~六格表示三千米。~十二格表示三千米。|每格代表500米，四格有多远？|2千米 4千米 500米|500米乘以4是2000米，也就是2千米。
`);
  // 生活情境、三步行动和一个可迁移的判断。
  const ethics=rows(`
  排队有次序|借书时大家一拥而上，怎么办？|看清队尾|依次等候|轮到再借|新来的同学该站在哪里？|队尾 队首 队伍中间|按到达先后轮流使用，大家都有机会。
  借来的彩笔|想用同桌的彩笔，怎样开口？|先询问同桌|得到同意再用|用完及时归还|同桌不想借，怎么办？|尊重他的选择 趁他不在拿走 不再理他|物品的主人有权决定愿不愿意借。
  值日有分工|两个人都想擦黑板，谁扫地？|列出值日任务|商量各自负责的部分|一起查看结果|两个人意见不同时，先做什么？|商量分工 把任务扔下 直接命令别人|说出想法，听听对方的理由，才容易达成分工。
  走廊里的声音|课间聊天，怎样照顾正在阅读的同学？|看看周围的人|放低说话声音|换到合适的位置|旁边有人安静阅读时怎么办？|小声交谈 大声喊叫 播放扩音|公共空间里要给别人的活动留出余地。
  好朋友的不同|朋友喜欢跑步，我喜欢画画，还能一起玩吗？|问问对方的兴趣|轮流介绍玩法|商量共同活动|怎样回应不同爱好？|试着了解 取笑对方 要求都一样|共同活动可以从理解彼此的兴趣开始。
  共享的公园|野餐结束，怎样让下一家人也能欣赏草地？|整理随身物品|分类带走垃圾|检查场地|对公共空间负责任的做法是？|清理离场 留下包装 随意刻字|恢复场地的整洁，后面的使用者也能享受它。
  约定记心里|答应做小报却遇到困难，怎么办？|及时说明困难|协商新安排|按新约定完成|眼看无法准时交稿，应当怎么做？|提前说明 一直沉默 假装做完|及早沟通能给同伴留下调整的时间。
  珍惜一餐|怎样减少午餐时的剩饭？|估计自己的饭量|按需取餐|不够再添|哪种做法更容易减少浪费？|少量多次 只求盘子满 每样都多拿|从实际需求出发，可以少浪费粮食。
  班会如何讨论|班会想决定读书角放在哪里，怎样听到更多声音？|明确讨论问题|轮流表达理由|依约定形成决定|哪个做法让更多同学参与？|轮流发言 只听班长 比谁声音大|机会公平，讨论才更可能汇集不同的想法。
  社区小调查|想改进社区阅览室，先问谁？|听取不同读者的意见|归纳常见需求|向管理者提出建议|哪份建议依据更充分？|汇集多方反馈 只问自己 只凭想象|不同使用者可能有不同需要，多方了解能减少偏差。
  规则如何改进|借书规则遇到新情况，能直接不遵守吗？|查清现有规则|记录不便之处|按程序提出修改|怎样推动规则完善？|提出具体修改建议 私自破坏规则 嘲讽遵守者|合理的建议能说明问题和可行的解决方法。
  尊重文化差异|同学介绍了一种陌生的节日习俗，如何回应？|耐心听完整介绍|礼貌请教含义|分享自己的经历|表达尊重可以怎么做？|先问含义 随口贬低 给人贴标签|了解习俗的背景，有助于避免凭陌生感下判断。
  认识自己的长处|一次发言不理想，就说明我永远讲不好吗？|回顾具体过程|向同伴征求反馈|选一个小目标练习|哪种评价有助于进步？|今天语速有些快 我永远不行 同伴都没听懂|把评价落在能观察、能改进的行动上。
  集体中的角色|小组里每个人都要做一样的事吗？|明确共同目标|协商分配不同任务|互相补位|合作的重要基础是什么？|共同目标 争抢功劳 各自隐瞒|共同目标让不同分工有了协作的方向。
  判断网络消息|一张没有来源的截图值得立即转发吗？|找原始出处|核对时间和背景|确认前暂缓转发|核查信息首先关注什么？|原始出处 转发数量 图片颜色|转发多不等于信息可靠，原始来源和上下文更有用。
  让建议有根据|校门口自行车停放拥挤，怎样写建议？|记录拥挤的时段|了解使用者需求|提出可执行的方案|哪一项能作为问题证据？|连续观察记录 自己的猜测 无关的照片|具体时间、地点和现象能帮助别人理解问题。
  参与公共讨论|校园绿地改造方案怎样兼顾不同需求？|公开可选方案|收集不同群体意见|解释取舍和理由|讨论结束后怎样回应意见？|说明采纳情况 假装没有分歧 拒绝说明理由|解释取舍能帮助参与者理解决定是怎样形成的。
  可持续的校园|怎样判断一项节纸方案有没有效果？|记录原有用纸量|试行双面打印|比较同等任务用纸量|哪组比较更公平？|同页数报告用纸量 不同班级总人数 不同作业的总页数|保持任务量相近，才能更清楚地观察做法的影响。
`);


  const artTopics=rows(`
  hue|小船换新衣|帆的颜色变了，形状也变了吗？|颜色变化不一定改变物体的轮廓。
  forms|圆和方的游戏|圆形和方形，谁有尖角？|观察边界能分辨不同的基本形。
  repeat|给围巾添花边|一个小图案怎样铺成一条花边？|沿着同一方向重复一个单元，就能组成连续图案。
  scaleArt|谁是画面的主角|让一个图形变大，视线会先看到哪里？|大小对比能引导注意力。
  forms|三角形的屋顶|只换轮廓，画面的感觉会改变吗？|尖角和圆弧可以带来不同的视觉感受。
  hue|冷暖的对话|哪一种船帆让你联想到火焰？|相邻颜色会影响感受，红橙色常让人联想到温暖。
  repeat|图案里的节奏|同一个形状隔开来排，疏密怎样变化？|在相同长度内增加重复次数，图案会更密。
  tone|从亮处到暗处|颜色明暗变化，能表现光线吗？|明度指颜色的明暗程度。
  depth|近大远小|同样高的树，为什么看上去不一样大？|在同一视点下，同样高的树离观察者越远，看上去越小。
  balance|画面的重心|把鲜艳的色块移到一边会怎样？|位置、面积和颜色都能影响视觉重心。
  hue|海报的强调色|在蓝色湖水中，哪种船帆最醒目？|画面中少量有对比的颜色，可以吸引注意。
  tone|光线与氛围|同一座山怎样表现晨昏变化？|用明暗层次可以表现不同时间的光线。
  repeat|纹样的基本单元|一片叶子能变成怎样的装饰带？|改变基本单元的间距，可以改变图案的节奏。
  balance|留白的方向|小船向右航行时，哪里需要多留空间？|给前进方向留出空间，常能加强运动的感觉。
  depth|远方的消失点|两条平行的路边线在画里为何靠近？|一点透视里，沿正前方延伸的平行线趋向同一消失点。
  scaleArt|版面层次|让一个图形变大，怎样建立主次？|面积差异能让画面产生视觉层次。
  tone|色调与叙事|日光渐暗时，同一个场景有什么新含义？|色调和明度能为画面增添情绪线索。
  balance|取景框的选择|同一片湖面，主体放在哪里更合适？|取景时可以让视觉重心偏离中央，保留有意义的空间。
`);
  function artLesson(idx) {
    const [m,title,q,statement]=artTopics[idx];
    const [buttons,states,test,answers]={
      hue:['红色 蓝色 黄色','暖红色与水面形成对比。~蓝色与水面色调接近。~明黄的帆像一束阳光。','帆由红变蓝，哪一项一定改变了？','色相 面积 轮廓'],
      forms:['圆形 三角形 正方形','圆周没有角。~三角形有三个角。~正方形有四个直角。','哪种形状的边界没有角？','圆形 三角形 正方形'],
      repeat:['三组 五组 七组','间隔较宽，留白较多。~相同宽度中排入五组。~单元之间的空隙更窄。','固定宽度和单元大小，增加组数会怎样？','间隔缩小 间隔变大 单元变大'],
      tone:['明亮 柔和 深暗','天色清亮，远山清晰。~暖光靠近山脊。~天色渐暗，山影安静。','绘画里表示颜色明暗程度的是？','明度 形状 尺寸'],
      depth:['近处 中景 远处','树靠近画面下方，轮廓最大。~向远方走，树在画面中缩小。~远处的树靠近地平线。','同样高的树在远处看起来怎样？','更小 更大 必然一样大'],
      balance:['靠左 居中 靠右','前方有大片水面。~左右两侧相对均衡。~船头更靠近右边边缘。','船头向右，主体靠左会给哪里留出更多空间？','船的前方 船的后方 船的正下方'],
      scaleArt:['较小 等大 放大','中间的图形比两旁小。~三者同样大。~中间的图形最突出。','怎样用大小关系突出中间的图案？','放大中间图形 全部一样大 只放大两侧']
    }[m];
    return [m,title,q,statement,buttons,states,test,answers,states.split('~')[m==='forms'||m==='balance' ?0:2],statement];
  }
  const languages={
    法语:['un deux trois','rouge bleu jaune','bonjour bonsoir salut','oiseau poisson lapin','soleil nuage pluie','petit moyen grand'],
    德语:['eins zwei drei','Rot Blau Gelb','Guten Morgen~Guten Abend~Hallo','Vogel Fisch Kaninchen','Sonne Wolke Regen','klein mittelgroß groß'],
    西班牙语:['uno dos tres','rojo azul amarillo','Buenos días~Buenas noches~Hola','pájaro pez conejo','sol nube lluvia','pequeño mediano grande'],
    日语:['いち に さん','あか あお きいろ','おはよう こんばんは こんにちは','とり さかな うさぎ','たいよう くも あめ','小さい 中くらい 大きい'],
    俄语:['один два три','красный синий жёлтый','Доброе утро~Добрый вечер~Привет','птица рыба кролик','солнце облако дождь','маленький средний большой']
  };
  function vocabulary(sub,n){
    const k=n%6;
    const [mode,name,meaning]=[['bird','数一数','一 二 三'],['colour','辨认颜色','红色 蓝色 黄色'],['sunset','日常问候','早间问好 晚间问好 打招呼'],['animal','身边的动物','鸟 鱼 兔子'],['weather','天气和天空','太阳 云 雨'],['size','比较大小','小 中 大']][k];
    const list=wordsOf(languages[sub][k]), clues=meaning.split(' '), target=n%3;
    const answer=[list[target],list[(target+1)%3],list[(target+2)%3]].join('~');
    return [mode,name,'看图，能把三个词语和图里的意思配起来吗？','先看中文提示，试着自己说一遍，再翻图核对。这里练习的是词语，不涉及完整句子的词形变化。',meaning,list.join('~'),
      '哪个表达可以用来表示「'+clues[target]+'」？',answer,list[target]+' 对应「'+clues[target]+'」。',clues.map((s,i)=>s+' · '+list[i]).join('，')+'。'];
  }
  function rhythm(idx, dance) {
    const beats=[2,3,4,2,4,3,3,4,2,4,3,2,3,4,2,4,3,4][idx];
    const names=['一强一弱','三拍的循环','第四拍之后','成对的脚步','四拍的层次','摆动的三拍','三拍的重心','找出次强拍','拍与小节','四拍分组','观察三拍子','节拍的起点','三拍的重复','四拍的对比','二拍的重音','四拍的律动','三拍的分组','重音与结构'];
    const pattern=beats===4?'强、弱、次强、弱':beats===3?'强、弱、弱':'强、弱';
    const seq=['一组 两组 三组','第一拍 第二拍 第三拍'];
    const group=idx%2===0||beats===2;
    const note=group?[1,2,3].map(n=>n+' 小节，共 '+n*beats+' 拍。'):[1,2,3].map(n=>'第 '+n+' 拍，'+pattern.split('、')[n-1]+'。');
    const n=Math.floor(idx/4)+2;
    const tasks=[
      ['每一组从哪一拍开始数？','强拍 弱拍 随意','图中每小节都从橙色的强拍开始。'],
      ['按这个拍子数两小节，共有几拍？',[2*beats+'拍',beats+'拍',3*beats+'拍'].join(' '),'两小节就是 '+2*beats+' 拍。'],
      ['每小节的最后一拍是？','弱拍 强拍 次强拍','观察最后一个圆点，它是最小的蓝点。'],
      ['每个小节的强拍与下一小节强拍相隔多少拍？',beats+'拍 '+(beats+1)+'拍 '+(beats-1)+'拍','从一组的第一拍走到下一组的第一拍，正好是一小节。'],
      ['圆点变大时，这一拍要延长吗？','不用 要延长 两倍长','这里的圆点大小表示力度。横向间隔不变，每拍仍然一样长。'],
      ['把 '+beats*n+' 拍按图分组，能排出几个完整小节？',n+'个 '+(n-1)+'个 '+(n+1)+'个',beats*n+' 除以 '+beats+'，得到 '+n+' 个完整的小节。'],
      ['从强拍开始连续数 '+(beats*n+1)+' 拍，最后落在哪里？','下一组第一拍 上一组末拍 第一组末拍','前 '+beats*n+' 拍是 '+n+' 个完整小节，再加一拍就回到强拍。'],
      ['每小节的第三拍是什么力度？','次强 强 弱','图中四拍的力度依次为强、弱、次强、弱。'],
      ['比较图中同一拍位的圆点，什么有规律地重复？','力度分布 旋律音高 乐器音色','这张无声图只表示拍子的分组与力度，没有给出音高和乐器。']
    ];
    const which=[0,1,2,1,3,2,4,7,5,7,5,3,6,8,5,7,6,8][idx];
    return [group?'rhythm':'beat',dance?['步伐与重心','脚步的四拍循环','三拍步的起点','舞步中的强弱'][idx%4]:names[idx],
      dance?'看地面脚印，怎样用步子标出每组的起点？':'每隔几拍，会再次出现同样的重音？',
      '图中每小节 '+beats+' 拍，按「'+pattern+'」循环。圆点大小示意力度，横向等距表示每拍时值相同。'+(dance?'可以用手指代替脚步。':''),
      seq[group?0:1],note.join('~'),...tasks[which],'每小节第一拍是强拍，位置重复，形成规律。',beats,dance];
  }
  function team(idx){
    const labels=['左右分队','换位游戏','传球的方向','排队与间距','两人换位','传球顺序','看懂队形','绕标路线','传球与接应','场地的宽度','观察队友换位','三人传球','中路与两翼','交叉换位','侧翼接应','场上空间','队形变换','配合的顺序'];
    const move=idx%3, seq=[['A B C','A 在左侧。~B 在中间。~C 在右侧。','谁在中间？','B A C','从左到右依次为 A、B、C。'],
      ['起点 移动 终点','A 在左边，B 在右边。~两人分别从两侧绕过中间的标志。~A 和 B 交换了位置。','换位后谁在右边？','A B 都不在','A 从左向右移动，最后到达右侧。'],
      ['第一传 第二传 第三传','A 把球传给 B。~B 把球传给 C。~C 再把球传回 A。','完成第二传后，球在谁手里？','C B A','传球路线为 A 到 B，再到 C。']][move];
    const ideas=[
      '辨认左右时，先确定我们面向场地的哪一侧。页面左边就是图中的左侧。',
      '沿外侧绕行能让两个人经过中间位置时，仍在不同的路线上。',
      '沿着三角形依次传递，每个位置既是上一传的终点，也是下一传的起点。'
    ];
    if(idx>=6&&move===0)seq.splice(2,3,'把场地分为左、中、右，哪两个人分别在两翼？','A和C A和B B和C','B 在中央，另外两人分居左右两侧。');
    if(idx>=6&&move===1)seq.splice(2,3,'换位过程中怎样避免两条路线在中点相交？','从两侧绕行 直线相向 都走中线','两条弧线分别经过场地的上半部和下半部。');
    if(idx>=6&&move===2)seq.splice(2,3,'如果传球路线不断重复，第五传由谁接球？','C B A','三传后球回到 A，再传两次到达 C。');
    return ['team',labels[idx],['场上有三位队员，谁站在中间？','如果两个人要交换位置，可以怎么走？','沿着三角形传球，球什么时候回到起点？'][move],
      '这是简化的场地俯视图。用字母代表队员，橙色标记本步关注的位置。',...seq,ideas[move],move];
  }


  function other(book,g,half,idx){
    const sub=book.subject, middle=Math.max(0,g-7)*2+half;
    if(sub==='历史')return history[middle];
    if(sub.includes('地理'))return geo[Math.min(middle,3)];
    if(sub==='影视')return cinema[idx%4];
    if(sub==='戏剧')return drama[idx%4];
    if(sub.includes('美术')||sub==='艺术')return artLesson(idx);
    if(sub.includes('音乐')||sub==='舞蹈')return rhythm(idx,sub==='舞蹈');
    if(sub.includes('体育'))return team(idx);
    if(Object.hasOwn(languages,sub)){
      const lid=String(book.term||'').match(/C([1-5])/i);
      return vocabulary(sub,lid?Number(lid[1])-1:middle);
    }
    if(sub==='劳动')return ['care','整理小书桌','先整理什么最省事？','先把物品分组，再根据使用频率安排位置。','分类 放置 检查','把书本和文具分开。~常用的文具放近一些。~检查有没有给书写留空间。','每天要用的笔适合放在哪里？','伸手可取处 柜子最深处 书堆下面','常用物品放在容易拿到的地方。'];
    if(sub==='信息科技')return ['scale','重复执行的次数','让小车沿同一方向连续前进，走了多少格？','一条指令前进一格。多次执行同一条指令，可以把过程写成循环。','重复3次 重复6次 重复12次','走了三格。~走了六格。~走了十二格。','执行四次「前进一格」，移动多少格？','4格 1格 5格','每次前进一格，四次一共四格。'];
    const [title,q,a,b,c,test,ans,why]=ethics[idx];
    return ['care',title,q,'把自己放进这个情境，分别站在图中两个人的角度，想想每一步会给对方带来什么影响。',
      '第一步 第二步 第三步',[a,b,c].join('~'),test,ans,why,'可以按这样的顺序试一试。先'+a+'，再'+b+'，最后'+c+'。'];
  }

  const cinema=rows(`
  camera|景别与信息|同一只鸟，远看和近看能获得什么不同信息？|取景范围决定观众看见多少环境与细节。观察镜头逐渐靠近时的取舍。|远景 近景 特写|山水和树林交代地点。~画面重点转向鸟的姿态。~眼睛和喙的细节占据画面。|想强调鸟的眼神，优先选择什么景别？|特写 远景 大远景|特写能让一个局部占据画面。
  balance|主体与运动方向|船头向右，给它前进的方向留下多少余地？|构图中，主体朝向的一侧常留出空间。也可以有意压缩它，营造紧迫感。|左侧 中间 右侧|船的前方留有开阔水面。~两侧空间大致相当。~船头离边界很近，像是即将出画。|要让人感觉前方水域开阔，船应放在哪里？|左侧 右侧 右边缘|船向右航行，左置时前方的留白最多。
  tone|光线连接时间|同一个地点，怎样用三个镜头暗示时间流逝？|保持主体的位置不变，改变光色和太阳在画面里的位置。|第一镜 第二镜 第三镜|天色明亮，太阳还在远山上方。~太阳贴近山脊。~太阳隐去，暮色渐浓。|三个镜头中哪项主要提示时间在流逝？|太阳的位置 船的数量 画面宽度|太阳逐渐降低，观众会自然联想到日落。
  camera|从细节交代环境|先看眼睛，再把镜头拉远，故事怎样展开？|依次展示局部、主体与环境，可以先制造悬念，再揭示地点。|局部 主体 环境|一只眼睛，属于谁呢？~原来是一只蓝色的小鸟。~它停在湖边的树枝上。|最后一个镜头补充了什么？|所处环境 羽毛颜色 眼睛形状|扩大取景范围后，树林和湖水交代了位置。
`);
  const drama=rows(`
  care|台词背后的愿望|一句「你要走了？」可以演出几种意思？|在说出台词之前先决定角色想要什么。试着用同一句话表达挽留、惊讶与确认。|挽留 惊讶 确认|你要走了？再坐一会儿吧。~你要走了？这么快！~你要走了？我去拿伞。|哪一项能帮助确定台词的语气？|角色的愿望 纸张的大小 书页的厚度|角色想达到什么目的，会影响重音和语气。
  care|一段对话的转折|怎样让两个人的谈话出现变化？|对话开始时先交代目标，接着出现阻碍，再让角色改变行动。|目标 阻碍 转折|今天就排练这一幕吧！~可我们少了一位演员。~让我试试分饰两角。|阻碍出现后，哪句改变了行动方向？|让我演两角 今天排练 我们缺人|提出分饰两角，使排练有了新的可能。
  care|同一句话的重音|重读不同的字，听起来有什么不同？|读一读带引号的句子，把语音重点放在括号标出的词上。|人物 时间 地点|（我）明天去剧场。~我（明天）去剧场。~我明天去（剧场）。|回答「你什么时候去」，宜重读哪里？|明天 我 剧场|时间是提问者最关心的新信息。
  care|让冲突推动剧情|两个角色想要的东西不一样，戏会怎样发展？|让双方都说出清楚的目标，再寻找能让剧情继续的行动。|甲 乙 共同行动|我想把最后一盏灯留给舞台。~我要用它照亮后台的路。~我们试着把灯挂高一点。|哪一句推动了双方接下来的行动？|试着把灯挂高 我想留灯 我要照路|前两句话建立冲突，最后一句提出了可以尝试的行动。
`);

  function illustration(mode,i,opts,note,item){
    const bg=box(0,0,480,260,'#eef5fa');
    const x=80+i*160;
    switch(mode){
      case 'camera':{
        const n=opts[0]==='局部'?2-i:i,s=[.66,2.6,7.1][n];
        return sky()+sun(410,42)+wall+water+at(63,183,1.2,pine)+
          at(240-(n===2?12*s:0),n===2?214:120,s,path('M-216 26Q-19 14 151 24','none','#8c5433',7)+bird())+
          box(0,0,480,13,ink)+box(0,247,480,13,ink);
      }
      case 'era':return bg+at(61,42,.55,cloud)+at(410,48,.8,cloud)+
        many(3,k=>box(42+160*k,173,76,4,k===i?orange:'#c1d5df',2))+
        path('M20 134H453','none',blue,3)+path('M443 126L464 134L443 142Z',blue)+
        many(3,k=>token(80+k*160,134,k===i?coral:blue,k+1)+text(80+k*160,100,opts[k],22,k===i?coral:ink))+
        text(240,226,'从早到晚，间距不按比例',17,'#4d657c');
      case 'direction':return bg+
        at(240,130,1,box(-148,-112,296,224,'#d2e9d1',11)+path('M-115 78Q-25 32 -13 37T120 -94','none','#78b6dc',26)+path('M-100 -104L117 110M-119 -1H120','none','#fffbef',15)+
          dot(0,0,57,'#ffffffde')+path('M0 -60L-15 0H15Z',coral)+path('M0 60L15 0H-15Z',ink)+dot(0,0,6,orange),90*i)+
        many(4,k=>text(240+Math.sin((k+i)*Math.PI/2)*83,138-Math.cos((k+i)*Math.PI/2)*83,'北东南西'[k],21,k===0?coral:ink));
      case 'globe':return bg+dot(233,130,109,'#3774ba')+path('M191 42L243 68L209 117L170 123L142 91L164 61ZM191 140L246 155L216 209L185 182ZM273 58L319 84L309 154L261 142L245 93Z','#8accad')+
        many(5,k=>{const angle=(k-2)*Math.PI/6,dx=109*Math.cos(angle),y=130+109*Math.sin(angle);return path(`M${233-dx} ${y}h${2*dx}`,'none','#d5edff',1.3);})+
        many(3,k=>`<ellipse cx="233" cy="130" rx="${k*38+16}" ry="109" stroke="#d5edff" fill="none"/>`)+
        path('M233 21V239','none','white',1.2)+
        path(['M124 130H361','M139 75.5H361','M178.5 224.4H361'][i],'none',orange,4)+text(411,[138,84,233][i],['0°','30°N','60°S'][i],23,coral);
      case 'rain':return bg+text(58,32,'毫米',18)+
        many(6,k=>{const h=[120,150,80,65,40,20][k];return box(36+k*71,210-h,46,h,k===[0,2,5][i]?orange:blue,4)+text(59+k*71,200-h,h,18)+text(59+k*71,236,(k+7)+'月',18);});
      case 'scale':return bg+path('M41 165H437','none','#b5cadb',3)+many(13,n=>box(41+n*33,151,2,27,ink))+
        box(41,156,33*[3,6,12][i],14,orange)+token(41+33*[3,6,12][i],125,blue,[3,6,12][i])+text(240,64,opts[i],25,ink)+text(40,211,'0',19)+text(437,211,'12',19);
      case 'team':{
        const move=item[10], span=[.01,.5,.99][i];
        const board=box(0,0,480,260,'#498b80')+box(22,17,436,226,'#fff')+box(25,20,430,220,'#498b80')+
          path('M240 20V240M24 89H76V181H24M456 89H404V181H456','none','#e6f1ed')+
          dot(240,130,44,'#fff')+dot(240,130,42,'#498b80');
        if(move===1)return board+path('M111 130Q240 30 369 130Q240 230 111 130','none','#bcd5c8',3)+
          token(110+260*span,130-Math.sin(span*Math.PI)*50,orange,'A')+token(370-260*span,130+Math.sin(span*Math.PI)*50,blue,'B');
        const centres=move===0?[[110,130],[240,130],[370,130]]:[[100,185],[240,66],[380,185]];
        const target=move===0?i:(i+1)%3;
        return board+(move===2?path(`M${centres[i]}L${centres[target]}`,'none','#ffe6a3',5)+dot(centres[target][0]+26,centres[target][1]+17,10,'white'):'')+
          centres.map(([u,v],k)=>token(u,v,k===target?coral:blue,'ABC'[k])).join('');
      }
      case 'care':{
        const face=(coat,hair,style)=>path('M-63 104Q-62 40 0 40Q63 40 63 104Z',coat)+
          box(-13,28,26,29,'#f5b98f',10)+dot(0,0,42,hair)+dot(0,6,37,'#ffcd9b')+
          path(style?'M-37 9Q-12 -5 -15 -19Q13 5 40 2Q33 -47 -6 -39Q-38 -34 -37 9Z':'M-39 0Q-21 -5 -9 -20Q22 2 38 -3Q31 -41 -5 -39Q-36 -35 -39 0Z',hair)+
          dot(-14,6,3,ink)+dot(14,6,3,ink)+path('M-8 19Q0 25 8 19','none',ink);
        return sky()+at(106,150,1.1,face(blue,ink,true))+at(374,150,1.1,face(orange,'#723b31',false))+
          box(80,25,320,53,'white',22)+path(['M111 76V91L131 76','M353 76L371 92V76','M229 76L240 91L251 76'][i],'white')+
          text(240,59,note,Math.min(22,283/note.length),ink)+path('M186 181H294','none','#b3cadd',4)+many(3,k=>dot(190+50*k,181,10,i===k?coral:blue));
      }
      case 'hue':return scene('colour',i,opts,note);
      case 'tone':return scene('sunset',i,opts,note);
      case 'balance':return sky()+sun()+wall+water+at(106+130*i,187,1.23,boat(orange));
      case 'depth':{
        const t=[1,.6,.26][i];
        return sky()+sun()+wall+ground+path('M78 260L240 128L402 260Z','#efd9a8')+path('M0 128H480','none',ink,1)+
          at(240-153*t,128+112*t,1.9*t,pine)+at(240+153*t,128+112*t,1.9*t,pine)+dot(240,128,5,coral);
      }
      case 'forms':return bg+dot(240,130,108,'#fff')+[dot(240,130,78,orange),path('M240 43L153 197H327Z',blue),box(167,57,146,146,'#45886f')][i];
      case 'scaleArt':return bg+many(3,k=>dot(95+k*145,130,k===1?[23,45,75][i]:45,blue));
      case 'repeat':return box(0,0,480,260,'#fbf4df')+many(2,j=>box(18,62+j*134,444,3,orange))+many(3+2*i,k=>at(49+382*k/(2+2*i),130,1,
        many(6,n=>at(0,0,1,path('M0 0Q-14 -23 0 -36Q14 -23 0 0Z',n%2?blue:'#8cbfb6'),60*n))+dot(0,0,7,orange)));
      case 'rhythm':
      case 'beat':{
        const b=item[10],count=mode==='rhythm'?i+1:2,span=408/(count*b);
        return bg+text(240,53,item[11]?'跟着脚步数拍':'用手指点出重音',20)+
          many(count+1,n=>box(35+n*b*span,87,2,94,'#9ab2ca'))+
          many(b*count,k=>at(36+(k+.5)*span,134,1,
            (mode==='beat'&&k%b===i?dot(0,0,29,'#fbd7a1'):'')+dot(0,0,k%b===0?17:k%b===2&&b===4?13:8,k%b===0?coral:blue)+
            (item[11]?at(0,-35,.74,path('M0 10Q-3 -2 -7 -8Q-10 -25 3 -26Q12 -23 8 -2L8 10Z',ink)+box(0,12,9,8,ink,2),k%2?22:-22):'')+text(0,72,k%b+1,17)));
      }
    }
  }
})();

