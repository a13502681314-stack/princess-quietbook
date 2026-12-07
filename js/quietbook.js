/* =========================================================
 * quietbook.js — 东方宣纸标本画册安静书（零拖拽自动陈列版）
 * ========================================================= */

window.AppQuietBook = (function () {
  let activeScene = "room";

  const TONE_MAP = {
    room:   { cls: "tone-room",   color: "妃色 · 萌宠小屋" },
    cafe:   { cls: "tone-cafe",   color: "暖宣 · 奶茶炸鸡铺" },
    garden: { cls: "tone-garden", color: "竹青 · 彩虹花园" },
    study:  { cls: "tone-study",  color: "天缥 · 星光书房" }
  };

  function escapeHtml(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function render(container, onGoHome) {
    const st = window.AppStore.getState();
    const scenes = window.APP_DATA.scenes;
    const sceneObj = scenes.find(s => s.id === activeScene) || scenes[0];
    const tone = TONE_MAP[sceneObj.id] || TONE_MAP.room;
    const sceneStickers = window.APP_DATA.stickers.filter(s => s.scene === activeScene);
    const sceneUnlocked = sceneStickers.filter(s => !!st.unlockedStickers[s.id]).length;
    const totalUnlocked = window.APP_DATA.stickers.filter(s => !!st.unlockedStickers[s.id]).length;

    container.innerHTML = `
      <section class="ed-section">
        <div class="section-head-row">
          <h1 class="ed-h1" style="font-size:24px;margin-bottom:0;">${escapeHtml(st.childName)}的贴纸收集册</h1>
          <span class="section-meta">已收集 ${totalUnlocked} / ${window.APP_DATA.stickers.length}</span>
        </div>

        <div class="scene-tabs">
          ${scenes.map(s => {
            const cnt = window.APP_DATA.stickers.filter(x => x.scene === s.id && st.unlockedStickers[x.id]).length;
            return `
              <button class="scene-tab ${s.id === activeScene ? "active" : ""}" data-scene="${s.id}">
                <span>${s.name}</span>
                <span style="font-size:10.5px;opacity:0.75;">${cnt}/7</span>
              </button>`;
          }).join("")}
        </div>

        <div class="quietbook-stage ${tone.cls}">
          ${window.KawaiiArt.quietbookSceneArt(sceneObj.id)}
          <div class="scene-decor-label">${tone.color} · ${sceneUnlocked}/7</div>
          ${sceneStickers.map(s => {
            const unlocked = !!st.unlockedStickers[s.id];
            return `
              <div class="placed-sticker ${unlocked ? "unlocked" : "ghost"}"
                   style="left:${s.slotX}%;top:${s.slotY}%;transform:translate(-50%,-50%) rotate(${s.slotRot || 0}deg);"
                   title="${unlocked ? s.name : "闯关解锁"}">
                ${s.svg}
              </div>`;
          }).join("")}
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:14px;">
          <div style="font-size:12.5px;color:var(--ink-soft);">闯关自动点亮新贴纸归位</div>
          <button class="btn btn-primary btn-sm" id="qb-go-study">去闯关赢贴纸 →</button>
        </div>
      </section>

      <section class="ed-section">
        <div class="section-head-row">
          <h2 class="ed-h2">本页贴纸图鉴</h2>
          <span class="section-meta">${sceneObj.name} ${sceneUnlocked}/7</span>
        </div>
        <div class="sticker-tray">
          ${sceneStickers.map(s => {
            const unlocked = !!st.unlockedStickers[s.id];
            return `
              <div class="tray-item ${unlocked ? "" : "locked"}">
                ${s.svg}
                <span>${unlocked ? s.name : "待解锁"}</span>
              </div>`;
          }).join("")}
        </div>
      </section>
    `;

    container.querySelectorAll("[data-scene]").forEach(btn => {
      btn.onclick = () => {
        window.AppSound.playClick();
        activeScene = btn.getAttribute("data-scene");
        render(container, onGoHome);
      };
    });

    const goBtn = container.querySelector("#qb-go-study");
    if (goBtn) {
      goBtn.onclick = () => {
        window.AppSound.playClick();
        if (onGoHome) onGoHome();
      };
    }
  }

  return { render };
})();
