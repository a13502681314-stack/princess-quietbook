/* =========================================================
 * vouchers.js — 宣纸票根长期有效兑换券（无倒计时、无催促，随时核销）
 * ========================================================= */

window.AppVouchers = (function () {
  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatDateTime(ts) {
    const d = new Date(ts);
    const mo = String(d.getMonth() + 1).padStart(2, "0");
    const da = String(d.getDate()).padStart(2, "0");
    const h = String(d.getHours()).padStart(2, "0");
    const m = String(d.getMinutes()).padStart(2, "0");
    return `${mo}-${da} ${h}:${m}`;
  }

  function openRedeemDialog(v, onUpdated) {
    const st = window.AppStore.getState();
    if (!st.parentPin) {
      window.AppUI.openModal(`
        <h3 style="margin:0 0 8px;font-family:var(--font-title);">请先设置家长码</h3>
        <p style="font-size:13.5px;color:var(--ink-soft);margin:0 0 14px;line-height:1.55;">
          还没有设置爸爸核销密码。请爸爸先前往「爸爸看板」设置一个 4~6 位数字家长码，再回来盖章兑现。
        </p>
        <div style="display:grid;grid-template-columns:1fr 1.3fr;gap:8px;">
          <button class="btn btn-soft" id="btn-needpin-cancel">稍后再说</button>
          <button class="btn btn-primary" id="btn-needpin-go">去爸爸看板设置 →</button>
        </div>
      `, (modalEl) => {
        modalEl.querySelector("#btn-needpin-cancel").onclick = window.AppUI.closeModal;
        modalEl.querySelector("#btn-needpin-go").onclick = () => {
          window.AppUI.closeModal();
          if (window.AppUI.switchTab) window.AppUI.switchTab("parent");
        };
      });
      return;
    }
    window.AppUI.openModal(`
      <h3 style="margin:0 0 8px;font-family:var(--font-title);">爸爸核销盖章</h3>
      <p style="font-size:13.5px;color:var(--ink-soft);margin:0 0 12px;">
        确认已经给${escHtml(st.childName)}兑现 <strong>${escHtml(v.title)}</strong>（编号 <code>${v.code}</code>）了吗？
      </p>
      <div class="form-group">
        <label class="form-label">请爸爸输入家长码</label>
        <input class="form-input" id="pin-redeem-input" type="password" inputmode="numeric" maxlength="6" autocomplete="off" />
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <button class="btn btn-soft" id="btn-cancel-redeem">取消</button>
        <button class="btn btn-primary" id="btn-confirm-redeem">确认盖章</button>
      </div>
    `, (modalEl) => {
      modalEl.querySelector("#btn-cancel-redeem").onclick = window.AppUI.closeModal;
      modalEl.querySelector("#btn-confirm-redeem").onclick = () => {
        const val = modalEl.querySelector("#pin-redeem-input").value.trim();
        if (val !== st.parentPin) {
          window.AppSound.playWrong();
          window.AppUI.toast("家长码不正确");
          return;
        }
        window.AppStore.redeemVoucher(v.uid);
        window.AppSound.playStamp();
        window.AppUI.closeModal();
        window.AppUI.toast("朱砂印「爸爸已兑现」已盖章");
        onUpdated && onUpdated();
      };
    });
  }

  function showClaimedPopup(v, onUpdated) {
    window.AppUI.openModal(`
      <p class="eyebrow">PASS ISSUED · ${v.code}</p>
      <h3 style="margin:0 0 8px;font-family:var(--font-title);font-size:20px;">兑换成功，已存进我的票夹</h3>
      <div style="background:var(--warm-paper);border:1px solid var(--ink);padding:12px;margin:10px 0;">
        <div style="font-family:var(--font-title);font-size:17px;font-weight:900;">${escHtml(v.title)}</div>
        <div style="font-size:12.5px;color:var(--ink-soft);margin-top:4px;">编号 ${v.code} · 长期有效，随时找爸爸核销</div>
      </div>
      <p style="font-size:12.5px;color:var(--muted);margin:0 0 12px;">
        不限使用时间，想兑现时随时打开票夹找爸爸输家长码盖章即可。
      </p>
      <button class="btn btn-primary btn-block" id="pop-close">收好啦</button>
    `, (modalEl) => {
      modalEl.querySelector("#pop-close").onclick = () => {
        window.AppUI.closeModal();
        onUpdated && onUpdated();
      };
    });
  }

  function render(container, onGlobalRefresh) {
    const st = window.AppStore.getState();
    const quota = window.AppStore.getDailyStarQuota ? window.AppStore.getDailyStarQuota() : { earned: 0, cap: 18 };
    const pending = st.claimedVouchers.filter(v => v.status === "pending");
    const redeemed = st.claimedVouchers.filter(v => v.status === "redeemed");

    container.innerHTML = `
      <section class="ed-section" style="margin-top:6px;">
        <div class="section-head-row">
          <h2 class="ed-h2">${escHtml(st.childName)}的奖励兑换券</h2>
          <span class="section-meta">余额 ${st.stars} ★ · 今日 ${quota.earned}/${quota.cap}</span>
        </div>
        <p class="ed-lead" style="margin-bottom:14px;">攒够星星即可兑换，不限时不过期，想用的时候随时找爸爸核销。</p>

        ${st.voucherTemplates.map((tpl, idx) => {
          const canBuy = st.stars >= tpl.cost;
          const colorTags = ["妃色 · 饮品券", "鹅黄 · 美食券", "天缥 · 藏品券"];
          return `
            <article class="ticket-card craft-tilt foil-shimmer">
              <div class="ticket-spine spine-${idx % 3}"></div>
              <div class="ticket-inner">
                <div class="ticket-head">
                  <div class="ticket-left-group">
                    <div class="ticket-art-box">${window.KawaiiArt.voucherIllustration(tpl.icon)}</div>
                    <div style="min-width:0;">
                      <div class="ticket-eyebrow">${colorTags[idx % 3]}</div>
                      <div class="ticket-title">${escHtml(tpl.title)}</div>
                      <div class="ticket-sub">${escHtml(tpl.subtitle || "")}</div>
                    </div>
                  </div>
                  <div class="ticket-cost-col">
                    <div class="ticket-cost-num">${tpl.cost}</div>
                    <div class="ticket-cost-unit">颗星星</div>
                  </div>
                </div>
                <div class="ticket-divider"></div>
                <div class="ticket-meta">
                  <span>长期有效 · 随时核销</span>
                  <button class="btn ${canBuy ? "btn-primary" : "btn-soft"} btn-sm" data-claim="${tpl.id}">
                    ${canBuy ? "立即兑换 →" : `还差 ${tpl.cost - st.stars} 星`}
                  </button>
                </div>
              </div>
            </article>`;
        }).join("")}
      </section>

      <section class="ed-section">
        <div class="section-head-row">
          <h2 class="ed-h2">我的兑换票夹</h2>
          <span class="section-meta">${pending.length} 张待核销</span>
        </div>
        ${pending.length === 0 ? `<div class="paper-card" style="margin:0;text-align:center;font-size:13px;color:var(--muted);">票夹空空的，认真闯关攒星星来挑奖励吧。</div>` : ""}
        ${pending.map(v => `
          <article class="ticket-card pending-ticket craft-tilt">
            <div class="ticket-spine spine-pending"></div>
            <div class="ticket-inner">
              <div class="ticket-left-group" style="margin-bottom:4px;">
                <div class="ticket-art-box">${window.KawaiiArt.voucherIllustration(v.icon)}</div>
                <div style="min-width:0;">
                  <div class="ticket-eyebrow">编号 ${v.code} · 兑换于 ${formatDateTime(v.claimedAt)}</div>
                  <div class="ticket-title">${escHtml(v.title)}</div>
                </div>
              </div>
              <div class="ticket-divider"></div>
              <div class="ticket-meta">
                <span style="font-size:12.5px;font-weight:700;color:var(--muted);">长期有效 · 随时可用</span>
                <button class="btn btn-primary btn-sm" data-redeem="${v.uid}">爸爸核销盖章</button>
              </div>
            </div>
          </article>
        `).join("")}
      </section>

      ${redeemed.length > 0 ? `
        <section class="ed-section">
          <div class="section-head-row">
            <h2 class="ed-h2">已兑现纪念册</h2>
            <span class="section-meta">${redeemed.length} 张</span>
          </div>
          ${redeemed.map(v => `
            <article class="ticket-card redeemed">
              <div class="ticket-spine spine-done"></div>
              <div class="ticket-inner" style="padding-right:92px;">
                <div class="stamp-seal">爸爸已兑现</div>
                <div class="ticket-eyebrow">编号 ${v.code} · 兑现于 ${formatDateTime(v.redeemedAt)}</div>
                <div class="ticket-title">${escHtml(v.title)}</div>
              </div>
            </article>
          `).join("")}
        </section>` : ""}
    `;

    container.querySelectorAll("[data-claim]").forEach(btn => {
      btn.onclick = () => {
        const res = window.AppStore.claimVoucher(btn.getAttribute("data-claim"));
        if (!res.ok) {
          window.AppSound.playWrong();
          window.AppUI.toast(res.msg);
          return;
        }
        window.AppSound.playCelebrate();
        render(container, onGlobalRefresh);
        onGlobalRefresh && onGlobalRefresh();
        showClaimedPopup(res.voucher, () => {
          render(container, onGlobalRefresh);
          onGlobalRefresh && onGlobalRefresh();
        });
      };
    });

    container.querySelectorAll("[data-redeem]").forEach(btn => {
      btn.onclick = () => {
        const v = st.claimedVouchers.find(x => x.uid === btn.getAttribute("data-redeem"));
        if (v) {
          openRedeemDialog(v, () => {
            render(container, onGlobalRefresh);
            onGlobalRefresh && onGlobalRefresh();
          });
        }
      };
    });
  }

  return {
    render,
    openRedeemDialog
  };
})();
