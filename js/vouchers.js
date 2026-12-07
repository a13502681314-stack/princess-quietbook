/* =========================================================
 * vouchers.js — 美术馆活版印刷票根限时兑换券 + 爸爸4重防忘闭环
 * ========================================================= */

window.AppVouchers = (function () {
  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatCountdown(expireAt) {
    const diff = expireAt - Date.now();
    if (diff <= 0) return "已超时（爸爸可延期或兑现）";
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    return `剩余 ${h}时${String(m).padStart(2, "0")}分${String(s).padStart(2, "0")}秒`;
  }

  function formatDateTime(ts) {
    const d = new Date(ts);
    const mo = String(d.getMonth() + 1).padStart(2, "0");
    const da = String(d.getDate()).padStart(2, "0");
    const h = String(d.getHours()).padStart(2, "0");
    const m = String(d.getMinutes()).padStart(2, "0");
    return `${mo}-${da} ${h}:${m}`;
  }

  function copyWechatReminder(v) {
    const st = window.AppStore.getState();
    const text =
      `【爸爸别忘啦！${st.childName}的限时兑换券】\n` +
      `奖励：${v.title}\n` +
      `核销码：${v.code}\n` +
      `截止时间：${formatDateTime(v.expireAt)}\n` +
      `兑现完记得打开《${st.childName}的安静书》输家长码盖章！`;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        window.AppUI.toast("已复制，直接粘贴发到微信「文件传输助手」置顶防忘");
      }).catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      window.AppUI.toast("已复制，直接粘贴发到微信「文件传输助手」");
    } catch (e) {
      window.AppUI.toast("请截图保存这张兑换票根");
    }
    ta.remove();
  }

  function downloadIcsReminder(v) {
    const st = window.AppStore.getState();
    const pad = n => String(n).padStart(2, "0");
    const toIcsUtc = ts => {
      const d = new Date(ts);
      return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;
    };
    const startTs = Math.max(Date.now() + 3600000, v.expireAt - 2 * 3600000);
    const endTs = Math.max(startTs + 1800000, v.expireAt);
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//PrincessQuietBook//VoucherReminder//CN",
      "BEGIN:VEVENT",
      `UID:${v.uid}@quietbook.local`,
      `DTSTAMP:${toIcsUtc(Date.now())}`,
      `DTSTART:${toIcsUtc(startTs)}`,
      `DTEND:${toIcsUtc(endTs)}`,
      `SUMMARY:【兑现奖励】给${st.childName}兑现：${v.title}`,
      `DESCRIPTION:核销码 ${v.code}，${st.childName}靠学习攒星兑换的限时奖励券，兑现完记得在网页里盖章。`,
      "BEGIN:VALARM",
      "TRIGGER:-PT30M",
      "ACTION:DISPLAY",
      `DESCRIPTION:别忘了给${st.childName}兑现「${v.title}」`,
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `兑现提醒_${v.code}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    window.AppUI.toast("日历闹钟文件已生成，点开即可加入手机日历");
  }

  function openRedeemDialog(v, onUpdated) {
    const st = window.AppStore.getState();
    window.AppUI.openModal(`
      <h3 style="margin:0 0 8px;font-family:var(--font-title);">爸爸核销盖章</h3>
      <p style="font-size:13.5px;color:var(--ink-soft);margin:0 0 12px;">
        确认已经给${escHtml(st.childName)}兑现 <strong>${escHtml(v.title)}</strong>（核销码 <code>${v.code}</code>）了吗？
      </p>
      <div class="form-group">
        <label class="form-label">输入 4 位家长码（默认 1234）</label>
        <input class="form-input" id="pin-redeem-input" type="password" inputmode="numeric" maxlength="6" placeholder="请输入家长码" />
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <button class="btn btn-soft" id="btn-cancel-redeem">取消</button>
        <button class="btn btn-primary" id="btn-confirm-redeem">确认盖章</button>
      </div>
      <div style="margin-top:10px;">
        <button class="btn btn-soft btn-sm btn-block" id="btn-extend-24">今天太忙？延期 24 小时</button>
      </div>
    `, (modalEl) => {
      modalEl.querySelector("#btn-cancel-redeem").onclick = window.AppUI.closeModal;
      modalEl.querySelector("#btn-confirm-redeem").onclick = () => {
        const val = modalEl.querySelector("#pin-redeem-input").value.trim();
        if (val !== st.parentPin) {
          window.AppSound.playWrong();
          window.AppUI.toast("家长码不正确（默认 1234）");
          return;
        }
        window.AppStore.redeemVoucher(v.uid);
        window.AppSound.playStamp();
        window.AppUI.closeModal();
        window.AppUI.toast("朱砂印「爸爸已兑现」已盖章");
        onUpdated && onUpdated();
      };
      modalEl.querySelector("#btn-extend-24").onclick = () => {
        const val = modalEl.querySelector("#pin-redeem-input").value.trim();
        if (val !== st.parentPin) {
          window.AppSound.playWrong();
          window.AppUI.toast("先输入家长码再延期");
          return;
        }
        window.AppStore.extendVoucher(v.uid, 24);
        window.AppSound.playClick();
        window.AppUI.closeModal();
        window.AppUI.toast("已延长 24 小时有效期");
        onUpdated && onUpdated();
      };
    });
  }

  function showClaimedPopup(v, onUpdated) {
    window.AppUI.openModal(`
      <p class="eyebrow">PASS ISSUED · ${v.code}</p>
      <h3 style="margin:0 0 8px;font-family:var(--font-title);font-size:20px;">兑换成功，请拿给爸爸</h3>
      <div style="background:var(--warm-paper);border:1px solid var(--ink);padding:12px;margin:10px 0;">
        <div style="font-family:var(--font-title);font-size:17px;font-weight:900;">${escHtml(v.title)}</div>
        <div style="font-size:12px;color:var(--ink-soft);margin-top:4px;">核销码 ${v.code} · 限时至 ${formatDateTime(v.expireAt)}</div>
      </div>
      <p style="font-size:12.5px;color:var(--muted);margin:0 0 12px;">
        担心爸爸太忙忘记？点下方按钮一键防忘提醒：
      </p>
      <div style="display:flex;flex-direction:column;gap:8px;">
        <button class="btn btn-gold btn-block" id="pop-copy-wx">一键复制发给爸爸微信</button>
        <button class="btn btn-primary btn-block" id="pop-add-ics">加入手机日历闹钟</button>
        <button class="btn btn-soft btn-block" id="pop-close">收进我的票夹</button>
      </div>
    `, (modalEl) => {
      modalEl.querySelector("#pop-copy-wx").onclick = () => copyWechatReminder(v);
      modalEl.querySelector("#pop-add-ics").onclick = () => downloadIcsReminder(v);
      modalEl.querySelector("#pop-close").onclick = () => {
        window.AppUI.closeModal();
        onUpdated && onUpdated();
      };
    });
  }

  function render(container, onGlobalRefresh) {
    const st = window.AppStore.getState();
    const pending = st.claimedVouchers.filter(v => v.status === "pending");
    const redeemed = st.claimedVouchers.filter(v => v.status === "redeemed");

    container.innerHTML = `
      <section class="ed-section">
        <div class="section-head-row">
          <h1 class="ed-h1" style="font-size:24px;margin-bottom:0;">${escHtml(st.childName)}的限时兑换券</h1>
          <span class="section-meta">当前 ${st.stars} ★</span>
        </div>
        <p class="ed-lead" style="margin-bottom:14px;">攒星兑换实体奖励，领取后自动倒计时提醒爸爸；可在「爸爸看板」自定义新增券。</p>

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
                  <span>限时有效 ${tpl.expireHours || 24} 小时</span>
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
          <h2 class="ed-h2">待爸爸兑现</h2>
          <span class="section-meta">${pending.length} 张</span>
        </div>
        ${pending.length === 0 ? `<div class="paper-card" style="margin:0;text-align:center;font-size:13px;color:var(--muted);">暂无待兑现的券，先去闯关攒星星换奶茶吧。</div>` : ""}
        ${pending.map(v => `
          <article class="ticket-card pending-ticket craft-tilt foil-shimmer">
            <div class="ticket-spine spine-pending"></div>
            <div class="ticket-inner">
              <div class="ticket-left-group" style="margin-bottom:4px;">
                <div class="ticket-art-box">${window.KawaiiArt.voucherIllustration(v.icon)}</div>
                <div style="min-width:0;">
                  <div class="ticket-eyebrow">核销码 ${v.code} · ${formatDateTime(v.claimedAt)}</div>
                  <div class="ticket-title">${escHtml(v.title)}</div>
                </div>
              </div>
              <div class="ticket-divider"></div>
              <div class="ticket-meta">
                <span class="countdown-pill" data-countdown="${v.expireAt}">${formatCountdown(v.expireAt)}</span>
                <button class="btn btn-primary btn-sm" data-redeem="${v.uid}">核销盖章</button>
              </div>
              <div class="ticket-actions">
                <button class="btn btn-soft btn-sm" data-copy-wx="${v.uid}">复制发微信</button>
                <button class="btn btn-soft btn-sm" data-add-ics="${v.uid}">加日历闹钟</button>
              </div>
            </div>
          </article>
        `).join("")}
      </section>

      ${redeemed.length > 0 ? `
        <section class="ed-section">
          <div class="section-head-row">
            <div>
              <p class="eyebrow">ARCHIVE · REDEEMED</p>
              <h2 class="ed-h2">荣誉兑现册</h2>
            </div>
            <span class="section-meta">${redeemed.length} 张</span>
          </div>
          ${redeemed.map(v => `
            <article class="ticket-card redeemed">
              <div class="ticket-spine spine-done"></div>
              <div class="ticket-inner" style="padding-right:92px;">
                <div class="stamp-seal">爸爸已兑现</div>
                <div class="ticket-eyebrow">CODE ${v.code} · 兑现于 ${formatDateTime(v.redeemedAt)}</div>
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

    container.querySelectorAll("[data-copy-wx]").forEach(btn => {
      btn.onclick = () => {
        const v = st.claimedVouchers.find(x => x.uid === btn.getAttribute("data-copy-wx"));
        if (v) copyWechatReminder(v);
      };
    });
    container.querySelectorAll("[data-add-ics]").forEach(btn => {
      btn.onclick = () => {
        const v = st.claimedVouchers.find(x => x.uid === btn.getAttribute("data-add-ics"));
        if (v) downloadIcsReminder(v);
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
    formatCountdown,
    openRedeemDialog
  };
})();
