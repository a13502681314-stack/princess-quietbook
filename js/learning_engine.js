/* =========================================================
 * learning_engine.js — 认知科学效率内核
 * 1. 真 FSRS 轻量间隔重复调度算法（计算记忆稳定度 S、难度 D、实时遗忘率 R）
 * 2. 反快速盲猜护栏（按三年级 205字/分 实证读速动态算物理最低读题时间）
 * 3. 门控两级提示脱敏器（L1 绝不剧透答案，L2 完整拆解）
 * 4. 考场拿分对齐卡（Concept Anchor，消除游戏到纸质考卷的迁移断层）
 * 5. 三上全科知识星图（博物图鉴进度与 FSRS 牢固度汇总）
 * ========================================================= */

window.LearningEngine = (function () {
  const DAY_MS = 86400000;

  // ---- 1. FSRS 轻量间隔重复调度器（FSRS-4.5 精简等效核心） ----
  // rating: 1 = 忘了/盲猜(Again), 2 = 靠提示过(Hard), 3 = 一次答对(Good), 4 = 秒答掌握(Easy)
  function retrievability(rec, now) {
    if (!rec || !rec.s || !rec.lastAt) return 0;
    const elapsedDays = Math.max(0, ((now || Date.now()) - rec.lastAt) / DAY_MS);
    return Math.pow(1 + elapsedDays / (9 * Math.max(0.25, rec.s)), -1);
  }

  function reviewNode(nodeKey, rating, meta) {
    if (!window.AppStore || !nodeKey) return null;
    const st = window.AppStore.getState();
    if (!st.fsrs) st.fsrs = {};
    const now = Date.now();
    const prev = st.fsrs[nodeKey];

    let s, d, reps, lapses;
    // 第一次见到某题时，单凭“答得快”无法判断真掌握（四选一也可能蒙对），最多按 Good 计
    if (!prev && rating === 4) rating = 3;
    const sameDayReview = prev && prev.lastAt && (now - prev.lastAt) < DAY_MS * 0.5;
    if (!prev) {
      const initS = { 1: 0.35, 2: 0.9, 3: 2.2, 4: 4.5 };
      const initD = { 1: 7.4, 2: 6.2, 3: 4.8, 4: 3.4 };
      s = initS[rating] || 1.5;
      d = initD[rating] || 5.0;
      reps = rating >= 2 ? 1 : 0;
      lapses = rating === 1 ? 1 : 0;
    } else {
      const r = retrievability(prev, now);
      d = prev.d;
      s = prev.s;
      reps = prev.reps || 0;
      lapses = prev.lapses || 0;

      if (rating === 1) {
        lapses += 1;
        d = Math.min(9.5, d + 0.85);
        s = Math.max(0.3, s * 0.42);
      } else if (sameDayReview) {
        // 同一天（12 小时内）重复答对属于短时记忆，只给极小的稳定度增益——
        // 修复原版「一局里连对 3 次稳定度就翻 10 倍、隔周才再复习」的集中练习假象
        reps += 1;
        d = Math.max(1.5, Math.min(9.5, d + (rating === 2 ? 0.2 : -0.05)));
        s = Math.min(45, Math.max(0.3, s * (rating === 2 ? 1.0 : 1.08)));
      } else {
        reps += 1;
        const deltaD = rating === 2 ? 0.35 : rating === 3 ? -0.15 : -0.45;
        d = Math.max(1.5, Math.min(9.5, d + deltaD));
        // FSRS 稳定度递增因子：快忘时答对（r 低）带来的记忆强化增益最大
        const boost = 1 + (11 - d) * 0.28 * Math.pow(Math.max(0.4, s), -0.15) * (Math.exp(0.9 * (1 - r)) - 0.15);
        const mult = rating === 2 ? Math.max(1.15, boost * 0.65) : rating === 4 ? boost * 1.35 : boost;
        s = Math.min(45, Math.max(0.5, s * Math.max(1.1, mult)));
      }
    }

    // 目标保留率 90%：t = 9 * S * (1/0.9 - 1) = S 天
    const intervalDays = rating === 1 ? 0.25 : Math.max(0.5, Math.round(s * 10) / 10);
    const dueAt = now + intervalDays * DAY_MS;

    const updated = {
      s: Math.round(s * 100) / 100,
      d: Math.round(d * 100) / 100,
      reps,
      lapses,
      lastAt: now,
      dueAt,
      subject: (meta && meta.subject) || (prev && prev.subject) || "math",
      label: (meta && meta.label) || (prev && prev.label) || nodeKey,
      unit: (meta && meta.unit) || (prev && prev.unit) || 0,
      mode: (meta && meta.mode) || (prev && prev.mode) || ""
    };
    st.fsrs[nodeKey] = updated;
    window.AppStore.save();
    return updated;
  }

  // 获取 FSRS 到期或即将遗忘（保留率 < 86% 或 dueAt <= now）的知识节点列表
  function getDueNodes(subjectFilter) {
    if (!window.AppStore) return [];
    const st = window.AppStore.getState();
    const map = st.fsrs || {};
    const now = Date.now();
    const list = [];
    Object.keys(map).forEach(key => {
      const rec = map[key];
      if (subjectFilter && rec.subject !== subjectFilter) return;
      const r = retrievability(rec, now);
      // 只按「到期 / 预测保留率跌破 86%」判定，避免答错过一次的题永远挂在急救站里
      const isDue = rec.dueAt <= now || r < 0.86;
      if (isDue) {
        list.push(Object.assign({ key, retrievability: Math.round(r * 100) }, rec));
      }
    });
    list.sort((a, b) => a.retrievability - b.retrievability);
    return list;
  }

  function shuffleList(arr) {
    const a = (arr || []).slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // 按 FSRS 优先级对候选题目排序：到期快忘 > 高失误 > 全新未学(随机打乱) > 已牢固掌握
  function sortPoolByFsrs(items, keyFn) {
    const st = window.AppStore ? window.AppStore.getState() : { fsrs: {} };
    const map = st.fsrs || {};
    const now = Date.now();
    const due = [];
    const fresh = [];
    const solid = [];
    shuffleList(items).forEach(it => {
      const k = keyFn(it);
      const rec = map[k];
      if (!rec) {
        fresh.push(it);
      } else {
        const r = retrievability(rec, now);
        if (rec.dueAt <= now || r < 0.88 || rec.s < 1.2) {
          due.push({ it, r });
        } else {
          solid.push({ it, r });
        }
      }
    });
    due.sort((a, b) => a.r - b.r);
    solid.sort((a, b) => a.r - b.r);
    return [...due.map(x => x.it), ...fresh, ...solid.map(x => x.it)];
  }

  // ---- 智能分层防重轮抽器：70% 跨知识点防重随机 + 30% FSRS/红灯精准召回 ----
  // 彻底解决：① 每次进入出题固定 ② 连续两局撞题 ③ 单局扎堆考同一单元/知识点
  function pickSmartQuestions(pool, count, opts) {
    const src = Array.isArray(pool) ? pool.slice() : [];
    const need = Math.min(count || 0, src.length);
    if (need <= 0) return [];

    const cfg = opts || {};
    const bucket = cfg.bucket || "";
    const keyFn = cfg.keyFn || ((x, idx) => String(x && x.id != null ? x.id : idx));
    const fsrsKeyFn = cfg.fsrsKeyFn || keyFn;
    const topicFn = cfg.topicFn || (x => (x && (x.tag || x.unit || x.subject)) || "all");
    const extraPriorityFn = cfg.extraPriorityFn || null;
    const dueRatio = typeof cfg.dueRatio === "number" ? cfg.dueRatio : 0.35;

    const st = window.AppStore ? window.AppStore.getState() : { fsrs: {} };
    const fsrsMap = st.fsrs || {};
    const now = Date.now();

    // 读取近期冷却记录（数组尾部为最新刚见过的题）
    const recentList = bucket && window.AppStore && window.AppStore.getRecentKeys
      ? window.AppStore.getRecentKeys(bucket)
      : [];
    const maxCooldown = Math.max(0, src.length - need);
    const cooldownCap = Math.min(maxCooldown, Math.max(need * 4, cfg.cooldownSize || 24));
    const hotRecent = cooldownCap > 0 ? recentList.slice(-cooldownCap) : [];
    const hotSet = new Set(hotRecent);
    const recentOrder = new Map();
    recentList.forEach((k, idx) => recentOrder.set(k, idx));

    // 为所有候选打标并先彻底随机打乱，打破静态数组固有顺序
    const wrapped = shuffleList(src).map((item, idx) => {
      const k = String(keyFn(item, idx));
      const fk = String(fsrsKeyFn(item, idx));
      const rec = fsrsMap[fk];
      const extraDue = extraPriorityFn ? Boolean(extraPriorityFn(item)) : false;
      let tier = "fresh";
      let ret = 0.5;
      if (rec) {
        ret = retrievability(rec, now);
        if (rec.dueAt <= now || ret < 0.86 || rec.s < 1.2 || extraDue) {
          tier = "due";
        } else {
          tier = "solid";
        }
      } else if (extraDue) {
        tier = "due";
        ret = 0.25;
      }
      const inCooldown = hotSet.has(k);
      const recencyIdx = recentOrder.has(k) ? recentOrder.get(k) : -1;
      const topic = String(topicFn(item) || "all");
      return { item, k, tier, ret, inCooldown, recencyIdx, topic };
    });

    const chosen = [];
    const chosenKeys = new Set();
    const topicCounts = {};

    function takeDiverse(candidates, limit) {
      let taken = 0;
      const remain = candidates.filter(c => !chosenKeys.has(c.k));
      while (taken < limit && chosen.length < need && remain.length > 0) {
        // 挑出当前局中该知识点出现次数最少的候选题（平手保持已打乱顺序）
        let bestIdx = 0;
        let bestTopicCount = topicCounts[remain[0].topic] || 0;
        for (let i = 1; i < remain.length; i++) {
          const tc = topicCounts[remain[i].topic] || 0;
          if (tc < bestTopicCount) {
            bestTopicCount = tc;
            bestIdx = i;
            if (bestTopicCount === 0) break;
          }
        }
        const picked = remain.splice(bestIdx, 1)[0];
        chosen.push(picked);
        chosenKeys.add(picked.k);
        topicCounts[picked.topic] = (topicCounts[picked.topic] || 0) + 1;
        taken += 1;
      }
      return taken;
    }

    const coolOutDue = wrapped.filter(w => !w.inCooldown && w.tier === "due").sort((a, b) => a.ret - b.ret);
    const coolOutFresh = wrapped.filter(w => !w.inCooldown && w.tier === "fresh");
    const coolOutSolid = wrapped.filter(w => !w.inCooldown && w.tier === "solid").sort((a, b) => a.ret - b.ret);

    // 1. 最多 30%~35% 名额给 FSRS 到期/快忘/红灯召回（至少保留新鲜感，不全部堆满旧题）
    const dueQuota = coolOutDue.length > 0 ? Math.min(coolOutDue.length, Math.max(1, Math.round(need * dueRatio))) : 0;
    if (dueQuota > 0) {
      takeDiverse(coolOutDue, dueQuota);
    }

    // 2. 主体名额优先从冷却外的全新未学题按跨知识点轮抽
    if (chosen.length < need) {
      takeDiverse(coolOutFresh, need - chosen.length);
    }

    // 3. 若冷却外新题不足，再补冷却外剩余的到期题与已学题
    if (chosen.length < need) {
      takeDiverse(coolOutDue, need - chosen.length);
    }
    if (chosen.length < need) {
      takeDiverse(coolOutSolid, need - chosen.length);
    }

    // 4. 若题库总数较小导致冷却外不足，则按“最久没见优先”从冷却内补齐，绝不反复卡在同一批
    if (chosen.length < need) {
      const coolIn = wrapped
        .filter(w => !chosenKeys.has(w.k))
        .sort((a, b) => a.recencyIdx - b.recencyIdx);
      takeDiverse(coolIn, need - chosen.length);
    }

    // 5. 位置打散：让到期旧题自然穿插在整局中，而不是总堵在第 1 题
    const finalWrapped = shuffleList(chosen);
    const prevLastKey = recentList.length > 0 ? recentList[recentList.length - 1] : null;
    const prevFirstKey = recentList.length >= need ? recentList[recentList.length - need] : null;
    if (finalWrapped.length > 1 && (finalWrapped[0].k === prevFirstKey || finalWrapped[0].k === prevLastKey)) {
      const swapIdx = finalWrapped.findIndex((x, i) => i > 0 && x.k !== prevFirstKey && x.k !== prevLastKey);
      if (swapIdx > 0) {
        const tmp = finalWrapped[0];
        finalWrapped[0] = finalWrapped[swapIdx];
        finalWrapped[swapIdx] = tmp;
      }
    }

    // 6. 写入全局持久化冷却队列
    if (bucket && window.AppStore && window.AppStore.pushRecentKeys) {
      window.AppStore.pushRecentKeys(
        bucket,
        finalWrapped.map(x => x.k),
        Math.max(24, Math.min(60, src.length))
      );
    }

    return finalWrapped.map(x => x.item);
  }

  // ---- 2. 反盲猜物理最低阅读时长计算（依据三年级实证读速 ~205.5 字/分） ----
  function getMinReadMs(charCount, type) {
    if (type === "mul") return 550; // 口诀允许秒答，低于 550ms 才算瞎点
    if (type === "vertical") return 450;
    const len = Math.max(8, Number(charCount) || 12);
    // 约每字 45ms 起步，封顶 2200ms，既拦截 1 秒狂点，绝不卡认真读题的孩子
    return Math.min(2200, Math.max(850, Math.round(len * 42)));
  }

  // ---- 3. 门控两级提示 L1 线索生成器（第 1 次错绝不直接剧透答案！） ----
  function buildL1Clue(q) {
    if (!q) return "先慢下来再仔细读一遍题目里的关键条件，想想应该用什么规律哦！";
    if (q.l1Hint) return q.l1Hint;
    if (q.type === "mul") {
      return `先别猜哦！试着用相邻的一句口诀推出来：想一想 ${q.a} × ${Math.max(1, q.b - 1)} 等于几，再多加 1 个 ${q.a}？`;
    }
    if (q.type === "cn_vocab") {
      return `仔细拼一拼声调「${q.pinyin}」，看看 4 个选项的偏旁部首分别和什么意思有关，再选一次！`;
    }
    if (q.type === "cn_poly") {
      return `把句子小声读一遍，想想「${q.char}」在这句话里是什么意思，就能听出正确读音啦！`;
    }
    if (q.type === "cn_poem") {
      return `先小声背一下上一句诗，顺着画面想一想接下来写的是什么景色或动作！`;
    }
    if (q.type === "cn_garden") {
      return `先抓住题目里加引号或括号的关键词，排除明显不合群的选项，再试一次！`;
    }
    if (q.type === "mixed_order") {
      return `先在草稿纸上把「${q.firstStep}」算出来，再用这个结果和剩下的数计算！`;
    }
    if (q.type === "div_split") {
      return `把 ${q.a} 拆成整十数和一个小数，两部分分别除以 ${q.b}，最后再合起来！`;
    }
    if (q.type === "math_word") {
      return `先算出「第 1 步」那个中间数，再想想题目最后问的是“还剩/一共/相差”哪一种？`;
    }
    if (q.type === "mcq_math") {
      return `先圈出题目里的数字和单位（有没有单位不统一？是不是要画图想一想？），再仔细选一次！`;
    }
    if (q.type === "eng_dialogue") {
      return `再听一遍对方问的是「${q.promptCn}」，想想日常聊天礼貌回应哪一句最顺口？`;
    }
    if (q.type === "eng_phonics") {
      return `点「慢速听音」仔细听${q.pos === "last" ? "结尾" : "开头"}那个字母发出的声音，再选一次！`;
    }
    return "别急，点上面的「🔊 朗读题目」再听一遍关键条件，仔细想想再试一次！";
  }

  // ---- 4. 每关末尾 15 秒「考场拿分对齐卡（Concept Anchor）」 ----
  const CONCEPT_ANCHORS = {
    math_mul: {
      title: "九九乘法 ↔ 考场秒算秘诀",
      gameWay: "刚才用拆解提示推算出了乘法结果",
      examRule: "纸面试卷遇到卡壳口诀（如 7×8），立刻用前一句 7×7=49 再加 7，草稿纸 3 秒验算绝不丢分！",
      lifeTip: "晚上数一数书架有几层、每层几本书，用乘法口算总本数吧。"
    },
    math_vertical: {
      title: "竖式亮灯 ↔ 试卷规范列竖式",
      gameWay: "刚才跟着个位→十位→百位亮灯格逐位计算",
      examRule: "试卷列竖式 3 条铁律：① 相同数位对齐；② 加法满十在左边标小“1”；③ 减法不够减一定点退位小圆点！",
      lifeTip: "周末超市买两样零食，自己在小票上列竖式核对总价。"
    },
    math_sync: {
      title: "混合运算与小数 ↔ 试卷递等式规范",
      gameWay: "刚才先点选“先算哪一步”，再算最终结果",
      examRule: "考场脱式计算：有小括号先算括号里，没括号先乘除后加减；小数加减小数点必须上下对齐，3元8分写成 3.08元！",
      lifeTip: "下次点一杯 8.5 元的奶茶，自己算算给 10 元该找回几元几角。"
    },
    math_shape: {
      title: "图形与观察 ↔ 几何拿分公式",
      gameWay: "刚才辨认了锐角/直角/钝角、周长与观察方向",
      examRule: "考场必背 3 句：① 角的大小只看张口不看边长；② 长方形周长=(长+宽)×2，正方形周长=边长×4；③ 观察物体最多同时看 3 个面。",
      lifeTip: "看看家里的时钟 3 点整和 4 点整，分别是什么角？"
    },
    math_word: {
      title: "两步应用题 ↔ 考场画图列式法",
      gameWay: "刚才先理清“第 1 步先算什么”，再算出最终答案",
      examRule: "试卷遇到长文字题别慌：用笔圈出数字，先写小标题“① 先算……”，再算第 ② 步，最后千万别忘写单位和“答：”！",
      lifeTip: "出门搭配 2 件衣服和 3 条裤子，数数一共有几种穿法。"
    },
    eng_listen: {
      title: "听音认图 ↔ 英语听力拿分法",
      gameWay: "刚才通过听核心词读音匹配到了对应画面",
      examRule: "听力考试先花 5 秒扫一遍图片，脑海里提前想好对应英文词，听到关键词立刻圈选！",
      lifeTip: "指着家里桌上的苹果或杯子，大声念出它的英语单词给爸爸听。"
    },
    eng_spell: {
      title: "字母积木 ↔ 英文四线三格默写",
      gameWay: "刚才按字母顺序拼好了课本核心单词",
      examRule: "纸面默写单词时边小声读音节边写（比如 ap-ple、pan-da），写完检查字母有没有多或漏！",
      lifeTip: "在便利贴上写出 3 个今天拼对的英语词，贴在书桌边。"
    },
    eng_dialogue: {
      title: "情景剧场 ↔ 英语交际配对题",
      gameWay: "刚才给问句配上了最地道的礼貌答语",
      examRule: "做情景选择先抓问句第一个词：How old 问年龄、How many 问数量、What colour 问颜色、Do you... 用 Yes, I do 回答！",
      lifeTip: "晚饭时用一句“Here you are.”把筷子递给爸爸妈妈吧。"
    },
    eng_phonics: {
      title: "26字母拼读 ↔ 见词能读底层规律",
      gameWay: "刚才听音辨认了字母在单词里的真实发音",
      examRule: "自然拼读是记单词的超级外挂：记住每个字母的发音，以后遇到陌生词也能拼出大半！",
      lifeTip: "找一找家里饮料瓶上的英文字母，试着读出它们的首音。"
    },
    cn_vocab: {
      title: "看拼音选字 ↔ 考场看拼音写词语",
      gameWay: "刚才靠偏旁部首和声调排除了形近易错字",
      examRule: "试卷看拼音写词语：先拼准平翘舌和前后鼻音，写完用“偏旁表意法”自查（水有关三点水、手有关提手旁、心有关竖心旁）！",
      lifeTip: "把刚才犹豫的 1 个易错字在草稿纸上工工整整写 2 遍。"
    },
    cn_poem: {
      title: "古诗接龙 ↔ 试卷默写不写错别字",
      gameWay: "刚才按诗意画面接出了课本必背名句",
      examRule: "古诗默写最易丢分的不是背不出来，而是错别字（如“霜叶”“青螺”“篱落”“复照”），背完一定要在纸上默写核对！",
      lifeTip: "选一句你最喜欢的诗句，饭后当小老师考考爸爸。"
    },
    cn_poly: {
      title: "多音字挑战 ↔ 据义定音诀窍",
      gameWay: "刚才结合整句话的意思判断了多音字读音",
      examRule: "多音字拿满分的唯一秘诀是“据义定音”：记住不同意思对应不同读音（如假期读 jià、真假读 jiǎ），绝不死猜！",
      lifeTip: "拿今天练到的 1 个多音字，自己口头造 2 个不同读音的词。"
    },
    cn_garden: {
      title: "语文园地 ↔ 阅读与词句段拿分法",
      gameWay: "刚才完成了修改符号、中心句与词语辨析",
      examRule: "考场修改病句牢记 3 个符号（改正/增补/删除）；找一段话中心句优先看第一句和最后一句！",
      lifeTip: "读课外书时，试着找出其中 1 个自然段的中心句。"
    },
    two_tier: {
      title: "二阶原理诊断 ↔ 告别“蒙对假掌握”",
      gameWay: "刚才不仅选出了正确答案，还选对了背后的真正原因",
      examRule: "考试遇到选择题，选完后在心里默问一句“为什么其他选项不对？”，答得出来才算稳拿满分！",
      lifeTip: "今天把你最有把握的 1 条原理解释给爸爸听，当一回小老师。"
    },
    math_sim: {
      title: "直觉微仿真 ↔ 考场画图破难题",
      gameWay: "刚才亲手拨动点子阵与元角分硬币看见了数字规律",
      examRule: "北师大教材最看重画图思维：以后遇到难想的乘除或小数题，在草稿纸上画点子图或标出“元.角分”，难题秒变简单！",
      lifeTip: "用家里真实硬币或小积木，摆出 1 道今天学到的算式吧。"
    },
    parsons: {
      title: "段落排排站 ↔ 作文不写流水账",
      gameWay: "刚才踢出了跑题流水账，按顺序拼好了优秀段落骨架",
      examRule: "写作文动笔前先列 4 个小步骤（开头 → 经过 → 细节放大 → 结尾），和中心无关的流水账果断删掉，立马上高分档！",
      lifeTip: "讲一件今天学校发生的趣事，试着用“先…接着…最有趣的是…”说出来。"
    },
    error_detective: {
      title: "马虎小熊错例侦探 ↔ 考场 3 分钟自查术",
      gameWay: "刚才帮马虎小熊精准揪出了作业里的第一个病灶",
      examRule: "交卷前把自己当成小老师，专查 4 个高频坑：忘进退位、小数点没对齐、漏写单位、错别字和漏动词！",
      lifeTip: "今晚写完学校作业，自己当小侦探提前抓出 1 个小粗心吧。"
    }
  };

  CONCEPT_ANCHORS.fsrs_rescue = {
    title: "记忆急救站 ↔ 考前不慌的秘密",
    gameWay: "刚才把快要忘掉的口诀、单词和字词又从脑子里“捞”了出来",
    examRule: "快忘的时候再想起来一次，比天天背十遍还管用！考前一周每天抽 5 分钟做这件事，考场上就不会突然想不起来。",
    lifeTip: "睡前闭上眼，在心里默背一遍今天急救过的 1 个词或 1 句口诀。"
  };

  function getConceptAnchor(mode) {
    return CONCEPT_ANCHORS[mode] || {
      title: "今天的练习 ↔ 学校的试卷",
      gameWay: "刚才在安静书里认真想、认真做，答错了也重新想明白了",
      examRule: "考试时遇到不会的题，先圈出关键词再想规律，做完回头检查一遍！",
      lifeTip: "把今天学会的 1 个知识点讲给爸爸妈妈听。"
    };
  }

  // ---- 5. 三上全科知识星图（博物图鉴进度汇总） ----
  function getKnowledgeAtlas() {
    const st = window.AppStore ? window.AppStore.getState() : {};
    const D = window.APP_DATA || {};
    const fsrs = st.fsrs || {};
    const now = Date.now();

    // 数学：36 句乘法 + 同步/图形/应用题 FSRS 节点
    const mulTotal = 36;
    const mulGreen = Object.values(st.mulMatrix || {}).filter(m => m.status === "green").length;
    const mathFsrsNodes = Object.values(fsrs).filter(n => n.subject === "math");
    const mathSolid = mathFsrsNodes.filter(n => retrievability(n, now) >= 0.85 && n.reps >= 1).length;

    // 英语：88 核心词按 Unit 1-6 分组
    const engUnits = [1, 2, 3, 4, 5, 6].map(u => {
      const words = (D.englishWords || []).filter(w => w.unit === u);
      const done = words.filter(w => st.engMastery && st.engMastery[w.id] && st.engMastery[w.id].status === "green").length;
      return { unit: u, label: `U${u}`, done, total: words.length, pct: words.length ? Math.round((done / words.length) * 100) : 0 };
    });

    // 语文：按 1-8 单元汇总（字词 FSRS + 对应单元作文是否写过）
    const cnUnits = [1, 2, 3, 4, 5, 6, 7, 8].map(u => {
      const vocab = (D.chineseVocab || []).filter(v => v.unit === u);
      const learned = vocab.filter(v => fsrs[`cn:${v.id}`] && fsrs[`cn:${v.id}`].reps >= 1).length;
      const essayDone = (st.essays || []).some(e => e.unit === u);
      const pct = vocab.length ? Math.min(100, Math.round(((learned + (essayDone ? 3 : 0)) / (vocab.length + 3)) * 100)) : 0;
      return { unit: u, label: `${u}单元`, learned, total: vocab.length, essayDone, pct };
    });

    const totalReviewed = Object.keys(fsrs).length;
    const solidReviewed = Object.values(fsrs).filter(n => retrievability(n, now) >= 0.86 && n.reps >= 1).length;
    const retentionAvg = totalReviewed > 0
      ? Math.round((Object.values(fsrs).reduce((acc, n) => acc + retrievability(n, now), 0) / totalReviewed) * 100)
      : 0;

    return {
      math: { mulGreen, mulTotal, mathSolid, pct: Math.round((mulGreen / mulTotal) * 100) },
      english: { units: engUnits, done: engUnits.reduce((a, b) => a + b.done, 0), total: (D.englishWords || []).length },
      chinese: { units: cnUnits, essays: (st.essays || []).length },
      fsrs: { totalReviewed, solidReviewed, retentionAvg, dueCount: getDueNodes().length },
      labStats: st.labStats || { two_tier: 0, math_sim: 0, parsons: 0, error_detective: 0 }
    };
  }

  return {
    retrievability,
    reviewNode,
    getDueNodes,
    sortPoolByFsrs,
    pickSmartQuestions,
    getMinReadMs,
    buildL1Clue,
    getConceptAnchor,
    getKnowledgeAtlas
  };
})();
