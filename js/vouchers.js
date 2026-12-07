/* =========================================================
 * vouchers.js — 限时兑换券 + 爸爸 4 重防忘闭环（定制矢量门票版）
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
    if (diff <= 0) return "已超时（爸爸可延期或直接兑现）";
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    return `剩余 ${h}小时${String(m).padStart(2, "0")}分${String(s).padStart(2, "0")}秒`;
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
      `兑现完记得打开《${st.childName}的魔法安静书》输家长码盖章哦！`;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        window.AppUI.toast("已复制！直接粘贴发到微信「文件传输助手」就不怕忘啦");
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
      window.AppUI.toast("已复制！直接粘贴发到微信「文件传输助手」吧");
    } catch (e) {
      window.AppUI.toast("请手动长按截图保存这张兑现券");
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
      `DESCRIPTION:核销码 ${v.code}，${st.childName}靠自己学习攒星星换的限时奖励券，兑现完记得在网页里盖章！`,
      "BEGIN:VALARM",
      "TRIGGER:-PT30M",
      "ACTION:DISPLAY",
      `DESCRIPTION:别忘了给${st.childName}兑现「${v.title}」！`,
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
    window.AppUI.toast("日历提醒文件已生成！点开即可加入手机系统日历闹钟");
  }

  function openRedeemDialog(v, onUpdated) {
    const st = window.AppStore.getState();
    window.AppUI.openModal(`
      <h3 style="margin:0 0 8px;">爸爸核销盖章</h3>
      <p style="font-size:13.5px;color:var(--ink-muted);margin:0 0 12px;">
        确认已经给${escHtml(st.childName)}兑现 <strong>${escHtml(v.title)}</strong>（核销码 <code>${v.code}</code>）了吗？
      </p>
      <div class="form-group">
        <label class="form-label">输入 4 位家长码（默认 1234）</label>
        <input class="form-input" id="pin-redeem-input" type="password" inputmode="numeric" maxlength="6" placeholder="请输入家长码" />
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <button class="btn btn-soft" id="btn-cancel-redeem">取消</button>
        <button class="btn btn-primary" id="btn-confirm-redeem">确认盖章 ✓</button>
      </div>
      <div style="margin-top:10px;text-align:center;">
        <button class="btn btn-soft btn-sm" id="btn-extend-24">今天太忙？延期 24 小时</button>
      </div>
    `, (modalEl) => {
      modalEl.querySelector("#btn-cancel-redeem").onclick = window.AppUI.closeModal;
      modalEl.querySelector("#btn-confirm-redeem").onclick = () => {
        const val = modalEl.querySelector("#pin-redeem-input").value.trim();
        if (val !== st.parentPin) {
          window.AppSound.playWrong();
          window.AppUI.toast("家长码不正确哦（默认 1234）");
          return;
        }
        window.AppStore.redeemVoucher(v.uid);
        window.AppSound.playStamp();
        window.AppUI.closeModal();
        window.AppUI.toast("啪！金色「爸爸已兑现」印章盖好啦！");
        onUpdated && onUpdated();
      };
      modalEl.querySelector("#btn-extend-24").onclick = () => {
        const val = modalEl.querySelector("#pin-redeem-input").value.trim();
        if (val !== st.parentPin) {
          window.AppSound.playWrong();
          window.AppUI.toast("先输入家长码（默认 1234）再延期哦");
          return;
        }
        window.AppStore.extendVoucher(v.uid, 24);
        window.AppSound.playClick();
        window.AppUI.closeModal();
        window.AppUI.toast("已延长 24 小时有效期！");
        onUpdated && onUpdated();
      };
    });
  }

  function showClaimedPopup(v, onUpdated) {
    window.AppUI.openModal(`
      <div style="text-align:center;">
        <div class="ticket-icon" style="width:68px;height:68px;margin:0 auto 10px;">${window.AppIcons.voucherArt(v.icon)}</div>
        <h3 style="margin:6px 0;">兑换成功！快拿给爸爸看</h3>
        <div style="background:var(--gold-soft);border:2px dashed var(--gold);border-radius:16px;padding:12px;margin:10px 0;">
          <div style="font-size:17px;font-weight:900;color:var(--ink);">${escHtml(v.title)}</div>
          <div style="font-size:12.5px;color:var(--gold-ink);margin-top:4px;">核销码：<strong>${v.code}</strong> · 限时至 ${formatDateTime(v.expireAt)}</div>
        </div>
        <p style="font-size:12.5px;color:var(--ink-muted);margin:0 0 12px;">
          怕爸爸忙忘掉？点下面两个防忘按钮提醒爸爸
        </p>
        <div style="display:flex;flex-direction:column;gap:8px;">
          <button class="btn btn-gold btn-block" id="pop-copy-wx">一键复制发给爸爸微信</button>
          <button class="btn btn-english btn-block" id="pop-add-ics">加入手机日历闹钟提醒</button>
          <button class="btn btn-soft btn-block" id="pop-close">好的，收进我的券包</button>
        </div>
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
      <section class="flat-section">
        <div class="section-title">
          <span>${escHtml(st.childName)}的限时兑换券</span>
          <span class="section-badge" style="background:rgba(255,209,102,0.22);color:#FFE699;border-color:rgba(255,209,102,0.62);">当前 ${st.stars} 颗星</span>
        </div>
        <div style="font-size:12.5px;color:#CBD5E1;margin-bottom:12px;">
          攒星星换实体奖励，兑换后自动倒计时提醒爸爸！可在「爸爸看板」自定义新增券。
        </div>

        ${st.voucherTemplates.map(tpl => {
          const canBuy = st.stars >= tpl.cost;
          return `
            <div class="ticket-card glass-tilt">
              <div class="ticket-foil"></div>
              <div class="ticket-head">
                <div class="ticket-icon">${window.AppIcons.voucherArt(tpl.icon)}</div>
                <div style="flex:1;min-width:0;">
                  <div class="ticket-title">${escHtml(tpl.title)}</div>
                  <div class="ticket-sub">${escHtml(tpl.subtitle || "")}</div>
                </div>
              </div>
              <div class="ticket-divider"></div>
              <div class="ticket-meta">
                <span>需要 <strong>${tpl.cost} 颗星</strong> · 限时 ${tpl.expireHours || 24} 小时</span>
                <button class="btn ${canBuy ? "btn-luminous btn-primary" : "btn-soft"} btn-sm" data-claim="${tpl.id}">
                  ${canBuy ? "立即兑换" : `还差 ${tpl.cost - st.stars} 星`}
                </button>
              </div>
            </div>`;
        }).join("")}
      </section>

      <section class="flat-section">
        <div class="section-title">
          <span>待爸爸兑现（${pending.length} 张）</span>
        </div>
        ${pending.length === 0 ? `<div class="paper-card" style="font-size:13px;color:#CBD5E1;text-align:center;padding:18px 14px;">暂时没有待兑现的券，快去闯关攒星星换奶茶吧</div>` : ""}
        ${pending.map(v => `
          <div class="ticket-card pending-ticket glass-tilt">
            <div class="ticket-foil"></div>
            <div class="ticket-head">
              <div class="ticket-icon" style="background:#FFFBEB;border-color:#FFD166;">${window.AppIcons.voucherArt(v.icon)}</div>
              <div style="flex:1;min-width:0;">
                <div class="ticket-title">${escHtml(v.title)}</div>
                <div class="ticket-sub">核销码：<strong>${v.code}</strong> · 领取于 ${formatDateTime(v.claimedAt)}</div>
              </div>
            </div>
            <div class="ticket-divider"></div>
            <div class="ticket-meta">
              <span class="countdown-pill" data-countdown="${v.expireAt}">${formatCountdown(v.expireAt)}</span>
              <button class="btn btn-gold btn-sm" data-redeem="${v.uid}">爸爸核销盖章</button>
            </div>
            <div class="ticket-actions">
              <button class="btn btn-soft btn-sm" data-copy-wx="${v.uid}">复制发微信</button>
              <button class="btn btn-soft btn-sm" data-add-ics="${v.uid}">加日历闹钟</button>
            </div>
          </div>
        `).join("")}
      </section>

      ${redeemed.length > 0 ? `
        <section class="flat-section">
          <div class="section-title">
            <span>荣誉兑现册（已兑现 ${redeemed.length} 张）</span>
          </div>
          ${redeemed.map(v => `
            <div class="ticket-card redeemed">
              <div class="stamp-seal">
                <span>爸爸已兑现</span>
                <span style="font-size:16px;">✓</span>
              </div>
              <div class="ticket-head">
                <div class="ticket-icon" style="background:var(--canvas);border-color:var(--english-border);">${window.AppIcons.voucherArt(v.icon)}</div>
                <div style="flex:1;padding-right:64px;min-width:0;">
                  <div class="ticket-title">${escHtml(v.title)}</div>
                  <div class="ticket-sub">核销码：${v.code} · 兑现于 ${formatDateTime(v.redeemedAt)}</div>
                </div>
              </div>
            </div>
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
