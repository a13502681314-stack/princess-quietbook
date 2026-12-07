/* =========================================================
 * quietbook.js — 魔法安静书自动陈列集邮画廊（零拖拽分心版）
 * 每次闯关解锁的新贴纸自动点亮归位，仅作翻页欣赏与集邮激励
 * ========================================================= */

window.AppQuietBook = (function () {
  let activeScene = "room";

  function escapeHtml(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function render(container, onGoHome) {
    const st = window.AppStore.getState();
    const scenes = window.APP_DATA.scenes;
    const sceneObj = scenes.find(s => s.id === activeScene) || scenes[0];
    const sceneStickers = window.APP_DATA.stickers.filter(s => s.scene === activeScene);
    const sceneUnlocked = sceneStickers.filter(s => !!st.unlockedStickers[s.id]).length;
    const totalUnlocked = window.APP_DATA.stickers.filter(s => !!st.unlockedStickers[s.id]).length;

    container.innerHTML = `
      <div class="paper-card">
        <div class="section-title">
          <span>${escapeHtml(st.childName)}的贴纸收集册</span>
          <span class="section-badge">已收集 ${totalUnlocked} / ${window.APP_DATA.stickers.length}</span>
        </div>

        <div class="scene-tabs">
          ${scenes.map(s => {
            const cnt = window.APP_DATA.stickers.filter(x => x.scene === s.id && st.unlockedStickers[x.id]).length;
            return `
              <button class="scene-tab ${s.id === activeScene ? "active" : ""}" data-scene="${s.id}">
                <span>${s.name}</span>
                <span style="font-size:11px;opacity:0.78;">${cnt}/7</span>
              </button>`;
          }).join("")}
        </div>

        <div class="quietbook-stage">
          ${window.AppArtwork.quietbookBackdrop(sceneObj.id)}
          <div class="scene-decor-label">${sceneObj.name} · 已点亮 ${sceneUnlocked}/7</div>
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
          <div style="font-size:12.5px;font-weight:600;color:#CBD5E1;white-space:nowrap;">
            闯关自动点亮新贴纸归位
          </div>
          <button class="btn btn-primary btn-sm" id="qb-go-study">去闯关赢贴纸</button>
        </div>
      </div>

      <div class="paper-card">
        <div class="section-title">
          <span>本页贴纸图鉴（${sceneObj.name} ${sceneUnlocked}/7）</span>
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
      </div>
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
