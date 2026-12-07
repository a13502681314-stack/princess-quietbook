/* =========================================================
 * app.js — 主应用路由、今日30分钟能量花瓣、爸爸1分钟看板与通用弹窗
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
  let parentUnlocked = false;
  let countdownTimer = null;

  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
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
            <span style="font-size:20px;">🔔</span>
            <div>
              <div>爸爸待兑现 (${pending.length}张)：${first.icon} ${escHtml(first.title)}</div>
              <div style="font-size:11.5px;font-weight:700;opacity:0.88;" data-countdown="${first.expireAt}">${window.AppVouchers.formatCountdown(first.expireAt)}</div>
            </div>
          </div>
          <span class="alert-cta">去兑现</span>
        </div>
      `;
      alertHost.querySelector("#top-pending-banner").onclick = () => switchTab("vouchers");
    } else {
      alertHost.innerHTML = "";
    }

    document.getElementById("hdr-title").textContent = `${st.childName}的魔法安静书`;
    document.getElementById("hdr-sub").textContent = `30天提分计划 · 第 ${window.AppStore.getDayNumber()} 天 · 连续打卡 ${st.streakDays} 天`;
    document.getElementById("hdr-stars").textContent = st.stars;
    document.getElementById("btn-sound-toggle").textContent = st.soundOn ? "🔊" : "🔇";

    const vBadge = document.getElementById("nav-voucher-dot");
    if (pending.length > 0) {
      vBadge.style.display = "flex";
      vBadge.textContent = pending.length;
    } else {
      vBadge.style.display = "none";
    }
  }

  function renderHome(container) {
    const st = window.AppStore.getState();
    const log = window.AppStore.getTodayLog();
    const week = window.AppStore.getCurrentPlanWeek();
    const donePetals = Math.min(2, log.math) + Math.min(2, log.english) + Math.min(2, log.chinese);

    // 统计乘法表红灯数与掌握数
    const mulKeys = Object.keys(st.mulMatrix);
    const mulGreen = mulKeys.filter(k => st.mulMatrix[k].status === "green").length;
    const mulRed = mulKeys.filter(k => st.mulMatrix[k].status === "red").length;

    // 统计英语掌握数
    const engGreen = Object.keys(st.engMastery).filter(k => st.engMastery[k].status === "green").length;

    container.innerHTML = `
      <div class="paper-card with-tape">
        <div class="section-title">
          <span>🌸 今日 30 分钟能量花瓣</span>
          <span class="section-badge">${donePetals} / 6 朵${log.completedBonus ? " · 已满星🎉" : ""}</span>
        </div>
        <div style="font-size:12.5px;color:var(--text-muted);">
          每闯 1 关（约 3~4 分钟）拆 1 张安静书盲盒贴纸，点亮全部 6 朵额外奖 <strong>+5 ⭐</strong>（当天就能换小奶茶 🧋）
        </div>
        <div class="petals-grid">
          <div class="petal-slot">
            <div class="slot-name" style="color:var(--amber-dark);white-space:nowrap;">🧮 数学 2关</div>
            <div class="petal-dots">
              <span class="petal-dot ${log.math >= 1 ? "lit" : ""}">🌼</span>
              <span class="petal-dot ${log.math >= 2 ? "lit" : ""}">🌼</span>
            </div>
          </div>
          <div class="petal-slot">
            <div class="slot-name" style="color:var(--mint-dark);white-space:nowrap;">🎧 英语 2关</div>
            <div class="petal-dots">
              <span class="petal-dot ${log.english >= 1 ? "lit" : ""}">🍀</span>
              <span class="petal-dot ${log.english >= 2 ? "lit" : ""}">🍀</span>
            </div>
          </div>
          <div class="petal-slot">
            <div class="slot-name" style="color:var(--indigo-dark);white-space:nowrap;">📜 语文 2关</div>
            <div class="petal-dots">
              <span class="petal-dot ${log.chinese >= 1 ? "lit" : ""}">🌸</span>
              <span class="petal-dot ${log.chinese >= 2 ? "lit" : ""}">🌸</span>
            </div>
          </div>
        </div>
        <div class="plan-strip">
          <strong>${escHtml(week.title)}</strong>：${escHtml(week.focus)}
        </div>
      </div>

      <div class="subject-list">
        <!-- 数学 -->
        <div class="subject-card theme-math">
          <div class="subject-head">
            <div class="subject-info">
              <div class="subject-icon">🧮</div>
              <div>
                <div class="subject-name">数学 · 甜品收银台</div>
                <div class="subject-desc">乘法表已绿灯 ${mulGreen}/36${mulRed ? ` · 🔴待攻克 ${mulRed}句` : ""}</div>
              </div>
            </div>
            <button class="btn btn-soft btn-sm" id="btn-open-heatmap">彩虹表</button>
          </div>
          <div class="mode-btn-row">
            <button class="btn btn-amber" data-start-game="math_mul">⚡ 九九乘法爆破</button>
            <button class="btn btn-amber" data-start-game="math_vertical" data-kind="mix">🔢 竖式分步亮灯</button>
          </div>
          <div class="mode-btn-row three-col">
            <button class="btn btn-soft btn-sm" data-start-game="math_vertical" data-kind="add">➕ 加法竖式</button>
            <button class="btn btn-soft btn-sm" data-start-game="math_vertical" data-kind="sub">➖ 减法竖式</button>
            <button class="btn btn-soft btn-sm" data-start-game="math_sync">📐 混合+小数</button>
          </div>
        </div>

        <!-- 英语 -->
        <div class="subject-card theme-eng">
          <div class="subject-head">
            <div class="subject-info">
              <div class="subject-icon">🎧</div>
              <div>
                <div class="subject-name">英语 · 听音寻宝</div>
                <div class="subject-desc">2024新版PEP · 88词已点亮 ${engGreen} 个</div>
              </div>
            </div>
            <button class="btn btn-soft btn-sm" id="btn-open-wordcards" style="white-space:nowrap;">点读词卡</button>
          </div>
          <div class="mode-btn-row">
            <button class="btn btn-mint" data-start-game="eng_listen">🔊 听音认图闯关</button>
            <button class="btn btn-mint" data-start-game="eng_spell">🧩 字母积木拼词</button>
          </div>
          <button class="btn btn-soft btn-sm btn-block" data-start-game="eng_dialogue">💬 课本情景对话配对（Unit 1-6）</button>
        </div>

        <!-- 语文 -->
        <div class="subject-card theme-cn">
          <div class="subject-head">
            <div class="subject-info">
              <div class="subject-icon">📜</div>
              <div>
                <div class="subject-name">语文 · 魔法诗签（2024统编）</div>
                <div class="subject-desc">8单元写字表易错字 + 必背古诗 + 多音字</div>
              </div>
            </div>
          </div>
          <div class="mode-btn-row">
            <button class="btn btn-indigo" data-start-game="cn_vocab">✍️ 看拼音选对字</button>
            <button class="btn btn-indigo" data-start-game="cn_poem">📜 古诗名句接龙</button>
          </div>
          <button class="btn btn-soft btn-sm btn-block" data-start-game="cn_poly">🔤 三上蓝字多音字大挑战</button>
        </div>
      </div>
    `;

    container.querySelectorAll("[data-start-game]").forEach(btn => {
      btn.onclick = () => {
        window.AppSound.playClick();
        const mode = btn.getAttribute("data-start-game");
        const kind = btn.getAttribute("data-kind");
        window.AppGames.start(mode, kind ? { kind } : null, (completed, gotoTab) => {
          if (gotoTab) switchTab(gotoTab);
          else renderCurrentView();
        });
      };
    });

    container.querySelector("#btn-open-heatmap").onclick = () => {
      window.AppSound.playClick();
      openHeatmapModal();
    };

    container.querySelector("#btn-open-wordcards").onclick = () => {
      window.AppSound.playClick();
      window.AppGames.openEnglishCardsModal();
    };
  }

  function openHeatmapModal() {
    window.AppUI.openModal(`
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
        <h3 style="margin:0;font-size:17px;">🌈 九九乘法彩虹热力图</h3>
        <button class="btn btn-soft btn-sm" id="hm-close">关闭</button>
      </div>
      <div style="font-size:12.5px;color:var(--text-muted);margin-bottom:6px;">
        点任意一个格子就能立刻练这一句，把全表涂成薄荷绿吧！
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
        <div class="paper-card with-tape tape-indigo" style="text-align:center;">
          <div style="font-size:44px;margin-bottom:6px;">🔐</div>
          <h3 style="margin:0 0 6px;">爸爸 1 分钟看板</h3>
          <p style="font-size:13px;color:var(--text-muted);margin:0 0 14px;">
            查看乘法表薄弱红灯、英语生词、自定义兑换券与备份存档<br>（默认家长码：<strong>1234</strong>，进入后可修改）
          </p>
          <div class="form-group">
            <input class="form-input" id="parent-pin-in" type="password" inputmode="numeric" maxlength="6" placeholder="请输入家长码（默认 1234）" style="text-align:center;font-size:20px;letter-spacing:6px;" />
          </div>
          <button class="btn btn-indigo btn-block" id="btn-unlock-parent">进入爸爸看板</button>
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
    const pending = window.AppStore.getPendingVouchers();
    const mulRedKeys = Object.keys(st.mulMatrix).filter(k => st.mulMatrix[k].status === "red");
    const engRedWords = window.APP_DATA.englishWords.filter(w => st.engMastery[w.id]?.status === "red");
    const cnWrongs = Object.values(st.cnWrong);

    container.innerHTML = `
      <div class="paper-card with-tape tape-indigo">
        <div class="section-title">
          <span>👨‍👧 爸爸 1 分钟学习体检</span>
          <button class="btn btn-soft btn-sm" id="btn-lock-parent">🔒 锁定</button>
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
            <div class="stat-num">${st.totalStarsEarned}⭐</div>
            <div class="stat-lbl">累计星星</div>
          </div>
        </div>
        ${pending.length > 0 ? `
          <div class="hint-box" style="margin-top:0;margin-bottom:10px;">
            ⏰ <strong>您有 ${pending.length} 张待兑现奖励券！</strong>别让${escHtml(st.childName)}失望，点下方「兑换券」页即可核销盖章或延期。
          </div>` : ""}
        <div style="font-size:13px;font-weight:800;margin-bottom:4px;">九九乘法表红黄绿热力图（周末 3 分钟抽查红灯）</div>
        ${window.AppGames.renderMulHeatmapHtml(false)}
        ${mulRedKeys.length > 0 ? `<div style="margin-top:8px;font-size:12.5px;color:var(--rose-red);font-weight:700;">🔴 重点红灯口诀：${mulRedKeys.map(k => k.replace("x", "×")).join("、")}</div>` : ""}
      </div>

      <div class="paper-card">
        <div class="section-title"><span>🎯 英语 & 语文薄弱红灯清单</span></div>
        <div style="font-size:12.5px;font-weight:800;color:var(--mint-dark);margin-bottom:6px;">英语红灯生词（${engRedWords.length}）：</div>
        <div class="chip-list" style="margin-bottom:10px;">
          ${engRedWords.length === 0 ? `<span class="chip ok">暂无红灯生词，继续保持！</span>` : engRedWords.map(w => `<span class="chip">${w.word} (${w.meaning})</span>`).join("")}
        </div>
        <div style="font-size:12.5px;font-weight:800;color:var(--indigo-dark);margin-bottom:6px;">语文易错记录（${cnWrongs.length}）：</div>
        <div class="chip-list" style="margin-bottom:10px;">
          ${cnWrongs.length === 0 ? `<span class="chip ok">暂无语文错题记录</span>` : cnWrongs.map(c => `<span class="chip">${escHtml(c.title)} → ${escHtml(c.answer)}</span>`).join("")}
        </div>
        ${st.mathWrong.length > 0 ? `
          <div style="font-size:12.5px;font-weight:800;color:var(--amber-dark);margin-bottom:6px;">数学竖式/同步近期错题：</div>
          <div class="chip-list">
            ${st.mathWrong.slice(0, 8).map(m => `<span class="chip">${escHtml(m.label)} (${escHtml(m.detail)})</span>`).join("")}
          </div>` : ""}
      </div>

      <div class="paper-card">
        <div class="section-title">
          <span>🎁 自定义限时兑换券管理</span>
          <button class="btn btn-peach btn-sm" id="btn-add-voucher">+ 新增券</button>
        </div>
        ${st.voucherTemplates.map(tpl => `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 0;border-bottom:1px dashed var(--border);">
            <div>
              <div style="font-size:14.5px;font-weight:800;">${tpl.icon || "🎁"} ${escHtml(tpl.title)}</div>
              <div style="font-size:12px;color:var(--text-muted);">需要 ${tpl.cost} ⭐ · 限时 ${tpl.expireHours || 24} 小时</div>
            </div>
            <div style="display:flex;gap:6px;">
              <button class="btn btn-soft btn-sm" data-edit-tpl="${tpl.id}">编辑</button>
              <button class="btn btn-soft btn-sm" style="color:var(--rose-red);" data-del-tpl="${tpl.id}">删</button>
            </div>
          </div>
        `).join("")}
      </div>

      <div class="paper-card">
        <div class="section-title"><span>⚙️ 宝贝设置与进度防丢备份</span></div>
        <div class="form-group">
          <label class="form-label">宝贝昵称</label>
          <div style="display:flex;gap:8px;">
            <input class="form-input" id="in-child-name" value="${escHtml(st.childName)}" />
            <button class="btn btn-mint btn-sm" id="btn-save-name" style="white-space:nowrap;">保存</button>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">修改家长码（当前 ${escHtml(st.parentPin)}）</label>
          <div style="display:flex;gap:8px;">
            <input class="form-input" id="in-new-pin" type="text" inputmode="numeric" maxlength="6" placeholder="输入新4位数字码" />
            <button class="btn btn-soft btn-sm" id="btn-save-pin" style="white-space:nowrap;">修改</button>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">手动补发星星（线下表扬奖励）</label>
          <div style="display:flex;gap:8px;">
            <button class="btn btn-amber btn-sm" id="btn-bonus-5">+5 ⭐ 认真写作业</button>
            <button class="btn btn-amber btn-sm" id="btn-bonus-10">+10 ⭐ 考试进步</button>
          </div>
        </div>
        <div style="border-top:1px dashed var(--border);padding-top:12px;margin-top:12px;display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <button class="btn btn-soft btn-sm" id="btn-export-backup">📤 复制进度备份码</button>
          <button class="btn btn-soft btn-sm" id="btn-import-backup">📥 恢复进度备份码</button>
        </div>
        <div style="margin-top:10px;text-align:center;">
          <button class="btn btn-soft btn-sm" id="btn-reset-all" style="color:var(--rose-red);width:100%;">🔄 清空试用数据（重新从第1天开始）</button>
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
          <h3 style="margin:0 0 8px;">📤 进度备份码</h3>
          <textarea class="form-input" style="height:110px;font-size:12px;">${code}</textarea>
          <button class="btn btn-peach btn-block" id="bk-close" style="margin-top:8px;">关闭</button>
        `, m => { m.querySelector("#bk-close").onclick = window.AppUI.closeModal; });
      }
    };

    container.querySelector("#btn-import-backup").onclick = () => {
      window.AppUI.openModal(`
        <h3 style="margin:0 0 8px;">📥 恢复进度备份码</h3>
        <textarea class="form-input" id="bk-in" style="height:100px;font-size:12px;" placeholder="把之前复制的备份码粘贴到这里"></textarea>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px;">
          <button class="btn btn-soft" id="bk-cancel">取消</button>
          <button class="btn btn-mint" id="bk-ok">确认恢复</button>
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
        <h3 style="margin:0 0 8px;color:var(--rose-red);">⚠️ 确认清空全部进度？</h3>
        <p style="font-size:13.5px;color:var(--text-muted);margin:0 0 12px;">
          将清空星星、打卡记录、错题和已领券，恢复成干净的初始状态（适合爸爸先试用完再交给小公主正式开始）。
        </p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <button class="btn btn-soft" id="rs-cancel">先不清空</button>
          <button class="btn btn-peach" id="rs-ok">确认清零重置</button>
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
    const data = tpl || { id: "v_" + Date.now(), title: "", subtitle: "", icon: "🍦", cost: 20, expireHours: 24, color: "#F06D7E" };
    const iconList = ["🧋", "🍗", "🎀", "🍦", "🍰", "🍟", "🎬", "🎡", "🎨", "📚"];
    window.AppUI.openModal(`
      <h3 style="margin:0 0 10px;">${isNew ? "✨ 新增自定义兑换券" : "✏️ 编辑兑换券"}</h3>
      <div class="form-group">
        <label class="form-label">选择图标</label>
        <div style="display:flex;flex-wrap:wrap;gap:6px;" id="icon-picker">
          ${iconList.map(ic => `<button type="button" class="btn btn-soft btn-sm" data-pick-ic="${ic}" style="min-width:40px;font-size:18px;${ic === data.icon ? "border-color:var(--peach);background:var(--peach-soft);" : ""}">${ic}</button>`).join("")}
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
          <label class="form-label">所需星星 ⭐</label>
          <input class="form-input" id="ed-cost" type="number" min="1" max="500" value="${data.cost}" />
        </div>
        <div class="form-group">
          <label class="form-label">限时有效（小时）</label>
          <input class="form-input" id="ed-hours" type="number" min="1" max="720" value="${data.expireHours || 24}" />
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <button class="btn btn-soft" id="ed-cancel">取消</button>
        <button class="btn btn-peach" id="ed-save">保存奖励券</button>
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
          b.style.borderColor = "var(--peach)";
          b.style.background = "var(--peach-soft)";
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
          color: data.color || "#F06D7E"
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
