/* =========================================================
 * textbook_reader.js — 三上全科「可爱绘本点读与老师笔记」
 * 零版权风险原创可爱绘本场景 + 逐句真人 MP3 点读 + 老师红笔笔记/语法/原理
 * 覆盖：
 *   1. 英语 Unit 1–6 核心课文对话（可点击逐句朗读 / 整篇连播 / 慢速跟读 + 红笔笔记）
 *   2. 语文 6 篇必背古诗与重点课文（逐句朗读 + 重点字义/修辞/默写避坑笔记）
 *   3. 数学 6 大核心单元母题图解与算理笔记（听老师讲原理 + 考场避坑口诀）
 * ========================================================= */

window.AppTextbook = (function () {
  let onCloseCallback = null;
  let activeSubject = "english"; // english | chinese | math
  let activeIdx = { english: 0, chinese: 0, math: 0 };
  let activeNoteIdx = 0; // 当前展开红笔笔记的句子下标
  let playingLineIdx = -1;
  let playSeqToken = 0;
  let coverMode = false; // 「遮住背一背」：把诗句变成方框，先自己背再点开核对（提取练习）

  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ---- 原创可爱绘本场景插图（优先加载 AI 绘本图 img/tb_uX.webp，未生成时自动呈献多层次日系手绘水彩 SVG 绝不破图） ----
  function getSceneIllustration(id, fallbackType) {
    const rel = `img/${id}.webp`;
    if (window.APP_OFFLINE_IMAGES && window.APP_OFFLINE_IMAGES[rel]) {
      return `<img class="tb-scene-photo" src="${window.APP_OFFLINE_IMAGES[rel]}" alt="" />`;
    }
    if (window.APP_TEXTBOOK_IMAGES && window.APP_TEXTBOOK_IMAGES[id]) {
      return `<img class="tb-scene-photo" src="${rel}" alt="" />`;
    }
    return renderKawaiiSceneSvg(fallbackType || id);
  }

  function renderKawaiiSceneSvg(key) {
    const scenes = {
      tb_u1: `<svg viewBox="0 0 360 220" class="tb-scene-svg" aria-hidden="true">
        <defs><linearGradient id="tu1sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#DCECF7"/><stop offset="100%" stop-color="#FDF8EC"/></linearGradient></defs>
        <rect width="360" height="220" fill="url(#tu1sky)"/>
        <circle cx="305" cy="44" r="24" fill="#FBE59B" opacity="0.85"/>
        <path d="M0 164 Q90 148 180 160 T360 154 L360 220 L0 220 Z" fill="#CFE3C8"/>
        <!-- 樱花树冠 -->
        <rect x="34" y="96" width="14" height="72" rx="4" fill="#9A725A"/>
        <circle cx="42" cy="82" r="34" fill="#F4C7CE"/><circle cx="72" cy="92" r="24" fill="#F9DCE0"/><circle cx="18" cy="94" r="22" fill="#EFAEB9"/>
        <circle cx="120" cy="42" r="4" fill="#F2B8C2"/><circle cx="235" cy="56" r="3.5" fill="#F2B8C2"/><circle cx="188" cy="36" r="3" fill="#F6CCD4"/>
        <!-- 左边可爱女孩挥手 -->
        <g transform="translate(115,92)">
          <circle cx="0" cy="18" r="20" fill="#FFE8D6" stroke="#241E1C" stroke-width="2.2"/>
          <circle cx="-18" cy="6" r="8" fill="#4A362E" stroke="#241E1C" stroke-width="2"/>
          <circle cx="18" cy="6" r="8" fill="#4A362E" stroke="#241E1C" stroke-width="2"/>
          <path d="M-19 15 C-18 -6 18 -6 19 15 Q0 6 -19 15 Z" fill="#4A362E"/>
          <circle cx="-7" cy="19" r="2.2" fill="#241E1C"/><circle cx="7" cy="19" r="2.2" fill="#241E1C"/>
          <circle cx="-12" cy="23" r="3" fill="#F29EA8" opacity="0.7"/><circle cx="12" cy="23" r="3" fill="#F29EA8" opacity="0.7"/>
          <path d="M-4 25 Q0 29 4 25" fill="none" stroke="#241E1C" stroke-width="2" stroke-linecap="round"/>
          <path d="M-16 39 L16 39 L22 76 L-22 76 Z" fill="#E68A96" stroke="#241E1C" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M16 48 Q34 38 38 24" fill="none" stroke="#241E1C" stroke-width="2.2" stroke-linecap="round"/>
          <circle cx="39" cy="22" r="5" fill="#FFE8D6" stroke="#241E1C" stroke-width="2"/>
        </g>
        <!-- 右边小伙伴拿着彩色铅笔微笑 -->
        <g transform="translate(232,94)">
          <circle cx="0" cy="18" r="20" fill="#FFE8D6" stroke="#241E1C" stroke-width="2.2"/>
          <path d="M-20 14 C-18 -8 18 -8 20 14 Q0 4 -20 14 Z" fill="#6B4F3B" stroke="#241E1C" stroke-width="2"/>
          <circle cx="-7" cy="19" r="2.2" fill="#241E1C"/><circle cx="7" cy="19" r="2.2" fill="#241E1C"/>
          <path d="M-4 25 Q0 29 4 25" fill="none" stroke="#241E1C" stroke-width="2" stroke-linecap="round"/>
          <path d="M-16 39 L16 39 L19 74 L-19 74 Z" fill="#7CA7BD" stroke="#241E1C" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M-16 48 Q-34 38 -38 24" fill="none" stroke="#241E1C" stroke-width="2.2" stroke-linecap="round"/>
          <circle cx="-39" cy="22" r="5" fill="#FFE8D6" stroke="#241E1C" stroke-width="2"/>
        </g>
        <!-- 中间小爱心和星星 -->
        <path d="M174 86 C174 80 166 80 166 86 C166 91 174 96 174 96 C174 96 182 91 182 86 C182 80 174 80 174 86 Z" fill="#E06C75"/>
      </svg>`,
      tb_u2: `<svg viewBox="0 0 360 220" class="tb-scene-svg" aria-hidden="true">
        <rect width="360" height="220" fill="#FBF4E4"/>
        <rect x="0" y="156" width="360" height="64" fill="#D5E4CE"/>
        <rect x="26" y="24" width="308" height="122" fill="#FFFDF8" stroke="#D9CEBC" stroke-width="2"/>
        <path d="M96 168 L264 168 L254 196 L106 196 Z" fill="#D7A778" stroke="#241E1C" stroke-width="2"/>
        <!-- 全家福剪影萌物：爷爷奶奶爸爸妈妈姐姐宝宝 -->
        ${[
          { x: 76, y: 102, hair: "#C9C5BE", shirt: "#8AA99B", r: 16 },
          { x: 122, y: 104, hair: "#D4CFC7", shirt: "#E2A6A6", r: 16 },
          { x: 168, y: 94, hair: "#3B2F2A", shirt: "#7CA7BD", r: 18 },
          { x: 214, y: 98, hair: "#4A362E", shirt: "#E8B478", r: 17 },
          { x: 258, y: 112, hair: "#4A362E", shirt: "#E68A96", r: 14 },
          { x: 294, y: 124, hair: "#5E4539", shirt: "#F5D97E", r: 11 }
        ].map(p => `
          <g transform="translate(${p.x},${p.y})">
            <rect x="${-p.r}" y="${p.r}" width="${p.r * 2}" height="34" rx="8" fill="${p.shirt}" stroke="#241E1C" stroke-width="2"/>
            <circle cx="0" cy="0" r="${p.r}" fill="#FFE8D6" stroke="#241E1C" stroke-width="2"/>
            <path d="M${-p.r} -2 C${-p.r} ${-p.r - 4} ${p.r} ${-p.r - 4} ${p.r} -2 Q0 -8 ${-p.r} -2 Z" fill="${p.hair}"/>
            <circle cx="${-p.r * 0.32}" cy="1" r="1.8" fill="#241E1C"/><circle cx="${p.r * 0.32}" cy="1" r="1.8" fill="#241E1C"/>
            <path d="M-3 6 Q0 9 3 6" fill="none" stroke="#241E1C" stroke-width="1.8" stroke-linecap="round"/>
          </g>
        `).join("")}
        <circle cx="180" cy="48" r="14" fill="#FBE59B" opacity="0.9"/>
      </svg>`,
      tb_u3: `<svg viewBox="0 0 360 220" class="tb-scene-svg" aria-hidden="true">
        <rect width="360" height="220" fill="#E3F2FA"/>
        <path d="M0 148 Q100 130 200 146 T360 138 L360 220 L0 220 Z" fill="#C4DFB8"/>
        <circle cx="62" cy="46" r="22" fill="#FBE59B"/>
        <!-- 熊猫 -->
        <g transform="translate(105,132)">
          <circle cx="-18" cy="-22" r="9" fill="#241E1C"/><circle cx="18" cy="-22" r="9" fill="#241E1C"/>
          <ellipse cx="0" cy="24" rx="26" ry="22" fill="#FFFDF8" stroke="#241E1C" stroke-width="2.2"/>
          <circle cx="0" cy="-4" r="24" fill="#FFFDF8" stroke="#241E1C" stroke-width="2.2"/>
          <ellipse cx="-9" cy="-4" rx="6" ry="7.5" fill="#241E1C"/><ellipse cx="9" cy="-4" rx="6" ry="7.5" fill="#241E1C"/>
          <circle cx="-8" cy="-5" r="2" fill="#FFF"/><circle cx="8" cy="-5" r="2" fill="#FFF"/>
          <ellipse cx="0" cy="4" rx="4" ry="2.6" fill="#241E1C"/>
          <ellipse cx="-16" cy="26" rx="8" ry="12" fill="#241E1C"/><ellipse cx="16" cy="26" rx="8" ry="12" fill="#241E1C"/>
        </g>
        <!-- 小白兔 -->
        <g transform="translate(202,152)">
          <ellipse cx="-7" cy="-34" rx="6" ry="18" fill="#FFFDF8" stroke="#241E1C" stroke-width="2"/>
          <ellipse cx="7" cy="-34" rx="6" ry="18" fill="#FFFDF8" stroke="#241E1C" stroke-width="2"/>
          <ellipse cx="-7" cy="-34" rx="3" ry="11" fill="#F4C7CE"/><ellipse cx="7" cy="-34" rx="3" ry="11" fill="#F4C7CE"/>
          <circle cx="0" cy="-8" r="17" fill="#FFFDF8" stroke="#241E1C" stroke-width="2"/>
          <circle cx="-6" cy="-10" r="2" fill="#241E1C"/><circle cx="6" cy="-10" r="2" fill="#241E1C"/>
          <circle cx="-10" cy="-5" r="3" fill="#F29EA8" opacity="0.65"/><circle cx="10" cy="-5" r="3" fill="#F29EA8" opacity="0.65"/>
          <ellipse cx="0" cy="18" rx="16" ry="14" fill="#FFFDF8" stroke="#241E1C" stroke-width="2"/>
        </g>
        <!-- 小狐狸 -->
        <g transform="translate(284,142)">
          <polygon points="-18,-18 -6,-36 2,-16" fill="#E88B5A" stroke="#241E1C" stroke-width="2"/>
          <polygon points="18,-18 6,-36 -2,-16" fill="#E88B5A" stroke="#241E1C" stroke-width="2"/>
          <ellipse cx="0" cy="0" rx="20" ry="17" fill="#E88B5A" stroke="#241E1C" stroke-width="2"/>
          <path d="M-19 2 Q0 18 19 2 L0 17 Z" fill="#FFFDF8"/>
          <circle cx="-7" cy="-2" r="2" fill="#241E1C"/><circle cx="7" cy="-2" r="2" fill="#241E1C"/>
          <circle cx="0" cy="6" r="3" fill="#241E1C"/>
          <ellipse cx="0" cy="26" rx="16" ry="15" fill="#E88B5A" stroke="#241E1C" stroke-width="2"/>
        </g>
      </svg>`,
      tb_u4: `<svg viewBox="0 0 360 220" class="tb-scene-svg" aria-hidden="true">
        <rect width="360" height="220" fill="#FFF7E2"/>
        <circle cx="294" cy="48" r="26" fill="#F8D66D"/>
        <path d="M0 156 Q120 142 240 158 T360 150 L360 220 L0 220 Z" fill="#B9D9AE"/>
        <!-- 苹果树 -->
        <rect x="86" y="102" width="22" height="72" rx="6" fill="#8B634B" stroke="#241E1C" stroke-width="2"/>
        <circle cx="96" cy="78" r="46" fill="#7AB37B" stroke="#241E1C" stroke-width="2"/>
        <circle cx="68" cy="90" r="28" fill="#8CC48B"/><circle cx="124" cy="90" r="28" fill="#6CA66E"/>
        ${[[76, 68], [108, 58], [118, 90], [82, 96]].map(([x, y]) =>
          `<circle cx="${x}" cy="${y}" r="8" fill="#DF5E63" stroke="#241E1C" stroke-width="1.8"/><path d="M${x} ${y - 8} Q${x + 4} ${y - 13} ${x + 8} ${y - 10}" stroke="#3E6B42" stroke-width="2" fill="none"/>`
        ).join("")}
        <!-- 浇水壶和盛开花朵 -->
        <g transform="translate(216,120)">
          <rect x="0" y="0" width="38" height="28" rx="6" fill="#7CA7BD" stroke="#241E1C" stroke-width="2"/>
          <path d="M38 10 L58 -2 L61 4 L38 18 Z" fill="#7CA7BD" stroke="#241E1C" stroke-width="2"/>
          <path d="M0 6 C-12 6 -12 22 0 22" fill="none" stroke="#241E1C" stroke-width="2.4"/>
          <circle cx="68" cy="14" r="2.5" fill="#7AC3E8"/><circle cx="74" cy="24" r="2.5" fill="#7AC3E8"/><circle cx="64" cy="28" r="2.5" fill="#7AC3E8"/>
        </g>
        ${[255, 290, 322].map((fx, i) => `
          <line x1="${fx}" y1="184" x2="${fx}" y2="152" stroke="#4D8053" stroke-width="3"/>
          <circle cx="${fx}" cy="146" r="11" fill="${["#F6B7C0", "#F8DF72", "#B5A0D8"][i]}" stroke="#241E1C" stroke-width="1.8"/>
          <circle cx="${fx}" cy="146" r="4.5" fill="#FFF6C9"/>
        `).join("")}
      </svg>`,
      tb_u5: `<svg viewBox="0 0 360 220" class="tb-scene-svg" aria-hidden="true">
        <rect width="360" height="220" fill="#F9F5EC"/>
        <!-- 大彩虹 -->
        <path d="M36 168 A144 134 0 0 1 324 168" fill="none" stroke="#E87D85" stroke-width="14"/>
        <path d="M50 168 A130 120 0 0 1 310 168" fill="none" stroke="#F4B266" stroke-width="14"/>
        <path d="M64 168 A116 106 0 0 1 296 168" fill="none" stroke="#F8DF72" stroke-width="14"/>
        <path d="M78 168 A102 92 0 0 1 282 168" fill="none" stroke="#85C292" stroke-width="14"/>
        <path d="M92 168 A88 78 0 0 1 268 168" fill="none" stroke="#7CA7BD" stroke-width="14"/>
        <path d="M106 168 A74 64 0 0 1 254 168" fill="none" stroke="#A78EC8" stroke-width="14"/>
        <rect x="0" y="164" width="360" height="56" fill="#D8E8D0"/>
        <!-- 调色盘 -->
        <g transform="translate(180,142)">
          <ellipse cx="0" cy="0" rx="54" ry="34" fill="#F2DEC1" stroke="#241E1C" stroke-width="2.2"/>
          <circle cx="-26" cy="-8" r="9" fill="#E06C75"/><circle cx="-4" cy="-16" r="9" fill="#F4C553"/>
          <circle cx="20" cy="-12" r="9" fill="#639CD9"/><circle cx="30" cy="8" r="9" fill="#9E7CC1"/>
          <circle cx="6" cy="16" r="9" fill="#6CB87D"/><circle cx="-20" cy="12" r="7" fill="#F9F5EC" stroke="#241E1C" stroke-width="1.8"/>
        </g>
      </svg>`,
      tb_u6: `<svg viewBox="0 0 360 220" class="tb-scene-svg" aria-hidden="true">
        <rect width="360" height="220" fill="#FDF3F5"/>
        <!-- 彩色气球 -->
        ${[[66, 62, "#F29EA8"], [104, 48, "#F8DF72"], [268, 52, "#8AC4DF"], [304, 68, "#A6D6A8"]].map(([x, y, c]) =>
          `<line x1="${x}" y1="${y + 24}" x2="${x}" y2="148" stroke="#9B8E85" stroke-width="1.4"/><ellipse cx="${x}" cy="${y}" rx="18" ry="22" fill="${c}" stroke="#241E1C" stroke-width="2"/>`
        ).join("")}
        <rect x="0" y="164" width="360" height="56" fill="#F5E6D3"/>
        <!-- 生日大蛋糕 -->
        <g transform="translate(180,136)">
          <rect x="-56" y="24" width="112" height="10" rx="4" fill="#FFFDF8" stroke="#241E1C" stroke-width="2"/>
          <rect x="-44" y="-8" width="88" height="32" rx="6" fill="#FFF8EE" stroke="#241E1C" stroke-width="2.2"/>
          <path d="M-44 -2 Q-30 12 -18 0 Q-6 12 6 0 Q18 12 30 0 Q38 10 44 -2 L44 -8 L-44 -8 Z" fill="#F4A4B0"/>
          <!-- 5 根小蜡烛 -->
          ${[-24, -12, 0, 12, 24].map(cx => `
            <rect x="${cx - 2.5}" y="-28" width="5" height="20" fill="#7CA7BD" stroke="#241E1C" stroke-width="1.4"/>
            <ellipse cx="${cx}" cy="-33" rx="3.5" ry="6" fill="#F8C64A"/>
          `).join("")}
        </g>
      </svg>`
    };
    return scenes[key] || scenes.tb_u1;
  }

  // =========================================================
  // 1. 英语 Unit 1–6 可爱绘本点读课文 + 老师红笔笔记
  // =========================================================
  const ENG_LESSONS = [
    {
      id: "tb_u1", unit: 1, title: "Unit 1 · Making friends", cnTitle: "交朋友 · 见面打招呼与分享",
      sceneKey: "tb_u1",
      lines: [
        { speaker: "Mike", en: "Hello! I'm Mike Black.", cn: "你好！我是迈克·布莱克。", note: "【自我介绍必考】I'm = I am（我是），英文名在前、姓在后，开头字母都要大写。" },
        { speaker: "Wu Binbin", en: "Hi! My name is Wu Binbin.", cn: "嗨！我的名字叫吴斌斌。", note: "【同义替换】My name is... 和 I'm... 都能介绍自己；中文名字拼音姓在前、名在后。" },
        { speaker: "Sarah", en: "Nice to meet you.", cn: "见到你很高兴。", note: "【初次见面礼貌句】第一次认识新朋友时说，考试情景选择超高频！" },
        { speaker: "John", en: "Nice to meet you too.", cn: "见到你我也很高兴。", note: "【易错扣分点】回应别人时句尾必须加上 too（也），别漏写！" },
        { speaker: "Miss White", en: "Wave your hand. Hello!", cn: "挥挥你的手。你好！", note: "【动作指令】Wave your hand（挥手）/ Point to your ear（指耳朵），祈使句直接用动词开头。" },
        { speaker: "Chen Jie", en: "Hey, Sarah! We can share.", cn: "嘿，萨拉！我们可以分享。", note: "【情态动词 can】can 意思是“可以/能够”，后面直接接动词原形 share，绝不加 s！" }
      ]
    },
    {
      id: "tb_u2", unit: 2, title: "Unit 2 · Different families", cnTitle: "温馨家庭 · 介绍家人",
      sceneKey: "tb_u2",
      lines: [
        { speaker: "Chen Jie", en: "Look! This is my family.", cn: "看！这是我的家庭。", note: "【介绍近处人/物】This is...（这是……），介绍合照或身边家人必备句型。" },
        { speaker: "Chen Jie", en: "This is my mum.", cn: "这是我的妈妈。", note: "【口语 vs 书面】mum/dad 更亲切常用于口语，mother/father 更正式常用于书面。" },
        { speaker: "Chen Jie", en: "This is my grandma.", cn: "这是我的奶奶/外婆。", note: "【英语文化】英语里 grandma 既指奶奶也指外婆，grandpa 既指爷爷也指外公。" },
        { speaker: "Sarah", en: "Is that your brother?", cn: "那是你的哥哥/弟弟吗？", note: "【一般疑问句】把 Is 提到句首变提问！远处用 that，近处用 this。" },
        { speaker: "Chen Jie", en: "You have a big family.", cn: "你有一个大家庭。", note: "【反义词】big（大的）↔ small（小的），have 表示“拥有”。" }
      ]
    },
    {
      id: "tb_u3", unit: 3, title: "Unit 3 · Our animal friends", cnTitle: "动物朋友 · 宠物与动物园",
      sceneKey: "tb_u3",
      lines: [
        { speaker: "Mike", en: "Do you have a pet?", cn: "你有宠物吗？", note: "【必考问句】问对方“有没有……”用 Do you have...?" },
        { speaker: "Wu Binbin", en: "Yes, I do. I have a cat.", cn: "是的，我有一只猫。", note: "【最高频避坑！】Do 开头问句必须用 Yes, I do. / No, I don't. 回答，千万不能答 Yes, I have!" },
        { speaker: "Miss White", en: "Let's go to the zoo!", cn: "我们一起去动物园吧！", note: "【提建议句型】Let's = Let us（让我们……），后面直接接动词原形 go！" },
        { speaker: "Chen Jie", en: "What's this? It's a fox.", cn: "这是什么？是一只狐狸。", note: "【问答配对】What's = What is，问“这是什么”，答句统一用 It's a/an...（不用 This is...）。" },
        { speaker: "Sarah", en: "It's a panda. It's cute!", cn: "是一只大熊猫。它真可爱！", note: "【夸奖形容词】cute（可爱的）/ tall（高的）/ fast（快的），用来描写动物特点超加分。" }
      ]
    },
    {
      id: "tb_u4", unit: 4, title: "Unit 4 · Plants around us", cnTitle: "身边植物 · 水果与照顾花园",
      sceneKey: "tb_u4",
      lines: [
        { speaker: "Wu Binbin", en: "Mike, do you like apples?", cn: "迈克，你喜欢苹果吗？", note: "【名词复数】like 后面接可数水果要变复数（apples / bananas / oranges）表示喜欢这一类！" },
        { speaker: "Mike", en: "Yes, I do. And you?", cn: "是的，我喜欢。你呢？", note: "【地道反问】And you?（那你呢？）特别简洁礼貌，对话题高频答案！" },
        { speaker: "Chen Jie", en: "How can we help the school gardens?", cn: "我们怎么帮助学校花园？", note: "【How 问方式】How 意思是“怎样/如何”，问具体做法。" },
        { speaker: "Wu Binbin", en: "We can water the flowers.", cn: "我们可以给花朵浇水。", note: "【一词多义！】water 作名词是“水”，在这里紧跟 can 后面作动词是“浇水”！" },
        { speaker: "John", en: "Plants need air, water and sun.", cn: "植物需要空气、水和阳光。", note: "【跨学科科学考点】植物生长三要素：air（空气）、water（水）、sun（阳光）。" }
      ]
    },
    {
      id: "tb_u5", unit: 5, title: "Unit 5 · The colourful world", cnTitle: "多彩世界 · 颜色调色魔法",
      sceneKey: "tb_u5",
      lines: [
        { speaker: "Mr Jones", en: "What colour is it?", cn: "它是什么颜色？", note: "【颜色提问】What colour 问颜色，答句直接说 It's + 颜色（颜色前不加 a！）。" },
        { speaker: "Mike", en: "It's orange.", cn: "它是橙色的。", note: "【一词两意】orange 既表示“橙色”，也表示水果“橙子”！" },
        { speaker: "Mr Jones", en: "Red and blue make purple.", cn: "红色和蓝色混合变成紫色。", note: "【美术跨学科必背】红+蓝=紫(purple)；黄+蓝=绿(green)；红+黄=橙(orange)！" },
        { speaker: "Sarah", en: "What colours do you like?", cn: "你喜欢哪些颜色？", note: "【复数提问】colour 加了 s 变成 colours，暗示可以回答多种颜色。" },
        { speaker: "Chen Jie", en: "I like red and pink.", cn: "我喜欢红色和粉色。", note: "【并列连词】两个喜欢的颜色中间用 and（和）连接。" }
      ]
    },
    {
      id: "tb_u6", unit: 6, title: "Unit 6 · Useful numbers", cnTitle: "有用的数字 · 年龄购物与生日",
      sceneKey: "tb_u6",
      lines: [
        { speaker: "Binbin", en: "How old are you?", cn: "你几岁了？", note: "【辨析必考！】How old 问“几岁（年龄）”；How many 问“多少个（数量）”，千万别混！" },
        { speaker: "Xinxin", en: "I'm five years old.", cn: "我五岁了。", note: "【单复数细节】超过 1 岁时 year 要加 s 写成 years old！" },
        { speaker: "Sarah", en: "How many apples?", cn: "几个苹果？", note: "【How many 规则】How many 后面必须跟可数名词复数（apples / bananas）。" },
        { speaker: "Sam", en: "That's ten yuan, please.", cn: "一共十元，谢谢。", note: "【人民币单位】中文拼音 yuan 在英语里没有复数变化，十元依然写 ten yuan（不加 s）。" },
        { speaker: "Friends", en: "Happy birthday!", cn: "生日快乐！", note: "【祝福与回应】别人祝你 Happy birthday! 一定要礼貌回答 Thank you!（谢谢你！）" }
      ]
    }
  ];

  // =========================================================
  // 2. 语文必背古诗与核心课文精读（点句真人朗读 + 老师红笔批注）
  // =========================================================
  const CN_LESSONS = [
    {
      id: "cn_l1", unit: 2, title: "《山行》· 唐 · 杜牧", tag: "第 2 单元必背古诗",
      lines: [
        { text: "远上寒山石径斜，白云生处有人家。", note: "【画面】沿着弯弯曲曲的石头小路一直往上走，白云飘出来的地方还住着人家。“径”是小路，默写别写成“经”！" },
        { text: "停车坐爱枫林晚，霜叶红于二月花。", note: "【必考字义】“坐”不是坐下，而是“因为”！“红于”=比……更红。默写易错字：「霜」上面是雨字头！" }
      ]
    },
    {
      id: "cn_l2", unit: 2, title: "《望洞庭》· 唐 · 刘禹锡", tag: "第 2 单元必背古诗",
      lines: [
        { text: "湖光秋月两相和，潭面无风镜未磨。", note: "【比喻】没有风的湖面像一面还没磨亮的铜镜，朦朦胧胧。“和”读 hé，表示湖光和月光融为一体。" },
        { text: "遥望洞庭山水翠，白银盘里一青螺。", note: "【绝妙比喻】把平静泛光的洞庭湖比作“白银盘”，把湖中的君山比作小巧的“青螺”。默写易错字：「螺」虫字旁！" }
      ]
    },
    {
      id: "cn_l3", unit: 6, title: "《早发白帝城》· 唐 · 李白", tag: "第 6 单元必背古诗",
      lines: [
        { text: "朝辞白帝彩云间，千里江陵一日还。", note: "【字义】“朝”读 zhāo，是早晨；“辞”是告别；“还”读 huán，是返回。“千里”“一日”对比写出船行之快。" },
        { text: "两岸猿声啼不住，轻舟已过万重山。", note: "【情感体会】“轻舟”“已过”写出船行极快，更衬托出诗人李白遇赦后无比轻快喜悦的心情！" }
      ]
    },
    {
      id: "cn_l4", unit: 7, title: "《饮湖上初晴后雨》· 宋 · 苏轼", tag: "第 7 单元必背古诗",
      lines: [
        { text: "水光潋滟晴方好，山色空蒙雨亦奇。", note: "【晴雨对照】晴天湖水波光闪闪正好看，雨天山色迷迷蒙蒙也很奇妙。“潋滟”两个字都是三点水，默写别漏！" },
        { text: "欲把西湖比西子，淡妆浓抹总相宜。", note: "【多音字 + 比喻】「抹」这里读三声 mǒ（涂抹）。把西湖比作美女西施，晴天淡妆、雨天浓抹都美极了！" }
      ]
    },
    {
      id: "cn_l5", unit: 8, title: "《司马光》· 小学首篇文言文", tag: "第 8 单元精读必背",
      lines: [
        { text: "群儿戏于庭，一儿登瓮，足跌没水中。", note: "【文言实词】戏=玩耍；庭=庭院；登=爬上；瓮=口小肚大的大缸；没=沉没，读 mò。" },
        { text: "众皆弃去，光持石击瓮破之，水迸，儿得活。", note: "【文言实词全解】皆=全、都；弃=抛弃跑开；持=拿；迸=涌出。遇到危险冷静沉着、逆向思维「让水离开人」！" }
      ]
    }
  ];

  // =========================================================
  // 3. 数学 6 大核心单元母题图解与老师原理笔记
  // =========================================================
  const MATH_LESSONS = [
    {
      id: "m_l1", unit: 1, title: "混合运算 · 谁是先算老大？", tag: "第 1 单元核心算理",
      example: "例题：24 + 6 × 3  vs  (18 + 12) ÷ 5",
      steps: [
        "① 有小括号先算括号里：(18 + 12) ÷ 5 = 30 ÷ 5 = 6",
        "② 没括号先算乘除、后算加减：24 + 6 × 3 = 24 + 18 = 42",
        "③ 脱式计算等号必须写在算式最左侧对齐，不先算的数照抄下来！"
      ],
      note: "【老师红笔避坑】90% 丢分都是习惯从左往右硬算把 24+6×3 算成 90！记住口诀：括号老大最先算，乘除老二加减三。",
      speakText: "计算算式「24 + 6 × 3」的正确结果是多少？"
    },
    {
      id: "m_l2", unit: 2, title: "测量 · 长度单位进率阶梯", tag: "第 2 单元核心算理",
      example: "1 千米 = 1000 米 ｜ 1 米 = 10 分米 = 100 厘米 = 1000 毫米",
      steps: [
        "① 毫米 → 厘米 → 分米 → 米：相邻两个单位进率都是 10",
        "② 米 → 千米：专门跨一大步，进率是 1000（添 3 个 0）",
        "③ 联系生活估长度：1 毫米≈银行卡厚，1 厘米≈指甲宽，1 分米≈手掌宽"
      ],
      note: "【老师红笔避坑】遇到不同单位加减（如 1 米 - 3 分米），必须先统一成相同单位再算：10 分米 - 3 分米 = 7 分米！",
      speakText: "3 千米 =（   ）米"
    },
    {
      id: "m_l3", unit: 5, title: "认识角与周长 · 几何拿分铁律", tag: "第 5 单元核心算理",
      example: "长 10 厘米、宽 6 厘米的长方形：周长 = (10+6)×2 = 32 厘米；最大正方形边长 = 6 厘米",
      steps: [
        "① 角的大小只看两条边张开的大小，跟边画多长毫无关系！",
        "② 长方形周长 = (长 + 宽) × 2；正方形周长 = 边长 × 4",
        "③ 从长方形剪最大正方形，受限于较短的那条边，边长 = 原来的宽"
      ],
      note: "【老师红笔避坑】算靠墙围篱笆周长时，靠墙的那一条边不用围，只加剩下 3 条边！",
      speakText: "把一个角画在草稿纸上，用直尺把它的两条边再画长一倍，这个角的大小会怎样？"
    },
    {
      id: "m_l4", unit: 7, title: "认识小数 · 元.角分定位表", tag: "第 7 单元核心算理",
      example: "3 元 8 分 = 3.08 元 ｜ 比大小：4.6 元 > 4.09 元",
      steps: [
        "① 小数点左边是「元」，右边第 1 位是「角」，第 2 位是「分」",
        "② 哪一位没有数，一定要写 0 占位（3 元 8 分角位空 → 3.08 元）",
        "③ 小数比大小先比整数，再比十分位（角）：4.6 是 6 角 > 4.09 的 0 角！"
      ],
      note: "【老师红笔避坑】小数加减法不是末尾对齐，而是「小数点上下对齐」，整数部分和小数部分各自进退位！",
      speakText: "仔细看看标价上的元、角、分，把对应数量的硬币放进收银盘，没有 1 角记得写 0 占位哦！"
    }
  ];

  function ensureOverlay() {
    let el = document.getElementById("textbook-overlay");
    if (!el) {
      el = document.createElement("div");
      el.id = "textbook-overlay";
      el.className = "game-overlay writing-overlay";
      document.body.appendChild(el);
    }
    return el;
  }

  function stopPlayAll() {
    playSeqToken += 1;
    playingLineIdx = -1;
    window.AppSound.stopSpeech();
  }

  function close() {
    stopPlayAll();
    const el = document.getElementById("textbook-overlay");
    if (el) el.remove();
    if (onCloseCallback) onCloseCallback();
  }

  function open(subject, onClose) {
    activeSubject = subject || "english";
    onCloseCallback = onClose || function () {};
    activeNoteIdx = 0;
    playingLineIdx = -1;
    render();
  }

  function highlightPlayingRow(idx) {
    playingLineIdx = idx;
    const overlay = document.getElementById("textbook-overlay");
    if (!overlay) return;
    overlay.querySelectorAll(".tb-line-card").forEach(el => {
      el.classList.toggle("is-playing", Number(el.getAttribute("data-tb-line")) === idx);
    });
  }

  function playAllEnglishLines(lesson, slow) {
    stopPlayAll();
    const token = playSeqToken;
    let i = 0;
    function next() {
      if (token !== playSeqToken || i >= lesson.lines.length) {
        highlightPlayingRow(-1);
        return;
      }
      const idx = i++;
      highlightPlayingRow(idx);
      const line = lesson.lines[idx];
      // 按真实播放结束事件顺序连播（原版按字数估时长，慢读时常被下一句截断）；
      // 另设超时兜底，防止个别浏览器不触发 ended 时卡住
      let moved = false;
      const go = () => {
        if (moved || token !== playSeqToken) return;
        moved = true;
        setTimeout(next, 450);
      };
      window.AppSound.speakEnglish(line.en, !!slow, go);
      setTimeout(go, Math.max(6000, line.en.length * 260));
    }
    next();
  }

  function renderEnglishBody() {
    const idx = activeIdx.english % ENG_LESSONS.length;
    const lesson = ENG_LESSONS[idx];
    return `
      <div class="unit-pills" style="margin-bottom:10px;">
        ${ENG_LESSONS.map((l, i) => `
          <button class="unit-pill ${i === idx ? "active" : ""}" data-tb-unit="${i}">Unit ${l.unit}</button>
        `).join("")}
      </div>

      <div class="tb-stage-card">
        <div class="tb-scene-frame">
          ${getSceneIllustration(lesson.id, lesson.sceneKey)}
          <div class="tb-scene-overlay-bar">
            <span class="tb-scene-badge">${escHtml(lesson.title)}</span>
            <span class="tb-scene-sub">${escHtml(lesson.cnTitle)}</span>
          </div>
        </div>
        <div class="tb-toolbar">
          <button class="btn btn-primary btn-sm" id="tb-play-all">🔊 连播本课</button>
          <button class="btn btn-soft btn-sm" id="tb-play-slow">🐢 慢速跟读</button>
          <button class="btn btn-soft btn-sm" id="tb-stop-all">⏹ 停止</button>
        </div>
      </div>

      <div class="tb-lines-tip">点任意一句即可真人点读，点右侧「📝 笔记」查看老师红笔考点：</div>
      <div class="tb-lines-list">
        ${lesson.lines.map((line, i) => {
          const noteOpen = activeNoteIdx === i;
          return `
            <div class="tb-line-card ${playingLineIdx === i ? "is-playing" : ""}" data-tb-line="${i}">
              <div class="tb-line-main" data-tb-speak-en="${i}" role="button" tabindex="0">
                <span class="tb-speaker-tag">${escHtml(line.speaker)}</span>
                <div class="tb-line-texts">
                  <div class="tb-line-en">${escHtml(line.en)}</div>
                  <div class="tb-line-cn">${escHtml(line.cn)}</div>
                </div>
                <span class="tb-line-sound" aria-hidden="true">🔊</span>
              </div>
              <div class="tb-line-foot">
                <button type="button" class="tb-note-toggle ${noteOpen ? "active" : ""}" data-tb-note="${i}">
                  📝 ${noteOpen ? "收起老师笔记" : "看老师红笔笔记"}
                </button>
                <button type="button" class="tb-slow-chip" data-tb-slow-en="${i}">🐢 慢读</button>
              </div>
              ${noteOpen ? `<div class="tb-teacher-note">${escHtml(line.note)}</div>` : ""}
            </div>
          `;
        }).join("")}
      </div>
    `;
  }

  function renderChineseBody() {
    const idx = activeIdx.chinese % CN_LESSONS.length;
    const lesson = CN_LESSONS[idx];
    return `
      <div class="unit-pills" style="margin-bottom:10px;">
        ${CN_LESSONS.map((l, i) => `
          <button class="unit-pill ${i === idx ? "active" : ""}" data-tb-unit="${i}">${escHtml(l.title.split("·")[0])}</button>
        `).join("")}
      </div>

      <article class="tb-paper-lesson">
        <div class="tb-paper-tag">${escHtml(lesson.tag)}</div>
        <h2 class="tb-paper-title">${escHtml(lesson.title)}</h2>
        <div class="tb-toolbar" style="padding:0;border:none;background:transparent;margin-bottom:8px;">
          <button class="btn btn-soft btn-sm" id="tb-cn-read-all">🔊 整首连读</button>
          <button class="btn btn-soft btn-sm" id="tb-cn-cover">🙈 遮住背一背</button>
        </div>
        ${lesson.lines.map((ln, i) => `
          <div class="tb-cn-verse-box">
            <div class="tb-cn-verse-text ${coverMode ? "is-covered" : ""}" data-tb-reveal="${i}">${coverMode ? escHtml(ln.text.replace(/[^，。！？、；：]/g, "□")) : escHtml(ln.text)}</div>
            <div class="tb-toolbar" style="margin-top:10px;padding:0;border:none;background:transparent;">
              <button class="btn btn-primary btn-sm" data-tb-speak-cn="${i}">🔊 真人朗读（再点慢放）</button>
            </div>
            <div class="tb-teacher-note" style="margin-top:10px;">${escHtml(ln.note)}</div>
          </div>
        `).join("")}
      </article>
    `;
  }

  function renderMathBody() {
    const idx = activeIdx.math % MATH_LESSONS.length;
    const lesson = MATH_LESSONS[idx];
    return `
      <div class="unit-pills" style="margin-bottom:10px;">
        ${MATH_LESSONS.map((l, i) => `
          <button class="unit-pill ${i === idx ? "active" : ""}" data-tb-unit="${i}">第${l.unit}单元</button>
        `).join("")}
      </div>

      <article class="tb-paper-lesson">
        <div class="tb-paper-tag" style="background:var(--wash-blue);color:var(--trad-blue);">${escHtml(lesson.tag)}</div>
        <h2 class="tb-paper-title">${escHtml(lesson.title)}</h2>
        <div class="tb-math-example">${escHtml(lesson.example)}</div>
        <div class="tb-math-steps">
          ${lesson.steps.map(s => `<div class="tb-math-step-row">${escHtml(s)}</div>`).join("")}
        </div>
        <div class="tb-teacher-note" style="margin-top:10px;">${escHtml(lesson.note)}</div>
        <div style="margin-top:12px;">
          <button class="btn btn-soft btn-sm" id="tb-math-speak">🔊 听老师读例题重点</button>
        </div>
      </article>
    `;
  }

  function render() {
    const overlay = ensureOverlay();
    let bodyHtml = "";
    if (activeSubject === "english") bodyHtml = renderEnglishBody();
    else if (activeSubject === "chinese") bodyHtml = renderChineseBody();
    else bodyHtml = renderMathBody();

    overlay.innerHTML = `
      <div class="game-container writing-container">
        <div class="writing-topbar">
          <button class="btn btn-soft btn-sm" id="tb-btn-close">✕ 返回</button>
          <div class="writing-top-title">
            <span class="writing-seal-mini" style="background:var(--trad-blue);">读</span>
            <span>三上绘本点读与笔记</span>
          </div>
          <span class="writing-count-pill">全三科</span>
        </div>

        <div class="seg-control" style="margin-bottom:12px;">
          <button class="seg-btn ${activeSubject === "english" ? "active" : ""}" data-tb-subj="english">英语绘本</button>
          <button class="seg-btn ${activeSubject === "chinese" ? "active" : ""}" data-tb-subj="chinese">语文精读</button>
          <button class="seg-btn ${activeSubject === "math" ? "active" : ""}" data-tb-subj="math">数学原理</button>
        </div>

        <div class="writing-body">
          ${bodyHtml}
        </div>
      </div>
    `;
    bindEvents(overlay);
  }

  function bindEvents(overlay) {
    overlay.querySelector("#tb-btn-close").onclick = () => {
      window.AppSound.playClick();
      close();
    };
    overlay.querySelectorAll("[data-tb-subj]").forEach(btn => {
      btn.onclick = () => {
        stopPlayAll();
        window.AppSound.playClick();
        activeSubject = btn.getAttribute("data-tb-subj");
        activeNoteIdx = 0;
        render();
      };
    });
    overlay.querySelectorAll("[data-tb-unit]").forEach(btn => {
      btn.onclick = () => {
        stopPlayAll();
        window.AppSound.playClick();
        activeIdx[activeSubject] = Number(btn.getAttribute("data-tb-unit"));
        activeNoteIdx = 0;
        render();
      };
    });

    if (activeSubject === "english") {
      const lesson = ENG_LESSONS[activeIdx.english % ENG_LESSONS.length];
      const pAll = overlay.querySelector("#tb-play-all");
      if (pAll) pAll.onclick = () => playAllEnglishLines(lesson, false);
      const pSlow = overlay.querySelector("#tb-play-slow");
      if (pSlow) pSlow.onclick = () => playAllEnglishLines(lesson, true);
      const pStop = overlay.querySelector("#tb-stop-all");
      if (pStop) pStop.onclick = () => { stopPlayAll(); highlightPlayingRow(-1); };

      overlay.querySelectorAll("[data-tb-speak-en]").forEach(row => {
        row.onclick = () => {
          stopPlayAll();
          const i = Number(row.getAttribute("data-tb-speak-en"));
          highlightPlayingRow(i);
          window.AppSound.speakEnglish(lesson.lines[i].en, false);
        };
      });
      overlay.querySelectorAll("[data-tb-slow-en]").forEach(btn => {
        btn.onclick = () => {
          stopPlayAll();
          const i = Number(btn.getAttribute("data-tb-slow-en"));
          highlightPlayingRow(i);
          window.AppSound.speakEnglish(lesson.lines[i].en, true);
        };
      });
      overlay.querySelectorAll("[data-tb-note]").forEach(btn => {
        btn.onclick = () => {
          window.AppSound.playClick();
          const i = Number(btn.getAttribute("data-tb-note"));
          activeNoteIdx = activeNoteIdx === i ? -1 : i;
          render();
        };
      });
    } else if (activeSubject === "chinese") {
      const lesson = CN_LESSONS[activeIdx.chinese % CN_LESSONS.length];
      const readAll = overlay.querySelector("#tb-cn-read-all");
      if (readAll) readAll.onclick = () => {
        const res = window.AppSound.speakChineseQueue(lesson.lines.map(l => l.text));
        if (!res || !res.ok) window.AppUI.toast("当前浏览器暂不支持中文朗读");
      };
      const coverBtn = overlay.querySelector("#tb-cn-cover");
      if (coverBtn) {
        coverBtn.textContent = coverMode ? "👀 显示全文" : "🙈 遮住背一背";
        coverBtn.onclick = () => { window.AppSound.playClick(); coverMode = !coverMode; render(); };
      }
      overlay.querySelectorAll("[data-tb-reveal]").forEach(el => {
        el.onclick = () => {
          if (!coverMode) return;
          const i = Number(el.getAttribute("data-tb-reveal"));
          el.textContent = lesson.lines[i].text;
          el.classList.remove("is-covered");
        };
      });
      overlay.querySelectorAll("[data-tb-speak-cn]").forEach(btn => {
        btn.onclick = () => {
          const i = Number(btn.getAttribute("data-tb-speak-cn"));
          const res = window.AppSound.speakChinese(lesson.lines[i].text);
          if (res && res.ok && res.slow) window.AppUI.toast("已切换为 0.72× 慢速清晰带读");
        };
      });
    } else if (activeSubject === "math") {
      const lesson = MATH_LESSONS[activeIdx.math % MATH_LESSONS.length];
      const spBtn = overlay.querySelector("#tb-math-speak");
      if (spBtn) {
        spBtn.onclick = () => {
          const res = window.AppSound.speakChinese(lesson.speakText);
          if (res && res.ok && res.slow) window.AppUI.toast("已切换为 0.72× 慢速清晰带读");
        };
      }
    }
  }

  return { open, close, ENG_LESSONS, CN_LESSONS };
})();
