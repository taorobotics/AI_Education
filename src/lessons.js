// One order for the reader, topic search and offline skill. Only the reader mounts diagrams.
window.BookLessons = (() => {
  'use strict';
  const hasClassic = b => b.grade === 8 && b.term !== '下册' && ['数学', '物理'].includes(b.subject);
  const lessonFor = b => window.STEM(b) || window.ARTS(b);

  const light = {
    key:'light', title:'光的折射',
    question:'一束光从空气斜射入水中，为什么会拐弯？',
    intro:'光在不同介质中传播的速度不同。图中的竖直虚线是法线，入射角和折射角都要从法线量起。',
    prompt:'拖动光源，依次把下方介质换成水、玻璃，比较两次的折射角。',
    explanation:'光从空气斜射进水或普通玻璃时，折射光线向法线偏折。垂直入射时方向不变。这里忽略了界面反射。',
    quiz:{question:'入射角不变且大于 0°，把水换成玻璃时，图中的折射角会怎样？',answers:['增大','减小','保持不变'],correct:1,why:'这里玻璃的折射率比水大，折射光线会更靠近法线。'}
  };
  const triangle = {
    key:'math', title:'三角形的内角和',
    question:'把三角形拉高，再压扁。三个角的和会跟着改变吗？',
    intro:'沿着两条边，分别把底角转动半圈。观察两个底角移到顶点 A 之后，三个角拼成了什么形状。',
    prompt:'拖动橙色顶点 A，再点「拼一拼」。试试三种不同的三角形。',
    explanation:'过 A 作平行于 BC 的直线。由两组内错角分别相等，三角形的三个内角恰好拼成一个平角。',
    quiz:{question:'两个内角分别是 45° 和 80°，第三个角多大？',answers:['45°','55°','65°'],correct:1,why:'从 180° 中依次减去 45° 和 80°，就得到第三个角 55°。'}
  };

  function orderedLessons(book, mountClassic) {
    const main = lessonFor(book);
    const entries = [{...main, key:'main'}];
    if (hasClassic(book)) {
      const physics = book.subject === '物理';
      const first = {...(physics ? light : triangle)};
      if (mountClassic) first.mount = el => mountClassic(el, physics);
      entries.unshift(first);
    }
    if (book.term === '全一册') {
      const other = lessonFor({...book, term:'下册'});
      if (other.title !== main.title) entries.push({...other, key:'other'});
    }
    return entries;
  }
  return {hasClassic, lessonFor, orderedLessons};
})();
