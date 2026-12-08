/* =========================================================
 * writing.js — 小公主作文魔法屋（东方宣纸稿纸 × 搭积木出 300 字）
 * 专治三年级「憋不出字凑不够 300 字 + 一提写作文就抗拒发脾气」：
 *   1. 玩法 A「句子吹泡泡」：五感扩句积木（9字流水账 → 90字画面段）
 *   2. 玩法 B「8篇单元习作」：100%同步2024统编三上，4步点选积木+课本好词+可语音自改，
 *      实时 300 字充能条 → 自动生成带朱砂「佳作」方印的东方宣纸稿纸成品
 *   3. 我的作文集：持久化珍藏、朗读回听、复制誊抄
 * ========================================================= */

window.AppWriting = (function () {
  let onCloseCallback = null;
  let activeTab = "prompts"; // bubbles | prompts | gallery
  let bubbleIdx = 0;
  let bubblePicks = [null, null, null]; // 每步选中的卡片索引
  let activePrompt = null; // 当前正在搭建的单元习作对象
  let activeStep = 0; // 0..3，或 4 代表已生成宣纸佳作
  let draftTitle = "";
  let draftWeather = "晴";
  let draftParagraphs = ["", "", "", ""];
  let draftPickedCard = [-1, -1, -1, -1];
  let draftEdited = [false, false, false, false];
  let borrowedStep = [false, false, false, false]; // 每段最多借 1 次开头，借完置灰防重复追加/删了再借
  let savedEssayId = null;
  let viewingEssayId = null;
  let showModels = false; // 范文默认收起：先自己想，卡住了再看
  let bubbleOwn = "";     // 吹泡泡最后一步：孩子自己写的扩句

  // 吹泡泡第 4 步纯通用五感起手胶囊（严格 ≤4 字且不含场景词，只帮消空白恐惧不替代造句）
  const BUBBLE_STARTERS = ["我看见", "我听见", "它好像", "我心里"];

  function isCopyHeavy(segLen, segOwn) {
    return segLen >= 25 && (segLen - segOwn) > 15 && segOwn / segLen < 0.5;
  }

  // 目标字数：三上习作以 200 字「自己写」为达标，300 字为挑战（第二学段 300 字是四年级末要求）
  const OWN_GOAL = 200;
  const OWN_CHALLENGE = 300;

  // 每段的「句式小梯子」：只给开头，不给内容，内容必须是她自己的
  const STARTERS = [
    ["我想向大家介绍", "你知道吗？", "在我的身边，有"],
    ["我仔细一看，", "它就像", "我听见", "我闻到"],
    ["最有意思的是", "有一次，", "那时候，我心里"],
    ["我真喜欢", "从那以后，我明白了", "我真希望"]
  ];

  function cleanText(t) {
    return String(t || "").replace(/\s+/g, "");
  }

  // 「自己写的字」：与任何一篇范文连续重合 6 个字及以上的片段视为照抄，其余算原创
  function computeOwnChars(text, refs) {
    const t = cleanText(text);
    if (!t) return 0;
    const W = 6;
    const refStr = (refs || []).map(cleanText).join("|");
    const covered = new Uint8Array(t.length);
    for (let i = 0; i + W <= t.length; i++) {
      if (refStr.indexOf(t.substr(i, W)) >= 0) {
        for (let k = i; k < i + W; k++) covered[k] = 1;
      }
    }
    let own = 0;
    for (let i = 0; i < t.length; i++) if (!covered[i]) own += 1;
    return own;
  }

  function promptRefs(p) {
    return (p && p.steps ? p.steps : []).reduce((acc, st) => acc.concat(st.cards || []), []);
  }

  function getOwnDraftChars() {
    const refs = promptRefs(activePrompt);
    return draftParagraphs.reduce((sum, para) => sum + computeOwnChars(para, refs), 0);
  }

  // 借开头：只取范文第一个小分句的前 12 个字，作为起笔的脚手架
  function borrowOpening(cardText) {
    const first = String(cardText || "").split(/[，。！？；,]/)[0] || "";
    return first.slice(0, 12) + (first.length > 12 ? "" : "，");
  }

  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // 将长段落压缩为一句完整、干净的短句灵感胶囊（避免截出半截词）
  function buildShortCardPreview(text) {
    const clean = String(text || "").trim();
    const m = clean.match(/^[^。！？!?]+[。！？!?]?/);
    const firstFull = m ? m[0].trim() : clean;
    if (firstFull.length >= 8 && firstFull.length <= 26) return firstFull;
    const clauses = clean.split(/[，,；;]/).filter(Boolean);
    let acc = "";
    for (const c of clauses) {
      if ((acc + c).length <= 22) acc += (acc ? "，" : "") + c;
      else break;
    }
    if (acc.length >= 8) return acc + "…";
    return clean.slice(0, 20) + (clean.length > 20 ? "…" : "");
  }

  // 统计有效中文字与标点字数（去掉空白换行）
  function countChars(text) {
    return String(text || "").replace(/\s+/g, "").length;
  }

  function getTodayDiaryLine(weather) {
    const d = new Date();
    const weeks = ["日", "一", "二", "三", "四", "五", "六"];
    return `${d.getMonth() + 1}月${d.getDate()}日  星期${weeks[d.getDay()]}  ${weather || "晴"}`;
  }

  function ensureOverlay() {
    let el = document.getElementById("writing-overlay");
    if (!el) {
      el = document.createElement("div");
      el.id = "writing-overlay";
      el.className = "game-overlay writing-overlay";
      document.body.appendChild(el);
    }
    return el;
  }

  function close(gotoTab) {
    window.AppSound.stopSpeech();
    const el = document.getElementById("writing-overlay");
    if (el) el.remove();
    activePrompt = null;
    viewingEssayId = null;
    if (onCloseCallback) onCloseCallback(gotoTab || null);
  }

  function openStickerRevealModal(titleText, starsEarned, newSticker) {
    window.AppUI.openModal(`
      <div style="text-align:center;">
        <div style="font-family:var(--font-title);font-size:19px;font-weight:900;color:var(--ink);margin-bottom:4px;">${escHtml(titleText)}</div>
        <div style="font-size:13px;font-weight:800;color:var(--trad-red);margin-bottom:10px;">${starsEarned > 0 ? `获得 +${starsEarned} 颗星星 ★` : "今日星星已攒满 · 继续领贴纸盲盒！"}</div>
        ${newSticker ? `
          <div class="blindbox-reveal">
            <div style="font-size:12.5px;font-weight:800;color:var(--trad-red);">拆开盲盒！获得全新安静书手绘贴纸</div>
            ${newSticker.svg}
            <div style="font-family:var(--font-title);font-size:16px;font-weight:900;color:var(--ink);">「${escHtml(newSticker.name)}」</div>
            <div style="font-size:11.5px;color:var(--muted);">已自动贴进安静书展页里啦</div>
          </div>
        ` : `
          <div class="hint-box good" style="text-align:center;margin-bottom:12px;">全部 28 张安静书贴纸已集齐，真厉害！</div>
        `}
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px;">
          <button class="btn btn-soft" id="wr-reveal-stay">继续玩魔法屋</button>
          <button class="btn btn-gold foil-shimmer" id="wr-reveal-book">去安静书看看 →</button>
        </div>
      </div>
    `, (modalEl) => {
      modalEl.querySelector("#wr-reveal-stay").onclick = window.AppUI.closeModal;
      modalEl.querySelector("#wr-reveal-book").onclick = () => {
        window.AppUI.closeModal();
        close("book");
      };
    });
  }

  function pickSmartBubbleIndex(excludeIdx) {
    const list = window.APP_DATA.writingBubbles || [];
    if (list.length <= 1) return 0;
    const todayKey = window.AppStore.todayStr();
    const st = window.AppStore.getState();
    const todayDone = (st.bubbleRewards && st.bubbleRewards[todayKey]) || [];
    const recentIds = window.AppStore.getRecentKeys ? window.AppStore.getRecentKeys("writing_bubbles") : [];
    const recentSet = new Set(recentIds.slice(-Math.min(4, list.length - 1)));

    // 优先：今日未领奖 + 非刚看过 + 非当前项
    let cands = list
      .map((b, i) => ({ b, i }))
      .filter(x => x.i !== excludeIdx && !todayDone.includes(x.b.id) && !recentSet.has(x.b.id));
    if (!cands.length) {
      cands = list
        .map((b, i) => ({ b, i }))
        .filter(x => x.i !== excludeIdx && !todayDone.includes(x.b.id));
    }
    if (!cands.length) {
      cands = list
        .map((b, i) => ({ b, i }))
        .filter(x => x.i !== excludeIdx);
    }
    const picked = cands[Math.floor(Math.random() * cands.length)] || { b: list[0], i: 0 };
    if (window.AppStore.pushRecentKeys && picked.b) {
      window.AppStore.pushRecentKeys("writing_bubbles", [picked.b.id], 12);
    }
    return picked.i;
  }

  function open(initialTab, onClose, initialUnit) {
    onCloseCallback = onClose || function () {};
    activeTab = initialTab || "prompts";
    activePrompt = null;
    viewingEssayId = null;
    if (activeTab === "bubbles") {
      bubbleIdx = pickSmartBubbleIndex(-1);
      bubblePicks = [null, null, null];
      bubbleOwn = "";
    }
    if (initialTab === "prompts" && initialUnit && initialUnit > 0) {
      const found = (window.APP_DATA.writingPrompts || []).find(p => p.unit === Number(initialUnit));
      if (found) startPrompt(found);
    }
    render();
  }

  function startPrompt(promptObj) {
    activePrompt = promptObj;
    showModels = false;
    activeStep = 0;
    draftTitle = promptObj.defaultTitle;
    draftWeather = "晴";
    draftParagraphs = ["", "", "", ""];
    draftPickedCard = [-1, -1, -1, -1];
    draftEdited = [false, false, false, false];
    borrowedStep = [false, false, false, false];
    savedEssayId = null;
  }

  function getTotalDraftChars() {
    return draftParagraphs.reduce((sum, p) => sum + countChars(p), 0);
  }

  function hasAnyOriginalEdit() {
    const total = getTotalDraftChars();
    return total > 0 && getOwnDraftChars() / total >= 0.7;
  }

  function render() {
    const overlay = ensureOverlay();
    const st = window.AppStore.getState();
    const essays = st.essays || [];

    let contentHtml = "";
    if (activeTab === "bubbles") {
      contentHtml = renderBubblesView();
    } else if (activeTab === "prompts") {
      contentHtml = activePrompt ? renderPromptBuilderView() : renderPromptCatalogView(essays);
    } else {
      contentHtml = viewingEssayId ? renderEssayDetailView(essays) : renderGalleryView(essays);
    }

    overlay.innerHTML = `
      <div class="game-container writing-container">
        <div class="writing-topbar">
          <button class="btn btn-soft btn-sm" id="wr-btn-close">✕ 返回</button>
          <div class="writing-top-title">
            <span class="writing-seal-mini">文</span>
            <span>${escHtml(st.childName)}作文魔法屋</span>
          </div>
          <span class="writing-count-pill">${essays.length} 篇</span>
        </div>

        ${!activePrompt && !viewingEssayId ? `
          <div class="seg-control" style="margin-bottom:14px;">
            <button class="seg-btn ${activeTab === "prompts" ? "active" : ""}" data-wr-tab="prompts">8篇习作积木</button>
            <button class="seg-btn ${activeTab === "bubbles" ? "active" : ""}" data-wr-tab="bubbles">句子吹泡泡</button>
            <button class="seg-btn ${activeTab === "gallery" ? "active" : ""}" data-wr-tab="gallery">作文集 (${essays.length})</button>
          </div>
        ` : ""}

        <div class="writing-body">
          ${contentHtml}
        </div>
      </div>
    `;

    bindEvents(overlay);
  }

  function getBubblePhotoSrc(id) {
    const rel = `img/${id}.webp`;
    if (window.APP_OFFLINE_IMAGES && window.APP_OFFLINE_IMAGES[rel]) {
      return window.APP_OFFLINE_IMAGES[rel];
    }
    return rel;
  }

  function openPhotoLightbox(title, tag, src) {
    window.AppUI.openModal(`
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
        <div>
          <div style="font-size:11px;font-weight:800;color:var(--trad-red);">${escHtml(tag)} · 仔细观察画面细节</div>
          <h3 style="margin:0;font-family:var(--font-title);font-size:17px;">${escHtml(title)}</h3>
        </div>
        <button class="btn btn-soft btn-sm" id="lb-close">关闭</button>
      </div>
      <div class="photo-lightbox-frame">
        <img src="${escHtml(src)}" alt="${escHtml(title)}" />
      </div>
      <div style="margin-top:8px;font-size:12px;color:var(--muted);line-height:1.5;">
        找找画面里的颜色、光线、小纹理和氛围，看看能用哪些好句子把它们写活！
      </div>
    `, (modalEl) => {
      modalEl.querySelector("#lb-close").onclick = window.AppUI.closeModal;
    });
  }

  // ---- 玩法 A：句子吹泡泡（全宽真实氛围摄影大图 + 极简迷你五感胶囊） ----
  function renderBubblesView() {
    const list = window.APP_DATA.writingBubbles || [];
    const cur = list[bubbleIdx] || list[0];
    const photoSrc = getBubblePhotoSrc(cur.id);
    const pickedTexts = cur.steps.map((s, i) => bubblePicks[i] !== null ? s.cards[bubblePicks[i]] : "");
    const combined = pickedTexts.filter(Boolean).join("");
    const boringLen = countChars(cur.boring);
    const nowLen = combined ? countChars(combined) : boringLen;
    const pickedCount = bubblePicks.filter(x => x !== null).length;
    const allPicked = pickedCount === cur.steps.length;

    const todayKey = window.AppStore.todayStr();
    const st = window.AppStore.getState();
    const todayDone = (st.bubbleRewards && st.bubbleRewards[todayKey]) || [];
    const alreadyClaimed = todayDone.includes(cur.id);
    const senseNames = ["看画面", "动与声", "味与心"];
    const senseTones = ["orb-blue", "orb-green", "orb-red"];

    return `
      <div class="writing-intro-strip bubble-intro-row">
        <div><strong>看大图吹泡泡：</strong>先点 3 步卡片，看看短句怎样变长；最后轮到你，用自己的话吹一个泡泡！</div>
        <button class="quest-rotate-btn" id="wb-random-topic" type="button">🎲 随机换一图</button>
      </div>

      <div class="unit-pills writing-topic-pills">
        ${list.map((b, i) => `
          <button class="unit-pill bubble-topic-pill ${i === bubbleIdx ? "active" : ""}" data-wb-idx="${i}">
            <img class="pill-mini-photo" src="${escHtml(getBubblePhotoSrc(b.id))}" alt="" loading="lazy" />
            <span>${escHtml(b.title)}${todayDone.includes(b.id) ? " ✓" : ""}</span>
          </button>
        `).join("")}
      </div>

      <!-- 全宽电影光影实景大图舞台 + 底部极简迷你五感状态条 -->
      <div class="bubble-theater ${allPicked ? "is-full" : ""}" data-lit="${pickedCount}">
        <div class="bubble-photo-stage" id="wb-open-lightbox" role="button" tabindex="0" aria-label="点击放大查看实景照片">
          <img class="bubble-photo-img" src="${escHtml(photoSrc)}" alt="${escHtml(cur.title)}" />
          <div class="bubble-photo-vignette"></div>
          <div class="bubble-photo-top-row">
            <span class="bubble-photo-tag">${escHtml(cur.tag)}</span>
            <span class="bubble-photo-zoom">点图放大细看</span>
          </div>
          <div class="bubble-photo-caption">
            <div class="bubble-photo-title">${escHtml(cur.title)}</div>
            <div class="bubble-mini-senses" aria-label="五感点亮状态">
              ${cur.steps.map((_, idx) => {
                const lit = bubblePicks[idx] !== null;
                return `<span class="mini-sense-pill ${senseTones[idx]} ${lit ? "is-lit" : ""}">${lit ? "✓ " : ""}${senseNames[idx]}</span>`;
              }).join("")}
            </div>
          </div>
        </div>

        <div class="bubble-boring-row">
          <span class="bubble-badge-muted">原句 · ${boringLen} 字</span>
          <span class="bubble-boring-text">${escHtml(cur.boring)}</span>
        </div>

        <div class="bubble-result-card ${allPicked ? "is-full" : ""}">
          <div class="bubble-result-head">
            <span class="bubble-badge-gold">${allPicked ? "泡泡吹满啦 ★" : `已点亮 ${pickedCount} / 3 个泡泡`}</span>
            <span class="bubble-len-num">${nowLen} 字 ${combined ? `(涨了 +${Math.max(0, nowLen - boringLen)} 字)` : "· 对照大图选句"}</span>
          </div>
          <div class="bubble-result-text">
            ${combined
              ? pickedTexts.map((t, idx) => t ? `<span class="bubble-seg seg-${idx}">${escHtml(t)}</span>` : "").join("")
              : `<span class="bubble-placeholder">仔细看看上面的照片，再点选下面 3 步句子，把照片里的光影、声音和味道都写出来吧！</span>`}
          </div>
          ${combined ? `
            <div class="bubble-result-actions">
              <button class="btn btn-soft btn-sm" id="wb-speak-compare">🔊 朗读对比</button>
              ${allPicked && alreadyClaimed ? `<span class="state-stamp done">今日已领奖</span>` : ""}
              <button class="btn btn-soft btn-sm" id="wb-next-topic">换下一张图 →</button>
            </div>
          ` : ""}
        </div>

      </div>

      <div class="bubble-steps-list">
        ${cur.steps.map((step, sIdx) => `
          <div class="bubble-step-block">
            <div class="bubble-step-title">
              <span class="bubble-step-head-left">
                <span class="step-sense-ic">${window.KawaiiArt.senseIcon(sIdx)}</span>
                <span>${escHtml(step.label)}</span>
              </span>
              ${bubblePicks[sIdx] !== null ? `<span class="state-stamp done">已选</span>` : `<span class="bubble-step-hint">点选 1 张</span>`}
            </div>
            <div class="writing-card-stack">
              ${step.cards.map((c, cIdx) => `
                <button class="writing-choice-card ${bubblePicks[sIdx] === cIdx ? "selected" : ""}" data-wb-step="${sIdx}" data-wb-card="${cIdx}">
                  <span class="choice-index">${cIdx + 1}</span>
                  <span class="choice-text">${escHtml(c)}</span>
                </button>
              `).join("")}
            </div>
          </div>
        `).join("")}
      </div>

        ${allPicked ? `
      <div class="bubble-own-card">
        <div class="bubble-step-title"><span>✍️ 第 4 步 · 轮到你吹泡泡</span>${alreadyClaimed ? `<span class="state-stamp done">已领奖</span>` : ""}</div>
        <div class="cog-sub-note" style="margin-bottom:6px;">学着上面的样子，用<strong>你自己的话</strong>把「${escHtml(cur.boring)}」写长一点（不想打字？点手机键盘上的 🎤 直接说！）。</div>
        <div class="goodword-chips" style="margin-bottom:8px;">
          ${BUBBLE_STARTERS.map(t => `<button type="button" class="goodword-chip starter-chip" data-wb-starter="${escHtml(t)}">${escHtml(t)}…</button>`).join("")}
        </div>
        <textarea class="form-input" id="wb-own-input" rows="3" placeholder="点上面小词起个头，再用你自己的话写一两句看到、听到或心里想的细节～">${escHtml(bubbleOwn)}</textarea>
        <div class="wr-own-note" id="wb-own-note">${bubbleOwn ? `已写 ${countChars(bubbleOwn)} 字` : "写满 " + (boringLen + 8) + " 字、并且是自己的句子，就能拆盲盒"}</div>
        ${!alreadyClaimed ? `<button class="btn btn-gold btn-sm foil-shimmer btn-block" id="wb-claim-star" style="margin-top:8px;">我写好啦 · 拆贴纸盲盒 +2 ★</button>` : ""}
      </div>` : ""}
    `;
  }

  // ---- 玩法 B-1：8 篇三上单元习作绘本贴图目录 ----
  function renderPromptCatalogView(essays) {
    const prompts = window.APP_DATA.writingPrompts || [];
    const bandTones = ["tone-cn", "tone-math", "tone-eng", "tone-gold"];
    return `
      <div class="writing-intro-strip">
        <strong>怎么写不发愁：</strong>每篇分 4 段，每段先想一个小问题，再用自己的话写 2~4 句。卡住了可以看范文学方法、借一个开头，但<strong>星星只奖励你自己写的字</strong>！
      </div>

      <div class="prompt-grid">
        ${prompts.map((p, idx) => {
          const doneCount = essays.filter(e => e.promptId === p.id).length;
          const tone = bandTones[idx % bandTones.length];
          return `
            <button class="prompt-card craft-tilt" data-open-prompt="${p.id}">
              <div class="prompt-card-band ${tone}">
                <div class="prompt-band-meta">
                  <span class="prompt-unit-no">0${p.unit}</span>
                  <span class="prompt-unit-tag">第 ${p.unit} 单元</span>
                </div>
                <span class="prompt-card-art">${window.KawaiiArt.writingSceneArt(p.id)}</span>
              </div>
              <div class="prompt-card-body">
                <div class="prompt-card-title">${escHtml(p.title)}</div>
                <div class="prompt-card-foot">
                  <span class="prompt-card-sub">${escHtml(p.unitTag.split("·")[1] || p.unitTag)}</span>
                  ${doneCount > 0 ? `<span class="state-stamp done">${doneCount}篇</span>` : ""}
                </div>
              </div>
            </button>
          `;
        }).join("")}
      </div>
    `;
  }

  // ---- 玩法 B-2：4 步积木搭出 300 字 + 东方宣纸稿纸生成 ----
  function renderPromptBuilderView() {
    const p = activePrompt;
    if (activeStep === 4) {
      return renderManuscriptPreview();
    }
    const totalChars = getTotalDraftChars();
    const ownChars = getOwnDraftChars();
    const pct = Math.min(100, Math.round((ownChars / OWN_GOAL) * 100));
    const reached = ownChars >= OWN_GOAL;
    const all4Filled = draftParagraphs.every(x => countChars(x) >= 8);
    const refs = promptRefs(p);

    const curStep = p.steps[activeStep];
    const curText = draftParagraphs[activeStep] || "";
    const curLen = countChars(curText);
    const curOwn = computeOwnChars(curText, refs);
    const copyHeavy = isCopyHeavy(curLen, curOwn);

    return `
      <div class="wr-subbar">
        <button class="btn btn-soft btn-sm" id="wr-back-catalog">← 换单元习作</button>
        <div class="wr-subbar-badge">
          <span class="wr-subbar-art">${window.KawaiiArt.writingSceneArt(p.id)}</span>
          <span class="wr-subbar-title">第 ${p.unit} 单元 ·《${escHtml(p.title)}》</span>
        </div>
      </div>

      <!-- 原创字数充能条：只数她自己写的字 -->
      <div class="wordcount-meter ${reached ? "is-full" : ""}">
        <div class="wordcount-top">
          <span class="wordcount-label">${ownChars >= OWN_CHALLENGE ? "★ 挑战成功！自己写了 300 字" : reached ? "★ 达标啦！想挑战 300 字吗？" : "自己写的字"}</span>
          <span class="wordcount-val" id="wr-own-val">${ownChars} / ${OWN_GOAL} 字</span>
        </div>
        <div class="wordcount-track">
          <div class="wordcount-fill" id="wr-own-fill" style="width:${pct}%;"></div>
        </div>
        <div class="wr-meter-sub" id="wr-meter-sub">全文 ${totalChars} 字 · 和范文连续 6 个字一样的部分不算“自己写的”</div>
      </div>

      <div class="writing-method-tip">${escHtml(p.methodTip)}</div>

      ${p.isDiary ? `
        <div class="diary-meta-bar">
          <span class="diary-date-txt">📅 ${escHtml(getTodayDiaryLine(draftWeather))}</span>
          <div class="diary-weather-btns">
            ${["晴", "多云", "小雨", "微风"].map(w => `
              <button class="unit-pill ${draftWeather === w ? "active" : ""}" data-diary-weather="${w}">${w}</button>
            `).join("")}
          </div>
        </div>
      ` : ""}

      <div class="wr-step-tabs">
        ${p.steps.map((_, idx) => {
          const filled = countChars(draftParagraphs[idx]) >= 8;
          return `
            <button class="wr-step-tab ${idx === activeStep ? "active" : ""} ${filled ? "filled" : ""}" data-jump-step="${idx}">
              第 ${idx + 1} 段${filled ? " ✓" : ""}
            </button>
          `;
        }).join("")}
      </div>

      <div class="wr-builder-card">
        <div class="wr-step-head">
          <div class="wr-step-name">${escHtml(curStep.stepTitle)}</div>
          <span class="wr-seg-count">本段 ${curLen} 字</span>
        </div>
        <div class="wr-step-guide"><strong>先想一想：</strong>${escHtml(curStep.guide)}</div>

        <div class="wr-card-section-lbl">句式小梯子（点一下放进去当开头）：</div>
        <div class="goodword-chips">
          ${(STARTERS[activeStep] || STARTERS[1]).map(t => `<button class="goodword-chip starter-chip" data-add-word="${escHtml(t)}">${escHtml(t)}…</button>`).join("")}
        </div>

        <div class="wr-goodwords-box">
          <div class="wr-card-section-lbl">课本好词（用上一两个就很棒）：</div>
          <div class="goodword-chips">
            ${p.goodWords.map(gw => `<button class="goodword-chip" data-add-word="${escHtml(gw)}">+ ${escHtml(gw)}</button>`).join("")}
          </div>
        </div>

        <div class="wr-editor-box">
          <div class="wr-editor-head">
            <label class="form-label" style="margin:0;" for="wr-step-textarea">我的第 ${activeStep + 1} 段（用自己的话写 2~4 句；不想打字就点键盘上的 🎤 说出来，再改一改）</label>
          </div>
          <textarea class="form-input wr-textarea" id="wr-step-textarea" rows="5" placeholder="写你自己真实看到、听到、想到的。写错字、写得短都没关系，先写出来！">${escHtml(curText)}</textarea>
          <div class="wr-own-note ${copyHeavy ? "is-warn" : ""}" id="wr-own-note">${copyHeavy
            ? "这一段和范文太像啦～换成你自己的经历、你自己的词，就能拿到星星！"
            : curLen ? `这段里你自己写了 ${curOwn} 字` : "范文在下面，可以先看看别人是怎么写这一段的。"}</div>
        </div>

        <div class="wr-models-box">
          <button type="button" class="btn btn-soft btn-sm btn-block" id="wr-toggle-models">${showModels ? "收起范文" : `📖 卡住了？看看范文怎么写（${curStep.cards.length} 篇）`}</button>
          ${showModels ? `
            <div class="wr-model-note">范文是用来学「方法」的：看它先写什么、用了什么好词。可以借一个开头，但内容要换成你自己的！</div>
            <div class="writing-card-stack">
              ${curStep.cards.map((cardText, cIdx) => `
                <div class="writing-capsule-row">
                  <div class="writing-capsule-main is-model">
                    <span class="choice-index">${cIdx + 1}</span>
                    <div class="writing-capsule-body">
                      <div class="writing-capsule-short">${escHtml(cardText)}</div>
                    </div>
                  </div>
                  <div class="wr-model-actions">
                    <button type="button" class="writing-capsule-listen" data-listen-card="${cIdx}" aria-label="朗读这篇范文">🔊 听</button>
                    <button type="button" class="writing-capsule-listen" data-borrow-card="${cIdx}" ${borrowedStep[activeStep] ? "disabled" : ""} aria-label="借用开头">${borrowedStep[activeStep] ? "已借开头" : "借开头"}</button>
                  </div>
                </div>
              `).join("")}
            </div>
          ` : ""}
        </div>

        <div class="wr-nav-btns">
          ${activeStep > 0
            ? `<button class="btn btn-soft" id="wr-prev-step">← 上一段</button>`
            : `<button class="btn btn-soft" id="wr-back-catalog-2">选其他题</button>`}
          ${activeStep < 3
            ? `<button class="btn btn-primary" id="wr-next-step">下一段（第 ${activeStep + 2} 段）→</button>`
            : `<button class="btn btn-gold foil-shimmer" id="wr-finish-paper">${all4Filled ? "生成我的作文稿纸 ✨" : "4 段都写一点才能生成"}</button>`}
        </div>
      </div>
    `;
  }

  // ---- 东方宣纸方格稿纸预览（含朱砂印、朗读、复制、存入领星） ----
  function renderManuscriptPreview() {
    const p = activePrompt;
    const totalChars = getTotalDraftChars();
    const ownChars = getOwnDraftChars();
    const ownRatio = totalChars ? ownChars / totalChars : 0;
    const sealText = ownRatio >= 0.85 ? "原创<br/>佳作" : ownRatio >= 0.5 ? "仿写<br/>佳作" : "练笔<br/>稿";
    const willEarn = ownChars >= 250 ? 5 : ownChars >= 150 ? 4 : ownChars >= 60 ? 3 : ownChars >= 20 ? 1 : 0;
    const st = window.AppStore.getState();

    return `
      <div class="wr-subbar">
        <button class="btn btn-soft btn-sm" id="wr-back-edit">← 返回改句子</button>
        <span class="wr-subbar-title">宣纸稿纸成品 · 共 ${totalChars} 字</span>
      </div>

      <div class="form-group" style="margin-bottom:10px;">
        <label class="form-label">给这篇作文起个响亮的题目：</label>
        <input class="form-input" id="wr-title-input" value="${escHtml(draftTitle)}" maxlength="24" placeholder="输入作文标题" />
      </div>

      <article class="manuscript-sheet">
        <div class="manuscript-border-inner">
          <div class="manuscript-meta-top">
            <span>第 ${p.unit} 单元 · ${escHtml(p.title)}</span>
            <span>作者：${escHtml(st.childName)}</span>
          </div>
          <h2 class="manuscript-title">${escHtml(draftTitle || p.defaultTitle)}</h2>
          ${p.isDiary ? `<div class="manuscript-diary-line">${escHtml(getTodayDiaryLine(draftWeather))}</div>` : ""}
          <div class="manuscript-paragraphs">
            ${draftParagraphs.map(seg => seg.trim() ? `<p>${escHtml(seg.trim())}</p>` : "").join("")}
          </div>
          <div class="manuscript-footer">
            <span class="manuscript-count">全文 ${totalChars} 字 · 自己写 ${ownChars} 字</span>
            <span class="manuscript-seal" aria-label="朱砂印章">${sealText}</span>
          </div>
        </div>
      </article>

      <div class="manuscript-actions">
        <button class="btn btn-soft" id="wr-btn-read">🔊 语音朗读听顺不顺</button>
        <button class="btn btn-soft" id="wr-btn-copy">📋 复制全文</button>
      </div>
      <div style="margin-top:10px;">
        <button class="btn btn-gold foil-shimmer btn-block" id="wr-btn-save">
          ${savedEssayId ? "已存入作文集 · 更新保存" : willEarn > 0 ? `存入作文集并领 +${willEarn} 颗星${ownChars >= 60 ? " & 拆贴纸盲盒" : ""} ★` : "存入作文集（自己多写一点才有星星哦）"}
        </button>
      </div>
      <div class="writing-copy-tip">
        小提示：大声读一遍自己的作文，读不顺的地方改一改，再工工整整誊抄到作文本里。自己写 150 字 4 ★、250 字 5 ★。
      </div>
    `;
  }

  // ---- 我的作文集列表 ----
  function renderGalleryView(essays) {
    if (!essays || essays.length === 0) {
      return `
        <div class="paper-card" style="text-align:center;padding:28px 16px;">
          <div style="font-family:var(--font-title);font-size:18px;font-weight:900;margin-bottom:6px;">作文集还是空的</div>
          <div style="font-size:13px;color:var(--muted);margin-bottom:14px;">去「8 篇习作积木」点选 4 张积木卡，3 分钟就能收进你的第 1 篇 300 字宣纸佳作！</div>
          <button class="btn btn-primary" id="wr-goto-prompts">去搭第 1 篇作文 →</button>
        </div>
      `;
    }
    return `
      <div class="writing-intro-strip">
        这里珍藏着你写好的每一篇宣纸佳作，随时可以打开朗读、复制或照着誊抄。
      </div>
      <div class="essay-list">
        ${essays.map(es => `
          <div class="essay-item-card" data-view-essay="${es.id}">
            <div class="essay-item-head">
              <span class="prompt-unit-tag">第 ${es.unit || 1} 单元</span>
              <span class="essay-item-date">${escHtml(es.dateStr || "")} · ${es.charCount || 0} 字</span>
            </div>
            <div class="essay-item-title">${escHtml(es.title)}</div>
            <div class="essay-item-preview">${escHtml((es.paragraphs || []).join("").slice(0, 56))}……</div>
            <div class="essay-item-foot">
              ${es.hasOriginal ? `<span class="state-stamp done">含小公主原创</span>` : `<span class="state-stamp">积木佳作</span>`}
              <span class="essay-open-link">展开宣纸稿纸 →</span>
            </div>
          </div>
        `).join("")}
      </div>
    `;
  }

  function renderEssayDetailView(essays) {
    const es = essays.find(x => x.id === viewingEssayId);
    if (!es) {
      viewingEssayId = null;
      return renderGalleryView(essays);
    }
    const st = window.AppStore.getState();
    return `
      <div class="wr-subbar">
        <button class="btn btn-soft btn-sm" id="wr-back-gallery">← 返回作文集</button>
        <button class="btn btn-soft btn-sm" style="color:var(--trad-red);" id="wr-del-essay">删除</button>
      </div>
      <article class="manuscript-sheet">
        <div class="manuscript-border-inner">
          <div class="manuscript-meta-top">
            <span>第 ${es.unit || 1} 单元 · ${escHtml(es.dateStr || "")}</span>
            <span>作者：${escHtml(st.childName)}</span>
          </div>
          <h2 class="manuscript-title">${escHtml(es.title)}</h2>
          ${es.diaryHeader ? `<div class="manuscript-diary-line">${escHtml(es.diaryHeader)}</div>` : ""}
          <div class="manuscript-paragraphs">
            ${(es.paragraphs || []).map(seg => seg.trim() ? `<p>${escHtml(seg.trim())}</p>` : "").join("")}
          </div>
          <div class="manuscript-footer">
            <span class="manuscript-count">全文字数：${es.charCount || 0} 字</span>
            <span class="manuscript-seal">${es.hasOriginal ? "原创<br/>佳作" : "三上<br/>佳作"}</span>
          </div>
        </div>
      </article>
      <div class="manuscript-actions">
        <button class="btn btn-soft" id="wr-detail-read">🔊 语音朗读</button>
        <button class="btn btn-primary" id="wr-detail-copy">📋 复制全文</button>
      </div>
    `;
  }

  function formatPlainText(title, diaryHeader, paragraphs) {
    const lines = [title];
    if (diaryHeader) lines.push(diaryHeader);
    paragraphs.forEach(p => {
      if (p && p.trim()) lines.push("　　" + p.trim());
    });
    return lines.join("\n");
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => window.AppUI.toast("作文全文已复制，可贴给爸爸或打印啦！"),
        () => window.AppUI.toast("请长按宣纸正文复制")
      );
    } else {
      window.AppUI.toast("已选中全文，请长按宣纸正文复制");
    }
  }

  function bindEvents(overlay) {
    overlay.querySelector("#wr-btn-close").onclick = () => {
      window.AppSound.playClick();
      close();
    };

    overlay.querySelectorAll("[data-wr-tab]").forEach(btn => {
      btn.onclick = () => {
        window.AppSound.stopSpeech();
        window.AppSound.playClick();
        const nextTab = btn.getAttribute("data-wr-tab");
        if (nextTab === "bubbles" && activeTab !== "bubbles" && bubblePicks.every(x => x === null)) {
          bubbleIdx = pickSmartBubbleIndex(bubbleIdx);
        }
        activeTab = nextTab;
        activePrompt = null;
        viewingEssayId = null;
        render();
      };
    });

    // ---- 吹泡泡事件 ----
    const lbTrigger = overlay.querySelector("#wb-open-lightbox");
    if (lbTrigger) {
      lbTrigger.onclick = () => {
        window.AppSound.playClick();
        const cur = window.APP_DATA.writingBubbles[bubbleIdx];
        if (cur) openPhotoLightbox(cur.title, cur.tag, getBubblePhotoSrc(cur.id));
      };
    }

    overlay.querySelectorAll("[data-wb-idx]").forEach(btn => {
      btn.onclick = () => {
        window.AppSound.stopSpeech();
        window.AppSound.playClick();
        bubbleIdx = Number(btn.getAttribute("data-wb-idx"));
        bubblePicks = [null, null, null];
        bubbleOwn = "";
        render();
      };
    });

    overlay.querySelectorAll("[data-wb-step]").forEach(btn => {
      btn.onclick = () => {
        const sIdx = Number(btn.getAttribute("data-wb-step"));
        const cIdx = Number(btn.getAttribute("data-wb-card"));
        bubblePicks[sIdx] = cIdx;
        const allNow = bubblePicks.every(x => x !== null);
        if (allNow) window.AppSound.playCorrect();
        else window.AppSound.playClick();
        render();
      };
    });

    const wbSpeak = overlay.querySelector("#wb-speak-compare");
    if (wbSpeak) {
      wbSpeak.onclick = () => {
        const cur = window.APP_DATA.writingBubbles[bubbleIdx];
        const picked = cur.steps.map((s, i) => bubblePicks[i] !== null ? s.cards[bubblePicks[i]] : "").filter(Boolean);
        const queue = ["原来的短句子是", cur.boring, "施完五感魔法变成", ...picked];
        const res = window.AppSound.speakChineseQueue
          ? window.AppSound.speakChineseQueue(queue)
          : window.AppSound.speakChinese(queue.join("。"));
        if (!res || !res.ok) window.AppUI.toast("请点击下方卡片逐句听读或切换系统浏览器");
        else if (res.slow) window.AppUI.toast("已切换为 0.72× 慢速清晰朗读");
      };
    }

    const wbClaim = overlay.querySelector("#wb-claim-star");
    if (wbClaim) {
      wbClaim.onclick = () => {
        const cur = window.APP_DATA.writingBubbles[bubbleIdx];
        const allCards = cur.steps.reduce((acc, st) => acc.concat(st.cards), []);
        const need = countChars(cur.boring) + 8;
        if (countChars(bubbleOwn) < need) {
          window.AppUI.toast(`再多写一点点：至少 ${need} 字，加上你看到或听到的细节！`);
          return;
        }
        if (computeOwnChars(bubbleOwn, allCards) < 8) {
          window.AppUI.toast("这句和上面的卡片太像啦，换成你自己的话再试试！");
          return;
        }
        const res = window.AppStore.claimBubbleReward(cur.id);
        if (res.rewarded) {
          window.AppSound.playCelebrate();
          render();
          openStickerRevealModal("句子吹泡泡大成功！", res.stars, res.newSticker);
        } else if (res.reason === "limit") {
          window.AppUI.toast("今天吹泡泡盲盒已拆满 3 次啦，真爱学习！明天继续领哦");
          render();
        }
      };
    }

    const wbRandom = overlay.querySelector("#wb-random-topic");
    if (wbRandom) {
      wbRandom.onclick = () => {
        window.AppSound.stopSpeech();
        window.AppSound.playClick();
        bubbleIdx = pickSmartBubbleIndex(bubbleIdx);
        bubblePicks = [null, null, null];
        bubbleOwn = "";
        render();
      };
    }

    const wbOwn = overlay.querySelector("#wb-own-input");
    if (wbOwn) {
      wbOwn.oninput = () => {
        bubbleOwn = wbOwn.value;
        const note = overlay.querySelector("#wb-own-note");
        if (note) note.textContent = `已写 ${countChars(bubbleOwn)} 字`;
      };
    }

    overlay.querySelectorAll("[data-wb-starter]").forEach(btn => {
      btn.onclick = () => {
        const w = btn.getAttribute("data-wb-starter") || "";
        window.AppSound.playClick();
        bubbleOwn = (bubbleOwn || "") + w;
        const box = overlay.querySelector("#wb-own-input");
        if (box) {
          box.value = bubbleOwn;
          box.focus();
          box.setSelectionRange(box.value.length, box.value.length);
        }
        const note = overlay.querySelector("#wb-own-note");
        if (note) note.textContent = `已写 ${countChars(bubbleOwn)} 字`;
      };
    });

    const wbNext = overlay.querySelector("#wb-next-topic");
    if (wbNext) {
      wbNext.onclick = () => {
        window.AppSound.stopSpeech();
        window.AppSound.playClick();
        bubbleIdx = pickSmartBubbleIndex(bubbleIdx);
        bubblePicks = [null, null, null];
        bubbleOwn = "";
        render();
      };
    }

    // ---- 8 篇习作事件 ----
    overlay.querySelectorAll("[data-open-prompt]").forEach(btn => {
      btn.onclick = () => {
        window.AppSound.playClick();
        const pid = btn.getAttribute("data-open-prompt");
        const found = window.APP_DATA.writingPrompts.find(x => x.id === pid);
        if (found) {
          startPrompt(found);
          render();
        }
      };
    });

    const backCat = overlay.querySelector("#wr-back-catalog") || overlay.querySelector("#wr-back-catalog-2");
    if (backCat) {
      backCat.onclick = () => {
        window.AppSound.stopSpeech();
        window.AppSound.playClick();
        activePrompt = null;
        render();
      };
    }
    const backCat2 = overlay.querySelector("#wr-back-catalog-2");
    if (backCat2) {
      backCat2.onclick = () => {
        window.AppSound.stopSpeech();
        window.AppSound.playClick();
        activePrompt = null;
        render();
      };
    }

    overlay.querySelectorAll("[data-diary-weather]").forEach(btn => {
      btn.onclick = () => {
        window.AppSound.playClick();
        draftWeather = btn.getAttribute("data-diary-weather");
        render();
      };
    });

    overlay.querySelectorAll("[data-jump-step]").forEach(btn => {
      btn.onclick = () => {
        window.AppSound.playClick();
        activeStep = Number(btn.getAttribute("data-jump-step"));
        showModels = false;
        render();
      };
    });

    overlay.querySelectorAll("[data-listen-card]").forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const cIdx = Number(btn.getAttribute("data-listen-card"));
        const cardText = activePrompt.steps[activeStep].cards[cIdx];
        const res = window.AppSound.speakChinese(cardText);
        if (!res || !res.ok) window.AppUI.toast("当前浏览器暂不支持朗读");
      };
    });

    const toggleModels = overlay.querySelector("#wr-toggle-models");
    if (toggleModels) {
      toggleModels.onclick = () => {
        window.AppSound.playClick();
        showModels = !showModels;
        render();
      };
    }

    // 借开头：每段最多借 1 次（≤12 字），借完按钮置灰防重复追加；借来的字仍不计入原创字数
    overlay.querySelectorAll("[data-borrow-card]").forEach(btn => {
      btn.onclick = () => {
        if (borrowedStep[activeStep]) {
          window.AppUI.toast("这一段已经借过一次开头啦，接着用自己的话往下写吧！");
          return;
        }
        const cIdx = Number(btn.getAttribute("data-borrow-card"));
        const cardText = activePrompt.steps[activeStep].cards[cIdx];
        const opening = borrowOpening(cardText);
        borrowedStep[activeStep] = true;
        draftPickedCard[activeStep] = cIdx;
        draftParagraphs[activeStep] = (draftParagraphs[activeStep] || "") + opening;
        window.AppSound.playClick();
        window.AppUI.toast("开头借好啦，接下来用你自己的话往下写！");
        render();
        const ta2 = document.getElementById("wr-step-textarea");
        if (ta2) { ta2.focus(); ta2.setSelectionRange(ta2.value.length, ta2.value.length); }
      };
    });

    overlay.querySelectorAll("[data-add-word]").forEach(btn => {
      btn.onclick = () => {
        const w = btn.getAttribute("data-add-word");
        window.AppSound.playClick();
        draftParagraphs[activeStep] = (draftParagraphs[activeStep] || "") + w;
        draftEdited[activeStep] = true;
        render();
      };
    });

    const ta = overlay.querySelector("#wr-step-textarea");
    if (ta) {
      ta.oninput = () => {
        draftParagraphs[activeStep] = ta.value;
        draftEdited[activeStep] = ta.value.trim().length > 0;
        // 轻量实时刷新字数显示，避免整页重绘丢失焦点
        const refs = promptRefs(activePrompt);
        const segLen = countChars(ta.value);
        const segOwn = computeOwnChars(ta.value, refs);
        const segEl = overlay.querySelector(".wr-seg-count");
        if (segEl) segEl.textContent = `本段 ${segLen} 字`;
        const own = getOwnDraftChars();
        const valEl = overlay.querySelector("#wr-own-val");
        if (valEl) valEl.textContent = `${own} / ${OWN_GOAL} 字`;
        const fillEl = overlay.querySelector("#wr-own-fill");
        if (fillEl) fillEl.style.width = `${Math.min(100, Math.round((own / OWN_GOAL) * 100))}%`;
        const subEl = overlay.querySelector("#wr-meter-sub");
        if (subEl) subEl.textContent = `全文 ${getTotalDraftChars()} 字 · 和范文连续 6 个字一样的部分不算“自己写的”`;
        const noteEl = overlay.querySelector("#wr-own-note");
        if (noteEl) {
          const heavy = isCopyHeavy(segLen, segOwn);
          noteEl.classList.toggle("is-warn", heavy);
          noteEl.textContent = heavy
            ? "这一段和范文太像啦～换成你自己的经历、你自己的词，就能拿到星星！"
            : `这段里你自己写了 ${segOwn} 字`;
        }
      };
    }

    const prevBtn = overlay.querySelector("#wr-prev-step");
    if (prevBtn) {
      prevBtn.onclick = () => {
        window.AppSound.playClick();
        activeStep = Math.max(0, activeStep - 1);
        showModels = false;
        render();
      };
    }

    const nextBtn = overlay.querySelector("#wr-next-step");
    if (nextBtn) {
      nextBtn.onclick = () => {
        if (countChars(draftParagraphs[activeStep]) < 8) {
          window.AppUI.toast("这一段先写一两句（至少 8 个字），不会写可以点「句式小梯子」起个头！");
          return;
        }
        window.AppSound.playClick();
        activeStep = Math.min(3, activeStep + 1);
        showModels = false;
        render();
      };
    }

    const finishBtn = overlay.querySelector("#wr-finish-paper");
    if (finishBtn) {
      finishBtn.onclick = () => {
        const emptyIdx = draftParagraphs.findIndex(x => countChars(x) < 8);
        if (emptyIdx >= 0) {
          window.AppUI.toast(`第 ${emptyIdx + 1} 段还要再写一两句，我带你过去！`);
          activeStep = emptyIdx;
          render();
          return;
        }
        window.AppSound.playCelebrate();
        activeStep = 4;
        render();
      };
    }

    // ---- 宣纸稿纸成品事件 ----
    const backEdit = overlay.querySelector("#wr-back-edit");
    if (backEdit) {
      backEdit.onclick = () => {
        window.AppSound.stopSpeech();
        window.AppSound.playClick();
        activeStep = 3;
        render();
      };
    }

    const titleIn = overlay.querySelector("#wr-title-input");
    if (titleIn) {
      titleIn.oninput = () => {
        draftTitle = titleIn.value;
        const h2 = overlay.querySelector(".manuscript-title");
        if (h2) h2.textContent = draftTitle || activePrompt.defaultTitle;
      };
    }

    const readBtn = overlay.querySelector("#wr-btn-read");
    if (readBtn) {
      readBtn.onclick = () => {
        const queue = [draftTitle || activePrompt.defaultTitle, ...draftParagraphs.filter(Boolean)];
        const res = window.AppSound.speakChineseQueue
          ? window.AppSound.speakChineseQueue(queue)
          : window.AppSound.speakChinese(queue.join("。"));
        if (!res || !res.ok) window.AppUI.toast("自定义改写内容需系统语音，未改写段落支持直接播放");
        else if (res.slow) window.AppUI.toast("已切换为 0.72× 慢速朗读");
      };
    }

    const copyBtn = overlay.querySelector("#wr-btn-copy");
    if (copyBtn) {
      copyBtn.onclick = () => {
        const diaryHeader = activePrompt.isDiary ? getTodayDiaryLine(draftWeather) : "";
        copyText(formatPlainText(draftTitle || activePrompt.defaultTitle, diaryHeader, draftParagraphs));
      };
    }

    const saveBtn = overlay.querySelector("#wr-btn-save");
    if (saveBtn) {
      saveBtn.onclick = () => {
        const diaryHeader = activePrompt.isDiary ? getTodayDiaryLine(draftWeather) : "";
        const res = window.AppStore.saveEssay({
          id: savedEssayId,
          unit: activePrompt.unit,
          promptId: activePrompt.id,
          title: (draftTitle || activePrompt.defaultTitle).trim(),
          diaryHeader,
          paragraphs: draftParagraphs.slice(),
          charCount: getTotalDraftChars(),
          ownChars: getOwnDraftChars(),
          hasOriginal: hasAnyOriginalEdit()
        });
        savedEssayId = res.essay.id;
        window.AppSound.playStamp();
        render();
        if (res.isNew) {
          const gotStars = res.reward && typeof res.reward.grantedStars === "number" ? res.reward.grantedStars : 0;
          if (!res.reward) {
            window.AppUI.toast("已存进作文集。范文是用来学方法的，用自己的话多写几句，就能拿星星啦！");
          } else {
            openStickerRevealModal(
              gotStars > 0 ? "作文已收入作文集！" : res.earned > 0 ? "作文已收入作文集！（今日星星已攒满）" : "作文已收入作文集！",
              gotStars,
              res.reward.newSticker
            );
          }
        } else {
          window.AppUI.toast("作文修改已保存进作文集！");
        }
      };
    }

    // ---- 作文集事件 ----
    const gotoPrompts = overlay.querySelector("#wr-goto-prompts");
    if (gotoPrompts) {
      gotoPrompts.onclick = () => {
        window.AppSound.playClick();
        activeTab = "prompts";
        render();
      };
    }

    overlay.querySelectorAll("[data-view-essay]").forEach(card => {
      card.onclick = () => {
        window.AppSound.playClick();
        viewingEssayId = card.getAttribute("data-view-essay");
        render();
      };
    });

    const backGal = overlay.querySelector("#wr-back-gallery");
    if (backGal) {
      backGal.onclick = () => {
        window.AppSound.stopSpeech();
        window.AppSound.playClick();
        viewingEssayId = null;
        render();
      };
    }

    const delEssay = overlay.querySelector("#wr-del-essay");
    if (delEssay) {
      delEssay.onclick = () => {
        window.AppStore.deleteEssay(viewingEssayId);
        viewingEssayId = null;
        window.AppUI.toast("已从作文集中移除");
        render();
      };
    }

    const detailRead = overlay.querySelector("#wr-detail-read");
    if (detailRead) {
      detailRead.onclick = () => {
        const es = (window.AppStore.getState().essays || []).find(x => x.id === viewingEssayId);
        if (es) {
          const queue = [es.title, ...(es.paragraphs || []).filter(Boolean)];
          const res = window.AppSound.speakChineseQueue
            ? window.AppSound.speakChineseQueue(queue)
            : window.AppSound.speakChinese(queue.join("。"));
          if (!res || !res.ok) window.AppUI.toast("自定义改写内容需系统语音，未改写段落支持直接播放");
          else if (res.slow) window.AppUI.toast("已切换为 0.72× 慢速朗读");
        }
      };
    }

    const detailCopy = overlay.querySelector("#wr-detail-copy");
    if (detailCopy) {
      detailCopy.onclick = () => {
        const es = (window.AppStore.getState().essays || []).find(x => x.id === viewingEssayId);
        if (es) copyText(formatPlainText(es.title, es.diaryHeader, es.paragraphs || []));
      };
    }
  }

  return {
    open,
    close
  };
})();
