/* =========================================================
 * cognitive_lab.js — 认知效率实验室（4 大内生融合高卷入新玩法）
 * 严格基于儿童认知科学与实证研究：
 *   1. two_tier（二阶原理诊断：结论 + 依据，盲猜蒙对率 25% → 6.25%）
 *   2. math_sim（直觉微仿真沙盒：乘法点子阵魔方 + 小数元角分互动钱盘）
 *   3. parsons（帕森斯段落排排站：点击排序 + 剔除跑题流水账干扰块 + 行级反馈）
 *   4. error_detective（马虎小熊错例侦探：4步定位病灶→病因→修正）
 * 全部支持：零打字、中文二次点击慢放朗读、反盲猜温和暂停、考场拿分对齐卡
 * ========================================================= */

window.CognitiveLab = (function () {
  let active = null;
  let onDoneCallback = null;
  let pauseTimer = null;

  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // 答错的选项置灰锁定，不能反复点同一个错项
  function wrongAttr(it, key) {
    return it._wrong && it._wrong.includes(key) ? 'disabled data-elim="1"' : "";
  }
  function markWrongItem(it, key) {
    if (!it._wrong) it._wrong = [];
    if (!it._wrong.includes(key)) it._wrong.push(key);
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // =========================================================
  // 数据 1：二阶诊断题库（12 道三上语数最高频“蒙对假掌握”陷阱）
  // =========================================================
  const TWO_TIER_ITEMS = [
    {
      id: "t2_m1", subject: "math", unit: 5, tag: "数学·认识角",
      q: "把一个角画在草稿纸上，用直尺把它的两条边再画长一倍，这个角的大小会怎样？",
      t1Answer: "大小完全不变",
      t1Options: ["大小完全不变", "变大了一倍", "变小了一半", "变成直角了"],
      t2Prompt: "选出支撑这个结论的真正原因：",
      t2Answer: "角的大小只和两条边张开的开口大小有关，与边画多长无关",
      t2Options: [
        "角的大小只和两条边张开的开口大小有关，与边画多长无关",
        "因为直尺画的线太细了，所以看不出变大",
        "只有用圆规画才会变大，用直尺画不会变",
        "因为两条边都变长了，相互抵消所以不变"
      ],
      misconception: "误以为角的边越长角越大"
    },
    {
      id: "t2_m2", subject: "math", unit: 7, tag: "数学·小数比大小",
      q: "商店里草莓糖卖 4.6 元，芒果糖卖 4.09 元，哪一种糖更贵？",
      t1Answer: "4.6 元更贵",
      t1Options: ["4.6 元更贵", "4.09 元更贵", "一样贵", "无法比较"],
      t2Prompt: "为什么是这个结果？选出正确原理：",
      t2Answer: "整数都是 4 元，再比小数第一位（角）：6 角比 0 角大",
      t2Options: [
        "整数都是 4 元，再比小数第一位（角）：6 角比 0 角大",
        "因为小数点后面位数越短的数一定越大",
        "因为 09 的 0 不算数，所以 4.09 等于 4.9",
        "因为 4.6 比 4.09 少写了一个 0，所以更大"
      ],
      misconception: "套用整数位数误以为 4.09 > 4.6"
    },
    {
      id: "t2_m3", subject: "math", unit: 7, tag: "数学·小数写法",
      q: "一支可爱的樱花橡皮标价「3 元 8 分」，写成小数应该是多少元？",
      t1Answer: "3.08 元",
      t1Options: ["3.08 元", "3.8 元", "3.80 元", "0.38 元"],
      t2Prompt: "为什么要这样写？",
      t2Answer: "小数第一位是“角”、第二位是“分”；角的位置没有数，必须写 0 占位",
      t2Options: [
        "小数第一位是“角”、第二位是“分”；角的位置没有数，必须写 0 占位",
        "因为 3 和 8 中间随便加个 0 比较好看",
        "因为 1 元等于 10 分，所以 8 分要往后退一位",
        "因为所有小于 10 的数字前面都必须加 0"
      ],
      misconception: "写小数漏掉十分位 0 占位（3元8分写成3.8元）"
    },
    {
      id: "t2_m4", subject: "math", unit: 1, tag: "数学·混合运算",
      q: "计算算式「24 + 6 × 3」的正确结果是多少？",
      t1Answer: "42",
      t1Options: ["42", "90", "33", "78"],
      t2Prompt: "为什么不能从左往右先算 24 + 6？",
      t2Answer: "算式里没有小括号时，要先算乘法 6×3=18，再算加法 24+18=42",
      t2Options: [
        "算式里没有小括号时，要先算乘法 6×3=18，再算加法 24+18=42",
        "因为 6 和 3 的数字比 24 小，所以先算小的",
        "因为右边离等号更近，所以从右往左算",
        "因为加法算起来太慢，老师规定先算乘法"
      ],
      misconception: "混合运算忽视先乘除后加减，习惯从左往右硬算"
    },
    {
      id: "t2_m5", subject: "math", unit: 5, tag: "数学·剪正方形",
      q: "在一张长 10 厘米、宽 6 厘米的长方形彩纸上，剪下一个最大的正方形，它的边长是多少？",
      t1Answer: "6 厘米",
      t1Options: ["6 厘米", "10 厘米", "4 厘米", "8 厘米"],
      t2Prompt: "为什么最大只能是这个长度？",
      t2Answer: "正方形四条边必须一样长，长方形较短的宽只有 6 厘米，再长就剪不出来了",
      t2Options: [
        "正方形四条边必须一样长，长方形较短的宽只有 6 厘米，再长就剪不出来了",
        "因为 10 减 6 等于 4，再加 2 等于 6",
        "因为剪完以后一定要剩下一条边",
        "因为长方形只能对折一次变成 6 厘米"
      ],
      misconception: "剪最大正方形时误用长边或长减宽"
    },
    {
      id: "t2_m6", subject: "math", unit: 6, tag: "数学·搭配学问",
      q: "奶茶店有 2 种茶底和 3 种小料，每次选 1 种茶底配 1 种小料，共有几种点法？",
      t1Answer: "6 种",
      t1Options: ["6 种", "5 种", "4 种", "9 种"],
      t2Prompt: "为什么用乘法 2 × 3 而不是加法 2 + 3？",
      t2Answer: "每 1 种茶底都可以分别搭配 3 种小料，有 2 个 3 种，合起来是 2×3=6 种",
      t2Options: [
        "每 1 种茶底都可以分别搭配 3 种小料，有 2 个 3 种，合起来是 2×3=6 种",
        "因为三年级正在学乘法，所以题目全部用乘法",
        "因为加法算出来的 5 是单数，不好听",
        "因为还要加上一杯白开水，所以多 1 种"
      ],
      misconception: "搭配组合问题误用加法而非乘法"
    },
    {
      id: "t2_c1", subject: "chinese", unit: 3, tag: "语文·修改病句",
      q: "句子「菜园里种了很多蔬菜，有土豆、黄瓜、西瓜和西红柿。」应该怎样修改？",
      t1Answer: "用删除符号去掉“、西瓜”",
      t1Options: ["用删除符号去掉“、西瓜”", "把“西红柿”删掉", "在后面加上“香蕉”", "句子完全没毛病"],
      t2Prompt: "为什么要这样修改？",
      t2Answer: "分类矛盾：西瓜属于水果而不是蔬菜，不能放在“蔬菜”清单里",
      t2Options: [
        "分类矛盾：西瓜属于水果而不是蔬菜，不能放在“蔬菜”清单里",
        "因为菜园子太小了，种不下四种东西",
        "因为“西瓜”和“西红柿”都带“西”字重复了",
        "因为冬天买不到西瓜"
      ],
      misconception: "修改病句无法识别“概念归类不当”"
    },
    {
      id: "t2_c2", subject: "chinese", unit: 1, tag: "语文·形近字",
      q: "「红旗在操场上迎风（   ）扬」括号里应该填哪个字？",
      t1Answer: "飘",
      t1Options: ["飘", "漂", "票", "瓢"],
      t2Prompt: "用偏旁表意法说明为什么选这个字：",
      t2Answer: "红旗靠风吹动才飞扬，所以选带“风”字旁的“飘”；三点水“漂”与水有关",
      t2Options: [
        "红旗靠风吹动才飞扬，所以选带“风”字旁的“飘”；三点水“漂”与水有关",
        "因为“飘”笔画更多，写出来更气派",
        "因为“漂”只能用在“漂亮”这一个词里",
        "两个字读音一样，其实换着用也可以"
      ],
      misconception: "混淆形近同音字「飘」与「漂」的偏旁表意"
    },
    {
      id: "t2_c3", subject: "chinese", unit: 8, tag: "语文·近义词",
      q: "「白求恩大夫在手术台旁，（   ）工作了六十九个小时。」应该填哪个词？",
      t1Answer: "连续",
      t1Options: ["连续", "陆续", "继续", "断续"],
      t2Prompt: "为什么不选「陆续」或「继续」？",
      t2Answer: "“连续”表示一个接一个中间没停过；“陆续”是有先有后到达，“继续”是停下后再接着做",
      t2Options: [
        "“连续”表示一个接一个中间没停过；“陆续”是有先有后到达，“继续”是停下后再接着做",
        "因为后面有数字 69，有数字就必须填“连续”",
        "因为“陆续”只能用来写动物不能写医生",
        "三个词意思完全一样，这里只是课本习惯"
      ],
      misconception: "混淆「陆续 / 继续 / 连续」语境差别"
    },
    {
      id: "t2_c4", subject: "chinese", unit: 6, tag: "语文·中心句",
      q: "「秋天的雨，有一盒五彩缤纷的颜料。你看，它把黄色给了银杏树，把红色给了枫树……」这段话围绕哪一句来写？",
      t1Answer: "第一句：秋天的雨，有一盒五彩缤纷的颜料。",
      t1Options: [
        "第一句：秋天的雨，有一盒五彩缤纷的颜料。",
        "第二句：它把黄色给了银杏树。",
        "第三句：把红色给了枫树。",
        "这一段没有中心句。"
      ],
      t2Prompt: "判断它是中心句的依据是什么？",
      t2Answer: "第一句先总说颜色特别多，后面的银杏黄、枫树红全都在具体证明“五彩缤纷”",
      t2Options: [
        "第一句先总说颜色特别多，后面的银杏黄、枫树红全都在具体证明“五彩缤纷”",
        "因为第一句话字数最多，所以就是中心句",
        "因为这句话里有“颜料”两个难字",
        "只要是一段话的第一句，不用看内容就一定是中心句"
      ],
      misconception: "找段落中心句不理解“总—分”支撑关系"
    },
    {
      id: "t2_c5", subject: "chinese", unit: 3, tag: "语文·修改病句",
      q: "句子「他穿着一件灰色的上衣，一顶蓝色的帽子。」少了什么？",
      t1Answer: "用增补符号在“一顶”前加上“戴着”",
      t1Options: ["用增补符号在“一顶”前加上“戴着”", "把“灰色”改成“红色”", "删掉“一顶蓝色的帽子”", "把“穿着”改成“拿着”"],
      t2Prompt: "这句话错在哪条搭配规律上？",
      t2Answer: "动宾搭配不当：上衣可以“穿着”，但帽子不能“穿着”，必须搭配动词“戴着”",
      t2Options: [
        "动宾搭配不当：上衣可以“穿着”，但帽子不能“穿着”，必须搭配动词“戴着”",
        "因为灰色和蓝色搭配在一起不好看",
        "因为句子太短了，不够 20 个字",
        "因为不能同时写两件衣服"
      ],
      misconception: "未能发现句子中缺动词导致的动宾搭配不当"
    },
    {
      id: "t2_m7", subject: "math", unit: 4, tag: "数学·观察物体",
      q: "妙想站在茶壶右边看到壶嘴朝右，淘气走到对面从茶壶左边看，他看到的壶嘴朝向哪边？",
      t1Answer: "朝左",
      t1Options: ["朝左", "依然朝右", "朝上", "看不见壶嘴"],
      t2Prompt: "空间观察的规律是什么？",
      t2Answer: "两个人面对面从相反方向观察同一件物体时，看到的左右方向正好相反",
      t2Options: [
        "两个人面对面从相反方向观察同一件物体时，看到的左右方向正好相反",
        "因为茶壶自己悄悄转了一圈",
        "因为男孩子和女孩子看东西方向不一样",
        "因为站得离茶壶越远方向就会反过来"
      ],
      misconception: "相对位置观察物体时未做左右方向反转"
    },
    {
      id: "t2_c6", subject: "chinese", unit: 4, tag: "语文·口字旁归类",
      q: "「咬、嚼、咽、啃」和「叫、喊、吵、唤」都带口字旁，哪一组表示「吃东西的动作」？",
      t1Answer: "咬、嚼、咽、啃",
      t1Options: ["咬、嚼、咽、啃", "叫、喊、吵、唤", "两组全都是吃东西", "两组都表示声音"],
      t2Prompt: "课本语文园地里，口字旁的字按意思可以怎么分？",
      t2Answer: "口字旁汉字可以按作用归类：咬嚼咽啃跟“吃”有关，叫喊吵唤跟“发声”有关",
      t2Options: [
        "口字旁汉字可以按作用归类：咬嚼咽啃跟“吃”有关，叫喊吵唤跟“发声”有关",
        "只要带口字旁的字，全都只跟吃饭有关",
        "带口字旁的字笔画越多就越表示吃东西",
        "这两组只是随机拼在一起，没有规律"
      ],
      misconception: "未掌握语文园地口字旁汉字按词义归类的规律"
    },
    {
      id: "t2_c7", subject: "chinese", unit: 4, tag: "语文·对话标点",
      q: "「“不要紧，”小公鸡说道，“第一次能这样就很不错了。”」为什么“小公鸡说道”后面用逗号而不是冒号？",
      t1Answer: "因为提示语在两段话的中间，前面和后面都是小公鸡说的话",
      t1Options: [
        "因为提示语在两段话的中间，前面和后面都是小公鸡说的话",
        "因为小公鸡说话声音很小，不能用冒号",
        "因为句子太长了，冒号只能用在短句里",
        "这里其实是印错了，应该改成冒号"
      ],
      t2Prompt: "请总结引号提示语标点的黄金规律：",
      t2Answer: "提示语在前用冒号，提示语在中间用逗号，提示语在最后用句号",
      t2Options: [
        "提示语在前用冒号，提示语在中间用逗号，提示语在最后用句号",
        "不管提示语在哪儿，后面统统加冒号",
        "提示语在中间要用句号把话断开",
        "对话句子里根本不需要看提示语位置"
      ],
      misconception: "对话提示语在中间或末尾时仍误用冒号"
    },
    {
      id: "t2_c8", subject: "chinese", unit: 3, tag: "语文·阅读预测",
      q: "读童话《总也倒不了的老屋》时，哪种「预测」方法才符合课本教的阅读策略？",
      t1Answer: "结合题目、插图、前文老屋每次都帮忙的规律，顺着线索猜测下面会发生什么",
      t1Options: [
        "结合题目、插图、前文老屋每次都帮忙的规律，顺着线索猜测下面会发生什么",
        "完全不看前文，想到什么外星人就随便编什么",
        "必须猜得和作者一字不差，猜不一样就是读错了",
        "先把最后一页翻开偷看结局，再回来装作猜对"
      ],
      t2Prompt: "为什么这样的预测才是真正有用的阅读本领？",
      t2Answer: "预测必须有依据（题目、插图、前文线索或生活经验），即使和原文不同，也能帮我们读得更投入",
      t2Options: [
        "预测必须有依据（题目、插图、前文线索或生活经验），即使和原文不同，也能帮我们读得更投入",
        "因为猜错了老师就会扣分，所以不能随便猜",
        "因为只有看插图才算预测，读文字不算",
        "因为每篇童话的结局都一模一样，背下来就行"
      ],
      misconception: "把阅读预测误解为无依据瞎猜或必须猜中标准答案"
    }
  ];

  // =========================================================
  // 数据 2：数学直觉微仿真沙盒动态活题引擎（点子阵魔方 + 元角分小数钱盘）
  // =========================================================
  const DOT_ARRAY_PAIRS = [
    [4, 6], [4, 7], [4, 8], [4, 9],
    [5, 7], [5, 8], [5, 9],
    [6, 6], [6, 7], [6, 8], [6, 9],
    [7, 6], [7, 7], [7, 8], [7, 9],
    [8, 6], [8, 7], [8, 8], [8, 9],
    [9, 6], [9, 7], [9, 8], [9, 9]
  ];

  const COIN_SHOP_ITEMS = [
    { name: "樱花橡皮", unitWord: "一块" },
    { name: "珍珠奶茶", unitWord: "一杯" },
    { name: "脆皮小鸡块", unitWord: "一份" },
    { name: "草莓棒棒糖", unitWord: "一根" },
    { name: "云朵贴纸包", unitWord: "一袋" },
    { name: "小猫荧光笔", unitWord: "一支" },
    { name: "蜂蜜奶油面包", unitWord: "一个" },
    { name: "星空便利贴", unitWord: "一本" },
    { name: "水果软糖", unitWord: "一盒" },
    { name: "彩虹直尺", unitWord: "一把" }
  ];

  function buildDotArrayPool() {
    const st = window.AppStore ? window.AppStore.getState() : { mulMatrix: {} };
    return DOT_ARRAY_PAIRS.map(([r, c]) => {
      const lo = Math.min(r, c);
      const hi = Math.max(r, c);
      const mulRec = st.mulMatrix && st.mulMatrix[`${lo}x${hi}`];
      const splitCol = Math.min(5, Math.max(1, c - 2));
      const rightCols = c - splitCol;
      const needSplit = c >= 7;
      const initRows = Math.max(2, r - (2 + (r % 2)));
      const initCols = Math.max(3, c - (2 + (c % 2)));
      const total = r * c;
      return {
        id: `sim_mul_${r}x${c}`,
        kind: "dot_array",
        subject: "math",
        unit: 6,
        tag: `mul_${lo}`,
        isWeak: Boolean(mulRec && (mulRec.status === "red" || mulRec.status === "yellow")),
        title: `点子阵魔方 · 看见 ${r} × ${c}`,
        prompt: needSplit
          ? `拨动行数和列数按钮，摆出「${r} 行、每行 ${c} 颗星」的点子阵，再点一次「✂️ 拆分线」看看怎么把 ${r}×${c} 拆成两块好算的口诀！`
          : `拨动行数和列数按钮，亲手摆出「${r} 行、每行 ${c} 颗星」的点子阵，亲眼数出 ${r}×${c} 等于几！`,
        targetRows: r,
        targetCols: c,
        initRows,
        initCols,
        needSplit,
        discoveryNote: needSplit
          ? `太直观啦！${r}×${c} 可以拆成 ${r}×${splitCol}=${r * splitCol} 和 ${r}×${rightCols}=${r * rightCols}，合起来正好 ${total}！`
          : `瞧！${r} 行每行 ${c} 颗星，合起来一共有 ${total} 颗小星星（${r} × ${c} = ${total}）！`
      };
    });
  }

  function buildDecimalCoinPool() {
    const items = shuffle(COIN_SHOP_ITEMS);
    const pickGoods = (i) => items[i % items.length];
    const randBetween = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
    const pool = [];

    // 类型 A：十分位（角）补 0 占位易错型（如 3.08、5.04）
    for (let i = 0; i < 4; i++) {
      const y = randBetween(1, 8);
      const f = randBetween(2, 9);
      const g = pickGoods(i);
      const str = `${y}.0${f}`;
      pool.push({
        id: `sim_coin_z0_${y}_0_${f}`,
        kind: "decimal_coins",
        subject: "math",
        unit: 7,
        tag: "coin_zero_jiao",
        title: `小数钱盘 · 亲手凑出 ${str} 元`,
        prompt: `${g.unitWord}${g.name}标价「${str} 元」。想一想：小数点后第一位、第二位分别代表几角、几分？把对应的硬币放进收银盘！`,
        targetYuan: y,
        targetJiao: 0,
        targetFen: f,
        targetStr: str,
        discoveryNote: `${y} 个 1 元 + 0 个 1 角 + ${f} 个 1 分 = ${str} 元！没有 1 角就一定要写 0 占位！`
      });
    }

    // 类型 B：末尾 0 简写型（如 8.5 元 = 8.50 元）
    for (let i = 0; i < 4; i++) {
      const y = randBetween(2, 9);
      const j = randBetween(1, 9);
      const g = pickGoods(i + 4);
      const str = `${y}.${j}0`;
      pool.push({
        id: `sim_coin_end0_${y}_${j}_0`,
        kind: "decimal_coins",
        subject: "math",
        unit: 7,
        tag: "coin_tail_zero",
        title: `小数钱盘 · 凑出 ${y}.${j} 元`,
        prompt: `${g.unitWord}${g.name}标价「${y}.${j} 元」。放进对应的 1 元和 1 角硬币，凑出正好 ${str} 元吧！`,
        targetYuan: y,
        targetJiao: j,
        targetFen: 0,
        targetStr: str,
        discoveryNote: `${y} 个 1 元 + ${j} 个 1 角 = ${str} 元（小数末尾的 0 可以省略写作 ${y}.${j} 元）！`
      });
    }

    // 类型 C：元角分三位全满型（如 2.34、6.47）
    for (let i = 0; i < 4; i++) {
      const y = randBetween(1, 7);
      const j = randBetween(1, 8);
      let f = randBetween(1, 9);
      if (f === j) f = (f % 9) + 1;
      const g = pickGoods(i + 7);
      const str = `${y}.${j}${f}`;
      pool.push({
        id: `sim_coin_full_${y}_${j}_${f}`,
        kind: "decimal_coins",
        subject: "math",
        unit: 7,
        tag: "coin_full_digits",
        title: `小数钱盘 · 标价 ${str} 元`,
        prompt: `${g.unitWord}${g.name}标价「${str} 元」。按“元 . 角 分”的数位放进对应数量的硬币吧！`,
        targetYuan: y,
        targetJiao: j,
        targetFen: f,
        targetStr: str,
        discoveryNote: `小数点左边是元，右边第一位是角、第二位是分：${y} 元 ${j} 角 ${f} 分 = ${str} 元！`
      });
    }
    return pool;
  }

  function buildMathSimSession(maxUnit) {
    const dotPool = buildDotArrayPool();
    const allowDecimal = !maxUnit || maxUnit >= 7;
    const dotNeed = allowDecimal ? 2 : 4;
    const pickedDots = window.LearningEngine && window.LearningEngine.pickSmartQuestions
      ? window.LearningEngine.pickSmartQuestions(dotPool, dotNeed, {
          bucket: "cog_sim_dot",
          keyFn: x => x.id,
          fsrsKeyFn: x => `mul:${Math.min(x.targetRows, x.targetCols)}x${Math.max(x.targetRows, x.targetCols)}`,
          topicFn: x => x.tag,
          extraPriorityFn: x => x.isWeak,
          dueRatio: 0.5
        })
      : shuffle(dotPool).slice(0, dotNeed);

    let mixed;
    if (!allowDecimal) {
      mixed = pickedDots;
    } else {
      const coinPool = buildDecimalCoinPool();
      const pickedCoins = window.LearningEngine && window.LearningEngine.pickSmartQuestions
        ? window.LearningEngine.pickSmartQuestions(coinPool, 2, {
            bucket: "cog_sim_coin",
            keyFn: x => x.id,
            topicFn: x => x.tag,
            dueRatio: 0
          })
        : shuffle(coinPool).slice(0, 2);

      // 交替穿插点子阵与小数钱盘，并随机决定哪种先开场
      mixed = Math.random() < 0.5
        ? [pickedDots[0], pickedCoins[0], pickedDots[1], pickedCoins[1]]
        : [pickedCoins[0], pickedDots[0], pickedCoins[1], pickedDots[1]];
    }

    return mixed.filter(Boolean).map(t => ({
      ...t,
      rows: t.initRows || 4,
      cols: t.initCols || 4,
      splitOn: false,
      yuan: 0,
      jiao: 0,
      fen: 0
    }));
  }

  // =========================================================
  // 数据 3：帕森斯段落排排站（4 块正确结构句 + 1 块跑题流水账干扰块）
  // =========================================================
  const PARSONS_ITEMS = [
    {
      id: "par1", unit: 6, title: "写景《这儿真美》· 排好总分骨架",
      goal: "按「① 总起中心句 → ② 写树叶景色 → ③ 写草地与声音 → ④ 结尾赞美」排好 4 块，把那块「跑题流水账」留在外面别选！",
      correctOrder: [
        "我们的校园一年四季都很迷人，其中最美的要数秋天的银杏大道。",
        "阳光洒在树梢上，满树金黄的银杏叶像一把把精致的小扇子，随风打着旋儿飘落。",
        "同学们踩在厚厚的落叶地毯上，脚下响起“沙沙”的音乐声，欢笑声传得好远。",
        "金黄的落叶配着清脆的笑声，秋天的校园真像一幅百看不厌的画卷！"
      ],
      distractor: "今天中午食堂吃的是西红柿炒鸡蛋，我喝了一碗紫菜蛋花汤，吃得饱饱的。",
      distractorTip: "「中午食堂吃西红柿炒鸡蛋」和校园秋天景色毫无关系，属于跑题流水账，千万别选进正文！"
    },
    {
      id: "par2", unit: 5, title: "观察《我家小猫》· 从外形到趣事",
      goal: "按「① 引出小猫 → ② 写外形颜色 → ③ 放大好玩动作 → ④ 表达喜爱」排好 4 块，踢出跑题流水账！",
      correctOrder: [
        "外婆家的小院里养着一只奶黄色的布丁小猫，圆滚滚的特别讨人喜欢。",
        "它一身毛茸茸的绒毛摸起来像棉花糖，两只碧绿的大眼睛亮得像玻璃弹珠。",
        "只要我一晃逗猫棒，它就猛地弓起背，“嗖”地扑上去用软肉垫拍打羽毛，逗得我咯咯直笑。",
        "有这样一只机灵又温柔的小猫陪伴，周末的时光每天都充满欢笑！"
      ],
      distractor: "妈妈昨天在网上买了一双白色运动鞋，快递叔叔下午三点才送到小区门口。",
      distractorTip: "「妈妈买运动鞋」和小猫完全没关系，这是跑题流水账干扰块！"
    },
    {
      id: "par3", unit: 1, title: "写人《猜猜他是谁》· 卖关子结构",
      goal: "按「① 描写外貌特征 → ② 介绍性格特点 → ③ 讲一件助人小事 → ④ 反问大家来猜」排好 4 块，踢出跑题句！",
      correctOrder: [
        "我们班有一位好朋友，她扎着高高的马尾辫，一笑起来眼睛就弯成两道可爱的小月牙。",
        "她不仅爱笑，还是全班公认的热心肠，不管谁遇到困难她都会第一时间凑过来帮忙。",
        "上周三数学课我忘了带直尺急得满头汗，她立刻悄悄把自己的粉色小尺子推到我桌边合用。",
        "这么善良又爱笑的小伙伴，你一定猜出她是谁了吧？快大声说出她的名字吧！"
      ],
      distractor: "学校操场旁边种了十棵大柳树，每到春天柳枝就会抽出嫩绿的新芽。",
      distractorTip: "「操场旁边的柳树」是在写景不是写这位同学，快把它踢出正文！"
    },
    {
      id: "par4", unit: 8, title: "写事《那次经历真难忘》· 放电影顺序",
      goal: "按「① 点出难忘的事 → ② 刚开始紧张遇挫 → ③ 咬牙突破高光 → ④ 收获自豪感悟」排好 4 块，踢出流水账！",
      correctOrder: [
        "在我的记忆里，最难忘的是那个周末我第一次在广场上学会骑两轮自行车。",
        "刚跨上车没三秒，车头左右乱晃，“哎呀”一声我歪倒在草坪边，委屈得差点想放弃。",
        "听着爸爸的鼓励，我擦干眼泪目视前方用力一蹬，车子竟然迎着微风稳稳向前滑行起来！",
        "迎着夕阳自由骑行的那一刻我懂得了：遇到困难只要坚持不放弃，就一定能尝到成功的甜美！"
      ],
      distractor: "晚上回到家我先脱掉袜子，刷了牙，又洗了脸，然后盖上被子就睡着了。",
      distractorTip: "「脱袜子刷牙洗脸睡觉」是典型的无意义结尾流水账，踢掉它文章立刻高级！"
    }
  ];

  // =========================================================
  // 数据 4：马虎小熊错例侦探（8 份真实三上高频错作业，4步交互查虫）
  // =========================================================
  const ERROR_CASES = [
    {
      id: "ed1", subject: "math", unit: 3, title: "马虎小熊的进位加法",
      intro: "马虎小熊算「268 + 157」，请小老师帮它一眼揪出哪一步最先算错了！",
      steps: [
        "① 相同数位对齐，个位写 8 和 7 对齐",
        "② 个位算 8 + 7 = 15，写 5 向前进 1",
        "③ 十位算 6 + 5 = 11，直接写 1 向前进 1",
        "④ 百位算 2 + 1 + 1 = 4，得出结果 415"
      ],
      bugStepIdx: 2,
      causePrompt: "小熊在第 ③ 步犯了什么粗心病？",
      causeAnswer: "十位相加时忘了把个位进上来的“1”加上",
      causeOptions: [
        "十位相加时忘了把个位进上来的“1”加上",
        "个位 8 + 7 算错了，应该等于 14",
        "应该先从百位开始算，不能先算个位"
      ],
      fixAnswer: "十位应算 6 + 5 + 1 = 12，写 2 进 1，正确得数 425",
      fixOptions: [
        "十位应算 6 + 5 + 1 = 12，写 2 进 1，正确得数 425",
        "百位不要加进位，写成 315",
        "把 157 改成 150 再算"
      ]
    },
    {
      id: "ed2", subject: "math", unit: 7, title: "马虎小熊的小数购物账",
      intro: "买一根 2.4 元的雪糕和一瓶 3 元的牛奶，小熊算完喊只要 2.7 元！快帮它查虫！",
      steps: [
        "① 抄下两个价格：2.4 元 和 3 元",
        "② 列竖式时，小熊把 3 对齐在了小数点后面的 4 下面（2.4 + 0.3）",
        "③ 算出 4 + 3 = 7，前面落 2，写出 2.7 元"
      ],
      bugStepIdx: 1,
      causePrompt: "小熊在第 ② 步踩了什么大坑？",
      causeAnswer: "没把小数点对齐！把「3 元」当成了「3 角（0.3 元）」",
      causeOptions: [
        "没把小数点对齐！把「3 元」当成了「3 角（0.3 元）」",
        "把加法错算成了减法",
        "3 元后面不能补 .0"
      ],
      fixAnswer: "把 3 元写成 3.0 元，小数点对齐：2.4 + 3.0 = 5.4 元",
      fixOptions: [
        "把 3 元写成 3.0 元，小数点对齐：2.4 + 3.0 = 5.4 元",
        "直接算 24 + 3 = 27 元",
        "算成 2.4 + 0.03 = 2.43 元"
      ]
    },
    {
      id: "ed3", subject: "math", unit: 1, title: "马虎小熊的混合运算",
      intro: "小熊算「50 - 7 × 5」，自信满满交出了 215！请小老师抓虫！",
      steps: [
        "① 抄题：50 - 7 × 5",
        "② 小熊直接从左往右先算减法：50 - 7 = 43",
        "③ 再算 43 × 5 = 215"
      ],
      bugStepIdx: 1,
      causePrompt: "小熊第 ② 步违背了哪条铁律？",
      causeAnswer: "没有小括号时，必须先算乘法、再算减法，不能从左往右硬算",
      causeOptions: [
        "没有小括号时，必须先算乘法、再算减法，不能从左往右硬算",
        "50 - 7 算错了，应该等于 42",
        "应该给 50 - 7 自己偷偷加上小括号"
      ],
      fixAnswer: "先算 7 × 5 = 35，再算 50 - 35 = 15",
      fixOptions: [
        "先算 7 × 5 = 35，再算 50 - 35 = 15",
        "先算 50 × 5 = 250，再减 7 得 243",
        "先算 50 - 5 = 45，再乘 7"
      ]
    },
    {
      id: "ed4", subject: "math", unit: 2, title: "马虎小熊剪彩带",
      intro: "一根彩带长 2 米，剪掉 6 分米还剩多长？小熊算成 6 - 2 = 4！快纠错！",
      steps: [
        "① 读题找到两个数：2 米 和 6 分米",
        "② 小熊没看单位，直接用大数减小数：6 - 2 = 4",
        "③ 写上答案：还剩 4 分米"
      ],
      bugStepIdx: 1,
      causePrompt: "小熊第 ② 步漏掉了什么最关键的一步？",
      causeAnswer: "单位不同不能直接加减！必须先把 2 米换算成 20 分米",
      causeOptions: [
        "单位不同不能直接加减！必须先把 2 米换算成 20 分米",
        "应该用 2 + 6 = 8 分米",
        "1 米等于 100 分米，2 米是 200 分米"
      ],
      fixAnswer: "2 米 = 20 分米，20 - 6 = 14 分米",
      fixOptions: [
        "2 米 = 20 分米，20 - 6 = 14 分米",
        "2 米 = 20 厘米，20 - 6 = 14 厘米",
        "直接写成 2.6 分米"
      ]
    },
    {
      id: "ed5", subject: "chinese", unit: 3, title: "马虎小熊的课本病句（一）",
      intro: "小熊写了一句日记：「星期天，我穿着一件粉色的新裙子，一顶漂亮的小草帽去公园。」请抓虫！",
      steps: [
        "① 开头时间交代清楚：「星期天」",
        "② 写了「我穿着一件粉色的新裙子」",
        "③ 紧接着直接写「，一顶漂亮的小草帽去公园」"
      ],
      bugStepIdx: 2,
      causePrompt: "小熊在第 ③ 步出现了什么语病？",
      causeAnswer: "缺动词导致搭配不当：“穿着”不能搭配“小草帽”，漏了“戴着”",
      causeOptions: [
        "缺动词导致搭配不当：“穿着”不能搭配“小草帽”，漏了“戴着”",
        "草帽不能是漂亮的，只能是黄色的",
        "星期天不能去公园玩"
      ],
      fixAnswer: "用增补符号在“一顶”前加上“戴着”",
      fixOptions: [
        "用增补符号在“一顶”前加上“戴着”",
        "把“穿着”改成“提着”",
        "用删除符号去掉“粉色的新裙子”"
      ]
    },
    {
      id: "ed6", subject: "chinese", unit: 1, title: "马虎小熊的听写本",
      intro: "小熊语文听写交上来 3 个词，有一个字把偏旁写串门了！快帮它查出来！",
      steps: [
        "① 词语一：湿润（三点水，表示水汽充足）",
        "② 词语二：漂扬（小熊写成了三点水的“漂”扬）",
        "③ 词语三：热闹（门字框里一个市）"
      ],
      bugStepIdx: 1,
      causePrompt: "第 ② 步的「漂扬」为什么写错了？",
      causeAnswer: "红旗在风里飞扬要靠“风”，应该写右边是风的“飘扬”，三点水“漂”是水上漂浮",
      causeOptions: [
        "红旗在风里飞扬要靠“风”，应该写右边是风的“飘扬”，三点水“漂”是水上漂浮",
        "应该把“扬”改成“杨树”的“杨”",
        "应该写成电影票的“票扬”"
      ],
      fixAnswer: "用改正符号把“漂”改成风字旁的“飘”→ 飘扬",
      fixOptions: [
        "用改正符号把“漂”改成风字旁的“飘”→ 飘扬",
        "把“漂扬”直接删掉不写",
        "把“湿润”的三点水改成两点水"
      ]
    },
    {
      id: "ed7", subject: "chinese", unit: 6, title: "马虎小熊逛超市写作文",
      intro: "小熊写：「超市的水果架上摆满了水果，有苹果、香蕉、橘子、白菜和葡萄。」请帮它用课本修改符号纠错！",
      steps: [
        "① 开头总说：「超市的水果架上摆满了水果」",
        "② 举例水果：「苹果、香蕉、橘子」",
        "③ 接着混进了「、白菜和葡萄」"
      ],
      bugStepIdx: 2,
      causePrompt: "第 ③ 步藏着课本第三单元园地必考的哪种错误？",
      causeAnswer: "归类不当：白菜是蔬菜，不是水果，不能混在水果架里",
      causeOptions: [
        "归类不当：白菜是蔬菜，不是水果，不能混在水果架里",
        "葡萄太小了，不算水果",
        "标点符号顿号全部用错了"
      ],
      fixAnswer: "用删除符号删掉「、白菜」",
      fixOptions: [
        "用删除符号删掉「、白菜」",
        "把「水果」改成「肉类」",
        "用增补符号再加一个「土豆」"
      ]
    },
    {
      id: "ed9", subject: "chinese", unit: 4, title: "马虎小熊的对话标点",
      intro: "小熊在日记里写了一句人物对话：「“这朵桂花真香呀！”小熊开心地说：」请小老师抓虫！",
      steps: [
        "① 前半句说话内容用双引号括起来：「“这朵桂花真香呀！”」",
        "② 后面写上提示语：「小熊开心地说」",
        "③ 小熊在最后顺手点了一个冒号：「：」"
      ],
      bugStepIdx: 2,
      causePrompt: "第 ③ 步的冒号为什么放错了地方？",
      causeAnswer: "提示语在句子最后面，话已经说完了，后面必须用句号，不能再用冒号",
      causeOptions: [
        "提示语在句子最后面，话已经说完了，后面必须用句号，不能再用冒号",
        "感叹号不能放在双引号里面",
        "应该把「小熊开心地说」也放进双引号里"
      ],
      fixAnswer: "把最后的冒号「：」改成句号「。」",
      fixOptions: [
        "把最后的冒号「：」改成句号「。」",
        "把最后的冒号「：」改成逗号「，」",
        "把前面的感叹号「！」删掉"
      ]
    },
    {
      id: "ed10", subject: "chinese", unit: 6, title: "马虎小熊写中心句跑题",
      intro: "小熊围绕中心句「公园里的菊花真好看呀！」写了一段话，却混进了一句跑题的话！快揪出来！",
      steps: [
        "① 中心句：「公园里的菊花真好看呀！」",
        "② 写样子：「有的黄澄澄像太阳，有的紫红紫红像绒球。」",
        "③ 接着写：「我在公园门口买了一根甜滋滋的烤肠。」"
      ],
      bugStepIdx: 2,
      causePrompt: "第 ③ 步为什么让这段话“跑偏”了？",
      causeAnswer: "中心句说的是“菊花真好看”，后面每句都该写菊花，买烤肠和菊花无关",
      causeOptions: [
        "中心句说的是“菊花真好看”，后面每句都该写菊花，买烤肠和菊花无关",
        "因为烤肠不是甜的，是咸的",
        "因为一段话只能写两句话，不能写三句"
      ],
      fixAnswer: "删掉买烤肠，改成描写菊花的花瓣或香气（如：微风一吹，菊花还飘来淡淡清香）",
      fixOptions: [
        "删掉买烤肠，改成描写菊花的花瓣或香气（如：微风一吹，菊花还飘来淡淡清香）",
        "把第 ① 句菊花删掉，整段改写烤肠",
        "把「甜滋滋」改成「香喷喷」就通顺了"
      ]
    },
    {
      id: "ed11", subject: "chinese", unit: 7, title: "马虎小熊的「的 / 得」混用",
      intro: "小熊写了两句带程度描写的句子，把“得”字全写错啦！快帮它检查！",
      steps: [
        "① 写景色：「清清的湖水像一面镜子。」",
        "② 写跑步：「小鹿跑的像阵风，妈妈累的直喘气。」",
        "③ 结尾写：「大自然真是一本读不完的大书！」"
      ],
      bugStepIdx: 1,
      causePrompt: "第 ② 步里「跑的」「累的」错在哪条语文规律上？",
      causeAnswer: "动词或形容词后面补充说明“怎么样/什么程度”，要用双人旁「得」（跑得、累得）",
      causeOptions: [
        "动词或形容词后面补充说明“怎么样/什么程度”，要用双人旁「得」（跑得、累得）",
        "所有句子里都不能出现白勺「的」，全要写「得」",
        "应该把「的」改成土也「地」"
      ],
      fixAnswer: "把「跑的」「累的」改成双人旁「得」：跑得像阵风、累得直喘气",
      fixOptions: [
        "把「跑的」「累的」改成双人旁「得」：跑得像阵风、累得直喘气",
        "把第 ① 句「清清的湖水」改成「清清得湖水」",
        "把「像阵风」直接删掉"
      ]
    },
    {
      id: "ed8", subject: "math", unit: 3, title: "马虎小熊的退位减法",
      intro: "小熊算「402 - 158」，算出结果 354！请小老师抓出第一步漏洞！",
      steps: [
        "① 个位 2 减 8 不够减，向前借 1 变成 12 - 8 = 4",
        "② 十位本来是 0，小熊直接当成 10 来算：10 - 5 = 5",
        "③ 百位直接算 4 - 1 = 3，得出结果 354"
      ],
      bugStepIdx: 1,
      causePrompt: "小熊在第 ② 步的退位减法里犯了什么经典毛病？",
      causeAnswer: "十位 0 退位后变成了 9（10 借走 1 剩 9），不能再当 10 来减 5",
      causeOptions: [
        "十位 0 退位后变成了 9（10 借走 1 剩 9），不能再当 10 来减 5",
        "个位 12 - 8 算错了，应该等于 6",
        "看到十位是 0 就直接落下来写 0"
      ],
      fixAnswer: "个位 4，十位 9 - 5 = 4，百位 3 - 1 = 2，正确结果 244",
      fixOptions: [
        "个位 4，十位 9 - 5 = 4，百位 3 - 1 = 2，正确结果 244",
        "十位写 5，百位写 2，结果 254",
        "结果等于 344"
      ]
    }
  ];

  function ensureOverlay() {
    let el = document.getElementById("coglab-overlay");
    if (!el) {
      el = document.createElement("div");
      el.id = "coglab-overlay";
      el.className = "game-overlay";
      document.body.appendChild(el);
    }
    return el;
  }

  function close(gotoTab) {
    clearTimeout(pauseTimer);
    window.AppSound.stopSpeech();
    const el = document.getElementById("coglab-overlay");
    if (el) el.remove();
    active = null;
    if (onDoneCallback) onDoneCallback(gotoTab || null);
  }

  // opts: { subject?: "math" | "chinese", maxUnit?: number }
  function start(kind, onDone, opts) {
    onDoneCallback = onDone || function () {};
    const wantSubject = opts && opts.subject ? opts.subject : "";
    const maxUnit = opts && opts.maxUnit ? Number(opts.maxUnit) : 0;
    let title = "";
    let subject = "math";
    let items = [];

    if (kind === "two_tier") {
      title = `二阶原理诊断 · 破除假掌握${wantSubject === "chinese" ? "（语文）" : wantSubject === "math" ? "（数学）" : ""}`;
      subject = wantSubject || "math";
      let t2Pool = wantSubject ? TWO_TIER_ITEMS.filter(x => x.subject === wantSubject) : TWO_TIER_ITEMS;
      if (maxUnit > 0) {
        const sub = t2Pool.filter(x => !x.unit || x.unit <= maxUnit);
        if (sub.length >= 2) t2Pool = sub;
      }
      const picked = window.LearningEngine && window.LearningEngine.pickSmartQuestions
        ? window.LearningEngine.pickSmartQuestions(t2Pool, 4, {
            bucket: wantSubject ? `cog_two_tier_${wantSubject}` : "cog_two_tier",
            keyFn: x => `t2:${x.id}`,
            topicFn: x => `${x.subject}:${x.tag}`,
            dueRatio: 0.35
          })
        : shuffle(t2Pool).slice(0, 4);
      items = picked.map(x => ({
        ...x,
        stage: 1,
        t1Options: shuffle(x.t1Options),
        t2Options: shuffle(x.t2Options),
        t1Correct: false
      }));
    } else if (kind === "math_sim") {
      title = "数学直觉微仿真沙盒";
      subject = "math";
      items = buildMathSimSession(maxUnit);
    } else if (kind === "parsons") {
      title = "帕森斯段落排排站 · 踢掉流水账";
      subject = "chinese";
      let parPool = PARSONS_ITEMS;
      if (maxUnit > 0) {
        const sub = PARSONS_ITEMS.filter(x => !x.unit || x.unit <= maxUnit);
        if (sub.length >= 2) parPool = sub;
      }
      const picked = window.LearningEngine && window.LearningEngine.pickSmartQuestions
        ? window.LearningEngine.pickSmartQuestions(parPool, 3, {
            bucket: "cog_parsons",
            keyFn: x => `par:${x.id}`,
            topicFn: x => `u${x.unit}`,
            dueRatio: 0.3
          })
        : shuffle(parPool).slice(0, 3);
      items = picked.map(p => {
        const blocks = shuffle([
          ...p.correctOrder.map((txt, idx) => ({ id: "b" + idx, text: txt, correctIdx: idx, isDistractor: false })),
          { id: "bd", text: p.distractor, correctIdx: -1, isDistractor: true }
        ]);
        return {
          ...p,
          blocks,
          slots: [null, null, null, null],
          lineFeedback: null
        };
      });
    } else if (kind === "error_detective") {
      title = `马虎小熊错例侦探${wantSubject === "math" ? "（数学）" : wantSubject === "chinese" ? "（语文）" : ""}`;
      subject = wantSubject || "chinese";
      let edPool = wantSubject ? ERROR_CASES.filter(x => x.subject === wantSubject) : ERROR_CASES;
      if (maxUnit > 0) {
        const sub = edPool.filter(x => !x.unit || x.unit <= maxUnit);
        if (sub.length >= 2) edPool = sub;
      }
      const picked = window.LearningEngine && window.LearningEngine.pickSmartQuestions
        ? window.LearningEngine.pickSmartQuestions(edPool, 4, {
            bucket: wantSubject ? `cog_error_detective_${wantSubject}` : "cog_error_detective",
            keyFn: x => `ed:${x.id}`,
            topicFn: x => `${x.subject}:${x.title}`,
            dueRatio: 0.35
          })
        : shuffle(edPool).slice(0, 4);
      items = picked.map(c => ({
        ...c,
        stage: 1, // 1=找错步, 2=选病因, 3=帮修正
        causeOptions: shuffle(c.causeOptions),
        fixOptions: shuffle(c.fixOptions)
      }));
    }

    active = {
      kind,
      title,
      subject,
      items,
      index: 0,
      firstTry: 0,
      hadWrong: false,
      hintText: "",
      hintGood: false,
      locked: false,
      showAt: Date.now(),
      rapidStreak: 0,
      pausedUntil: 0,
      phase: "play", // play | anchor | done
      earnedStars: 0,
      rewardRes: null
    };
    render();
  }

  function triggerMetacogPause(subject, label) {
    active.pausedUntil = Date.now() + 2600;
    active.rapidStreak = 0;
    window.AppStore.recordRapidGuess(subject, label);
    active.hintText = "小猫提醒：慢一点不着急哦，先点一下「🔊 朗读题目」，看清关键条件再选！";
    active.hintGood = false;
    render();
    clearTimeout(pauseTimer);
    pauseTimer = setTimeout(() => {
      if (!active) return;
      active.pausedUntil = 0;
      render();
    }, 2650);
  }

  // 答对后不再 950ms 自动跳走：「发现」讲解是本实验室最有价值的部分，读完由孩子自己点「下一项」
  function advanceItem() {
    active.awaitNext = true;
    render();
  }

  function goNextItem() {
    if (!active) return;
    window.AppSound.stopSpeech();
    active.index += 1;
    active.hadWrong = false;
    active.hintText = "";
    active.hintGood = false;
    active.awaitNext = false;
    active.locked = false;
    active.showAt = Date.now();
    active.rapidStreak = 0;
    if (active.index >= active.items.length) {
      active.phase = "anchor";
    }
    render();
  }

  function render() {
    if (!active) return;
    const overlay = ensureOverlay();

    if (active.phase === "anchor") {
      renderAnchorCard(overlay);
      return;
    }
    if (active.phase === "done") {
      renderDone(overlay);
      return;
    }

    const it = active.items[active.index];
    const pct = Math.round((active.index / active.items.length) * 100);
    const isPaused = Date.now() < active.pausedUntil;
    let bodyHtml = "";

    if (active.kind === "two_tier") {
      const readText = it.stage === 1 ? it.q : `${it.t2Prompt}`;
      bodyHtml = `
        <div class="q-top-flex">
          <span class="q-tag">${escHtml(it.tag)} · 第 ${it.stage}/2 阶</span>
          <button class="btn-voice-chip" data-cog="speak-cn" data-text="${escHtml(readText)}">🔊 朗读（再点慢放）</button>
        </div>
        ${it.stage === 1 ? `
          <div class="q-text q-gb-body">${escHtml(it.q)}</div>
          <div class="cog-sub-note">第 1 阶：先选出你的结论（答对后再验证背后原理，告别蒙对！）</div>
          <div class="options-grid one-col ${isPaused ? "is-metacog-locked" : ""}">
            ${it.t1Options.map(o => `<button class="option-btn option-gb ${wrongAttr(it, "a:" + o) ? "wrong is-eliminated" : ""}" ${wrongAttr(it, "a:" + o)} data-cog="t2-step1" data-val="${escHtml(o)}">${escHtml(o)}</button>`).join("")}
          </div>
        ` : `
          <div class="cog-verified-bar">✓ 第 1 阶结论已选对：<strong>${escHtml(it.t1Answer)}</strong></div>
          <div class="q-text q-gb-body" style="margin-top:8px;">${escHtml(it.t2Prompt)}</div>
          <div class="options-grid one-col ${isPaused ? "is-metacog-locked" : ""}">
            ${it.t2Options.map(o => `<button class="option-btn option-gb ${wrongAttr(it, "b:" + o) ? "wrong is-eliminated" : ""}" ${wrongAttr(it, "b:" + o)} style="font-size:16px;text-align:left;" data-cog="t2-step2" data-val="${escHtml(o)}">${escHtml(o)}</button>`).join("")}
          </div>
        `}
      `;
    } else if (active.kind === "math_sim") {
      if (it.kind === "dot_array") {
        const total = it.rows * it.cols;
        const splitCol = Math.min(5, Math.max(1, it.cols - 2));
        const rightCols = it.cols - splitCol;
        let gridHtml = "";
        for (let r = 0; r < it.rows; r++) {
          let rowCells = "";
          for (let c = 0; c < it.cols; c++) {
            const isRight = it.splitOn && c >= splitCol;
            const splitGap = it.splitOn && c === splitCol ? "has-split-gap" : "";
            rowCells += `<span class="sim-dot ${isRight ? "dot-b" : "dot-a"} ${splitGap}"></span>`;
          }
          gridHtml += `<div class="sim-dot-row">${rowCells}</div>`;
        }
        bodyHtml = `
          <div class="q-top-flex">
            <span class="q-tag">${escHtml(it.title)}</span>
            <button class="btn-voice-chip" data-cog="speak-cn" data-text="${escHtml(it.prompt)}">🔊 听任务</button>
          </div>
          <div class="q-text q-gb-body" style="font-size:17px;">${escHtml(it.prompt)}</div>
          <div class="sim-stage-box">
            <div class="sim-live-readout">
              <span>当前点子阵：<strong>${it.rows} 行 × ${it.cols} 列${it.solvedTotal ? ` = ${total} 颗` : ""}</strong></span>
              ${it.splitOn && rightCols > 0 ? `<span class="sim-split-eq">= ${it.rows}×${splitCol} + ${it.rows}×${rightCols}${it.solvedTotal ? `（${it.rows * splitCol} + ${it.rows * rightCols}）` : ""}</span>` : ""}
            </div>
            <div class="sim-dot-canvas">${gridHtml}</div>
          </div>
          ${it.askTotal ? (() => {
            const target = it.targetRows * it.targetCols;
            const digits = String(target).length;
            const ready = digits >= 2 && (it.totalInput || "").length === digits;
            return `
          <div class="cog-sub-note" style="margin:10px 0 6px;"><strong>摆对啦！</strong>现在自己算一算：一共有多少颗星？${it.needSplit ? "（可以先算左边一块，再算右边一块，最后合起来）" : ""}</div>
          <div class="q-big-expr" style="font-size:30px;">${it.targetRows} × ${it.targetCols} = <span class="mul-input-box ${it.totalInput ? "has-val" : ""}">${it.totalInput ? escHtml(it.totalInput) : "?"}</span></div>
          <div class="numpad">
            ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button class="num-key" data-cog="sim-total-digit" data-val="${n}">${n}</button>`).join("")}
          </div>
          <div class="numpad-actions">
            <button class="btn btn-soft btn-sm" data-cog="sim-total-clear">⌫ 清除重按</button>
            ${digits >= 2 ? `<button class="btn btn-primary btn-sm" data-cog="sim-total-submit" ${ready ? "" : "disabled"}>✓ 确定提交</button>` : ""}
          </div>
          `;
          })() : `
          <div class="sim-controls-grid">
            <div class="sim-ctrl-group">
              <span class="sim-ctrl-lbl">行数：${it.rows}</span>
              <div class="sim-btn-pair">
                <button class="btn btn-soft sim-step-btn" data-cog="sim-row" data-delta="-1">－</button>
                <button class="btn btn-soft sim-step-btn" data-cog="sim-row" data-delta="1">＋</button>
              </div>
            </div>
            <div class="sim-ctrl-group">
              <span class="sim-ctrl-lbl">列数：${it.cols}</span>
              <div class="sim-btn-pair">
                <button class="btn btn-soft sim-step-btn" data-cog="sim-col" data-delta="-1">－</button>
                <button class="btn btn-soft sim-step-btn" data-cog="sim-col" data-delta="1">＋</button>
              </div>
            </div>
          </div>
          <div class="sim-action-bar">
            <button class="btn btn-soft" data-cog="sim-split">${it.splitOn ? "收起拆分" : "✂️ 拆分线"}</button>
            <button class="btn btn-soft" data-cog="sim-reset">重置</button>
            <button class="btn btn-primary" data-cog="sim-submit">摆好了 ✓</button>
          </div>
          `}
        `;
      } else {
        const valStr = `${it.yuan}.${it.jiao}${it.fen}`;
        bodyHtml = `
          <div class="q-top-flex">
            <span class="q-tag">${escHtml(it.title)}</span>
            <button class="btn-voice-chip" data-cog="speak-cn" data-text="仔细看看标价上的元、角、分，把对应数量的硬币放进收银盘，没有 1 角记得写 0 占位哦！">🔊 听任务</button>
          </div>
          <div class="q-text q-gb-body" style="font-size:17px;">${escHtml(it.prompt)}</div>
          <div class="sim-stage-box">
            <div class="decimal-board">
              <div class="dec-col"><span class="dec-place">元（整数）</span><span class="dec-num">${it.yuan}</span></div>
              <div class="dec-dot">.</div>
              <div class="dec-col"><span class="dec-place">角（十分位）</span><span class="dec-num">${it.jiao}</span></div>
              <div class="dec-col"><span class="dec-place">分（百分位）</span><span class="dec-num">${it.fen}</span></div>
            </div>
            <div class="decimal-tray-preview">
              收银盘合计：<strong>${valStr} 元</strong>（${it.yuan} 元 ${it.jiao} 角 ${it.fen} 分）
            </div>
          </div>
          <div class="coin-pad-grid">
            <div class="coin-col">
              <button class="coin-btn coin-yuan" data-cog="coin-add" data-unit="yuan">+ 1元</button>
              <button class="btn btn-soft btn-sm" data-cog="coin-sub" data-unit="yuan">取回 1元</button>
            </div>
            <div class="coin-col">
              <button class="coin-btn coin-jiao" data-cog="coin-add" data-unit="jiao">+ 1角</button>
              <button class="btn btn-soft btn-sm" data-cog="coin-sub" data-unit="jiao">取回 1角</button>
            </div>
            <div class="coin-col">
              <button class="coin-btn coin-fen" data-cog="coin-add" data-unit="fen">+ 1分</button>
              <button class="btn btn-soft btn-sm" data-cog="coin-sub" data-unit="fen">取回 1分</button>
            </div>
          </div>
          <div class="sim-action-bar" style="grid-template-columns:1fr 1.6fr;">
            <button class="btn btn-soft" data-cog="coin-reset">清空钱盘</button>
            <button class="btn btn-primary" data-cog="sim-submit">确认付款 ${valStr} 元 ✓</button>
          </div>
        `;
      }
    } else if (active.kind === "parsons") {
      const usedIds = new Set(it.slots.filter(Boolean));
      const slotLabels = ["第 1 句（开头/总起）", "第 2 句（展开画面）", "第 3 句（细节动作）", "第 4 句（结尾点题）"];
      bodyHtml = `
        <div class="q-top-flex">
          <span class="q-tag">${escHtml(it.title)}</span>
          <button class="btn-voice-chip" data-cog="speak-cn" data-text="${escHtml(it.goal)}">🔊 听要求</button>
        </div>
        <div class="cog-sub-note" style="margin-bottom:10px;">${escHtml(it.goal)}</div>
        <div class="parsons-slots">
          ${it.slots.map((bid, idx) => {
            const blk = bid ? it.blocks.find(b => b.id === bid) : null;
            const fb = it.lineFeedback ? it.lineFeedback[idx] : "";
            return `
              <button class="parsons-slot ${blk ? "filled" : ""} ${fb}" data-cog="par-remove" data-slot="${idx}">
                <span class="parsons-slot-no">${slotLabels[idx]}</span>
                <span class="parsons-slot-txt">${blk ? escHtml(blk.text) : "点下面句子积木放入这里"}</span>
              </button>
            `;
          }).join("")}
        </div>
        <div class="parsons-pool-lbl">候选句子积木（共 5 块，其中 1 块是跑题流水账别选！）：</div>
        <div class="parsons-pool">
          ${it.blocks.map(b => {
            const used = usedIds.has(b.id);
            return `
              <button class="parsons-chip ${used ? "used" : ""}" data-cog="par-add" data-bid="${b.id}" ${used ? "disabled" : ""}>
                ${escHtml(b.text)}
              </button>
            `;
          }).join("")}
        </div>
        <div class="sim-action-bar" style="grid-template-columns:1fr 1.6fr;margin-top:12px;">
          <button class="btn btn-soft" data-cog="par-reset">重排</button>
          <button class="btn btn-primary" data-cog="par-submit">检查段落顺序 ✓</button>
        </div>
      `;
    } else if (active.kind === "error_detective") {
      const readTxt = it.stage === 1 ? `${it.intro}。${it.steps.join("。")}` : it.stage === 2 ? it.causePrompt : "帮马虎小熊选出正确的修改方法";
      bodyHtml = `
        <div class="q-top-flex">
          <span class="q-tag">🐻 ${escHtml(it.title)} · 第 ${it.stage}/3 步</span>
          <button class="btn-voice-chip" data-cog="speak-cn" data-text="${escHtml(readTxt)}">🔊 朗读（再点慢放）</button>
        </div>
        <div class="q-text q-gb-body" style="font-size:17px;">${escHtml(it.intro)}</div>
        <div class="ed-notebook-sheet">
          <div class="ed-notebook-hdr">马虎小熊的作业本：</div>
          ${it.steps.map((s, idx) => {
            const isFound = it.stage > 1 && idx === it.bugStepIdx;
            return `
              <button class="ed-step-row ${isFound ? "is-bug-found" : ""} ${it.stage === 1 && !wrongAttr(it, "s:" + idx) ? "is-clickable" : ""}" data-cog="ed-pick-step" data-idx="${idx}" ${it.stage > 1 || wrongAttr(it, "s:" + idx) ? "disabled" : ""}>
                <span>${escHtml(s)}</span>
                ${isFound ? `<span class="state-stamp current">病灶已揪出</span>` : it.stage === 1 ? `<span class="ed-tap-hint">点这里抓虫</span>` : ""}
              </button>
            `;
          }).join("")}
        </div>
        ${it.stage === 2 ? `
          <div class="cog-sub-note" style="margin:10px 0 8px;"><strong>第 2 步 · 诊断病因：</strong>${escHtml(it.causePrompt)}</div>
          <div class="options-grid one-col">
            ${it.causeOptions.map(o => `<button class="option-btn option-gb ${wrongAttr(it, "c:" + o) ? "wrong is-eliminated" : ""}" ${wrongAttr(it, "c:" + o)} style="font-size:16px;text-align:left;" data-cog="ed-pick-cause" data-val="${escHtml(o)}">${escHtml(o)}</button>`).join("")}
          </div>
        ` : ""}
        ${it.stage === 3 ? `
          <div class="cog-verified-bar">✓ 诊断准确！现在第 3 步：帮小熊写出正确的改法！</div>
          <div class="options-grid one-col" style="margin-top:8px;">
            ${it.fixOptions.map(o => `<button class="option-btn option-gb ${wrongAttr(it, "f:" + o) ? "wrong is-eliminated" : ""}" ${wrongAttr(it, "f:" + o)} style="font-size:16px;text-align:left;" data-cog="ed-pick-fix" data-val="${escHtml(o)}">${escHtml(o)}</button>`).join("")}
          </div>
        ` : ""}
      `;
    }

    overlay.innerHTML = `
      <div class="game-container">
        <div class="game-topbar">
          <button class="btn btn-soft btn-sm" id="cog-exit">✕ 退出</button>
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
          <div style="font-size:13px;font-weight:800;color:var(--muted);min-width:44px;text-align:right;">${active.index + 1}/${active.items.length}</div>
        </div>
        <div style="font-size:14px;font-weight:800;color:var(--muted);margin-bottom:8px;text-align:center;">${escHtml(active.title)}</div>
        <div class="game-question-card ${active.awaitNext ? "is-answered" : ""}">
          ${bodyHtml}
          ${active.hintText ? `<div class="hint-box ${active.hintGood ? "good" : ""}" role="status">${escHtml(active.hintText)}</div>` : ""}
          ${active.awaitNext ? `<button class="btn btn-primary btn-block" data-cog="lab-next" style="margin-top:12px;">${active.index >= active.items.length - 1 ? "看懂啦，完成探索 →" : "看懂啦，下一项 →"}</button>` : ""}
        </div>
      </div>
    `;

    bindEvents(overlay);
  }

  function renderAnchorCard(overlay) {
    const anchor = window.LearningEngine.getConceptAnchor(active.kind);
    overlay.innerHTML = `
      <div class="game-container">
        <div class="anchor-card">
          <div class="anchor-kicker">考场拿分对齐卡 · 15 秒把玩法变成卷面分</div>
          <h2 class="anchor-title">${escHtml(anchor.title)}</h2>
          <div class="anchor-compare">
            <div class="anchor-box">
              <div class="anchor-box-lbl">刚才在安静书里</div>
              <div class="anchor-box-txt">${escHtml(anchor.gameWay)}</div>
            </div>
            <div class="anchor-arrow">↓ 迁移到学校试卷</div>
            <div class="anchor-box is-exam">
              <div class="anchor-box-lbl">考场标准拿分法则</div>
              <div class="anchor-box-txt">${escHtml(anchor.examRule)}</div>
            </div>
          </div>
          <div class="anchor-life-box">
            <strong>生活小发现：</strong>${escHtml(anchor.lifeTip)}
          </div>
          <button class="btn btn-gold foil-shimmer btn-block" id="cog-anchor-ok" style="margin-top:14px;">我记住考场写法啦 · 领星星与贴纸 →</button>
        </div>
      </div>
    `;
    overlay.querySelector("#cog-anchor-ok").onclick = () => {
      if (active.phase !== "anchor") return; // 防连点重复结算
      window.AppSound.playCelebrate();
      const total = active.items.length;
      active.earnedStars = window.AppStore.starsForAccuracy(active.firstTry, total);
      window.AppStore.recordLabStat(active.kind);
      active.rewardRes = window.AppStore.recordRoundComplete(active.subject, active.earnedStars, 5, {
        firstTry: active.firstTry,
        total,
        allowSticker: total ? active.firstTry / total >= 0.6 : false
      });
      active.phase = "done";
      render();
    };
  }

  function renderDone(overlay) {
    const st = window.AppStore.getState();
    const res = active.rewardRes || {};
    const actualStars = typeof res.grantedStars === "number" ? res.grantedStars : active.earnedStars;
    overlay.innerHTML = `
      <div class="game-container">
        <div class="game-question-card" style="margin-top:20px;text-align:center;">
          <h2 style="margin:6px 0;font-family:var(--font-title);font-size:22px;">${escHtml(st.childName)}深度闯关成功！</h2>
          <div style="font-size:14.5px;color:var(--muted);margin-bottom:10px;">
            一次做对 ${active.firstTry} / ${active.items.length} 项 · ${actualStars > 0 ? `奖励 <strong>+${actualStars} 颗星星 ★</strong>` : `<strong>今日星星已攒满（${res.earnedToday}/${res.cap} ★）</strong>`}
          </div>
          ${res.capped ? `<div class="hint-box" style="text-align:center;margin-bottom:10px;">今天的小星星已经攒满啦，继续玩照样长本事和领贴纸，明天继续攒新星哦！</div>` : ""}
          ${res.newSticker ? `
            <div class="blindbox-reveal">
              <div style="font-size:13px;font-weight:800;color:var(--trad-red);">拆开盲盒！获得全新安静书手绘贴纸</div>
              ${res.newSticker.svg}
              <div style="font-size:16px;font-weight:900;">「${escHtml(res.newSticker.name)}」</div>
            </div>
          ` : res.stickerWithheld
            ? `<div class="hint-box" style="text-align:center;">🎁 一次做对 6 成以上才能拆贴纸盲盒，下次慢慢想、仔细读！</div>`
            : `<div class="hint-box good" style="text-align:center;">全部安静书贴纸已集齐！</div>`}
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px;">
            <button class="btn btn-soft" id="cog-done-home">返回首页</button>
            <button class="btn btn-gold foil-shimmer" id="cog-done-book">去安静书看看 →</button>
          </div>
        </div>
      </div>
    `;
    overlay.querySelector("#cog-done-home").onclick = () => close("home");
    overlay.querySelector("#cog-done-book").onclick = () => close("book");
  }

  function bindEvents(overlay) {
    const exitBtn = overlay.querySelector("#cog-exit");
    if (exitBtn) exitBtn.onclick = () => { window.AppSound.playClick(); close(); };

    overlay.querySelectorAll("[data-cog]").forEach(btn => {
      btn.onclick = () => handleAction(btn);
    });
  }

  function handleAction(btn) {
    if (!active || active.locked) return;
    const act = btn.getAttribute("data-cog");
    const it = active.items[active.index];

    if (act === "speak-cn") {
      const r = window.AppSound.speakChinese(btn.getAttribute("data-text"));
      if (r && r.ok) {
        if (r.slow && window.AppUI) window.AppUI.toast("已切换为 0.72× 慢速清晰带读");
      } else if (window.AppUI) {
        window.AppUI.toast("当前浏览器暂不支持中文语音朗读");
      }
      return;
    }

    if (act === "lab-next") {
      window.AppSound.playClick();
      goNextItem();
      return;
    }
    if (active.awaitNext) return;
    if (Date.now() < active.pausedUntil) return;

    // 1. 二阶诊断
    if (act === "t2-step1") {
      const val = btn.getAttribute("data-val");
      const elapsed = Date.now() - active.showAt;
      if (val === it.t1Answer) {
        window.AppSound.playCorrect();
        it.stage = 2;
        it.t1Correct = true;
        active.showAt = Date.now();
        active.rapidStreak = 0;
        active.hintText = "第 1 阶结论对啦！再来选出真正的原因，证明不是蒙对的哦！";
        active.hintGood = true;
        render();
      } else {
        window.AppSound.playWrong();
        markWrongItem(it, "a:" + val);
        active.hadWrong = true;
        if (elapsed < window.LearningEngine.getMinReadMs(it.q.length, "two_tier")) {
          active.rapidStreak += 1;
          if (active.rapidStreak >= 2) {
            triggerMetacogPause(it.subject, it.tag);
            return;
          }
        }
        active.hintText = "先别急着猜，再小声读一遍题干里的关键词，想想生活里的真实规律！";
        active.hintGood = false;
        render();
      }
      return;
    }

    if (act === "t2-step2") {
      const val = btn.getAttribute("data-val");
      if (val === it.t2Answer) {
        window.AppSound.playCorrect();
        if (!active.hadWrong) {
          active.firstTry += 1;
          window.AppStore.clearMisconception(it.id);
        }
        window.LearningEngine.reviewNode(`t2:${it.id}`, active.hadWrong ? 2 : 3, {
          subject: it.subject, label: it.tag, unit: it.unit, mode: "two_tier"
        });
        active.hintText = `结论和原理都对啦！记住这条原理：${it.t2Answer}`;
        active.hintGood = true;
        render();
        advanceItem();
      } else {
        window.AppSound.playWrong();
        markWrongItem(it, "b:" + val);
        active.hadWrong = true;
        window.AppStore.recordMisconception(it.id, it.tag, it.misconception, it.subject);
        window.LearningEngine.reviewNode(`t2:${it.id}`, 1, {
          subject: it.subject, label: it.tag, unit: it.unit, mode: "two_tier"
        });
        active.hintText = `抓到一个小迷思！提示：想一想「${it.misconception}」为什么不对？再找真正符合课本规律的理由！`;
        active.hintGood = false;
        render();
      }
      return;
    }

    // 2. 数学微仿真
    if (act === "sim-row") {
      it.rows = Math.max(1, Math.min(9, it.rows + Number(btn.getAttribute("data-delta"))));
      render();
      return;
    }
    if (act === "sim-col") {
      it.cols = Math.max(1, Math.min(9, it.cols + Number(btn.getAttribute("data-delta"))));
      render();
      return;
    }
    if (act === "sim-split") {
      it.splitOn = !it.splitOn;
      render();
      return;
    }
    if (act === "sim-reset") {
      it.rows = it.initRows;
      it.cols = it.initCols;
      it.splitOn = false;
      active.hintText = "";
      render();
      return;
    }
    if (act === "coin-add") {
      const u = btn.getAttribute("data-unit");
      if (u === "fen") {
        it.fen += 1;
        if (it.fen >= 10) { it.fen = 0; it.jiao += 1; window.AppUI && window.AppUI.toast("满 10 分啦！自动进位成 1 角"); }
        if (it.jiao >= 10) { it.jiao = 0; it.yuan += 1; }
      } else if (u === "jiao") {
        it.jiao += 1;
        if (it.jiao >= 10) { it.jiao = 0; it.yuan += 1; window.AppUI && window.AppUI.toast("满 10 角啦！自动进位成 1 元"); }
      } else if (u === "yuan" && it.yuan < 20) {
        it.yuan += 1;
      }
      render();
      return;
    }
    if (act === "coin-sub") {
      const u = btn.getAttribute("data-unit");
      if (u === "yuan" && it.yuan > 0) it.yuan -= 1;
      if (u === "jiao" && it.jiao > 0) it.jiao -= 1;
      if (u === "fen" && it.fen > 0) it.fen -= 1;
      render();
      return;
    }
    if (act === "coin-reset") {
      it.yuan = 0; it.jiao = 0; it.fen = 0; active.hintText = "";
      render();
      return;
    }
    function submitSimTotal() {
      const target = it.targetRows * it.targetCols;
      if (Number(it.totalInput) === target) {
        window.AppSound.playCorrect();
        if (!active.hadWrong) active.firstTry += 1;
        it.solvedTotal = true;
        active.hintText = it.discoveryNote;
        active.hintGood = true;
        advanceItem();
      } else {
        window.AppSound.playWrong();
        active.hadWrong = true;
        const wrongVal = it.totalInput;
        it.totalInput = "";
        const sc = Math.min(5, Math.max(1, it.targetCols - 2));
        active.hintText = it.needSplit
          ? `你刚才按了 ${wrongVal}，差一点！打开的拆分线把它分成两块：先算 ${it.targetRows}×${sc}，再算 ${it.targetRows}×${it.targetCols - sc}，最后加起来。`
          : `你刚才按了 ${wrongVal}，差一点！一行有 ${it.targetCols} 颗，有 ${it.targetRows} 行，可以 ${it.targetCols} 个 ${it.targetCols} 个地往上加。`;
        active.hintGood = false;
        render();
      }
    }
    if (act === "sim-total-clear") {
      it.totalInput = "";
      render();
      return;
    }
    if (act === "sim-total-submit") {
      const target = it.targetRows * it.targetCols;
      const digits = String(target).length;
      if (!it.totalInput || it.totalInput.length < digits) return;
      submitSimTotal();
      return;
    }
    if (act === "sim-total-digit") {
      const target = it.targetRows * it.targetCols;
      const digits = String(target).length;
      if ((it.totalInput || "").length >= digits) return;
      it.totalInput = ((it.totalInput || "") + btn.getAttribute("data-val")).slice(0, digits);
      if (digits === 1) {
        submitSimTotal();
      } else {
        window.AppSound.playClick();
        render();
      }
      return;
    }
    if (act === "sim-submit") {
      if (it.kind === "dot_array") {
        if (it.rows === it.targetRows && it.cols === it.targetCols) {
          if (it.needSplit && !it.splitOn) {
            active.hintText = "点子阵摆对啦！再点一下「✂️ 开启拆分线」亲眼看看怎么拆开算，就能过关哦！";
            active.hintGood = false;
            render();
            return;
          }
          // 摆对只是第一步：接着要她自己算出总数（不再由界面直接显示乘积）
          window.AppSound.playClick();
          it.askTotal = true;
          it.totalInput = "";
          active.hintText = "";
          active.hintGood = false;
          render();
        } else {
          window.AppSound.playWrong();
          active.hadWrong = true;
          active.hintText = `现在是 ${it.rows} 行 × ${it.cols} 列，目标是「${it.targetRows} 行 × ${it.targetCols} 列」，再按 ＋/－ 调一调吧！`;
          active.hintGood = false;
          render();
        }
      } else {
        if (it.yuan === it.targetYuan && it.jiao === it.targetJiao && it.fen === it.targetFen) {
          window.AppSound.playCorrect();
          if (!active.hadWrong) active.firstTry += 1;
          active.hintText = it.discoveryNote;
          active.hintGood = true;
          render();
          advanceItem();
        } else {
          window.AppSound.playWrong();
          active.hadWrong = true;
          active.hintText = `收银盘现在是 ${it.yuan}.${it.jiao}${it.fen} 元，目标是 ${it.targetStr} 元（对照元、角、分三位再调调看）！`;
          active.hintGood = false;
          render();
        }
      }
      return;
    }

    // 3. 帕森斯段落排排站
    if (act === "par-add") {
      const bid = btn.getAttribute("data-bid");
      const emptyIdx = it.slots.indexOf(null);
      if (emptyIdx === -1) {
        window.AppUI && window.AppUI.toast("4 个槽位已满，点上面某一句可先拿出来");
        return;
      }
      window.AppSound.playClick();
      it.slots[emptyIdx] = bid;
      it.lineFeedback = null;
      render();
      return;
    }
    if (act === "par-remove") {
      const sIdx = Number(btn.getAttribute("data-slot"));
      if (it.slots[sIdx]) {
        window.AppSound.playClick();
        it.slots[sIdx] = null;
        it.lineFeedback = null;
        render();
      }
      return;
    }
    if (act === "par-reset") {
      it.slots = [null, null, null, null];
      it.lineFeedback = null;
      active.hintText = "";
      render();
      return;
    }
    if (act === "par-submit") {
      if (it.slots.some(x => !x)) {
        window.AppUI && window.AppUI.toast("先把 4 个槽位都放满句子积木哦！");
        return;
      }
      let hasDistractor = false;
      let allRight = true;
      it.lineFeedback = it.slots.map((bid, idx) => {
        const blk = it.blocks.find(b => b.id === bid);
        if (blk.isDistractor) {
          hasDistractor = true;
          allRight = false;
          return "fb-wrong";
        }
        if (blk.correctIdx === idx) return "fb-ok";
        allRight = false;
        return "fb-move";
      });
      if (allRight) {
        window.AppSound.playCorrect();
        if (!active.hadWrong) active.firstTry += 1;
        active.hintText = "完美！既排对了作文 4 步骨架，又成功踢掉了跑题流水账！";
        active.hintGood = true;
        render();
        advanceItem();
      } else {
        window.AppSound.playWrong();
        active.hadWrong = true;
        active.hintText = hasDistractor
          ? `抓到啦！${it.distractorTip}`
          : "标绿色的位置已经对了！点一下标黄色的句子调整它们的先后顺序（开头→画面→细节→结尾）！";
        active.hintGood = false;
        render();
      }
      return;
    }

    // 4. 马虎小熊错例侦探
    if (act === "ed-pick-step") {
      const idx = Number(btn.getAttribute("data-idx"));
      if (idx === it.bugStepIdx) {
        window.AppSound.playCorrect();
        it.stage = 2;
        active.hintText = "火眼金睛！一下子就抓住了马虎小熊最先出错的那一步！现在选出病因吧！";
        active.hintGood = true;
        render();
      } else {
        window.AppSound.playWrong();
        markWrongItem(it, "s:" + idx);
        active.hadWrong = true;
        active.hintText = "这一步其实没先出错哦，顺着步骤从上往下仔细查一查，哪一步最先出岔子？";
        active.hintGood = false;
        render();
      }
      return;
    }
    if (act === "ed-pick-cause") {
      const val = btn.getAttribute("data-val");
      if (val === it.causeAnswer) {
        window.AppSound.playCorrect();
        it.stage = 3;
        active.hintText = "诊断得太准啦！最后一步，帮马虎小熊改出正确答案！";
        active.hintGood = true;
        render();
      } else {
        window.AppSound.playWrong();
        markWrongItem(it, "c:" + val);
        active.hadWrong = true;
        active.hintText = "再仔细看看标红那一步的动作或词语，想一想它违反了课本哪条规则？";
        active.hintGood = false;
        render();
      }
      return;
    }
    if (act === "ed-pick-fix") {
      const val = btn.getAttribute("data-val");
      if (val === it.fixAnswer) {
        window.AppSound.playCorrect();
        if (!active.hadWrong) active.firstTry += 1;
        active.hintText = `小老师太棒啦！正确改法：${it.fixAnswer}。以后自己写作业也要查这一步哦！`;
        active.hintGood = true;
        render();
        advanceItem();
      } else {
        window.AppSound.playWrong();
        markWrongItem(it, "f:" + val);
        active.hadWrong = true;
        active.hintText = "差一点点，顺着刚才找出的病因再选一次正确的修改方法！";
        active.hintGood = false;
        render();
      }
    }
  }

  return { start, close };
})();
