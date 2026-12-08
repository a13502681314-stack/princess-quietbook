/* =========================================================
 * app.js — 小小东宣纸编辑部风格：主路由、传统色卡6关矩阵、
 *          自由练习索引、日夜主题切换与爸爸体检看板
 * ========================================================= */

window.AppUI = (function () {
  let toastTimer = null;

  function toast(msg) {
    let el = document.getElementById("app-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "app-toast";
      el.className = "toast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.display = "block";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.style.display = "none";
    }, 2600);
  }

  function openModal(html, onReady) {
    closeModal();
    const wrap = document.createElement("div");
    wrap.id = "app-modal";
    wrap.className = "modal-backdrop";
    wrap.innerHTML = `<div class="modal-card">${html}</div>`;
    wrap.addEventListener("click", (e) => {
      if (e.target === wrap) closeModal();
    });
    document.body.appendChild(wrap);
    if (onReady) onReady(wrap.querySelector(".modal-card"));
  }

  function closeModal() {
    const old = document.getElementById("app-modal");
    if (old) old.remove();
  }

  return { toast, openModal, closeModal };
})();

(function () {
  let currentTab = "home"; // home | book | vouchers | parent
  let activeLab = "math";  // math | english | chinese
  let labUnit = { math: 0, english: 0, chinese: 0 }; // 0 = 全册综合，1..8 = 指定同步单元
  let parentUnlocked = false;
  let countdownTimer = null;

  const SVG_MOON = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 7 9 9 0 1 1-9-7Z"/></svg>`;
  const SVG_SUN = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2m-7.07-17.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`;
  const SVG_VOL_ON = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
  const SVG_VOL_OFF = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="m22 9-6 6M16 9l6 6"/></svg>`;

  // 每日 6 关中华传统色卡：按天自动轮换 + 点「换一批」实时切换不同知识点（保持语2+数2+英2黄金节奏）
  const MATH_QUEST_ROTATIONS = [
    [
      { title: "九九乘法爆破", sub: "防重随机口诀", launcher: "game", mode: "math_mul", opts: null },
      { title: "竖式分步亮灯", sub: "进退位动态活题", launcher: "game", mode: "math_vertical", opts: { kind: "mix" } }
    ],
    [
      { title: "混合与小数", sub: "运算顺序+钱币", launcher: "game", mode: "math_sync", opts: null },
      { title: "图形与观察", sub: "角/周长/看物体", launcher: "game", mode: "math_shape", opts: null }
    ],
    [
      { title: "两步应用题", sub: "读题拆解不发懵", launcher: "game", mode: "math_word", opts: null },
      { title: "数学直觉沙盒", sub: "动态点阵+钱盘", launcher: "cog", mode: "math_sim", opts: null }
    ],
    [
      { title: "二阶原理诊断", sub: "结论+理由不瞎蒙", launcher: "cog", mode: "two_tier", opts: null },
      { title: "竖式分步亮灯", sub: "进退位动态活题", launcher: "game", mode: "math_vertical", opts: { kind: "mix" } }
    ]
  ];

  const ENG_QUEST_ROTATIONS = [
    [
      { title: "听音认图寻宝", sub: "全6单元轮抽", launcher: "game", mode: "eng_listen", opts: null },
      { title: "字母积木拼词", sub: "88核心词防重", launcher: "game", mode: "eng_spell", opts: null }
    ],
    [
      { title: "情景对话剧场", sub: "Unit 1–6 配对", launcher: "game", mode: "eng_dialogue", opts: null },
      { title: "26字母拼读", sub: "听首尾音辨字母", launcher: "game", mode: "eng_phonics", opts: null }
    ],
    [
      { title: "听音认图寻宝", sub: "全6单元轮抽", launcher: "game", mode: "eng_listen", opts: null },
      { title: "情景对话剧场", sub: "地道礼貌回应", launcher: "game", mode: "eng_dialogue", opts: null }
    ]
  ];

  const CN_QUEST_ROTATIONS = [
    [
      { title: "看拼音选对字", sub: "120词跨单元", launcher: "game", mode: "cn_vocab", opts: null },
      { title: "古诗名句接龙", sub: "全册必背篇目", launcher: "game", mode: "cn_poem", opts: null }
    ],
    [
      { title: "多音字挑战", sub: "24个课本蓝字", launcher: "game", mode: "cn_poly", opts: null },
      { title: "语文园地闯关", sub: "病句中心句成语", launcher: "game", mode: "cn_garden", opts: null }
    ],
    [
      { title: "看拼音选对字", sub: "120词跨单元", launcher: "game", mode: "cn_vocab", opts: null },
      { title: "马虎小熊查虫", sub: "当老师抓错作业", launcher: "cog", mode: "error_detective", opts: null }
    ],
    [
      { title: "语文园地闯关", sub: "病句中心句成语", launcher: "game", mode: "cn_garden", opts: null },
      { title: "段落排排站", sub: "踢掉流水账练骨", launcher: "cog", mode: "parsons", opts: null }
    ]
  ];

  function getDailyQuests() {
    const daySeed = Math.max(0, (window.AppStore.getDayNumber() || 1) - 1);
    const shift = window.AppStore.getDailyQuestOffset ? window.AppStore.getDailyQuestOffset() : 0;
    const idx = daySeed + shift;
    const mPair = MATH_QUEST_ROTATIONS[idx % MATH_QUEST_ROTATIONS.length];
    const ePair = ENG_QUEST_ROTATIONS[idx % ENG_QUEST_ROTATIONS.length];
    const cPair = CN_QUEST_ROTATIONS[idx % CN_QUEST_ROTATIONS.length];
    return [
      Object.assign({ id: "q1", no: "01", subject: "math",    reqCount: 1, tone: "tone-math", colorName: "天缥 · 数学" }, mPair[0]),
      Object.assign({ id: "q2", no: "02", subject: "math",    reqCount: 2, tone: "tone-math", colorName: "天缥 · 数学" }, mPair[1]),
      Object.assign({ id: "q3", no: "03", subject: "english", reqCount: 1, tone: "tone-eng",  colorName: "竹青 · 英语" }, ePair[0]),
      Object.assign({ id: "q4", no: "04", subject: "english", reqCount: 2, tone: "tone-eng",  colorName: "竹青 · 英语" }, ePair[1]),
      Object.assign({ id: "q5", no: "05", subject: "chinese", reqCount: 1, tone: "tone-cn",   colorName: "妃色 · 语文" }, cPair[0]),
      Object.assign({ id: "q6", no: "06", subject: "chinese", reqCount: 2, tone: "tone-cn",   colorName: "妃色 · 语文" }, cPair[1])
    ];
  }

  function launchQuest(q) {
    if (!q) return;
    if (q.launcher === "cog" && window.CognitiveLab) {
      window.AppSound.playClick();
      window.CognitiveLab.start(q.mode, (gotoTab) => {
        if (gotoTab) switchTab(gotoTab);
        else renderCurrentView();
      });
      return;
    }
    launchGame(q.mode, q.opts);
  }

  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function syncThemeButton() {
    const isDark = document.documentElement.dataset.theme === "dark";
    const btn = document.getElementById("btn-theme-toggle");
    if (btn) btn.innerHTML = isDark ? SVG_SUN : SVG_MOON;
    const meta = document.getElementById("meta-theme-color");
    if (meta) meta.setAttribute("content", isDark ? "#11100E" : "#F8F7F3");
    const fontBtn = document.getElementById("btn-font-toggle");
    if (fontBtn) {
      const isKai = document.documentElement.dataset.font === "kaiti";
      fontBtn.textContent = isKai ? "楷" : "黑";
      fontBtn.classList.toggle("is-active", isKai);
    }
  }

  function startCountdownLoop() {
    if (countdownTimer) clearInterval(countdownTimer);
    countdownTimer = setInterval(() => {
      document.querySelectorAll("[data-countdown]").forEach(el => {
        const ts = Number(el.getAttribute("data-countdown"));
        el.textContent = window.AppVouchers.formatCountdown(ts);
      });
    }, 1000);
  }

  function renderHeaderAndAlert() {
    const st = window.AppStore.getState();
    const pending = window.AppStore.getPendingVouchers();
    const alertHost = document.getElementById("pending-alert-host");
    if (pending.length > 0) {
      const first = pending[0];
      alertHost.innerHTML = `
        <div class="pending-alert-bar" id="top-pending-banner">
          <div class="alert-left">
            <div>爸爸待兑现 (${pending.length}) · ${escHtml(first.title)}</div>
            <div style="font-size:11.5px;font-weight:700;opacity:0.82;" data-countdown="${first.expireAt}">${window.AppVouchers.formatCountdown(first.expireAt)}</div>
          </div>
          <span class="alert-cta">去核销</span>
        </div>
      `;
      alertHost.querySelector("#top-pending-banner").onclick = () => switchTab("vouchers");
    } else {
      alertHost.innerHTML = "";
    }

    document.getElementById("hdr-title").textContent = `${st.childName}的安静书`;
    document.getElementById("hdr-meta").textContent = `第 ${pad2(window.AppStore.getDayNumber())} 天 · 打卡 ${st.streakDays} 天`;
    document.getElementById("hdr-stars").textContent = st.stars;
    document.getElementById("btn-sound-toggle").innerHTML = st.soundOn ? SVG_VOL_ON : SVG_VOL_OFF;
    syncThemeButton();

    const vBadge = document.getElementById("nav-voucher-dot");
    if (pending.length > 0) {
      vBadge.style.display = "flex";
      vBadge.textContent = pending.length;
    } else {
      vBadge.style.display = "none";
    }
  }

  function launchGame(mode, opts) {
    window.AppSound.playClick();
    window.AppGames.start(mode, opts || null, (completed, gotoTab) => {
      if (gotoTab) switchTab(gotoTab);
      else renderCurrentView();
    });
  }

  function renderHome(container) {
    const st = window.AppStore.getState();
    const log = window.AppStore.getTodayLog();
    const doneCount = Math.min(2, log.math) + Math.min(2, log.english) + Math.min(2, log.chinese);
    const pct = Math.round((doneCount / 6) * 100);
    const allDone = doneCount >= 6;

    const activeQuests = getDailyQuests();
    let nextQuest = null;
    const questStates = activeQuests.map(q => {
      const done = (log[q.subject] || 0) >= q.reqCount;
      let state = done ? "done" : "pending";
      if (!done && !nextQuest) {
        state = "current";
        nextQuest = q;
      }
      return Object.assign({}, q, { state });
    });

    const mulKeys = Object.keys(st.mulMatrix);
    const mulGreen = mulKeys.filter(k => st.mulMatrix[k].status === "green").length;
    const mulRed = mulKeys.filter(k => st.mulMatrix[k].status === "red").length;
    const engGreen = Object.keys(st.engMastery).filter(k => st.engMastery[k].status === "green").length;

    const essays = st.essays || [];
    const curUnit = labUnit[activeLab] || 0;
    const fsrsDue = window.LearningEngine ? window.LearningEngine.getDueNodes() : [];
    const atlas = window.LearningEngine ? window.LearningEngine.getKnowledgeAtlas() : null;

    const labMeta = {
      math: {
        stat: `绿灯 ${mulGreen}/36${mulRed ? ` · 待练 ${mulRed}` : ""}`,
        units: [
          { v: 0, label: "全册" },
          { v: 1, label: "1混合" },
          { v: 2, label: "2测量" },
          { v: 3, label: "3大数" },
          { v: 4, label: "4观察" },
          { v: 5, label: "5图形" },
          { v: 6, label: "6乘除" },
          { v: 7, label: "7小数" },
          { v: 8, label: "8统计" }
        ],
        tiles: [
          { icon: "grid",  name: "九九彩虹表", sub: "点格子精准扫盲", action: "heatmap" },
          { icon: "plus",  name: "加法竖式",   sub: "满十进位亮红灯", mode: "math_vertical", kind: "add" },
          { icon: "minus", name: "减法竖式",   sub: "退位借十不出错", mode: "math_vertical", kind: "sub" },
          { icon: "ruler", name: "混合与小数", sub: "顺序与单位换算", mode: "math_sync" },
          { icon: "shape", name: "图形与观察", sub: "角/周长/看物体", mode: "math_shape" },
          { icon: "story", name: "两步应用题", sub: "读题拆解不发懵", mode: "math_word" }
        ]
      },
      english: {
        stat: `已掌握 ${engGreen}/88 词 · 26拼读`,
        units: [
          { v: 0, label: "全册" },
          { v: 1, label: "Unit 1" },
          { v: 2, label: "Unit 2" },
          { v: 3, label: "Unit 3" },
          { v: 4, label: "Unit 4" },
          { v: 5, label: "Unit 5" },
          { v: 6, label: "Unit 6" }
        ],
        tiles: [
          { icon: "cards",   name: "88词点读卡", sub: "Unit 1–6 发音", action: "wordcards" },
          { icon: "ear",     name: "听音认图",   sub: "慢速听音选图",  mode: "eng_listen" },
          { icon: "blocks",  name: "字母积木",   sub: "拼写核心单词",  mode: "eng_spell" },
          { icon: "chat",    name: "情景对话",   sub: "Unit 1–6 配对", mode: "eng_dialogue" },
          { icon: "phonics", name: "26字母拼读", sub: "听首尾音辨字母", mode: "eng_phonics" },
          { icon: "spark",   name: "错词冲刺",   sub: "红灯生词清零",  mode: "eng_listen" }
        ]
      },
      chinese: {
        stat: `120词 · 24多音 · ${essays.length}篇作文`,
        units: [
          { v: 0, label: "全册" },
          { v: 1, label: "第1单元" },
          { v: 2, label: "第2单元" },
          { v: 3, label: "第3单元" },
          { v: 4, label: "第4单元" },
          { v: 5, label: "第5单元" },
          { v: 6, label: "第6单元" },
          { v: 7, label: "第7单元" },
          { v: 8, label: "第8单元" }
        ],
        tiles: [
          { icon: "quill",   name: "8篇习作积木", sub: "4步搭出300字",  action: "writing_prompts" },
          { icon: "spark",   name: "句子吹泡泡",  sub: "五感扩句不凑字", action: "writing_bubbles" },
          { icon: "feather", name: "看拼音选字",  sub: "全册120高频词",  mode: "cn_vocab" },
          { icon: "garden",  name: "语文园地",    sub: "病句中心句成语", mode: "cn_garden" },
          { icon: "scroll",  name: "古诗接龙",    sub: "全册必背名句",   mode: "cn_poem" },
          { icon: "seal",    name: "多音字挑战",  sub: "24个课本蓝字",   mode: "cn_poly" }
        ]
      }
    };

    const currentLab = labMeta[activeLab] || labMeta.math;
    const mascotMood = allDone ? "celebrate" : doneCount >= 3 ? "cheer" : "ready";
    const flowerTones = [
      { lit: log.math >= 1, tone: "math" },
      { lit: log.math >= 2, tone: "math" },
      { lit: log.english >= 1, tone: "eng" },
      { lit: log.english >= 2, tone: "eng" },
      { lit: log.chinese >= 1, tone: "cn" },
      { lit: log.chinese >= 2, tone: "cn" }
    ];

    container.innerHTML = `
      <!-- 1. 5层真3D景深「东方宣纸手工纸雕光影立体剧场盒」+ 6朵小花邮票进度 + 烫金主钮 -->
      <section class="hero-editorial">
        <div class="diorama-book-card">
          ${window.KawaiiArt.dioramaHero(mascotMood)}
          <div class="diorama-caption-bar">
            <div class="diorama-title-row">
              <h1 class="ed-h1" style="font-size:23px;margin-bottom:0;">${allDone ? `${escHtml(st.childName)}满星啦` : `${escHtml(st.childName)}的今日六关`}</h1>
              <span class="flower-count-tag">${doneCount} / 6</span>
            </div>
            <p class="ed-lead" style="font-size:12.5px;">${allDone ? "6 朵小花全点亮！额外 +5 颗星已进账，去挑一杯香甜奶茶吧。" : "闯 1 关解锁 1 张贴纸并点亮小花，满 6 朵额外奖 5 颗星。"}</p>
            <div class="flower-stamp-row" aria-label="今日小花进度">
              ${flowerTones.map(f => `<span class="flower-stamp ${f.lit ? "lit" : ""}">${window.KawaiiArt.flowerStamp(f.lit, f.tone)}</span>`).join("")}
            </div>
          </div>
        </div>
        ${nextQuest
          ? `<button class="btn btn-primary foil-shimmer btn-block" id="btn-hero-start">开始第 ${nextQuest.no} 关 · ${nextQuest.title} →</button>`
          : `<button class="btn btn-gold foil-shimmer btn-block" id="btn-hero-vouchers">今日已满星 · 去兑换奶茶奖励 →</button>`}
        ${fsrsDue.length > 0 ? `
          <button class="fsrs-rescue-strip" id="btn-fsrs-rescue">
            <div class="fsrs-rescue-left">
              <span class="fsrs-dot"></span>
              <div>
                <div class="fsrs-rescue-title">记忆急救站 · ${fsrsDue.length} 项快到遗忘临界点</div>
                <div class="fsrs-rescue-sub">FSRS 智能挑出最容易忘的题，3 分钟抢救最值钱！</div>
              </div>
            </div>
            <span class="fsrs-rescue-cta">抢救复习 →</span>
          </button>
        ` : ""}
      </section>

      <!-- 2. 中华传统色 × 日系绘本萌物 2×3 手工纸艺立体色卡 -->
      <section class="ed-section">
        <div class="section-head-row">
          <h2 class="ed-h2">每日绘本色卡</h2>
          <button class="quest-rotate-btn" id="btn-rotate-quests" title="轮换一套新的三科知识点组合">↻ 换一批知识点</button>
        </div>

        <div class="swatch-grid">
          ${questStates.map(q => `
            <button class="swatch-card craft-tilt ${q.state === "current" ? "is-current" : ""}" data-quest-id="${q.id}">
              <div class="swatch-band ${q.tone}">
                <div class="swatch-band-meta">
                  <span class="swatch-no">${q.no}</span>
                  <span class="swatch-color-tag">${q.colorName}</span>
                </div>
                <span class="swatch-mascot">${window.KawaiiArt.questMascot(q.id)}</span>
              </div>
              <div class="swatch-body">
                <div class="swatch-title">${q.title}</div>
                <div class="swatch-foot">
                  <span class="swatch-sub">${q.sub}</span>
                  ${q.state === "done"
                    ? `<span class="state-stamp done">已过</span>`
                    : q.state === "current"
                    ? `<span class="state-stamp current">当前</span>`
                    : ``}
                </div>
              </div>
            </button>
          `).join("")}
        </div>

        <button class="bonus-swatch-bar foil-shimmer craft-tilt" id="btn-quest-chest">
          <div class="bonus-swatch-left">
            <span class="bonus-gift-art">${window.KawaiiArt.giftBox()}</span>
            <div>
              <div class="bonus-swatch-title">鹅黄 · 今日满星礼盒</div>
              <div class="bonus-swatch-sub">${allDone ? "今日 6 关全通关，额外星星已发放到账" : `再点亮 ${6 - doneCount} 朵小花开启礼盒`}</div>
            </div>
          </div>
          <span class="bonus-swatch-val">+5 ★</span>
        </button>

        <!-- 妃色烫金 · 小公主作文魔法屋直达卡 -->
        <button class="writing-entry-banner foil-shimmer craft-tilt" id="btn-open-writing-home">
          <div class="writing-entry-left">
            <span class="writing-entry-art">${window.KawaiiArt.writingBannerArt()}</span>
            <div style="min-width:0;">
              <div class="writing-entry-kicker">妃色 · 三上 8 篇习作专救</div>
              <div class="writing-entry-title">小公主作文魔法屋</div>
              <div class="writing-entry-sub">4 步选积木 · 轻松搭出 300 字宣纸佳作</div>
            </div>
          </div>
          <span class="writing-entry-cta">${essays.length > 0 ? `已写 ${essays.length} 篇` : "去搭作文"}</span>
        </button>
      </section>

      <!-- 3. 自由专项练习（直角分段器 + 按单元同步筛选 + 手绘小图标网格） -->
      <section class="ed-section">
        <div class="section-head-row">
          <h2 class="ed-h2">自由专项练习</h2>
          <span class="section-meta">${currentLab.stat}</span>
        </div>

        <div class="seg-control" role="tablist">
          <button class="seg-btn ${activeLab === "math" ? "active" : ""}" data-lab="math">数学</button>
          <button class="seg-btn ${activeLab === "english" ? "active" : ""}" data-lab="english">英语</button>
          <button class="seg-btn ${activeLab === "chinese" ? "active" : ""}" data-lab="chinese">语文</button>
        </div>

        <div class="unit-filter-row" aria-label="按学校同步单元筛选">
          <span class="unit-filter-lbl">同步单元</span>
          <div class="unit-pills" style="margin-bottom:0;padding-bottom:2px;">
            ${currentLab.units.map(u => `
              <button class="unit-pill ${curUnit === u.v ? "active" : ""}" data-lab-unit="${u.v}">${u.label}</button>
            `).join("")}
          </div>
        </div>

        <div class="lab-grid">
          ${currentLab.tiles.map((t, idx) => `
            <button class="lab-tile" data-lab-tile="${idx}">
              <span class="lab-tile-art">${window.KawaiiArt.labIcon(t.icon)}</span>
              <div style="min-width:0;">
                <div class="lab-tile-name">${t.name}</div>
                <div class="lab-tile-sub">${t.sub}</div>
              </div>
            </button>
          `).join("")}
        </div>
      </section>

      <!-- 4. 认知效率实验室（4 大内生高卷入思维玩法 · 彻底告别死记硬背与盲猜） -->
      <section class="ed-section">
        <div class="section-head-row">
          <h2 class="ed-h2">思维深度实验室</h2>
          <span class="section-meta">动手理解 · 破除假掌握</span>
        </div>
        <div class="lab-grid">
          <button class="lab-tile cog-lab-tile" data-cog-launch="two_tier">
            <span class="lab-tile-art">${window.KawaiiArt.labIcon("twotier")}</span>
            <div style="min-width:0;">
              <div class="lab-tile-name">二阶原理诊断</div>
              <div class="lab-tile-sub">结论+理由不瞎蒙</div>
            </div>
          </button>
          <button class="lab-tile cog-lab-tile" data-cog-launch="math_sim">
            <span class="lab-tile-art">${window.KawaiiArt.labIcon("sandbox")}</span>
            <div style="min-width:0;">
              <div class="lab-tile-name">数学直觉沙盒</div>
              <div class="lab-tile-sub">点子阵与元角分钱盘</div>
            </div>
          </button>
          <button class="lab-tile cog-lab-tile" data-cog-launch="parsons">
            <span class="lab-tile-art">${window.KawaiiArt.labIcon("parsons")}</span>
            <div style="min-width:0;">
              <div class="lab-tile-name">段落排排站</div>
              <div class="lab-tile-sub">踢掉流水账练作文骨</div>
            </div>
          </button>
          <button class="lab-tile cog-lab-tile" data-cog-launch="error_detective">
            <span class="lab-tile-art">${window.KawaiiArt.labIcon("detective")}</span>
            <div style="min-width:0;">
              <div class="lab-tile-name">马虎小熊查虫</div>
              <div class="lab-tile-sub">当小老师抓作业错步</div>
            </div>
          </button>
        </div>
      </section>

      <!-- 5. 三上全科知识星图（博物图鉴 · 胜任感内驱可视化） -->
      ${atlas ? `
        <section class="ed-section">
          <div class="section-head-row">
            <h2 class="ed-h2">三上知识博物星图</h2>
            <span class="section-meta">${atlas.fsrs.totalReviewed > 0 ? `记忆牢固度 ${atlas.fsrs.retentionAvg}%` : "点亮你的三年级版图"}</span>
          </div>
          <div class="atlas-card">
            <div class="atlas-row">
              <div class="atlas-row-head">
                <span class="atlas-subj tone-math">天缥 · 数学</span>
                <span class="atlas-val">口诀绿灯 ${atlas.math.mulGreen}/${atlas.math.mulTotal} · FSRS 稳固 ${atlas.math.mathSolid}</span>
              </div>
              <div class="atlas-bar-track"><div class="atlas-bar-fill fill-math" style="width:${Math.max(4, atlas.math.pct)}%;"></div></div>
            </div>
            <div class="atlas-row">
              <div class="atlas-row-head">
                <span class="atlas-subj tone-eng">竹青 · 英语</span>
                <span class="atlas-val">已掌握 ${atlas.english.done}/${atlas.english.total} 词</span>
              </div>
              <div class="atlas-unit-cells">
                ${atlas.english.units.map(u => `
                  <div class="atlas-cell ${u.pct >= 60 ? "lit-eng" : u.pct > 0 ? "warm" : ""}">
                    <span>${u.label}</span>
                    <small>${u.done}/${u.total}</small>
                  </div>
                `).join("")}
              </div>
            </div>
            <div class="atlas-row" style="margin-bottom:0;">
              <div class="atlas-row-head">
                <span class="atlas-subj tone-cn">妃色 · 语文</span>
                <span class="atlas-val">全册 8 单元 · 作文 ${atlas.chinese.essays} 篇</span>
              </div>
              <div class="atlas-unit-cells cells-8">
                ${atlas.chinese.units.map(u => `
                  <div class="atlas-cell ${u.essayDone ? "lit-cn" : u.learned > 0 ? "warm" : ""}">
                    <span>${u.unit}单</span>
                    <small>${u.essayDone ? "文✓" : `${u.learned}词`}</small>
                  </div>
                `).join("")}
              </div>
            </div>
          </div>
        </section>
      ` : ""}
    `;

    const heroStart = container.querySelector("#btn-hero-start");
    if (heroStart && nextQuest) {
      heroStart.onclick = () => launchQuest(nextQuest);
    }
    const rotateQuestsBtn = container.querySelector("#btn-rotate-quests");
    if (rotateQuestsBtn) {
      rotateQuestsBtn.onclick = () => {
        window.AppSound.playClick();
        if (window.AppStore.bumpDailyQuestOffset) window.AppStore.bumpDailyQuestOffset();
        window.AppUI.toast("已为你轮换一组全新的语数英知识点！");
        renderHome(container);
      };
    }
    const heroVouchers = container.querySelector("#btn-hero-vouchers");
    if (heroVouchers) {
      heroVouchers.onclick = () => switchTab("vouchers");
    }
    const rescueBtn = container.querySelector("#btn-fsrs-rescue");
    if (rescueBtn) {
      rescueBtn.onclick = () => launchGame("fsrs_rescue", null);
    }
    container.querySelectorAll("[data-cog-launch]").forEach(btn => {
      btn.onclick = () => {
        window.AppSound.playClick();
        const kind = btn.getAttribute("data-cog-launch");
        window.CognitiveLab.start(kind, (gotoTab) => {
          if (gotoTab) switchTab(gotoTab);
          else renderCurrentView();
        });
      };
    });

    container.querySelectorAll("[data-quest-id]").forEach(btn => {
      btn.onclick = () => {
        const q = activeQuests.find(x => x.id === btn.getAttribute("data-quest-id"));
        if (q) launchQuest(q);
      };
    });

    container.querySelector("#btn-quest-chest").onclick = () => {
      window.AppSound.playClick();
      if (allDone) switchTab("vouchers");
      else window.AppUI.toast(`再闯过 ${6 - doneCount} 关，即可开启满星宝箱拿 +5 颗星星`);
    };

    const wrHomeBtn = container.querySelector("#btn-open-writing-home");
    if (wrHomeBtn) {
      wrHomeBtn.onclick = () => {
        window.AppSound.playClick();
        window.AppWriting.open("prompts", (gotoTab) => {
          if (gotoTab) switchTab(gotoTab);
          else renderCurrentView();
        });
      };
    }

    container.querySelectorAll("[data-lab]").forEach(btn => {
      btn.onclick = () => {
        window.AppSound.playClick();
        activeLab = btn.getAttribute("data-lab");
        renderHome(container);
      };
    });

    container.querySelectorAll("[data-lab-unit]").forEach(btn => {
      btn.onclick = () => {
        window.AppSound.playClick();
        labUnit[activeLab] = Number(btn.getAttribute("data-lab-unit"));
        renderHome(container);
      };
    });

    container.querySelectorAll("[data-lab-tile]").forEach(btn => {
      btn.onclick = () => {
        const tile = currentLab.tiles[Number(btn.getAttribute("data-lab-tile"))];
        if (!tile) return;
        const pickedUnit = labUnit[activeLab] || 0;
        if (tile.action === "heatmap") {
          window.AppSound.playClick();
          openHeatmapModal();
        } else if (tile.action === "wordcards") {
          window.AppSound.playClick();
          window.AppGames.openEnglishCardsModal();
        } else if (tile.action === "writing_prompts") {
          window.AppSound.playClick();
          window.AppWriting.open("prompts", (gotoTab) => {
            if (gotoTab) switchTab(gotoTab);
            else renderCurrentView();
          }, pickedUnit);
        } else if (tile.action === "writing_bubbles") {
          window.AppSound.playClick();
          window.AppWriting.open("bubbles", (gotoTab) => {
            if (gotoTab) switchTab(gotoTab);
            else renderCurrentView();
          });
        } else if (tile.mode) {
          const opts = {};
          if (tile.kind) opts.kind = tile.kind;
          if (pickedUnit > 0) opts.unit = pickedUnit;
          launchGame(tile.mode, Object.keys(opts).length ? opts : null);
        }
      };
    });
  }

  function openHeatmapModal() {
    window.AppUI.openModal(`
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
        <h3 style="margin:0;font-family:var(--font-title);font-size:18px;">九九乘法传统色热力图</h3>
        <button class="btn btn-soft btn-sm" id="hm-close">关闭</button>
      </div>
      <div style="font-size:12.5px;color:var(--muted);margin-bottom:6px;">
        点任意格子立刻专项练习，将整表涂成竹青色。
      </div>
      ${window.AppGames.renderMulHeatmapHtml(true)}
    `, (modalEl) => {
      modalEl.querySelector("#hm-close").onclick = window.AppUI.closeModal;
      modalEl.querySelectorAll("[data-mul-pair]").forEach(cell => {
        cell.onclick = () => {
          const [a, b] = cell.getAttribute("data-mul-pair").split(",").map(Number);
          window.AppUI.closeModal();
          window.AppGames.start("math_mul", { singlePair: [a, b] }, () => renderCurrentView());
        };
      });
    });
  }

  // ---- 爸爸 1 分钟看板（PIN 保护） ----
  function renderParent(container) {
    const st = window.AppStore.getState();
    if (!parentUnlocked) {
      container.innerHTML = `
        <section class="ed-section">
          <p class="eyebrow">PARENT DASHBOARD · PIN</p>
          <h1 class="ed-h1">爸爸 1 分钟看板</h1>
          <p class="ed-lead" style="margin-bottom:18px;">
            查看 30 天提分计划、乘法表红灯矩阵、英语生词、自定义限时兑换券与进度备份（默认家长码 <strong>1234</strong>）。
          </p>
          <div class="paper-card" style="margin-top:0;">
            <div class="form-group">
              <label class="form-label">输入家长码</label>
              <input class="form-input" id="parent-pin-in" type="password" inputmode="numeric" maxlength="6" placeholder="默认 1234" style="text-align:center;font-size:20px;letter-spacing:8px;" />
            </div>
            <button class="btn btn-primary btn-block" id="btn-unlock-parent">进入看板</button>
          </div>
        </section>
      `;
      container.querySelector("#btn-unlock-parent").onclick = () => {
        const val = container.querySelector("#parent-pin-in").value.trim();
        if (val === st.parentPin) {
          window.AppSound.playCorrect();
          parentUnlocked = true;
          renderParent(container);
        } else {
          window.AppSound.playWrong();
          window.AppUI.toast("家长码不对（默认 1234）");
        }
      };
      return;
    }

    const log = window.AppStore.getTodayLog();
    const week = window.AppStore.getCurrentPlanWeek();
    const pending = window.AppStore.getPendingVouchers();
    const mulRedKeys = Object.keys(st.mulMatrix).filter(k => st.mulMatrix[k].status === "red");
    const engRedWords = window.APP_DATA.englishWords.filter(w => st.engMastery[w.id]?.status === "red");
    const cnWrongs = Object.values(st.cnWrong);
    const fsrsDueList = window.LearningEngine ? window.LearningEngine.getDueNodes() : [];
    const rapidLogs = st.rapidGuessLog || [];
    const miscList = Object.values(st.misconceptions || {}).sort((a, b) => b.count - a.count);

    container.innerHTML = `
      <section class="ed-section">
        <div class="section-head-row">
          <div>
            <p class="eyebrow">PARENT REPORT</p>
            <h2 class="ed-h2">学习体检报告</h2>
          </div>
          <button class="btn btn-soft btn-sm" id="btn-lock-parent">锁定</button>
        </div>

        <div class="plan-strip">
          <strong>${escHtml(week.title)}（第 ${window.AppStore.getDayNumber()} 天）</strong>：${escHtml(week.focus)}
        </div>

        <div class="stat-grid">
          <div class="stat-tile">
            <div class="stat-num">${log.minutes || 0}</div>
            <div class="stat-lbl">今日分钟</div>
          </div>
          <div class="stat-tile">
            <div class="stat-num">${st.streakDays}</div>
            <div class="stat-lbl">连续打卡天</div>
          </div>
          <div class="stat-tile">
            <div class="stat-num">${st.totalStarsEarned}</div>
            <div class="stat-lbl">累计星星</div>
          </div>
        </div>

        ${pending.length > 0 ? `
          <div class="hint-box" style="margin-top:0;margin-bottom:14px;">
            <strong>待兑现提醒：</strong>当前有 ${pending.length} 张待兑现奖励券，切至「03 兑换券」即可核销盖章或延期。
          </div>` : ""}

        <div style="font-size:13px;font-weight:800;margin-bottom:4px;">九九乘法热力矩阵（周末 3 分钟抽查胭脂红灯）</div>
        ${window.AppGames.renderMulHeatmapHtml(false)}
        ${mulRedKeys.length > 0 ? `<div style="margin-top:8px;font-size:12.5px;color:var(--trad-red);font-weight:800;">重点红灯口诀：${mulRedKeys.map(k => k.replace("x", "×")).join("、")}</div>` : ""}
      </section>

      <section class="ed-section">
        <p class="eyebrow">WEAKNESS LIST</p>
        <h2 class="ed-h2" style="margin-bottom:12px;">英语与语文薄弱清单</h2>
        <div style="font-size:12.5px;font-weight:800;color:var(--trad-green);margin-bottom:6px;">英语红灯生词（${engRedWords.length}）：</div>
        <div class="chip-list" style="margin-bottom:12px;">
          ${engRedWords.length === 0 ? `<span class="chip ok">暂无红灯生词</span>` : engRedWords.map(w => `<span class="chip">${w.word} (${w.meaning})</span>`).join("")}
        </div>
        <div style="font-size:12.5px;font-weight:800;color:var(--trad-red);margin-bottom:6px;">语文易错记录（${cnWrongs.length}）：</div>
        <div class="chip-list" style="margin-bottom:10px;">
          ${cnWrongs.length === 0 ? `<span class="chip ok">暂无语文错题</span>` : cnWrongs.map(c => `<span class="chip">${escHtml(c.title)} → ${escHtml(c.answer)}</span>`).join("")}
        </div>
        ${st.mathWrong.length > 0 ? `
          <div style="font-size:12.5px;font-weight:800;color:var(--trad-blue);margin-bottom:6px;">数学近期错题：</div>
          <div class="chip-list">
            ${st.mathWrong.slice(0, 8).map(m => `<span class="chip">${escHtml(m.label)} (${escHtml(m.detail)})</span>`).join("")}
          </div>` : ""}
      </section>

      <section class="ed-section">
        <p class="eyebrow">FSRS & COGNITIVE RADAR</p>
        <h2 class="ed-h2" style="margin-bottom:10px;">科学防遗忘与盲猜体检雷达</h2>
        <div style="font-size:12.5px;font-weight:800;color:var(--trad-blue);margin-bottom:6px;">FSRS 即将遗忘必抽查（${fsrsDueList.length} 项）：</div>
        <div class="chip-list" style="margin-bottom:12px;">
          ${fsrsDueList.length === 0
            ? `<span class="chip ok">暂无濒临遗忘项，记忆曲线健康</span>`
            : fsrsDueList.slice(0, 8).map(n => `<span class="chip">${escHtml(n.label)} · 留存${n.retrievability}%</span>`).join("")}
        </div>
        <div style="font-size:12.5px;font-weight:800;color:var(--trad-red);margin-bottom:6px;">反盲猜护栏触发预警（近 30 次共 ${rapidLogs.length} 次）：</div>
        <div style="font-size:12.5px;color:var(--ink-soft);margin-bottom:12px;line-height:1.55;">
          ${rapidLogs.length === 0
            ? "未检测到快速瞎蒙行为，小公主审题很认真！"
            : `最近一次：${escHtml(rapidLogs[0].date)} 在「${escHtml(rapidLogs[0].label)}」触发过快速连点保护，建议陪伴读题 2 分钟缓解畏难情绪。`}
        </div>
        <div style="font-size:12.5px;font-weight:800;color:var(--trad-gold);margin-bottom:6px;">高频原理迷思 Top 5（建议周末纸笔 3 分钟讲透）：</div>
        <div class="chip-list">
          ${miscList.length === 0
            ? `<span class="chip ok">暂无明显原理误区记录</span>`
            : miscList.slice(0, 5).map(m => `<span class="chip">${escHtml(m.title)}：${escHtml(m.misconception)} (${m.count}次)</span>`).join("")}
        </div>
      </section>

      <section class="ed-section">
        <div class="section-head-row">
          <div>
            <p class="eyebrow">WRITING PORTFOLIO</p>
            <h2 class="ed-h2">${escHtml(st.childName)}作文集（${(st.essays || []).length} 篇）</h2>
          </div>
          <button class="btn btn-soft btn-sm" id="btn-parent-open-writing">打开魔法屋</button>
        </div>
        ${(st.essays || []).length === 0
          ? `<div style="font-size:12.5px;color:var(--muted);">暂无已存作文。建议先陪她玩 2 分钟「句子吹泡泡」，再搭 1 篇第 1 单元《猜猜他是谁》破冰！</div>`
          : `<div style="border-top:1px solid var(--line);">
              ${(st.essays || []).slice(0, 6).map(es => `
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 0;border-bottom:1px solid var(--line-soft);">
                  <div style="min-width:0;">
                    <div style="font-family:var(--font-title);font-size:14.5px;font-weight:900;">《${escHtml(es.title)}》</div>
                    <div style="font-size:12px;color:var(--muted);">第${es.unit || 1}单元 · ${es.charCount || 0} 字 · ${escHtml(es.dateStr || "")}${es.hasOriginal ? " · 含自改句子" : ""}</div>
                  </div>
                  <button class="btn btn-soft btn-sm" data-parent-read-essay="${es.id}">检阅</button>
                </div>
              `).join("")}
            </div>`}
      </section>

      <section class="ed-section">
        <div class="section-head-row">
          <div>
            <p class="eyebrow">REWARD TEMPLATES</p>
            <h2 class="ed-h2">自定义兑换券</h2>
          </div>
          <button class="btn btn-primary btn-sm" id="btn-add-voucher">+ 新增券</button>
        </div>
        <div style="border-top:1px solid var(--line);">
          ${st.voucherTemplates.map(tpl => `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 0;border-bottom:1px solid var(--line-soft);">
              <div>
                <div style="font-family:var(--font-title);font-size:15px;font-weight:900;">${escHtml(tpl.title)}</div>
                <div style="font-size:12px;color:var(--muted);">需要 ${tpl.cost} 颗星 · 限时 ${tpl.expireHours || 24} 小时</div>
              </div>
              <div style="display:flex;gap:6px;">
                <button class="btn btn-soft btn-sm" data-edit-tpl="${tpl.id}">编辑</button>
                <button class="btn btn-soft btn-sm" style="color:var(--trad-red);" data-del-tpl="${tpl.id}">删</button>
              </div>
            </div>
          `).join("")}
        </div>
      </section>

      <section class="ed-section">
        <p class="eyebrow">SETTINGS & BACKUP</p>
        <h2 class="ed-h2" style="margin-bottom:14px;">设置与进度防丢备份</h2>
        <div class="form-group">
          <label class="form-label">宝贝昵称</label>
          <div style="display:flex;gap:8px;">
            <input class="form-input" id="in-child-name" value="${escHtml(st.childName)}" />
            <button class="btn btn-primary btn-sm" id="btn-save-name">保存</button>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">修改家长码（当前 ${escHtml(st.parentPin)}）</label>
          <div style="display:flex;gap:8px;">
            <input class="form-input" id="in-new-pin" type="text" inputmode="numeric" maxlength="6" placeholder="输入新4位数字码" />
            <button class="btn btn-soft btn-sm" id="btn-save-pin">修改</button>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">线下表扬补发星星</label>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button class="btn btn-gold btn-sm" id="btn-bonus-5">+5 ★ 认真作业</button>
            <button class="btn btn-gold btn-sm" id="btn-bonus-10">+10 ★ 考试进步</button>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px;">
          <button class="btn btn-soft btn-sm" id="btn-export-backup">复制进度备份码</button>
          <button class="btn btn-soft btn-sm" id="btn-import-backup">恢复进度备份码</button>
        </div>
        <div style="margin-top:10px;">
          <button class="btn btn-soft btn-sm btn-block" id="btn-reset-all" style="color:var(--trad-red);">清空试用数据（重新从第1天开始）</button>
        </div>
      </section>
    `;

    container.querySelector("#btn-lock-parent").onclick = () => {
      parentUnlocked = false;
      renderParent(container);
    };

    const parentWrBtn = container.querySelector("#btn-parent-open-writing");
    if (parentWrBtn) {
      parentWrBtn.onclick = () => {
        window.AppSound.playClick();
        window.AppWriting.open("gallery", () => renderCurrentView());
      };
    }

    container.querySelectorAll("[data-parent-read-essay]").forEach(btn => {
      btn.onclick = () => {
        const es = (st.essays || []).find(x => x.id === btn.getAttribute("data-parent-read-essay"));
        if (!es) return;
        window.AppUI.openModal(`
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
            <h3 style="margin:0;font-family:var(--font-title);font-size:18px;">《${escHtml(es.title)}》</h3>
            <button class="btn btn-soft btn-sm" id="es-mod-close">关闭</button>
          </div>
          <div style="font-size:12px;color:var(--muted);margin-bottom:10px;">第 ${es.unit || 1} 单元 · ${es.charCount || 0} 字 · ${escHtml(es.dateStr || "")}</div>
          <div style="background:var(--warm-paper);border:1px solid var(--line-strong);padding:12px;font-size:14px;line-height:1.85;max-height:55vh;overflow-y:auto;">
            ${es.diaryHeader ? `<div style="font-size:12.5px;color:var(--muted);margin-bottom:6px;">${escHtml(es.diaryHeader)}</div>` : ""}
            ${(es.paragraphs || []).map(p => `<p style="margin:0 0 8px;text-indent:2em;">${escHtml(p)}</p>`).join("")}
          </div>
        `, m => { m.querySelector("#es-mod-close").onclick = window.AppUI.closeModal; });
      };
    });

    container.querySelector("#btn-save-name").onclick = () => {
      const name = container.querySelector("#in-child-name").value.trim();
      if (!name) return;
      st.childName = name;
      window.AppStore.save();
      renderHeaderAndAlert();
      window.AppUI.toast(`已修改称呼为「${name}」`);
    };

    container.querySelector("#btn-save-pin").onclick = () => {
      const np = container.querySelector("#in-new-pin").value.trim();
      if (!/^\d{4,6}$/.test(np)) {
        window.AppUI.toast("请输入 4~6 位纯数字家长码");
        return;
      }
      st.parentPin = np;
      window.AppStore.save();
      window.AppUI.toast("家长码已更新");
      renderParent(container);
    };

    container.querySelector("#btn-bonus-5").onclick = () => {
      window.AppStore.addStars(5);
      window.AppSound.playCelebrate();
      renderHeaderAndAlert();
      renderParent(container);
      window.AppUI.toast(`已奖励 ${st.childName} +5 颗星星`);
    };

    container.querySelector("#btn-bonus-10").onclick = () => {
      window.AppStore.addStars(10);
      window.AppSound.playCelebrate();
      renderHeaderAndAlert();
      renderParent(container);
      window.AppUI.toast(`已奖励 ${st.childName} +10 颗星星`);
    };

    container.querySelector("#btn-add-voucher").onclick = () => openVoucherEditor(null, () => renderParent(container));
    container.querySelectorAll("[data-edit-tpl]").forEach(btn => {
      btn.onclick = () => {
        const tpl = st.voucherTemplates.find(t => t.id === btn.getAttribute("data-edit-tpl"));
        if (tpl) openVoucherEditor(tpl, () => renderParent(container));
      };
    });
    container.querySelectorAll("[data-del-tpl]").forEach(btn => {
      btn.onclick = () => {
        window.AppStore.deleteVoucherTemplate(btn.getAttribute("data-del-tpl"));
        window.AppUI.toast("已删除该兑换券");
        renderParent(container);
      };
    });

    container.querySelector("#btn-export-backup").onclick = () => {
      const code = window.AppStore.exportBackupCode();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(() => window.AppUI.toast("进度备份码已复制，可贴进微信备忘录"));
      } else {
        window.AppUI.openModal(`
          <h3 style="margin:0 0 8px;font-family:var(--font-title);">进度备份码</h3>
          <textarea class="form-input" style="height:110px;font-size:12px;">${code}</textarea>
          <button class="btn btn-primary btn-block" id="bk-close" style="margin-top:8px;">关闭</button>
        `, m => { m.querySelector("#bk-close").onclick = window.AppUI.closeModal; });
      }
    };

    container.querySelector("#btn-import-backup").onclick = () => {
      window.AppUI.openModal(`
        <h3 style="margin:0 0 8px;font-family:var(--font-title);">恢复进度备份码</h3>
        <textarea class="form-input" id="bk-in" style="height:100px;font-size:12px;" placeholder="把之前复制的备份码粘贴到这里"></textarea>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px;">
          <button class="btn btn-soft" id="bk-cancel">取消</button>
          <button class="btn btn-primary" id="bk-ok">确认恢复</button>
        </div>
      `, m => {
        m.querySelector("#bk-cancel").onclick = window.AppUI.closeModal;
        m.querySelector("#bk-ok").onclick = () => {
          const res = window.AppStore.importBackupCode(m.querySelector("#bk-in").value);
          if (!res.ok) { window.AppUI.toast(res.msg); return; }
          window.AppUI.closeModal();
          window.AppUI.toast("存档恢复成功");
          renderCurrentView();
        };
      });
    };

    container.querySelector("#btn-reset-all").onclick = () => {
      window.AppUI.openModal(`
        <h3 style="margin:0 0 8px;font-family:var(--font-title);color:var(--trad-red);">确认清空全部进度？</h3>
        <p style="font-size:13.5px;color:var(--ink-soft);margin:0 0 12px;">
          将清空星星、打卡记录、错题和已领券，恢复为全新第 1 天初始状态。
        </p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <button class="btn btn-soft" id="rs-cancel">取消</button>
          <button class="btn btn-primary" id="rs-ok">确认重置</button>
        </div>
      `, m => {
        m.querySelector("#rs-cancel").onclick = window.AppUI.closeModal;
        m.querySelector("#rs-ok").onclick = () => {
          window.AppStore.resetAll();
          window.AppUI.closeModal();
          window.AppUI.toast("已重置为全新第 1 天状态");
          renderCurrentView();
        };
      });
    };
  }

  function openVoucherEditor(tpl, onSaved) {
    const isNew = !tpl;
    const data = tpl || { id: "v_" + Date.now(), title: "", subtitle: "", icon: "🧋", cost: 20, expireHours: 24, color: "#111111" };
    window.AppUI.openModal(`
      <h3 style="margin:0 0 12px;font-family:var(--font-title);">${isNew ? "新增自定义兑换券" : "编辑兑换券"}</h3>
      <div class="form-group">
        <label class="form-label">奖励名称</label>
        <input class="form-input" id="ed-title" value="${escHtml(data.title)}" placeholder="例如：草莓冰淇淋 / 周末看电影" />
      </div>
      <div class="form-group">
        <label class="form-label">一句话说明</label>
        <input class="form-input" id="ed-sub" value="${escHtml(data.subtitle)}" placeholder="例如：去甜品店自选一个口味" />
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <div class="form-group">
          <label class="form-label">所需星星</label>
          <input class="form-input" id="ed-cost" type="number" min="1" max="500" value="${data.cost}" />
        </div>
        <div class="form-group">
          <label class="form-label">限时有效（小时）</label>
          <input class="form-input" id="ed-hours" type="number" min="1" max="720" value="${data.expireHours || 24}" />
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <button class="btn btn-soft" id="ed-cancel">取消</button>
        <button class="btn btn-primary" id="ed-save">保存奖励券</button>
      </div>
    `, (modalEl) => {
      modalEl.querySelector("#ed-cancel").onclick = window.AppUI.closeModal;
      modalEl.querySelector("#ed-save").onclick = () => {
        const title = modalEl.querySelector("#ed-title").value.trim();
        const subtitle = modalEl.querySelector("#ed-sub").value.trim();
        const cost = Math.max(1, Number(modalEl.querySelector("#ed-cost").value) || 15);
        const expireHours = Math.max(1, Number(modalEl.querySelector("#ed-hours").value) || 24);
        if (!title) { window.AppUI.toast("请填写奖励名称"); return; }
        window.AppStore.saveVoucherTemplate({
          id: data.id,
          title,
          subtitle: subtitle || "小公主努力学习的专属奖励",
          icon: data.icon || "🎁",
          cost,
          expireHours,
          color: data.color || "#111111"
        });
        window.AppUI.closeModal();
        window.AppUI.toast("奖励券已保存");
        onSaved && onSaved();
      };
    });
  }

  function renderCurrentView() {
    renderHeaderAndAlert();
    const main = document.getElementById("main-view");
    document.querySelectorAll(".nav-item").forEach(n => {
      n.classList.toggle("active", n.getAttribute("data-tab") === currentTab);
    });
    if (currentTab === "home") renderHome(main);
    else if (currentTab === "book") window.AppQuietBook.render(main, () => switchTab("home"));
    else if (currentTab === "vouchers") window.AppVouchers.render(main, renderHeaderAndAlert);
    else if (currentTab === "parent") renderParent(main);
  }

  function switchTab(tab) {
    window.AppSound.playClick();
    currentTab = tab;
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-nav-art]").forEach(el => {
      el.innerHTML = window.KawaiiArt.navIcon(el.getAttribute("data-nav-art"));
    });
    document.querySelectorAll(".nav-item").forEach(btn => {
      btn.onclick = () => switchTab(btn.getAttribute("data-tab"));
    });
    document.getElementById("hdr-brand-btn").onclick = () => {
      if (currentTab !== "home") switchTab("home");
    };
    document.getElementById("btn-font-toggle").onclick = () => {
      const cur = document.documentElement.dataset.font === "kaiti" ? "kaiti" : "sans";
      const next = cur === "kaiti" ? "sans" : "kaiti";
      document.documentElement.dataset.font = next;
      try { localStorage.setItem("princess_font", next); } catch (e) {}
      syncThemeButton();
      window.AppSound.playClick();
      window.AppUI.toast(next === "kaiti" ? "已切换为国标正楷护眼字体（适合三年级识字）" : "已切换为清晰无衬线黑体");
    };
    document.getElementById("btn-theme-toggle").onclick = () => {
      const cur = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
      const next = cur === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem("princess_theme", next); } catch (e) {}
      syncThemeButton();
      window.AppSound.playClick();
      window.AppUI.toast(next === "dark" ? "已切换为松烟夜色主题" : "已切换为宣纸日间主题");
    };
    document.getElementById("btn-sound-toggle").onclick = () => {
      const st = window.AppStore.getState();
      st.soundOn = !st.soundOn;
      window.AppStore.save();
      renderHeaderAndAlert();
      window.AppUI.toast(st.soundOn ? "已开启提示音效" : "已切换为静音模式");
    };
    renderCurrentView();
    startCountdownLoop();
    startEyeCareGuard();
  });

  // ---- 3–4 年级 20 分钟护眼远眺软提醒（不丢失任何答题进度） ----
  function startEyeCareGuard() {
    let activeSec = 0;
    let lastInteractAt = Date.now();
    let eyeModalOpen = false;
    const LIMIT_SEC = 20 * 60;

    const touch = () => { lastInteractAt = Date.now(); };
    ["click", "touchstart", "keydown"].forEach(ev => {
      document.addEventListener(ev, touch, { passive: true, capture: true });
    });

    function openEyeCareModal() {
      if (eyeModalOpen) return;
      eyeModalOpen = true;
      let left = 20;
      const st = window.AppStore ? window.AppStore.getState() : { childName: "小公主" };
      window.AppUI.openModal(`
        <div style="text-align:center;">
          <div style="font-size:40px;line-height:1.1;margin-bottom:6px;">🌿</div>
          <div style="font-family:var(--font-title);font-size:19px;font-weight:900;color:var(--ink);margin-bottom:4px;">${escHtml(st.childName)}，先远眺护眼 20 秒吧</div>
          <div style="font-size:13.5px;color:var(--muted);line-height:1.55;">你已经连续专心学习满 <strong>20 分钟</strong> 啦！抬头看看窗外远处或绿植，让小眼睛放松一下，当前题目进度不会丢失哦。</div>
          <div class="eyecare-bar-track"><div class="eyecare-bar-fill" id="eyecare-fill" style="width:0%;"></div></div>
          <div id="eyecare-cd" style="font-size:13px;font-weight:800;color:var(--trad-green);margin-bottom:12px;">建议远眺倒计时：20 秒</div>
          <button class="btn btn-primary btn-block" id="eyecare-done">眼睛休息好了，继续学习 →</button>
        </div>
      `, (modalEl) => {
        const fill = modalEl.querySelector("#eyecare-fill");
        const cdEl = modalEl.querySelector("#eyecare-cd");
        const timer = setInterval(() => {
          left = Math.max(0, left - 1);
          if (fill) fill.style.width = `${Math.round(((20 - left) / 20) * 100)}%`;
          if (cdEl) cdEl.textContent = left > 0 ? `建议远眺倒计时：${left} 秒` : "太棒啦！小眼睛充满电，可以继续啦 ✨";
          if (left <= 0) clearInterval(timer);
        }, 1000);
        modalEl.querySelector("#eyecare-done").onclick = () => {
          clearInterval(timer);
          eyeModalOpen = false;
          activeSec = 0;
          window.AppUI.closeModal();
        };
      });
    }

    setInterval(() => {
      if (document.visibilityState !== "visible" || eyeModalOpen) return;
      if (Date.now() - lastInteractAt > 120000) return; // 超过 2 分钟无交互视为已离开暂停计时
      activeSec += 15;
      if (activeSec >= LIMIT_SEC) {
        openEyeCareModal();
      }
    }, 15000);
  }
})();
