/* =========================================================
 * store.js — 本地持久化、九九乘法热力图、红灯错题本、兑换券与备份码
 * ========================================================= */

window.AppStore = (function () {
  const STORAGE_KEY = "princess_quietbook_g3_v1";

  function todayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function defaultState() {
    const unlocked = {};
    (window.APP_DATA.stickers || []).forEach(s => {
      if (s.unlockDefault) unlocked[s.id] = true;
    });
    return {
      version: 2,
      gradeLevel: 3,
      fontMode: "sans", // sans(清晰黑体) | kaiti(国标正楷)
      voiceGuideOn: true,
      childName: "小公主",
      // 新安装为空：首次进入「爸爸看板」由家长亲自设置，界面上绝不再明文提示默认码
      parentPin: "",
      soundOn: true,
      speechRate: 0.8,
      startDate: todayStr(),
      stars: 0,
      totalStarsEarned: 0,
      dailyStarCap: 18, // 每日最多可攒星星上限（防无限刷爆爸爸，家长看板可调）
      streakDays: 0,
      lastCheckinDate: "",
      // 每日 6 朵能量花瓣：数学2关 + 英语2关 + 语文2关（约 30 分钟）
      dailyLogs: {}, // { 'YYYY-MM-DD': { math: 0, english: 0, chinese: 0, minutes: 0, completedBonus: false } }
      // 九九乘法表 2..9 热力矩阵：key = "a*b" (a<=b), val = { attempts, correct, wrong, avgMs, status: 'new'|'red'|'yellow'|'green' }
      mulMatrix: {},
      // 英语单词掌握度：key = wordId, val = { correct, wrong, status: 'new'|'red'|'green' }
      engMastery: {},
      // 语文错题集：key = itemId, val = { title, answer, hint, wrongCount, lastWrong }
      cnWrong: {},
      // 数学错题集（非乘法表）
      mathWrong: [],
      // FSRS 间隔重复记忆节点：{ [nodeKey]: { s, d, reps, lapses, dueAt, lastAt, subject, label, unit } }
      fsrs: {},
      // 反盲猜触发记录（供爸爸看板发现畏难敷衍苗头）
      rapidGuessLog: [],
      // 高频迷思概念记录：{ [id]: { title, misconception, subject, count, lastAt } }
      misconceptions: {},
      // 认知实验室完成统计（微仿真 / 二阶诊断 / 帕森斯 / 错例侦探）
      labStats: { two_tier: 0, math_sim: 0, parsons: 0, error_detective: 0 },
      // 安静书：已解锁贴纸（闯关自动点亮对应固定陈列坑位）
      unlockedStickers: unlocked,
      // 奖励券模板（支持家长自定义增删改）
      voucherTemplates: JSON.parse(JSON.stringify(window.APP_DATA.defaultVouchers || [])),
      // 已兑换记录（含待兑现 / 已核销 / 已过期）
      claimedVouchers: [],
      // 小公主作文集（持久化保存宣纸稿纸佳作）
      essays: [],
      // 今日吹泡泡扩句领星记录 { 'YYYY-MM-DD': ['wb1', ...] }
      bubbleRewards: {},
      // 近期已出题冷却队列（防连续重进出重复题）：{ [bucket]: [key, ...] }
      recentPool: {},
      // 今日六关轮换偏移（默认按天自动轮换，点「换一组」当天可叠加切换）
      dailyQuestShift: { date: todayStr(), offset: 0 },
      // 学校当前教学进度（默认全册；首页每日六关只从 <= learnedUnit 已学单元出题，专项工坊仍全册开放）
      learnedUnit: { math: 8, english: 6, chinese: 8 }
    };
  }

  let state = load();

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      return normalizeState(JSON.parse(raw));
    } catch (e) {
      return defaultState();
    }
  }

  // 读本机存档与「恢复备份码」共用同一套字段兜底，避免导入残缺存档后各模块读到 undefined 崩溃
  function normalizeState(parsed) {
    const base = defaultState();
    const asObj = (v, fb) => (v && typeof v === "object" && !Array.isArray(v) ? v : fb);
    const mulMatrix = asObj(parsed.mulMatrix, {});
    const engMastery = asObj(parsed.engMastery, {});
    // 旧存档无损迁移：已亮绿灯但没有 goodDays 字段的老记录补 1 个 legacy 日，避免再对一次反而退回黄灯
    [mulMatrix, engMastery].forEach(tbl => {
      Object.keys(tbl).forEach(k => {
        const rec = tbl[k];
        if (rec && typeof rec === "object" && rec.status === "green" && !Array.isArray(rec.goodDays)) {
          rec.goodDays = ["legacy"];
        }
      });
    });
    const rawLU = asObj(parsed.learnedUnit, {});
    const clampUnit = (v, max) => {
      const n = Number(v);
      return Number.isFinite(n) ? Math.max(1, Math.min(max, Math.round(n))) : max;
    };
    const learnedUnit = {
      math: clampUnit(rawLU.math, 8),
      english: clampUnit(rawLU.english, 6),
      chinese: clampUnit(rawLU.chinese, 8)
    };
    return Object.assign(base, parsed, {
      stars: Number(parsed.stars) || 0,
      totalStarsEarned: Number(parsed.totalStarsEarned) || 0,
      parentPin: typeof parsed.parentPin === "string" ? parsed.parentPin : "",
      dailyLogs: asObj(parsed.dailyLogs, {}),
      mulMatrix,
      engMastery,
      cnWrong: asObj(parsed.cnWrong, {}),
      mathWrong: Array.isArray(parsed.mathWrong) ? parsed.mathWrong : [],
      voucherTemplates: Array.isArray(parsed.voucherTemplates) ? parsed.voucherTemplates : base.voucherTemplates,
      claimedVouchers: Array.isArray(parsed.claimedVouchers) ? parsed.claimedVouchers : [],
      unlockedStickers: Object.assign({}, base.unlockedStickers, parsed.unlockedStickers || {}),
      essays: Array.isArray(parsed.essays) ? parsed.essays : [],
      bubbleRewards: parsed.bubbleRewards && typeof parsed.bubbleRewards === "object" ? parsed.bubbleRewards : {},
      fsrs: parsed.fsrs && typeof parsed.fsrs === "object" ? parsed.fsrs : {},
      rapidGuessLog: Array.isArray(parsed.rapidGuessLog) ? parsed.rapidGuessLog : [],
      misconceptions: parsed.misconceptions && typeof parsed.misconceptions === "object" ? parsed.misconceptions : {},
      labStats: Object.assign({}, base.labStats, parsed.labStats || {}),
      recentPool: parsed.recentPool && typeof parsed.recentPool === "object" ? parsed.recentPool : {},
      dailyQuestShift: parsed.dailyQuestShift && typeof parsed.dailyQuestShift === "object"
        ? parsed.dailyQuestShift
        : { date: todayStr(), offset: 0 },
      learnedUnit
    });
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn("localStorage 写入受限:", e);
    }
  }

  function getState() {
    return state;
  }

  function getTodayLog() {
    const key = todayStr();
    if (!state.dailyLogs[key]) {
      state.dailyLogs[key] = { math: 0, english: 0, chinese: 0, minutes: 0, starsEarnedToday: 0, completedBonus: false };
    }
    if (typeof state.dailyLogs[key].starsEarnedToday !== "number") {
      state.dailyLogs[key].starsEarnedToday = 0;
    }
    return state.dailyLogs[key];
  }

  function getDailyStarQuota() {
    const cap = Math.max(5, Number(state.dailyStarCap) || 18);
    const log = getTodayLog();
    const earned = log.starsEarnedToday || 0;
    return { earned, cap, remaining: Math.max(0, cap - earned) };
  }

  function setDailyStarCap(newCap) {
    state.dailyStarCap = Math.max(5, Math.min(50, Number(newCap) || 18));
    save();
    return state.dailyStarCap;
  }

  function grantStarsCapped(requested) {
    const req = Math.max(0, Number(requested) || 0);
    const quota = getDailyStarQuota();
    const granted = Math.min(req, quota.remaining);
    const log = getTodayLog();
    if (granted > 0) {
      state.stars += granted;
      state.totalStarsEarned += granted;
      log.starsEarnedToday = (log.starsEarnedToday || 0) + granted;
    }
    return {
      granted,
      capped: granted < req,
      earnedToday: log.starsEarnedToday || 0,
      cap: quota.cap
    };
  }

  // 真实使用天数（不封顶）：用于每日六关轮换，避免第 30 天后关卡永远停在同一组
  function getDayNumber() {
    try {
      const s = new Date(state.startDate + "T00:00:00");
      const n = new Date(todayStr() + "T00:00:00");
      const diff = Math.round((n - s) / 86400000) + 1;
      return Math.max(1, diff);
    } catch (e) {
      return 1;
    }
  }

  // 30 天提分计划内的天数（封顶 30，供计划周展示）
  function getPlanDay() {
    return Math.min(30, getDayNumber());
  }

  function getCurrentPlanWeek() {
    const day = getPlanDay();
    const weeks = window.APP_DATA.planWeeks || [];
    return weeks.find(w => day >= w.days[0] && day <= w.days[1]) || weeks[0];
  }

  function addStars(n) {
    state.stars += n;
    state.totalStarsEarned += n;
    save();
  }

  // 按「一次答对率」给星：奖励的是真正学会，而不是点完（瞎点到底最多 1 星）
  function starsForAccuracy(firstTry, total) {
    const t = Math.max(1, Number(total) || 1);
    const acc = (Number(firstTry) || 0) / t;
    if (acc >= 0.9) return 3;
    if (acc >= 0.6) return 2;
    return 1;
  }

  // 记录每科每天的「一次答对」统计，供爸爸看板看 7 天真实正确率趋势
  function logAccuracy(subject, firstTry, total) {
    if (!total) return;
    const log = getTodayLog();
    if (!log.acc || typeof log.acc !== "object") log.acc = {};
    const cur = log.acc[subject] || { q: 0, ft: 0 };
    cur.q += Number(total) || 0;
    cur.ft += Number(firstTry) || 0;
    log.acc[subject] = cur;
  }

  function getAccuracyHistory(days) {
    const out = [];
    const n = Math.max(1, days || 7);
    for (let i = n - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const log = state.dailyLogs[key];
      const acc = (log && log.acc) || {};
      out.push({ date: key, label: `${d.getMonth() + 1}/${d.getDate()}`, acc });
    }
    return out;
  }

  // opts: { firstTry, total, allowSticker }
  function recordRoundComplete(subject, earnedStars, minutesSpent, opts) {
    const o = opts || {};
    const log = getTodayLog();
    log[subject] = (log[subject] || 0) + 1;
    log.minutes = (log.minutes || 0) + (minutesSpent || 4);
    if (o.total) logAccuracy(subject, o.firstTry, o.total);
    const starRes = grantStarsCapped(earnedStars);

    // 检查今日 6 朵花瓣是否全亮（数>=2 && 英>=2 && 语>=2）
    let bonusTriggered = false;
    let bonusGranted = 0;
    if (!log.completedBonus && log.math >= 2 && log.english >= 2 && log.chinese >= 2) {
      log.completedBonus = true;
      const bRes = grantStarsCapped(4);
      bonusGranted = bRes.granted;
      bonusTriggered = true;
    }

    // 更新连续打卡天数
    const today = todayStr();
    if (state.lastCheckinDate !== today) {
      const yesterday = new Date(Date.now() - 86400000);
      const yStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, "0")}-${String(yesterday.getDate()).padStart(2, "0")}`;
      if (state.lastCheckinDate === yStr) {
        state.streakDays = (state.streakDays || 0) + 1;
      } else {
        state.streakDays = 1;
      }
      state.lastCheckinDate = today;
    }

    // 解锁 1 张未拥有的盲盒贴纸（一次答对率 ≥ 60% 或今日六关刚全亮时才发，贴纸是「学会了」的纪念）
    const locked = window.APP_DATA.stickers.filter(s => !state.unlockedStickers[s.id]);
    let newSticker = null;
    const stickerOk = o.allowSticker !== false || bonusTriggered;
    if (stickerOk && locked.length > 0) {
      newSticker = locked[Math.floor(Math.random() * locked.length)];
      state.unlockedStickers[newSticker.id] = true;
    }

    save();
    const afterQuota = getDailyStarQuota();
    return {
      bonusTriggered,
      bonusGranted,
      newSticker,
      stickerWithheld: !stickerOk && locked.length > 0,
      grantedStars: starRes.granted,
      capped: starRes.capped,
      earnedToday: afterQuota.earned,
      cap: afterQuota.cap
    };
  }

  // 记录九九乘法口诀熟练度（自动归类红/黄/绿）
  // 「掌握」= 隔天还能一次做对。同一天连对 10 次也只算 1 天，防止当场刷绿的假掌握。
  const MASTERY_DAYS = 2;
  function addGoodDay(rec) {
    const today = todayStr();
    if (!Array.isArray(rec.goodDays)) rec.goodDays = [];
    if (!rec.goodDays.includes(today)) rec.goodDays.push(today);
    if (rec.goodDays.length > 6) rec.goodDays = rec.goodDays.slice(-6);
  }

  // 记录九九乘法口诀熟练度（自动归类红/黄/绿）
  function recordMulAttempt(a, b, isCorrect, elapsedMs) {
    const x = Math.min(a, b);
    const y = Math.max(a, b);
    const key = `${x}x${y}`;
    const rec = state.mulMatrix[key] || { attempts: 0, correct: 0, wrong: 0, avgMs: 0, status: "new" };
    rec.attempts += 1;
    if (isCorrect) {
      rec.correct += 1;
      rec.avgMs = rec.avgMs ? Math.round(rec.avgMs * 0.5 + elapsedMs * 0.5) : elapsedMs;
      // 键盘输入作答（含两位数确认提交）：4.5 秒内一次答对算「流利」，需在不同的 2 天都流利才亮绿灯
      if (elapsedMs <= 4500) addGoodDay(rec);
      rec.status = (rec.goodDays || []).length >= MASTERY_DAYS ? "green" : "yellow";
    } else {
      rec.wrong += 1;
      rec.goodDays = [];
      rec.status = "red";
    }
    state.mulMatrix[key] = rec;
    save();
  }

  function recordEngAttempt(wordId, isCorrect) {
    const rec = state.engMastery[wordId] || { correct: 0, wrong: 0, status: "new" };
    if (isCorrect) {
      rec.correct += 1;
      addGoodDay(rec);
      rec.status = rec.goodDays.length >= MASTERY_DAYS ? "green" : "yellow";
    } else {
      rec.wrong += 1;
      rec.goodDays = [];
      rec.status = "red";
    }
    state.engMastery[wordId] = rec;
    save();
  }

  function recordCnWrong(itemId, title, answer, hint) {
    const rec = state.cnWrong[itemId] || { title, answer, hint, wrongCount: 0, lastWrong: "" };
    rec.wrongCount += 1;
    rec.lastWrong = todayStr();
    state.cnWrong[itemId] = rec;
    save();
  }

  function clearCnWrong(itemId) {
    if (state.cnWrong[itemId]) {
      delete state.cnWrong[itemId];
      save();
    }
  }

  function recordMathWrong(label, detail, tip) {
    const exists = state.mathWrong.find(m => m.label === label);
    if (exists) {
      exists.count += 1;
      exists.date = todayStr();
    } else {
      state.mathWrong.unshift({ label, detail, tip, count: 1, date: todayStr() });
      if (state.mathWrong.length > 30) state.mathWrong.pop();
    }
    save();
  }

  // ---- 认知科学诊断数据写入（盲猜保护 / 高频迷思 / 实验室计数） ----
  function recordRapidGuess(subject, modeLabel) {
    if (!Array.isArray(state.rapidGuessLog)) state.rapidGuessLog = [];
    state.rapidGuessLog.unshift({
      date: todayStr(),
      at: Date.now(),
      subject,
      label: modeLabel || subject
    });
    if (state.rapidGuessLog.length > 30) state.rapidGuessLog.pop();
    save();
  }

  function recordMisconception(id, title, misconception, subject) {
    if (!state.misconceptions) state.misconceptions = {};
    const rec = state.misconceptions[id] || { title, misconception, subject, count: 0, lastAt: "" };
    rec.count += 1;
    rec.lastAt = todayStr();
    state.misconceptions[id] = rec;
    save();
  }

  function clearMisconception(id) {
    if (state.misconceptions && state.misconceptions[id]) {
      delete state.misconceptions[id];
      save();
    }
  }

  function recordLabStat(kind) {
    if (!state.labStats) state.labStats = { two_tier: 0, math_sim: 0, parsons: 0, error_detective: 0 };
    state.labStats[kind] = (state.labStats[kind] || 0) + 1;
    save();
  }

  // 兑换限时奖励券
  function claimVoucher(templateId) {
    const tpl = state.voucherTemplates.find(v => v.id === templateId);
    if (!tpl) return { ok: false, msg: "找不到这张奖励券" };
    if (state.stars < tpl.cost) return { ok: false, msg: `还需要 ${tpl.cost - state.stars} 颗星星哦` };
    state.stars -= tpl.cost;
    const now = Date.now();
    const expireAt = now + (tpl.expireHours || 24) * 3600 * 1000;
    const seq = String(state.claimedVouchers.length + 1).padStart(2, "0");
    const code = `XGZ-${todayStr().replace(/-/g, "").slice(4)}-${seq}`;
    const item = {
      uid: "cv_" + now,
      code,
      templateId: tpl.id,
      title: tpl.title,
      subtitle: tpl.subtitle || "",
      icon: tpl.icon || "🎁",
      cost: tpl.cost,
      color: tpl.color || "#F06D7E",
      claimedAt: now,
      expireAt,
      status: "pending", // pending | redeemed
      redeemedAt: null
    };
    state.claimedVouchers.unshift(item);
    save();
    return { ok: true, voucher: item };
  }

  function redeemVoucher(uid) {
    const v = state.claimedVouchers.find(x => x.uid === uid);
    if (!v) return false;
    v.status = "redeemed";
    v.redeemedAt = Date.now();
    save();
    return true;
  }

  function extendVoucher(uid, extraHours) {
    const v = state.claimedVouchers.find(x => x.uid === uid);
    if (!v) return false;
    v.expireAt = Math.max(Date.now(), v.expireAt) + (extraHours || 24) * 3600 * 1000;
    save();
    return true;
  }

  function getPendingVouchers() {
    return state.claimedVouchers.filter(v => v.status === "pending");
  }

  function saveVoucherTemplate(tpl) {
    const idx = state.voucherTemplates.findIndex(x => x.id === tpl.id);
    if (idx >= 0) {
      state.voucherTemplates[idx] = tpl;
    } else {
      state.voucherTemplates.push(tpl);
    }
    save();
  }

  function deleteVoucherTemplate(id) {
    state.voucherTemplates = state.voucherTemplates.filter(x => x.id !== id);
    save();
  }

  // ---- 小公主作文魔法屋持久化 ----
  function saveEssay(essay) {
    if (!Array.isArray(state.essays)) state.essays = [];
    const existingIdx = essay.id ? state.essays.findIndex(e => e.id === essay.id) : -1;
    let rewardRes = null;
    if (existingIdx >= 0) {
      state.essays[existingIdx] = Object.assign({}, state.essays[existingIdx], essay, { updatedAt: Date.now() });
      save();
      return { essay: state.essays[existingIdx], isNew: false, reward: null };
    }
    const rec = Object.assign({}, essay, {
      id: "es_" + Date.now(),
      createdAt: Date.now(),
      dateStr: todayStr()
    });
    state.essays.unshift(rec);
    if (state.essays.length > 40) state.essays.pop();
    // 星星只奖励「自己写的字」：照抄范文拿不到星，写得越多越原创星越多
    const own = Number(rec.ownChars) || 0;
    const earned = own >= 250 ? 5 : own >= 150 ? 4 : own >= 60 ? 3 : own >= 20 ? 1 : 0;
    rewardRes = own >= 20 ? recordRoundComplete("chinese", earned, 6, { allowSticker: own >= 60 }) : null;
    save();
    return { essay: rec, isNew: true, earned, reward: rewardRes };
  }

  function deleteEssay(id) {
    if (!Array.isArray(state.essays)) return;
    state.essays = state.essays.filter(e => e.id !== id);
    save();
  }

  function claimBubbleReward(bubbleId) {
    const key = todayStr();
    if (!state.bubbleRewards) state.bubbleRewards = {};
    const list = state.bubbleRewards[key] || [];
    if (list.includes(bubbleId)) {
      return { rewarded: false, reason: "already" };
    }
    if (list.length >= 3) {
      return { rewarded: false, reason: "limit" };
    }
    list.push(bubbleId);
    state.bubbleRewards[key] = list;
    const starRes = grantStarsCapped(2);
    // 同步拆开 1 张未拥有的安静书矢量手绘贴纸
    const locked = (window.APP_DATA.stickers || []).filter(s => !state.unlockedStickers[s.id]);
    let newSticker = null;
    if (locked.length > 0) {
      newSticker = locked[Math.floor(Math.random() * locked.length)];
      state.unlockedStickers[newSticker.id] = true;
    }
    save();
    return { rewarded: true, stars: starRes.granted, capped: starRes.capped, countToday: list.length, newSticker };
  }

  function getRecentKeys(bucket) {
    if (!bucket) return [];
    if (!state.recentPool || typeof state.recentPool !== "object") state.recentPool = {};
    const list = state.recentPool[bucket];
    return Array.isArray(list) ? list.slice() : [];
  }

  function pushRecentKeys(bucket, keys, maxLen) {
    if (!bucket || !Array.isArray(keys) || !keys.length) return;
    if (!state.recentPool || typeof state.recentPool !== "object") state.recentPool = {};
    const cur = Array.isArray(state.recentPool[bucket]) ? state.recentPool[bucket].slice() : [];
    const cap = Math.max(12, maxLen || 36);
    keys.forEach(k => {
      if (!k) return;
      const idx = cur.indexOf(k);
      if (idx >= 0) cur.splice(idx, 1);
      cur.push(k);
    });
    while (cur.length > cap) cur.shift();
    state.recentPool[bucket] = cur;
    save();
  }

  function getDailyQuestOffset() {
    const today = todayStr();
    if (!state.dailyQuestShift || state.dailyQuestShift.date !== today) {
      state.dailyQuestShift = { date: today, offset: 0 };
    }
    return Number(state.dailyQuestShift.offset) || 0;
  }

  function bumpDailyQuestOffset() {
    const today = todayStr();
    const cur = getDailyQuestOffset();
    state.dailyQuestShift = { date: today, offset: (cur + 1) % 12 };
    save();
    return state.dailyQuestShift.offset;
  }

  function exportBackupCode() {
    const json = JSON.stringify(state);
    return btoa(unescape(encodeURIComponent(json)));
  }

  function importBackupCode(code) {
    try {
      const json = decodeURIComponent(escape(atob(code.trim())));
      const parsed = JSON.parse(json);
      if (!parsed || typeof parsed !== "object" || typeof parsed.stars !== "number") {
        return { ok: false, msg: "备份码格式不正确" };
      }
      state = normalizeState(parsed);
      save();
      return { ok: true };
    } catch (e) {
      return { ok: false, msg: "无法解析该备份码，请确认完整复制" };
    }
  }

  function getLearnedUnit(subject) {
    const maxMap = { math: 8, english: 6, chinese: 8 };
    const max = maxMap[subject] || 8;
    const raw = state.learnedUnit && state.learnedUnit[subject];
    const n = Number(raw);
    return Number.isFinite(n) ? Math.max(1, Math.min(max, Math.round(n))) : max;
  }

  function setLearnedUnit(subject, unit) {
    const maxMap = { math: 8, english: 6, chinese: 8 };
    const max = maxMap[subject] || 8;
    if (!state.learnedUnit || typeof state.learnedUnit !== "object") {
      state.learnedUnit = { math: 8, english: 6, chinese: 8 };
    }
    const n = Math.max(1, Math.min(max, Math.round(Number(unit) || max)));
    state.learnedUnit[subject] = n;
    save();
    return n;
  }

  function resetAll() {
    state = defaultState();
    save();
  }

  return {
    todayStr,
    getState,
    save,
    resetAll,
    getTodayLog,
    getDailyStarQuota,
    setDailyStarCap,
    grantStarsCapped,
    getLearnedUnit,
    setLearnedUnit,
    getDayNumber,
    getPlanDay,
    getCurrentPlanWeek,
    addStars,
    starsForAccuracy,
    getAccuracyHistory,
    recordRoundComplete,
    recordMulAttempt,
    recordEngAttempt,
    recordCnWrong,
    clearCnWrong,
    recordMathWrong,
    recordRapidGuess,
    recordMisconception,
    clearMisconception,
    recordLabStat,
    claimVoucher,
    redeemVoucher,
    extendVoucher,
    getPendingVouchers,
    saveVoucherTemplate,
    deleteVoucherTemplate,
    saveEssay,
    deleteEssay,
    claimBubbleReward,
    getRecentKeys,
    pushRecentKeys,
    getDailyQuestOffset,
    bumpDailyQuestOffset,
    exportBackupCode,
    importBackupCode
  };
})();
