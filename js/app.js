/* =========================================================
 * app.js — 主应用路由、Duolingo 3D 蛇形闯关地图、自由练习舱与爸爸看板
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
  let parentUnlocked = false;
  let countdownTimer = null;

  // 每日 6 关蛇形闯关主线（数学×2 → 英语×2 → 语文×2）
  const DAILY_QUESTS = [
    { id: "q1", idx: 1, subject: "math",    reqCount: 1, theme: "theme-math", btnClass: "btn-math",    pos: "pos-center", icon: "bolt",       title: "九九乘法爆破", sub: "数学 · 第 1 关", mode: "math_mul",      opts: null },
    { id: "q2", idx: 2, subject: "math",    reqCount: 2, theme: "theme-math", btnClass: "btn-math",    pos: "pos-left",   icon: "calc",       title: "竖式分步亮灯", sub: "数学 · 第 2 关", mode: "math_vertical", opts: { kind: "mix" } },
    { id: "q3", idx: 3, subject: "english", reqCount: 1, theme: "theme-eng",  btnClass: "btn-english", pos: "pos-center", icon: "headphones", title: "听音认图寻宝", sub: "英语 · 第 3 关", mode: "eng_listen",    opts: null },
    { id: "q4", idx: 4, subject: "english", reqCount: 2, theme: "theme-eng",  btnClass: "btn-english", pos: "pos-right",  icon: "blocks",     title: "字母积木拼词", sub: "英语 · 第 4 关", mode: "eng_spell",     opts: null },
    { id: "q5", idx: 5, subject: "chinese", reqCount: 1, theme: "theme-cn",   btnClass: "btn-chinese", pos: "pos-center", icon: "feather",    title: "看拼音选对字", sub: "语文 · 第 5 关", mode: "cn_vocab",      opts: null },
    { id: "q6", idx: 6, subject: "chinese", reqCount: 2, theme: "theme-cn",   btnClass: "btn-chinese", pos: "pos-left",   icon: "scroll",     title: "古诗名句接龙", sub: "语文 · 第 6 关", mode: "cn_poem",       opts: null }
  ];

  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function initStaticIcons() {
    const flameEl = document.getElementById("hdr-flame-ic");
    const starEl = document.getElementById("hdr-star-ic");
    if (flameEl) flameEl.innerHTML = window.AppIcons.get("flame");
    if (starEl) starEl.innerHTML = window.AppIcons.get("star");
    document.querySelectorAll("[data-nav-icon]").forEach(el => {
      el.innerHTML = window.AppIcons.get(el.getAttribute("data-nav-icon"));
    });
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
            <span class="alert-icon-wrap">${window.AppIcons.get("bell")}</span>
            <div style="min-width:0;">
              <div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">爸爸待兑现 (${pending.length}张)：${escHtml(first.title)}</div>
              <div style="font-size:11.5px;font-weight:700;opacity:0.86;" data-countdown="${first.expireAt}">${window.AppVouchers.formatCountdown(first.expireAt)}</div>
            </div>
          </div>
          <span class="alert-cta">去兑现</span>
        </div>
      `;
      alertHost.querySelector("#top-pending-banner").onclick = () => switchTab("vouchers");
    } else {
      alertHost.innerHTML = "";
    }

    document.getElementById("hdr-streak").textContent = st.streakDays;
    document.getElementById("hdr-day").textContent = window.AppStore.getDayNumber();
    document.getElementById("hdr-stars").textContent = st.stars;
    document.getElementById("btn-sound-toggle").innerHTML = window.AppIcons.get(st.soundOn ? "soundOn" : "soundOff");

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
    const donePetals = Math.min(2, log.math) + Math.min(2, log.english) + Math.min(2, log.chinese);
    const pct = Math.round((donePetals / 6) * 100);

    // 判断每关状态，找出当前第一道未完成关卡作为唯一焦点
    let nextQuest = null;
    const questStates = DAILY_QUESTS.map(q => {
      const done = (log[q.subject] || 0) >= q.reqCount;
      let state = done ? "done" : "upcoming";
      if (!done && !nextQuest) {
        state = "current";
        nextQuest = q;
      }
      return Object.assign({}, q, { state });
    });

    const allDone = donePetals >= 6;
    const mascotMood = allDone ? "celebrate" : donePetals >= 3 ? "cheer" : "ready";
    const greeting = allDone
      ? `${escHtml(st.childName)}，今天 6 关全通关啦！`
      : donePetals === 0
      ? `嗨，${escHtml(st.childName)}！出发闯关吧`
      : `太棒啦，已完成 ${donePetals} 关！`;
    const subText = allDone
      ? "额外奖励 +5 颗星星已进账，快去兑换券看奶茶奖励吧！"
      : `每闯 1 关解锁 1 张贴纸，点亮 6 关开金色宝箱奖 +5 星星`;

    const primaryCta = nextQuest
      ? `<button class="btn btn-luminous ${nextQuest.btnClass} btn-block" id="btn-hero-start">
           <span>开启第 ${nextQuest.idx} 关 · ${nextQuest.title}</span>
           ${window.AppIcons.get("arrowRight")}
         </button>`
      : `<button class="btn btn-luminous btn-gold btn-block" id="btn-hero-vouchers">
           <span>今日满星！去兑换奶茶奖励</span>
           ${window.AppIcons.get("arrowRight")}
         </button>`;

    // 统计各科掌握数（用于底部自由练习舱简短提示）
    const mulKeys = Object.keys(st.mulMatrix);
    const mulGreen = mulKeys.filter(k => st.mulMatrix[k].status === "green").length;
    const mulRed = mulKeys.filter(k => st.mulMatrix[k].status === "red").length;
    const engGreen = Object.keys(st.engMastery).filter(k => st.engMastery[k].status === "green").length;

    const labMeta = {
      math: {
        stat: `乘法表已绿灯 ${mulGreen}/36${mulRed ? ` · 待练 ${mulRed}` : ""}`,
        tiles: [
          { icon: "grid",  name: "九九彩虹表", sub: "点格子精准扫盲", action: "heatmap" },
          { icon: "plus",  name: "加法竖式",   sub: "满十进位亮红灯", mode: "math_vertical", kind: "add" },
          { icon: "minus", name: "减法竖式",   sub: "退位借十不出错", mode: "math_vertical", kind: "sub" },
          { icon: "ruler", name: "混合+小数",  sub: "三年级同步进阶", mode: "math_sync" }
        ]
      },
      english: {
        stat: `88 个核心词已点亮 ${engGreen} 个`,
        tiles: [
          { icon: "cards",      name: "88词点读卡", sub: "Unit 1-6 发音", action: "wordcards" },
          { icon: "headphones", name: "听音认图",   sub: "听音选图案",    mode: "eng_listen" },
          { icon: "blocks",     name: "字母积木",   sub: "拼写核心词",    mode: "eng_spell" },
          { icon: "chat",       name: "情景对话",   sub: "Unit 1-6 配对", mode: "eng_dialogue" }
        ]
      },
      chinese: {
        stat: "2024 统编三上 · 8 单元同步",
        tiles: [
          { icon: "feather", name: "看拼音选字", sub: "高频易错写字表", mode: "cn_vocab" },
          { icon: "scroll",  name: "古诗接龙",   sub: "必背古诗与名句", mode: "cn_poem" },
          { icon: "poly",    name: "多音字挑战", sub: "课本蓝字重点练", mode: "cn_poly" },
          { icon: "bolt",    name: "随机综合练", sub: "字词古诗混搭刷", mode: "cn_vocab" }
        ]
      }
    };

    const currentLab = labMeta[activeLab] || labMeta.math;

    container.innerHTML = `
      <!-- 1. 全景电影级云端水晶城堡穹顶 + 液态玻璃主控制台 -->
      <section class="castle-hero-wrap">
        <div class="castle-stage">
          ${window.AppArtwork.heroCastleScene()}
        </div>
        <div class="hero-glass-console glass-tilt">
          <div class="hero-top">
            <div class="mascot-wrap">${window.AppArtwork.princessPortrait(mascotMood)}</div>
            <div class="hero-speech">
              <h1 class="hero-greeting">${greeting}</h1>
              <p class="hero-sub">${subText}</p>
            </div>
          </div>
          <div class="hero-meter-row">
            <div class="hero-bar-track">
              <div class="hero-bar-fill" style="width:${Math.max(donePetals ? pct : 6, pct)}%;"></div>
            </div>
            <div class="hero-bar-count">${donePetals} / 6 关</div>
          </div>
          ${primaryCta}
        </div>
      </section>

      <!-- 2. 悬浮于星河中的 6 座 3D 水晶浮岛航线 -->
      <section class="quest-sky-zone">
        <div class="quest-sky-head">
          <h2 class="quest-title">今日 6 关星光浮岛</h2>
          <span class="quest-reward-tag"><span class="chip-svg" style="width:14px;height:14px;">${window.AppIcons.get("star")}</span><span>${allDone ? "宝箱已开 +5" : "全通关奖 +5"}</span></span>
        </div>

        <div class="quest-map">
          <!-- 流动银河星轨 -->
          <svg class="quest-path-svg" viewBox="0 0 280 620" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="star-river-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#7DD3FC" stop-opacity="0.85"/>
                <stop offset="50%" stop-color="#F472B6" stop-opacity="0.85"/>
                <stop offset="100%" stop-color="#FFE066" stop-opacity="0.95"/>
              </linearGradient>
              <filter id="river-blur" x="-30%" y="-10%" width="160%" height="120%">
                <feGaussianBlur stdDeviation="5"/>
              </filter>
            </defs>
            <path d="M 140 16 C 140 62, 76 70, 76 114 C 76 158, 140 166, 140 212 C 140 258, 204 266, 204 310 C 204 354, 140 362, 140 408 C 140 454, 76 462, 76 506 C 76 550, 140 562, 140 604"
                  fill="none" stroke="url(#star-river-grad)" stroke-width="14" stroke-opacity="0.28" stroke-linecap="round" filter="url(#river-blur)" />
            <path class="star-river-flow" d="M 140 16 C 140 62, 76 70, 76 114 C 76 158, 140 166, 140 212 C 140 258, 204 266, 204 310 C 204 354, 140 362, 140 408 C 140 454, 76 462, 76 506 C 76 550, 140 562, 140 604"
                  fill="none" stroke="url(#star-river-grad)" stroke-width="4" stroke-linecap="round" stroke-dasharray="10 14" />
          </svg>

          ${questStates.map(q => `
            <div class="quest-step ${q.pos}">
              ${q.state === "current" ? `<div class="node-callout">点这里开启魔法</div>` : ""}
              <div class="node-orbit-wrap">
                ${q.state === "current" ? `<span class="active-halo-ring" aria-hidden="true"></span>` : ""}
                <button class="quest-node-btn ${q.theme} is-${q.state}" data-quest-id="${q.id}" aria-label="${q.title}">
                  ${q.state === "done" ? window.AppIcons.get("check") : window.AppIcons.get(q.icon)}
                  ${q.state === "done" ? `<span class="node-done-star">${window.AppIcons.get("star")}</span>` : ""}
                </button>
              </div>
              <div class="quest-node-label">
                <div class="quest-node-title">${q.title}</div>
                <div class="quest-node-sub">${q.sub}</div>
              </div>
            </div>
          `).join("")}

          <!-- 终点太阳金冠魔法宝箱 -->
          <div class="quest-step pos-center">
            <button class="quest-chest-btn ${allDone ? "opened" : ""}" id="btn-quest-chest" aria-label="今日满星宝箱">
              ${window.AppIcons.get(allDone ? "chestOpen" : "chestClosed")}
            </button>
            <div class="quest-node-label">
              <div class="quest-node-title">${allDone ? "满星大宝箱已开启" : "太阳金冠满星宝箱"}</div>
              <div class="quest-node-sub">${allDone ? "已获得额外 +5 颗星星" : `还差 ${6 - donePetals} 关解锁 +5 颗星星`}</div>
            </div>
          </div>
        </div>
      </section>

      <!-- 3. 星穹液态玻璃「自由练习舱」 -->
      <section class="lab-section">
        <div class="lab-head">
          <h2 class="lab-title">自由练习舱</h2>
          <span class="lab-stat">${currentLab.stat}</span>
        </div>
        <div class="seg-control" role="tablist">
          <button class="seg-btn ${activeLab === "math" ? "active" : ""}" data-lab="math">数学</button>
          <button class="seg-btn ${activeLab === "english" ? "active" : ""}" data-lab="english">英语</button>
          <button class="seg-btn ${activeLab === "chinese" ? "active" : ""}" data-lab="chinese">语文</button>
        </div>
        <div class="lab-grid">
          ${currentLab.tiles.map((t, idx) => `
            <button class="lab-tile glass-tilt" data-lab-tile="${idx}">
              <span class="lab-tile-icon ${activeLab}">${window.AppIcons.get(t.icon)}</span>
              <span style="min-width:0;">
                <div class="lab-tile-name">${t.name}</div>
                <div class="lab-tile-sub">${t.sub}</div>
              </span>
            </button>
          `).join("")}
        </div>
      </section>
    `;

    // Hero 唯一主按钮
    const heroStart = container.querySelector("#btn-hero-start");
    if (heroStart && nextQuest) {
      heroStart.onclick = () => launchGame(nextQuest.mode, nextQuest.opts);
    }
    const heroVouchers = container.querySelector("#btn-hero-vouchers");
    if (heroVouchers) {
      heroVouchers.onclick = () => switchTab("vouchers");
    }

    // 蛇形地图 6 个关卡节点点击
    container.querySelectorAll("[data-quest-id]").forEach(btn => {
      btn.onclick = () => {
        const q = DAILY_QUESTS.find(x => x.id === btn.getAttribute("data-quest-id"));
        if (q) launchGame(q.mode, q.opts);
      };
    });

    // 终点宝箱点击
    container.querySelector("#btn-quest-chest").onclick = () => {
      window.AppSound.playClick();
      if (allDone) {
        switchTab("vouchers");
      } else {
        window.AppUI.toast(`再闯过 ${6 - donePetals} 关，就能打开金色宝箱拿 +5 颗星星哦！`);
      }
    };

    // 自由练习舱分段切换
    container.querySelectorAll("[data-lab]").forEach(btn => {
      btn.onclick = () => {
        window.AppSound.playClick();
        activeLab = btn.getAttribute("data-lab");
        renderHome(container);
      };
    });

    // 自由练习舱磁贴点击
    container.querySelectorAll("[data-lab-tile]").forEach(btn => {
      btn.onclick = () => {
        const tile = currentLab.tiles[Number(btn.getAttribute("data-lab-tile"))];
        if (!tile) return;
        if (tile.action === "heatmap") {
          window.AppSound.playClick();
          openHeatmapModal();
        } else if (tile.action === "wordcards") {
          window.AppSound.playClick();
          window.AppGames.openEnglishCardsModal();
        } else if (tile.mode) {
          launchGame(tile.mode, tile.kind ? { kind: tile.kind } : null);
        }
      };
    });
  }

  function openHeatmapModal() {
    window.AppUI.openModal(`
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
        <h3 style="margin:0;font-size:17px;">九九乘法彩虹热力图</h3>
        <button class="btn btn-soft btn-sm" id="hm-close">关闭</button>
      </div>
      <div style="font-size:12.5px;color:var(--ink-muted);margin-bottom:6px;">
        点任意一个格子就能立刻练这一句，把全表涂成翡翠绿吧！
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

  // ---- 爸爸 1 分钟看板（PIN 保护，包含家长 30 天提分计划） ----
  function renderParent(container) {
    const st = window.AppStore.getState();
    if (!parentUnlocked) {
      container.innerHTML = `
        <div class="paper-card" style="text-align:center;padding:24px 18px;">
          <div style="width:52px;height:52px;margin:0 auto 10px;">${window.AppIcons.get("lock")}</div>
          <h3 style="margin:0 0 6px;font-size:18px;">爸爸 1 分钟看板</h3>
          <p style="font-size:13px;color:#CBD5E1;margin:0 0 16px;">
            查看 30 天提分路线、乘法表薄弱红灯、英语生词、自定义兑换券与进度备份<br>（默认家长码：<strong>1234</strong>，进入后可修改）
          </p>
          <div class="form-group">
            <input class="form-input" id="parent-pin-in" type="password" inputmode="numeric" maxlength="6" placeholder="请输入家长码（默认 1234）" style="text-align:center;font-size:20px;letter-spacing:6px;" />
          </div>
          <button class="btn btn-chinese btn-block" id="btn-unlock-parent">进入爸爸看板</button>
        </div>
      `;
      container.querySelector("#btn-unlock-parent").onclick = () => {
        const val = container.querySelector("#parent-pin-in").value.trim();
        if (val === st.parentPin) {
          window.AppSound.playCorrect();
          parentUnlocked = true;
          renderParent(container);
        } else {
          window.AppSound.playWrong();
          window.AppUI.toast("家长码不对哦（默认 1234）");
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

    container.innerHTML = `
      <div class="paper-card">
        <div class="section-title">
          <span>爸爸 1 分钟学习体检</span>
          <button class="btn btn-soft btn-sm" id="btn-lock-parent">锁定看板</button>
        </div>
        <div class="plan-strip">
          <strong>${escHtml(week.title)}（第 ${window.AppStore.getDayNumber()} 天）</strong>：${escHtml(week.focus)}
        </div>
        <div class="stat-grid">
          <div class="stat-tile">
            <div class="stat-num">${log.minutes || 0}分</div>
            <div class="stat-lbl">今日已学</div>
          </div>
          <div class="stat-tile">
            <div class="stat-num">${st.streakDays}天</div>
            <div class="stat-lbl">连续打卡</div>
          </div>
          <div class="stat-tile">
            <div class="stat-num">${st.totalStarsEarned}</div>
            <div class="stat-lbl">累计星星</div>
          </div>
        </div>
        ${pending.length > 0 ? `
          <div class="hint-box" style="margin-top:0;margin-bottom:12px;">
            <strong>您有 ${pending.length} 张待兑现奖励券！</strong>别让${escHtml(st.childName)}失望，点下方「兑换券」页即可核销盖章或延期。
          </div>` : ""}
        <div style="font-size:13px;font-weight:800;margin-bottom:4px;">九九乘法表红黄绿热力图（周末 3 分钟抽查红灯）</div>
        ${window.AppGames.renderMulHeatmapHtml(false)}
        ${mulRedKeys.length > 0 ? `<div style="margin-top:8px;font-size:12.5px;color:#FDA4AF;font-weight:800;">重点红灯口诀：${mulRedKeys.map(k => k.replace("x", "×")).join("、")}</div>` : ""}
      </div>

      <div class="paper-card">
        <div class="section-title"><span>英语 & 语文薄弱红灯清单</span></div>
        <div style="font-size:12.5px;font-weight:800;color:#6EE7B7;margin-bottom:6px;">英语红灯生词（${engRedWords.length}）：</div>
        <div class="chip-list" style="margin-bottom:10px;">
          ${engRedWords.length === 0 ? `<span class="chip ok">暂无红灯生词，继续保持</span>` : engRedWords.map(w => `<span class="chip">${w.word} (${w.meaning})</span>`).join("")}
        </div>
        <div style="font-size:12.5px;font-weight:800;color:#DDD6FE;margin-bottom:6px;">语文易错记录（${cnWrongs.length}）：</div>
        <div class="chip-list" style="margin-bottom:10px;">
          ${cnWrongs.length === 0 ? `<span class="chip ok">暂无语文错题记录</span>` : cnWrongs.map(c => `<span class="chip">${escHtml(c.title)} → ${escHtml(c.answer)}</span>`).join("")}
        </div>
        ${st.mathWrong.length > 0 ? `
          <div style="font-size:12.5px;font-weight:800;color:#7DD3FC;margin-bottom:6px;">数学竖式/同步近期错题：</div>
          <div class="chip-list">
            ${st.mathWrong.slice(0, 8).map(m => `<span class="chip">${escHtml(m.label)} (${escHtml(m.detail)})</span>`).join("")}
          </div>` : ""}
      </div>

      <div class="paper-card">
        <div class="section-title">
          <span>自定义限时兑换券管理</span>
          <button class="btn btn-primary btn-sm" id="btn-add-voucher">+ 新增券</button>
        </div>
        ${st.voucherTemplates.map(tpl => `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 0;border-bottom:1.5px dashed rgba(255,255,255,0.16);">
            <div>
              <div style="font-size:14.5px;font-weight:800;color:#FFFFFF;">${escHtml(tpl.title)}</div>
              <div style="font-size:12px;color:#CBD5E1;">需要 ${tpl.cost} 颗星星 · 限时 ${tpl.expireHours || 24} 小时</div>
            </div>
            <div style="display:flex;gap:6px;">
              <button class="btn btn-soft btn-sm" data-edit-tpl="${tpl.id}">编辑</button>
              <button class="btn btn-soft btn-sm" style="color:#FDA4AF;" data-del-tpl="${tpl.id}">删</button>
            </div>
          </div>
        `).join("")}
      </div>

      <div class="paper-card">
        <div class="section-title"><span>宝贝设置与进度防丢备份</span></div>
        <div class="form-group">
          <label class="form-label">宝贝昵称</label>
          <div style="display:flex;gap:8px;">
            <input class="form-input" id="in-child-name" value="${escHtml(st.childName)}" />
            <button class="btn btn-english btn-sm" id="btn-save-name">保存</button>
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
          <label class="form-label">手动补发星星（线下表扬奖励）</label>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button class="btn btn-gold btn-sm" id="btn-bonus-5">+5 星星 · 认真写作业</button>
            <button class="btn btn-gold btn-sm" id="btn-bonus-10">+10 星星 · 考试进步</button>
          </div>
        </div>
        <div style="border-top:1.5px dashed rgba(255,255,255,0.16);padding-top:12px;margin-top:12px;display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <button class="btn btn-soft btn-sm" id="btn-export-backup">复制进度备份码</button>
          <button class="btn btn-soft btn-sm" id="btn-import-backup">恢复进度备份码</button>
        </div>
        <div style="margin-top:10px;">
          <button class="btn btn-soft btn-sm btn-block" id="btn-reset-all" style="color:#FDA4AF;">清空试用数据（重新从第1天开始）</button>
        </div>
      </div>
    `;

    container.querySelector("#btn-lock-parent").onclick = () => {
      parentUnlocked = false;
      renderParent(container);
    };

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
      window.AppUI.toast("家长码已更新！");
      renderParent(container);
    };

    container.querySelector("#btn-bonus-5").onclick = () => {
      window.AppStore.addStars(5);
      window.AppSound.playCelebrate();
      renderHeaderAndAlert();
      renderParent(container);
      window.AppUI.toast(`已奖励 ${st.childName} +5 颗星星！`);
    };

    container.querySelector("#btn-bonus-10").onclick = () => {
      window.AppStore.addStars(10);
      window.AppSound.playCelebrate();
      renderHeaderAndAlert();
      renderParent(container);
      window.AppUI.toast(`已奖励 ${st.childName} +10 颗星星！`);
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
        const id = btn.getAttribute("data-del-tpl");
        window.AppStore.deleteVoucherTemplate(id);
        window.AppUI.toast("已删除该兑换券模板");
        renderParent(container);
      };
    });

    container.querySelector("#btn-export-backup").onclick = () => {
      const code = window.AppStore.exportBackupCode();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(() => window.AppUI.toast("进度备份码已复制！可粘贴存到微信备忘录"));
      } else {
        window.AppUI.openModal(`
          <h3 style="margin:0 0 8px;">进度备份码</h3>
          <textarea class="form-input" style="height:110px;font-size:12px;">${code}</textarea>
          <button class="btn btn-primary btn-block" id="bk-close" style="margin-top:8px;">关闭</button>
        `, m => { m.querySelector("#bk-close").onclick = window.AppUI.closeModal; });
      }
    };

    container.querySelector("#btn-import-backup").onclick = () => {
      window.AppUI.openModal(`
        <h3 style="margin:0 0 8px;">恢复进度备份码</h3>
        <textarea class="form-input" id="bk-in" style="height:100px;font-size:12px;" placeholder="把之前复制的备份码粘贴到这里"></textarea>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px;">
          <button class="btn btn-soft" id="bk-cancel">取消</button>
          <button class="btn btn-english" id="bk-ok">确认恢复</button>
        </div>
      `, m => {
        m.querySelector("#bk-cancel").onclick = window.AppUI.closeModal;
        m.querySelector("#bk-ok").onclick = () => {
          const res = window.AppStore.importBackupCode(m.querySelector("#bk-in").value);
          if (!res.ok) { window.AppUI.toast(res.msg); return; }
          window.AppUI.closeModal();
          window.AppUI.toast("存档恢复成功！");
          renderCurrentView();
        };
      });
    };

    container.querySelector("#btn-reset-all").onclick = () => {
      window.AppUI.openModal(`
        <h3 style="margin:0 0 8px;color:var(--danger);">确认清空全部进度？</h3>
        <p style="font-size:13.5px;color:var(--ink-muted);margin:0 0 12px;">
          将清空星星、打卡记录、错题和已领券，恢复成干净的初始状态（适合爸爸先试用完再交给小公主正式开始）。
        </p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <button class="btn btn-soft" id="rs-cancel">先不清空</button>
          <button class="btn btn-primary" id="rs-ok">确认清零重置</button>
        </div>
      `, m => {
        m.querySelector("#rs-cancel").onclick = window.AppUI.closeModal;
        m.querySelector("#rs-ok").onclick = () => {
          window.AppStore.resetAll();
          window.AppUI.closeModal();
          window.AppUI.toast("已重置为全新第 1 天状态！");
          renderCurrentView();
        };
      });
    };
  }

  function openVoucherEditor(tpl, onSaved) {
    const isNew = !tpl;
    const data = tpl || { id: "v_" + Date.now(), title: "", subtitle: "", icon: "🧋", cost: 20, expireHours: 24, color: "#D92D6B" };
    const iconList = ["🧋", "🍗", "🎀", "🍦", "🍰", "🍟", "🎬", "🎡", "🎨", "📚"];
    window.AppUI.openModal(`
      <h3 style="margin:0 0 10px;">${isNew ? "新增自定义兑换券" : "编辑兑换券"}</h3>
      <div class="form-group">
        <label class="form-label">选择图标</label>
        <div style="display:flex;flex-wrap:wrap;gap:6px;" id="icon-picker">
          ${iconList.map(ic => `<button type="button" class="btn btn-soft btn-sm" data-pick-ic="${ic}" style="min-width:42px;font-size:18px;${ic === data.icon ? "border-color:var(--primary);background:var(--primary-soft);" : ""}">${ic}</button>`).join("")}
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">奖励名称</label>
        <input class="form-input" id="ed-title" value="${escHtml(data.title)}" placeholder="例如：草莓冰淇淋 / 周末看电影" />
      </div>
      <div class="form-group">
        <label class="form-label">一句话说明</label>
        <input class="form-input" id="ed-sub" value="${escHtml(data.subtitle)}" placeholder="例如：去楼下甜品店挑一个喜欢的口味" />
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
      let chosenIcon = data.icon;
      modalEl.querySelectorAll("[data-pick-ic]").forEach(b => {
        b.onclick = () => {
          chosenIcon = b.getAttribute("data-pick-ic");
          modalEl.querySelectorAll("[data-pick-ic]").forEach(x => {
            x.style.borderColor = "";
            x.style.background = "";
          });
          b.style.borderColor = "var(--primary)";
          b.style.background = "var(--primary-soft)";
        };
      });
      modalEl.querySelector("#ed-cancel").onclick = window.AppUI.closeModal;
      modalEl.querySelector("#ed-save").onclick = () => {
        const title = modalEl.querySelector("#ed-title").value.trim();
        const subtitle = modalEl.querySelector("#ed-sub").value.trim();
        const cost = Math.max(1, Number(modalEl.querySelector("#ed-cost").value) || 15);
        const expireHours = Math.max(1, Number(modalEl.querySelector("#ed-hours").value) || 24);
        if (!title) { window.AppUI.toast("请填写奖励名称哦"); return; }
        window.AppStore.saveVoucherTemplate({
          id: data.id,
          title,
          subtitle: subtitle || "小公主努力学习的专属奖励",
          icon: chosenIcon,
          cost,
          expireHours,
          color: data.color || "#D92D6B"
        });
        window.AppUI.closeModal();
        window.AppUI.toast("奖励券已保存！");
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
    initStaticIcons();
    document.querySelectorAll(".nav-item").forEach(btn => {
      btn.onclick = () => switchTab(btn.getAttribute("data-tab"));
    });
    document.getElementById("btn-sound-toggle").onclick = () => {
      const st = window.AppStore.getState();
      st.soundOn = !st.soundOn;
      window.AppStore.save();
      renderHeaderAndAlert();
      window.AppUI.toast(st.soundOn ? "已开启提示音效" : "已切换为静音模式");
    };
    renderCurrentView();
    startCountdownLoop();
  });
})();
