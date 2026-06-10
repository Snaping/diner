/**
 * CSS Diner - 30 个游戏关卡
 * 每个关卡包含: title, description, html, answer, hint, hintSteps
 *
 * 食物元素: plate, bento, sushi, apple, orange, pickle, egg, cake, corn
 * 属性: class, id, for, type, data-*
 */

const LEVELS = [
  // ===== 基础选择器 (1-5) =====
  {
    title: "选择盘子",
    description: "使用<strong>类型选择器</strong>选择所有的盘子",
    html: '<plate></plate><plate></plate><bento></bento>',
    answer: "plate",
    hint: "类型选择器直接使用元素名称",
    hintSteps: [
      "类型选择器就是元素的标签名",
      "桌上有 plate 和 bento 两种元素",
      "答案是: plate"
    ]
  },
  {
    title: "选择便当盒",
    description: "使用<strong>类型选择器</strong>选择所有的便当盒",
    html: '<bento></bento><plate></plate><bento></bento>',
    answer: "bento",
    hint: "跟上一关一样，使用元素的标签名",
    hintSteps: [
      "类型选择器使用元素的标签名",
      "你需要选择所有 bento 元素",
      "答案是: bento"
    ]
  },
  {
    title: "选择特别的盘子",
    description: "使用 <strong>ID 选择器</strong>选择 fancy 盘子",
    html: '<plate></plate><plate id="fancy"></plate><plate></plate>',
    answer: "#fancy",
    hint: "ID 选择器使用 # 符号",
    hintSteps: [
      "ID 选择器以 # 号开头",
      "目标元素的 id 是 \"fancy\"",
      "答案是: #fancy"
    ]
  },
  {
    title: "选择小元素",
    description: "使用<strong>类选择器</strong>选择所有小的元素",
    html: '<apple class="small"></apple><apple></apple><plate><pickle class="small"></pickle></plate><orange class="small"></orange>',
    answer: ".small",
    hint: "类选择器使用 . 符号",
    hintSteps: [
      "类选择器以 . 号开头",
      "目标元素都有 class=\"small\"",
      "答案是: .small"
    ]
  },
  {
    title: "选择所有",
    description: "使用<strong>通配选择器</strong>选择桌上所有的元素",
    html: '<plate></plate><apple></apple><bento></bento><sushi></sushi>',
    answer: "*",
    hint: "有一个特殊的符号可以匹配一切",
    hintSteps: [
      "通配选择器可以选择所有元素",
      "这个符号在正则表达式中也很常见",
      "答案是: *"
    ]
  },

  // ===== 组合选择器 (6-10) =====
  {
    title: "组合类型和类",
    description: "选择所有<strong>小的苹果</strong>",
    html: '<apple class="small"></apple><apple></apple><orange class="small"></orange><apple class="small"></apple>',
    answer: "apple.small",
    hint: "将类型选择器和类选择器组合在一起",
    hintSteps: [
      "你需要同时匹配元素类型和类名",
      "把类型选择器和类选择器连写在一起",
      "答案是: apple.small"
    ]
  },
  {
    title: "多重选择",
    description: "同时选择所有的<strong>盘子和便当盒</strong>",
    html: '<plate></plate><bento></bento><sushi></sushi><plate></plate><bento></bento>',
    answer: "plate, bento",
    hint: "使用逗号可以组合多个选择器",
    hintSteps: [
      "逗号可以分隔多个选择器",
      "每个选择器独立匹配",
      "答案是: plate, bento"
    ]
  },
  {
    title: "后代选择器",
    description: "选择<strong>盘子里面</strong>的苹果",
    html: '<plate><apple></apple></plate><apple></apple><plate><apple></apple></plate>',
    answer: "plate apple",
    hint: "用空格表示后代关系",
    hintSteps: [
      "后代选择器用空格分隔祖先和后代",
      "你需要选择在 plate 内部的 apple",
      "答案是: plate apple"
    ]
  },
  {
    title: "便当里的寿司",
    description: "选择<strong>便当盒里面</strong>的寿司",
    html: '<bento><sushi></sushi></bento><sushi></sushi><bento><sushi></sushi><sushi></sushi></bento>',
    answer: "bento sushi",
    hint: "后代选择器再练一次",
    hintSteps: [
      "和上一关类似，使用空格分隔",
      "祖先是 bento，后代是 sushi",
      "答案是: bento sushi"
    ]
  },
  {
    title: "组合 ID 和后代",
    description: "选择 <strong>#fancy 盘子里面</strong>的苹果",
    html: '<plate><apple></apple></plate><plate id="fancy"><apple></apple><orange></orange></plate>',
    answer: "#fancy apple",
    hint: "把 ID 选择器和后代选择器结合",
    hintSteps: [
      "先用 ID 选择器定位父元素",
      "再用空格和类型选择器定位后代",
      "答案是: #fancy apple"
    ]
  },

  // ===== 子选择器 (11-15) =====
  {
    title: "直接子元素",
    description: "选择<strong>盘子的直接子元素</strong>苹果（不包括嵌套的）",
    html: '<plate><apple></apple><bento><apple></apple></bento></plate><apple></apple>',
    answer: "plate > apple",
    hint: "子选择器使用 > 符号",
    hintSteps: [
      "> 号表示直接子元素关系",
      "它和后代选择器(空格)的区别是只选直接子元素",
      "答案是: plate > apple"
    ]
  },
  {
    title: "fancy 的子元素",
    description: "选择 <strong>#fancy 便当里</strong>的直接子寿司",
    html: '<bento><sushi></sushi></bento><bento id="fancy"><sushi></sushi><plate><sushi></sushi></plate></bento>',
    answer: "#fancy > sushi",
    hint: "组合 ID 选择器和子选择器",
    hintSteps: [
      "先用 #fancy 定位便当",
      "再用 > 选择直接子元素",
      "答案是: #fancy > sushi"
    ]
  },
  {
    title: "盘子上的大橙子",
    description: "选择<strong>盘子直接包含的大橙子</strong>",
    html: '<plate><orange class="big"></orange><bento><orange class="big"></orange></bento></plate><orange class="big"></orange>',
    answer: "plate > orange.big",
    hint: "组合子选择器和类选择器",
    hintSteps: [
      "需要三个条件：在 plate 里、是直接子元素、类名是 big",
      "用 > 连接父子关系，用 . 连接类名",
      "答案是: plate > orange.big"
    ]
  },
  {
    title: "多层子选择器",
    description: "选择<strong>盘子里便当里</strong>的寿司",
    html: '<plate><bento><sushi></sushi></bento></plate><bento><sushi></sushi></bento><plate><sushi></sushi></plate>',
    answer: "plate > bento > sushi",
    hint: "可以链式使用多个 > 选择器",
    hintSteps: [
      "从外到内：plate > bento > sushi",
      "每个 > 都表示直接父子关系",
      "答案是: plate > bento > sushi"
    ]
  },
  {
    title: "子选择器与类",
    description: "选择<strong>便当盒的直接子元素中</strong>小的元素",
    html: '<bento><sushi class="small"></sushi><plate><egg class="small"></egg></plate></bento><sushi class="small"></sushi>',
    answer: "bento > .small",
    hint: "子选择器可以和类选择器组合",
    hintSteps: [
      "在 bento 的直接子元素中寻找",
      "目标元素有 small 类名",
      "答案是: bento > .small"
    ]
  },

  // ===== 属性选择器 (16-20) =====
  {
    title: "有属性的元素",
    description: "选择所有<strong>带有 for 属性</strong>的元素",
    html: '<plate for="you"></plate><plate></plate><bento for="me"></bento><plate for="everyone"></plate>',
    answer: "[for]",
    hint: "方括号 [] 可以匹配有某个属性的元素",
    hintSteps: [
      "属性选择器使用方括号 []",
      "只写属性名表示\"有这个属性就行\"",
      "答案是: [for]"
    ]
  },
  {
    title: "属性值匹配",
    description: "选择 <strong>type 为 round</strong> 的盘子",
    html: '<plate type="round"></plate><plate type="square"></plate><plate type="round"></plate><bento type="round"></bento>',
    answer: 'plate[type="round"]',
    hint: "在属性选择器中指定值",
    hintSteps: [
      "属性选择器可以用 = 指定精确值",
      "格式是 element[attr=\"value\"]",
      "答案是: plate[type=\"round\"]"
    ]
  },
  {
    title: "属性值包含",
    description: "选择 <strong>type 包含 \"ber\"</strong> 的元素",
    html: '<apple type="blueberry"></apple><orange type="number"></orange><apple type="cherry"></apple><pickle type="cucumber"></pickle>',
    answer: '[type*="ber"]',
    hint: "使用 *= 匹配包含某字符串的属性值",
    hintSteps: [
      "*= 表示属性值中包含某个子字符串",
      "blueberry 和 number 和 cucumber 都包含 \"ber\"",
      "答案是: [type*=\"ber\"]"
    ]
  },
  {
    title: "属性值开头",
    description: "选择 <strong>type 以 \"big\" 开头</strong>的元素",
    html: '<plate type="big-round"></plate><plate type="small"></plate><bento type="big-square"></bento><apple type="bigapple"></apple>',
    answer: '[type^="big"]',
    hint: "使用 ^= 匹配以某字符串开头的属性值",
    hintSteps: [
      "^= 表示属性值以某个字符串开头",
      "big-round、big-square、bigapple 都以 \"big\" 开头",
      "答案是: [type^=\"big\"]"
    ]
  },
  {
    title: "属性值结尾",
    description: "选择 <strong>type 以 \"ry\" 结尾</strong>的元素",
    html: '<apple type="cherry"></apple><apple type="strawberry"></apple><orange type="savory"></orange><pickle type="crispy"></pickle>',
    answer: '[type$="ry"]',
    hint: "使用 $= 匹配以某字符串结尾的属性值",
    hintSteps: [
      "$= 表示属性值以某个字符串结尾",
      "cherry、strawberry 和 savory 都以 \"ry\" 结尾",
      "答案是: [type$=\"ry\"]"
    ]
  },

  // ===== 伪类选择器 (21-25) =====
  {
    title: "第一个子元素",
    description: "选择<strong>第一个</strong>盘子",
    html: '<plate></plate><plate></plate><bento></bento><plate></plate>',
    answer: "plate:first-child",
    hint: "使用 :first-child 伪类",
    hintSteps: [
      ":first-child 匹配作为父元素第一个子元素的元素",
      "结合类型选择器来限定元素类型",
      "答案是: plate:first-child"
    ]
  },
  {
    title: "最后的便当",
    description: "选择<strong>最后一个</strong>便当盒",
    html: '<bento></bento><plate></plate><plate></plate><bento></bento>',
    answer: "bento:last-child",
    hint: "使用 :last-child 伪类",
    hintSteps: [
      ":last-child 匹配作为父元素最后一个子元素的元素",
      "最后一个元素刚好是 bento",
      "答案是: bento:last-child"
    ]
  },
  {
    title: "第 N 个元素",
    description: "选择<strong>第 3 个</strong>元素",
    html: '<plate></plate><bento></bento><sushi></sushi><plate></plate>',
    answer: ":nth-child(3)",
    hint: "使用 :nth-child(n) 选择指定位置的元素",
    hintSteps: [
      ":nth-child(n) 选择第 n 个子元素",
      "计数从 1 开始",
      "答案是: :nth-child(3)"
    ]
  },
  {
    title: "奇数苹果",
    description: "选择<strong>第奇数个</strong>苹果（第 1、3 个）",
    html: '<apple></apple><apple></apple><apple></apple><apple></apple>',
    answer: "apple:nth-child(odd)",
    hint: "nth-child 可以使用 odd 和 even 关键字",
    hintSteps: [
      ":nth-child() 支持 odd（奇数）和 even（偶数）",
      "结合 apple 类型选择器",
      "答案是: apple:nth-child(odd)"
    ]
  },
  {
    title: "独生子",
    description: "选择<strong>盘子里唯一的子元素</strong>",
    html: '<plate><apple></apple></plate><plate><apple></apple><orange></orange></plate><plate><sushi></sushi></plate>',
    answer: "plate > :only-child",
    hint: "使用 :only-child 匹配没有兄弟的元素",
    hintSteps: [
      ":only-child 选择是其父元素唯一子元素的元素",
      "第一个盘子只有一个苹果，第三个盘子只有一个寿司",
      "答案是: plate > :only-child"
    ]
  },

  // ===== 兄弟选择器 (26-28) =====
  {
    title: "相邻兄弟",
    description: "选择<strong>紧跟在盘子后面</strong>的便当盒",
    html: '<plate></plate><bento></bento><bento></bento><plate></plate><bento></bento>',
    answer: "plate + bento",
    hint: "使用 + 号选择相邻兄弟元素",
    hintSteps: [
      "+ 号选择紧跟在某元素后面的兄弟元素",
      "第一个 plate 后面紧跟 bento，第二个 plate 后面也紧跟 bento",
      "答案是: plate + bento"
    ]
  },
  {
    title: "通用兄弟",
    description: "选择<strong>盘子后面所有</strong>的寿司",
    html: '<sushi></sushi><plate></plate><sushi></sushi><bento></bento><sushi></sushi>',
    answer: "plate ~ sushi",
    hint: "使用 ~ 号选择后续所有兄弟元素",
    hintSteps: [
      "~ 号选择某元素后面的所有指定类型的兄弟",
      "不需要紧邻，只要在后面就行",
      "答案是: plate ~ sushi"
    ]
  },
  {
    title: "兄弟组合",
    description: "选择<strong>紧跟在便当后面的盘子里</strong>的苹果",
    html: '<bento></bento><plate><apple></apple></plate><plate><apple></apple></plate>',
    answer: "bento + plate > apple",
    hint: "组合兄弟选择器和子选择器",
    hintSteps: [
      "先用 + 找到紧跟 bento 的 plate",
      "再用 > 找到 plate 里的 apple",
      "答案是: bento + plate > apple"
    ]
  },

  // ===== 高级组合 (29-30) =====
  {
    title: "综合挑战",
    description: "选择<strong>第一个盘子里的小苹果</strong>",
    html: '<plate><apple class="small"></apple><orange></orange></plate><plate><apple class="small"></apple></plate><apple class="small"></apple>',
    answer: "plate:first-child > apple.small",
    hint: "组合伪类、子选择器和类选择器",
    hintSteps: [
      "需要三步：定位第一个 plate → 找直接子元素 → 匹配 apple.small",
      "使用 :first-child 定位第一个 plate",
      "答案是: plate:first-child > apple.small"
    ]
  },
  {
    title: "终极考验",
    description: "选择<strong>第二个便当里不是小号</strong>的寿司",
    html: '<bento><sushi class="small"></sushi><sushi></sushi></bento><bento><sushi class="small"></sushi><sushi></sushi><sushi></sushi></bento>',
    answer: "bento:nth-child(2) > sushi:not(.small)",
    hint: "组合 nth-child、子选择器和 :not() 伪类",
    hintSteps: [
      "分步拆解：找第二个 bento → 选直接子 sushi → 排除 .small",
      ":not(.small) 可以排除有 small 类的元素",
      "答案是: bento:nth-child(2) > sushi:not(.small)"
    ]
  }
];

// 食物元素的 emoji 映射
const FOOD_EMOJIS = {
  plate: '🍽️',
  bento: '🍱',
  sushi: '🍣',
  apple: '🍎',
  orange: '🍊',
  pickle: '🥒',
  egg: '🥚',
  cake: '🍰',
  corn: '🌽'
};

// 食物元素的中文名映射
const FOOD_NAMES = {
  plate: '盘子',
  bento: '便当',
  sushi: '寿司',
  apple: '苹果',
  orange: '橙子',
  pickle: '泡菜',
  egg: '鸡蛋',
  cake: '蛋糕',
  corn: '玉米'
};
