/* =========================================================
 * quietbook.js — 魔法安静书自动陈列集邮册（零拖拽分心版）
 * 每次闯关解锁的新贴纸会自动贴进专属固定坑位，仅作翻页欣赏与集邮激励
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
      <div class="paper-card with-tape">
        <div class="section-title">
          <span>🎀 ${escapeHtml(st.childName)}的贴纸收集册</span>
          <span class="section-badge">总进度 ${totalUnlocked}/${window.APP_DATA.stickers.length}</span>
        </div>

        <div class="scene-tabs">
          ${scenes.map(s => {
            const cnt = window.APP_DATA.stickers.filter(x => x.scene === s.id && st.unlockedStickers[x.id]).length;
            return `
              <button class="scene-tab ${s.id === activeScene ? "active" : ""}" data-scene="${s.id}">
                <span style="font-size:18px;">${s.icon}</span>
                <span>${s.name}</span>
                <span style="font-size:10px;opacity:0.75;">${cnt}/7</span>
              </button>`;
          }).join("")}
        </div>

        <div class="quietbook-stage ${sceneObj.bgClass}">
          <div class="scene-decor-label">${sceneObj.icon} ${sceneObj.name} · 本页已点亮 ${sceneUnlocked}/7</div>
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

        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:12px;">
          <div style="font-size:12.5px;color:var(--text-muted);">
            每闯过 1 关，新贴纸会自动点亮并贴进对应书页哦 ✨
          </div>
          <button class="btn btn-peach btn-sm" id="qb-go-study">去闯关赢贴纸 →</button>
        </div>
      </div>

      <div class="paper-card">
        <div class="section-title">
          <span>📖 本页贴纸图鉴（${sceneObj.name} ${sceneUnlocked}/7）</span>
        </div>
        <div class="sticker-tray">
          ${sceneStickers.map(s => {
            const unlocked = !!st.unlockedStickers[s.id];
            return `
              <div class="tray-item ${unlocked ? "" : "locked"}">
                ${s.svg}
                <span>${unlocked ? s.name : "🔒 待解锁"}</span>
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
