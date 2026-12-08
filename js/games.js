/* =========================================================
 * games.js — 语数英三科微闯关引擎
 * 含：九九乘法彩虹热力图爆破、竖式分步亮灯板、混合运算两步法、
 *     英语听音/对话/积木拼词/点读卡、语文拼音字词/古诗/多音字
 * ========================================================= */

window.AppGames = (function () {
  let activeGame = null;
  let onFinishCallback = null;
  let gamePauseTimer = null;

  function buildFsrsRescueQuestions() {
    const due = window.LearningEngine ? window.LearningEngine.getDueNodes() : [];
    const D = window.APP_DATA;
    const qs = [];
    for (const node of due) {
      if (qs.length >= 6) break;
      const k = node.key || "";
      if (k.startsWith("mul:")) {
        const parts = k.slice(4).split("x").map(Number);
        if (parts.length === 2 && parts[0] && parts[1]) {
          qs.push(...buildMulQuestions(1, [parts[0], parts[1]]));
        }
      } else if (k.startsWith("eng:")) {
        const id = k.slice(4);
        const w = (D.englishWords || []).find(x => x.id === id);
        if (w) {
          const others = shuffle(D.englishWords.filter(x => x.id !== w.id && x.meaning !== w.meaning)).slice(0, 3);
          qs.push({ type: "eng_listen_pic", wordObj: w, options: shuffle([w, ...others]) });
        }
      } else if (k.startsWith("cn:")) {
        const id = k.slice(3);
        const cv = (D.chineseVocab || []).find(x => x.id === id);
        if (cv) { qs.push({ type: "cn_vocab", ...cv, options: shuffle(cv.options) }); continue; }
        const cp = (D.chinesePolyphones || []).find(x => x.id === id);
        if (cp) { qs.push({ type: "cn_poly", ...cp, options: shuffle(cp.options) }); continue; }
        const pm = (D.chinesePoems || []).find(x => x.id === id);
        if (pm) { qs.push({ type: "cn_poem", ...pm, options: shuffle(pm.options) }); continue; }
        const cg = (D.chineseGarden || []).find(x => x.id === id);
        if (cg) { qs.push({ type: "cn_garden", ...cg, options: shuffle(cg.options) }); continue; }
      }
    }
    // 兜底：若尚无足够到期节点，自动补充红灯/新鲜高频题
    if (qs.length < 4) {
      qs.push(...buildMulQuestions(2), ...buildCnVocabQuestions(2, 0), ...buildEngListenQuestions(2, 0));
    }
    return qs.slice(0, 6);
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ---- 选项状态：答错的选项置灰锁住（不能反复点同一个错项），答对后高亮正确项并等待手动「下一题」 ----
  function markWrong(q, key) {
    if (!q._wrong) q._wrong = [];
    if (!q._wrong.includes(key)) q._wrong.push(key);
  }

  function optAttrs(q, key, isAnswer) {
    const g = activeGame;
    if (g && g.awaitNext) {
      return isAnswer ? `class-extra="correct" disabled` : "disabled";
    }
    if (q._wrong && q._wrong.includes(key)) return `class-extra="wrong is-eliminated" disabled`;
    return "";
  }

  // 把 optAttrs 产出的 class-extra 合并进按钮 class（保持模板简单）
  function optBtn(baseCls, attrs, inner, dataAttrs, style) {
    const m = /class-extra="([^"]*)"/.exec(attrs || "");
    const extra = m ? m[1] : "";
    const rest = (attrs || "").replace(/class-extra="[^"]*"\s*/, "");
    return `<button class="${baseCls} ${extra}" ${dataAttrs} ${rest} ${style ? `style="${style}"` : ""}>${inner}</button>`;
  }

  // 答对后：显示讲解 + 「下一题 →」，由孩子读完讲解自己点（取代 850ms 自动跳题）
  function showExplainAndWait(text) {
    const g = activeGame;
    g.hintText = text;
    g.hintGood = true;
    g.awaitNext = true;
    renderStage();
  }

  // 分子分母只计原始题（!q._isRematch），避免末尾「趁热」回马枪虚高一次答对率
  function recordOriginalFirstTry(g, q, ok) {
    if (ok && !q._isRematch) g.firstTryCorrect += 1;
  }

  // 按单单元或「学校已学到第 maxUnit 单元」过滤题池（低单元题量偏少时兜底，永不空池）
  function filterByUnitScope(pool, unit, maxUnit, minKeep) {
    const keep = Math.max(1, minKeep || 2);
    if (unit && unit > 0) {
      const exact = pool.filter(x => Number(x.unit) === unit);
      if (exact.length >= keep) return exact;
    } else if (maxUnit && maxUnit > 0) {
      const learned = pool.filter(x => {
        const u = Number(x.unit);
        return !u || u <= maxUnit;
      });
      if (learned.length >= keep) return learned;
    }
    return pool;
  }

  const MATH_SYNC_UNIT_NUM = { "混合": 1, "测量": 2, "大数": 3, "空间": 4, "图形": 5, "乘除": 6, "小数": 7, "统计": 8 };

  // 生成九九乘法温柔拆解提示
  function mulBreakTip(a, b) {
    const ans = a * b;
    if (b > 2) {
      return `小魔法提示：先想 ${a} × ${b - 1} = ${a * (b - 1)}，再多加一个 ${a}，就是 ${a * (b - 1)} + ${a} = ${ans}！`;
    }
    return `小魔法提示：${a} × ${b} 就是 ${b} 个 ${a} 相加，等于 ${ans}！`;
  }

  // ---- 题目构造器 ----
  function buildMulQuestions(count, singlePair) {
    const st = window.AppStore.getState();
    const pairs = [];
    if (singlePair) {
      pairs.push(singlePair);
    } else {
      const allPairs = [];
      for (let a = 2; a <= 9; a++) {
        for (let b = a; b <= 9; b++) {
          const rec = st.mulMatrix[`${a}x${b}`];
          const disp = Math.random() < 0.5 ? [a, b] : [b, a];
          allPairs.push({
            id: `${a}x${b}`,
            a: disp[0],
            b: disp[1],
            topic: `row_${a}`,
            isWeak: Boolean(rec && (rec.status === "red" || rec.status === "yellow"))
          });
        }
      }
      const picked = window.LearningEngine && window.LearningEngine.pickSmartQuestions
        ? window.LearningEngine.pickSmartQuestions(allPairs, count, {
            bucket: "math_mul",
            keyFn: x => x.id,
            fsrsKeyFn: x => `mul:${x.id}`,
            topicFn: x => x.topic,
            extraPriorityFn: x => x.isWeak,
            dueRatio: 0.35
          })
        : shuffle(allPairs).slice(0, count);
      picked.forEach(p => pairs.push([p.a, p.b]));
    }
    return pairs.map(([a, b]) => {
      const ans = a * b;
      const distractors = new Set([ans]);
      const candidates = [ans + a, ans - a, ans + b, ans - b, ans + 1, ans - 1, ans + 10, (a + 1) * b, a * (b - 1)];
      shuffle(candidates).forEach(v => {
        if (v > 0 && v !== ans && distractors.size < 4) distractors.add(v);
      });
      while (distractors.size < 4) distractors.add(randInt(4, 81));
      return {
        type: "mul",
        a,
        b,
        answer: ans,
        input: "", // 口诀改为数字键盘「回忆作答」：提取练习比四选一「认出答案」记得牢得多
        options: shuffle(Array.from(distractors)),
        tip: mulBreakTip(a, b)
      };
    });
  }

  // 动态构建北师大三上两位数除以一位数整除拆分池（20+ 合法算式）
  function buildDivSplitPool() {
    const pool = [];
    [2, 3, 4].forEach(b => {
      const maxQ = Math.floor(9 / b);
      for (let q1 = 1; q1 <= maxQ; q1++) {
        for (let q2 = 1; q2 <= maxQ; q2++) {
          const tens = q1 * b * 10;
          const ones = q2 * b;
          const a = tens + ones;
          pool.push({ id: `div_${a}_${b}`, a, b, tens, ones, topic: `div_by_${b}` });
        }
      }
    });
    return pool;
  }

  function makeDivSplitQuestion(d) {
    const ans = d.a / d.b;
    const optSet = new Set([ans]);
    shuffle([ans + 2, ans - 2, ans + 10, ans - 10, ans + 1, ans + 3, ans * 2]).forEach(v => {
      if (v > 0 && v !== ans && optSet.size < 4) optSet.add(v);
    });
    while (optSet.size < 4) optSet.add(randInt(11, 49));
    return {
      type: "div_split",
      a: d.a,
      b: d.b,
      tens: d.tens,
      ones: d.ones,
      answer: ans,
      options: shuffle(Array.from(optSet)),
      tip: `拆分小魔法：把 ${d.a} 拆成 ${d.tens} 和 ${d.ones}；${d.tens} ÷ ${d.b} = ${d.tens / d.b}，${d.ones} ÷ ${d.b} = ${d.ones / d.b}，合起来就是 ${ans}！`
    };
  }

  // 生成竖式分步题目（3位进位加 / 3位退位减 / 2-3位乘1位 / 动态两位数除以1位拆分）
  function buildVerticalQuestions(kind, maxUnit) {
    const list = [];
    const modes = kind === "mix"
      ? (maxUnit && maxUnit < 6 ? shuffle(["add", "sub", "add", "sub"]) : shuffle(["add", "sub", "mul", "div"]))
      : [kind, kind, kind, kind];
    const divNeed = modes.filter(m => m === "div").length;
    const divPool = divNeed > 0 ? buildDivSplitPool() : [];
    const divPicked = divNeed > 0
      ? (window.LearningEngine && window.LearningEngine.pickSmartQuestions
          ? window.LearningEngine.pickSmartQuestions(divPool, divNeed, {
              bucket: "math_div_split",
              keyFn: x => x.id,
              topicFn: x => x.topic,
              dueRatio: 0.25
            })
          : shuffle(divPool).slice(0, divNeed))
      : [];
    let divIdx = 0;

    modes.forEach(m => {
      if (m === "add") {
        // 保证至少一次进位
        let a = randInt(125, 689);
        let b = randInt(136, 398);
        if ((a % 10) + (b % 10) < 10) a = Math.floor(a / 10) * 10 + randInt(6, 9);
        list.push(makeAddSteps(a, b));
      } else if (m === "sub") {
        // 保证至少一次退位
        let a = randInt(312, 854);
        let b = randInt(127, a - 45);
        if ((a % 10) >= (b % 10)) {
          a = Math.floor(a / 10) * 10 + randInt(0, 4);
          b = Math.floor(b / 10) * 10 + randInt(6, 9);
          if (b >= a) a += 200;
        }
        list.push(makeSubSteps(a, b));
      } else if (m === "mul") {
        const a = Math.random() < 0.55 ? randInt(23, 89) : randInt(114, 248);
        const b = randInt(3, 8);
        list.push(makeMulSteps(a, b));
      } else {
        const d = divPicked[divIdx++] || divPool[0];
        list.push(makeDivSplitQuestion(d));
      }
    });
    return list;
  }

  function makeAddSteps(a, b) {
    const sum = a + b;
    const sumStr = String(sum);
    const cols = sumStr.length;
    const aDigits = String(a).padStart(cols, " ").split("");
    const bDigits = String(b).padStart(cols, " ").split("");
    const steps = [];
    let carry = 0;
    for (let pos = cols - 1; pos >= 0; pos--) {
      const da = aDigits[pos] === " " ? 0 : Number(aDigits[pos]);
      const db = bDigits[pos] === " " ? 0 : Number(bDigits[pos]);
      const total = da + db + carry;
      const digit = total % 10;
      const nextCarry = Math.floor(total / 10);
      const placeNames = ["个位", "十位", "百位", "千位"];
      const pName = placeNames[cols - 1 - pos] || "高位";
      const explain = carry > 0
        ? `${pName}：${da} + ${db} + 进位${carry} = ${total}${nextCarry ? `，写 ${digit} 向前进 ${nextCarry}` : `，写 ${digit}`}`
        : `${pName}：${da} + ${db} = ${total}${nextCarry ? `，写 ${digit} 向前进 ${nextCarry}` : `，写 ${digit}`}`;
      steps.push({ pos, expected: digit, carryIn: carry, carryOut: nextCarry, pName, explain });
      carry = nextCarry;
    }
    return { type: "vertical", op: "+", a, b, answer: sum, cols, aDigits, bDigits, steps, stepIdx: 0, filled: {}, carries: {}, borrows: {} };
  }

  function makeSubSteps(a, b) {
    const diff = a - b;
    const cols = String(a).length;
    const aDigits = String(a).padStart(cols, " ").split("");
    const bDigits = String(b).padStart(cols, " ").split("");
    const diffStr = String(diff).padStart(cols, "0");
    const steps = [];
    let borrow = 0;
    for (let pos = cols - 1; pos >= 0; pos--) {
      const rawA = aDigits[pos] === " " ? 0 : Number(aDigits[pos]);
      const db = bDigits[pos] === " " ? 0 : Number(bDigits[pos]);
      let curA = rawA - borrow;
      let nextBorrow = 0;
      if (curA < db) {
        curA += 10;
        nextBorrow = 1;
      }
      const digit = curA - db;
      const placeNames = ["个位", "十位", "百位", "千位"];
      const pName = placeNames[cols - 1 - pos] || "高位";
      let explain = `${pName}：`;
      if (borrow > 0) explain += `先减掉被借走的 1，`;
      if (nextBorrow > 0) {
        explain += `不够减 ${db}，向前一位借 1 当 10，用 ${curA} - ${db} = ${digit}`;
      } else {
        explain += `${curA} - ${db} = ${digit}`;
      }
      // 跳过最高位为 0 的前导零（只要不是个位）
      if (pos === 0 && digit === 0 && diffStr[0] === "0") {
        // 不要求填最高位前导 0
      } else {
        steps.push({ pos, expected: digit, borrowIn: borrow, borrowOut: nextBorrow, pName, explain });
      }
      borrow = nextBorrow;
    }
    return { type: "vertical", op: "-", a, b, answer: diff, cols, aDigits, bDigits, steps, stepIdx: 0, filled: {}, carries: {}, borrows: {} };
  }

  function makeMulSteps(a, b) {
    const prod = a * b;
    const cols = String(prod).length;
    const aDigits = String(a).padStart(cols, " ").split("");
    const bDigits = String(b).padStart(cols, " ").split("");
    const steps = [];
    let carry = 0;
    for (let pos = cols - 1; pos >= 0; pos--) {
      const da = aDigits[pos] === " " ? 0 : Number(aDigits[pos]);
      const total = da * b + carry;
      const digit = total % 10;
      const nextCarry = Math.floor(total / 10);
      const placeNames = ["个位", "十位", "百位", "千位"];
      const pName = placeNames[cols - 1 - pos] || "高位";
      let explain;
      if (aDigits[pos] === " ") {
        explain = `${pName}：直接落下来进位的 ${carry}`;
      } else {
        explain = carry > 0
          ? `${pName}：${da} × ${b} + 进位${carry} = ${total}${nextCarry ? `，写 ${digit} 进 ${nextCarry}` : `，写 ${digit}`}`
          : `${pName}：${da} × ${b} = ${total}${nextCarry ? `，写 ${digit} 进 ${nextCarry}` : `，写 ${digit}`}`;
      }
      steps.push({ pos, expected: digit, carryIn: carry, carryOut: nextCarry, pName, explain });
      carry = nextCarry;
    }
    return { type: "vertical", op: "×", a, b, answer: prod, cols, aDigits, bDigits, steps, stepIdx: 0, filled: {}, carries: {}, borrows: {} };
  }

  // 动态生成北师大三上混合运算两步法（6 类合法模板：无负数、无余数、千题千面）
  function buildDynamicMixedOrderQuestions(count) {
    const generators = [
      // 1. A + B × C（先乘后加）
      () => {
        const a = randInt(12, 48);
        const b = randInt(3, 9);
        const c = randInt(3, 8);
        const firstVal = b * c;
        const finalVal = a + firstVal;
        const trap = (a + b) * c;
        return {
          expr: `${a} + ${b} × ${c}`,
          stepChoices: shuffle([`${a} + ${b}`, `${b} × ${c}`]),
          firstStep: `${b} × ${c}`,
          firstVal,
          finalVal,
          trap,
          tip: `有加有乘，先算乘法再算加法：${b}×${c}=${firstVal}，再算 ${a}+${firstVal}=${finalVal}`
        };
      },
      // 2. A - B × C（先乘后减）
      () => {
        const b = randInt(3, 8);
        const c = randInt(3, 8);
        const firstVal = b * c;
        const a = firstVal + randInt(8, 36);
        const finalVal = a - firstVal;
        const trap = Math.max(1, (a - b) * c);
        return {
          expr: `${a} - ${b} × ${c}`,
          stepChoices: shuffle([`${a} - ${b}`, `${b} × ${c}`]),
          firstStep: `${b} × ${c}`,
          firstVal,
          finalVal,
          trap,
          tip: `有减有乘，先算乘法再算减法：${b}×${c}=${firstVal}，再算 ${a}-${firstVal}=${finalVal}`
        };
      },
      // 3. (A + B) ÷ C（先括号后整除）
      () => {
        const c = randInt(3, 8);
        const finalVal = randInt(4, 9);
        const firstVal = c * finalVal;
        const a = randInt(Math.max(4, Math.floor(firstVal * 0.3)), firstVal - 4);
        const b = firstVal - a;
        return {
          expr: `(${a} + ${b}) ÷ ${c}`,
          stepChoices: shuffle([`${a} + ${b}`, `${b} ÷ ${c}`]),
          firstStep: `${a} + ${b}`,
          firstVal,
          finalVal,
          trap: finalVal + randInt(2, 6),
          tip: `有小括号老大最先算：${a}+${b}=${firstVal}，再算 ${firstVal}÷${c}=${finalVal}`
        };
      },
      // 4. A + D ÷ C（先除后加）
      () => {
        const c = randInt(3, 9);
        const firstVal = randInt(3, 9);
        const d = c * firstVal;
        const a = randInt(14, 52);
        const finalVal = a + firstVal;
        return {
          expr: `${a} + ${d} ÷ ${c}`,
          stepChoices: shuffle([`${a} + ${d}`, `${d} ÷ ${c}`]),
          firstStep: `${d} ÷ ${c}`,
          firstVal,
          finalVal,
          trap: finalVal + c,
          tip: `有加有除，先算除法再算加法：${d}÷${c}=${firstVal}，再算 ${a}+${firstVal}=${finalVal}`
        };
      },
      // 5. A × (B - C)（先括号后乘）
      () => {
        const a = randInt(4, 9);
        const firstVal = randInt(3, 9);
        const c = randInt(4, 12);
        const b = firstVal + c;
        const finalVal = a * firstVal;
        const trap = a * b - c;
        return {
          expr: `${a} × (${b} - ${c})`,
          stepChoices: shuffle([`${a} × ${b}`, `${b} - ${c}`]),
          firstStep: `${b} - ${c}`,
          firstVal,
          finalVal,
          trap,
          tip: `先算小括号里面：${b}-${c}=${firstVal}，再算 ${a}×${firstVal}=${finalVal}`
        };
      },
      // 6. A - D ÷ C（先除后减）
      () => {
        const c = randInt(3, 9);
        const firstVal = randInt(3, 9);
        const d = c * firstVal;
        const a = firstVal + randInt(16, 58);
        const finalVal = a - firstVal;
        return {
          expr: `${a} - ${d} ÷ ${c}`,
          stepChoices: shuffle([`${a} - ${d}`, `${d} ÷ ${c}`]),
          firstStep: `${d} ÷ ${c}`,
          firstVal,
          finalVal,
          trap: a + firstVal,
          tip: `有减有除，先算除法：${d}÷${c}=${firstVal}，再算 ${a}-${firstVal}=${finalVal}`
        };
      }
    ];

    const pickedGens = shuffle(generators).slice(0, Math.min(count, generators.length));
    return pickedGens.map(gen => {
      const m = gen();
      const opts = new Set([m.finalVal]);
      const candidates = [m.trap, m.finalVal + 6, m.finalVal - 5, m.finalVal + 10, m.firstVal + 10, m.finalVal + 3, m.finalVal - 3];
      shuffle(candidates).forEach(v => {
        if (v > 0 && v !== m.finalVal && opts.size < 4) opts.add(v);
      });
      while (opts.size < 4) opts.add(randInt(5, 95));
      return {
        type: "mixed_order",
        stage: 1, // 1=选先算哪步，2=选最终答案
        expr: m.expr,
        stepChoices: m.stepChoices,
        firstStep: m.firstStep,
        firstVal: m.firstVal,
        finalVal: m.finalVal,
        tip: m.tip,
        finalOptions: shuffle(Array.from(opts))
      };
    });
  }

  function buildMathSyncQuestions(unit, maxUnit) {
    const mixed = buildDynamicMixedOrderQuestions(3);
    const syncPool = (window.APP_DATA.mathSyncQuestions || []).map((s, i) => Object.assign({ _id: `ms_${i}` }, s));
    let filtered = syncPool;
    if (unit === 2) {
      const sub = syncPool.filter(x => x.unit === "测量");
      if (sub.length >= 2) filtered = sub;
    } else if (unit === 7) {
      const sub = syncPool.filter(x => x.unit === "小数");
      if (sub.length >= 2) filtered = sub;
    } else if (unit === 6) {
      const sub = syncPool.filter(x => x.unit === "乘除");
      if (sub.length >= 2) filtered = sub;
    } else if (maxUnit && maxUnit > 0) {
      const sub = syncPool.filter(x => {
        const uNum = MATH_SYNC_UNIT_NUM[x.unit] || Number(x.unit) || 1;
        return uNum <= maxUnit;
      });
      if (sub.length >= 2) filtered = sub;
      else return buildDynamicMixedOrderQuestions(6); // 第 1 单元仅学混合运算时全出混合运算
    }
    const pickedSync = window.LearningEngine && window.LearningEngine.pickSmartQuestions
      ? window.LearningEngine.pickSmartQuestions(filtered, 3, {
          bucket: unit ? `math_sync_u${unit}` : (maxUnit && maxUnit < 8 ? `math_sync_le${maxUnit}` : "math_sync"),
          keyFn: x => x._id,
          topicFn: x => x.unit || "sync",
          dueRatio: 0.35
        })
      : shuffle(filtered).slice(0, 3);
    const syncs = pickedSync.map(s => ({
      type: "mcq_math",
      ...s,
      options: shuffle(s.options)
    }));
    // 交替穿插混合运算与小数/测量题，每次进入不同开局
    const combined = Math.random() < 0.5
      ? [mixed[0], syncs[0], mixed[1], syncs[1], mixed[2], syncs[2]]
      : [syncs[0], mixed[0], syncs[1], mixed[1], syncs[2], mixed[2]];
    return combined.filter(Boolean);
  }

  function buildMathShapeQuestions(count, unit, maxUnit) {
    let pool = (window.APP_DATA.mathShapes || []).map((x, i) => Object.assign({ _id: x.id || `msh_${i}` }, x));
    pool = filterByUnitScope(pool, unit, maxUnit, 2);
    const picked = window.LearningEngine && window.LearningEngine.pickSmartQuestions
      ? window.LearningEngine.pickSmartQuestions(pool, count, {
          bucket: unit ? `math_shape_u${unit}` : "math_shape",
          keyFn: x => x._id,
          topicFn: x => x.unitLabel || `u${x.unit || 0}`,
          dueRatio: 0.35
        })
      : shuffle(pool).slice(0, count);
    return picked.map(s => ({
      type: "mcq_math",
      unit: s.unitLabel || "图形与观察",
      q: s.q,
      answer: s.answer,
      options: shuffle(s.options),
      hint: s.hint
    }));
  }

  function buildMathWordQuestions(count, unit, maxUnit) {
    let pool = (window.APP_DATA.mathWordProblems || []).map((x, i) => Object.assign({ _id: x.id || `mwp_${i}` }, x));
    pool = filterByUnitScope(pool, unit, maxUnit, 2);
    const picked = window.LearningEngine && window.LearningEngine.pickSmartQuestions
      ? window.LearningEngine.pickSmartQuestions(pool, count, {
          bucket: unit ? `math_word_u${unit}` : "math_word",
          keyFn: x => x._id,
          topicFn: x => x.unitLabel || `u${x.unit || 0}`,
          dueRatio: 0.35
        })
      : shuffle(pool).slice(0, count);
    return picked.map(w => ({
      type: "math_word",
      stage: 1,
      ...w,
      stepChoices: shuffle([w.stepPrompt, w.stepWrong]),
      finalOptions: shuffle(w.finalOptions)
    }));
  }

  // ---- 英语题目构造器（防重冷却 + 跨单元均衡轮抽 + 红灯词/FSRS 精准召回） ----
  function pickEnglishWords(count, unitFilter, bucketName, extraFilter, maxUnit) {
    const st = window.AppStore.getState();
    let pool = window.APP_DATA.englishWords.slice();
    if (extraFilter) pool = pool.filter(extraFilter);
    if (unitFilter && unitFilter.length) {
      const sub = pool.filter(w => unitFilter.includes(w.unit));
      if (sub.length >= Math.min(count, 3)) pool = sub;
    } else if (maxUnit && maxUnit > 0) {
      const sub = pool.filter(w => !w.unit || w.unit <= maxUnit);
      if (sub.length >= Math.min(count, 3)) pool = sub;
    }
    if (window.LearningEngine && window.LearningEngine.pickSmartQuestions) {
      return window.LearningEngine.pickSmartQuestions(pool, count, {
        bucket: bucketName || "eng_words",
        keyFn: w => w.id,
        fsrsKeyFn: w => `eng:${w.id}`,
        topicFn: w => `u${w.unit}`,
        extraPriorityFn: w => st.engMastery[w.id]?.status === "red",
        dueRatio: 0.35
      });
    }
    return shuffle(pool).slice(0, count);
  }

  function buildEngListenQuestions(count, unit, maxUnit) {
    const uFilter = unit && unit > 0 ? [unit] : null;
    const targets = pickEnglishWords(count, uFilter, unit ? `eng_listen_u${unit}` : "eng_listen", null, maxUnit);
    const all = window.APP_DATA.englishWords;
    return targets.map((w, idx) => {
      const others = shuffle(all.filter(x => x.id !== w.id && x.meaning !== w.meaning)).slice(0, 3);
      return {
        type: idx % 2 === 0 ? "eng_listen_pic" : "eng_pic_word",
        wordObj: w,
        options: shuffle([w, ...others])
      };
    });
  }

  function buildEngDialogueQuestions(count, unit, maxUnit) {
    let pool = window.APP_DATA.englishDialogues.map((d, i) => Object.assign({ _id: d.id || `edlg_${i}` }, d));
    pool = filterByUnitScope(pool, unit, maxUnit, 2);
    const picked = window.LearningEngine && window.LearningEngine.pickSmartQuestions
      ? window.LearningEngine.pickSmartQuestions(pool, count, {
          bucket: unit ? `eng_dlg_u${unit}` : "eng_dialogue",
          keyFn: d => d._id,
          topicFn: d => `u${d.unit}`,
          dueRatio: 0.35
        })
      : shuffle(pool).slice(0, count);
    return picked.map(d => ({
      type: "eng_dialogue",
      ...d,
      options: shuffle(d.options)
    }));
  }

  // ---- 三上全册 88 词自然拼读音节切分表（用于记忆卡按音节色块可视化） ----
  const ENG_SYLLABLES = {
    name: ["name"], nice: ["nice"], ear: ["ear"], hand: ["hand"], eye: ["eye"],
    mouth: ["mouth"], arm: ["arm"], share: ["share"], smile: ["smile"],
    listen: ["lis", "ten"], help: ["help"], friend: ["friend"], good: ["good"],
    mum: ["mum"], dad: ["dad"], grandma: ["grand", "ma"], grandpa: ["grand", "pa"],
    mother: ["moth", "er"], father: ["fa", "ther"], sister: ["sis", "ter"],
    brother: ["broth", "er"], family: ["fam", "i", "ly"], baby: ["ba", "by"],
    uncle: ["un", "cle"], aunt: ["aunt"], cousin: ["cous", "in"], big: ["big"], small: ["small"],
    pet: ["pet"], dog: ["dog"], cat: ["cat"], fish: ["fish"], bird: ["bird"],
    rabbit: ["rab", "bit"], zoo: ["zoo"], fox: ["fox"], panda: ["pan", "da"],
    cute: ["cute"], monkey: ["mon", "key"], tiger: ["ti", "ger"],
    elephant: ["el", "e", "phant"], lion: ["li", "on"], giraffe: ["gi", "raffe"],
    tall: ["tall"], fast: ["fast"],
    apple: ["ap", "ple"], banana: ["ba", "na", "na"], orange: ["or", "ange"],
    grape: ["grape"], farm: ["farm"], air: ["air"], school: ["school"],
    garden: ["gar", "den"], water: ["wa", "ter"], flower: ["flow", "er"],
    grass: ["grass"], tree: ["tree"], sun: ["sun"], plant: ["plant"],
    colour: ["col", "our"], red: ["red"], blue: ["blue"], green: ["green"],
    yellow: ["yel", "low"], purple: ["pur", "ple"], brown: ["brown"],
    pink: ["pink"], white: ["white"], black: ["black"], bear: ["bear"],
    duck: ["duck"], sea: ["sea"], draw: ["draw"],
    one: ["one"], two: ["two"], three: ["three"], four: ["four"], five: ["five"],
    six: ["six"], seven: ["sev", "en"], eight: ["eight"], nine: ["nine"], ten: ["ten"],
    cake: ["cake"], eat: ["eat"], cut: ["cut"], old: ["old"], year: ["year"]
  };

  function getWordSyllables(word) {
    const clean = String(word || "").toLowerCase().replace(/[^a-z]/g, "");
    return ENG_SYLLABLES[clean] || [clean];
  }

  // 生成「目标词字母 + 2 枚音近/形近易混词外干扰字母」防乱点凑对积木池
  const DECOY_NEIGHBORS = {
    a: ["e", "o", "u"], e: ["a", "i", "o"], i: ["e", "y", "a"], o: ["a", "u", "e"], u: ["o", "a", "e"],
    b: ["d", "p", "h"], d: ["b", "t", "p"], p: ["b", "q", "t"], m: ["n", "w", "r"], n: ["m", "r", "l"],
    c: ["s", "k", "g"], k: ["c", "g", "t"], g: ["j", "q", "c"], t: ["d", "f", "l"], f: ["v", "t", "p"],
    s: ["c", "z", "x"], r: ["l", "n", "t"], l: ["r", "i", "t"], w: ["m", "v", "u"], y: ["i", "j", "v"],
    h: ["n", "b", "k"], v: ["f", "w", "u"], z: ["s", "x", "c"], j: ["g", "y", "i"], q: ["p", "g", "k"], x: ["s", "z", "k"]
  };

  function makeSpellQuestionObj(w, isRematch) {
    const letters = w.word.toLowerCase().split("");
    const letterSet = new Set(letters);
    const decoys = [];
    const candPool = [];
    letters.forEach(ch => {
      (DECOY_NEIGHBORS[ch] || []).forEach(d => {
        if (!letterSet.has(d)) candPool.push(d);
      });
    });
    const fallback = "aeioudpbmnrsltcfgh".split("").filter(ch => !letterSet.has(ch));
    const merged = shuffle([...new Set(candPool)]).concat(shuffle(fallback));
    for (const d of merged) {
      if (decoys.length >= 2) break;
      if (!decoys.includes(d)) decoys.push(d);
    }
    const rawTiles = [
      ...letters.map((ch, idx) => ({ id: idx, ch, isDecoy: false })),
      ...decoys.map((ch, idx) => ({ id: letters.length + idx, ch, isDecoy: true }))
    ];
    return {
      type: "eng_spell",
      wordObj: w,
      letters,
      tiles: shuffle(rawTiles),
      picked: [],         // 按顺序锁定的正确 tile ids
      slotWrongCount: 0,  // 当前空格连续点错次数
      scaffActive: false, // 连错 2 次触发自然拼读示范模板
      usedScaffold: false,// 是否靠提示/熔断示范完成（用于触发末尾无提示回马枪）
      solved: false,
      _isRematch: !!isRematch,
      _rematched: !!isRematch
    };
  }

  function buildEngSpellQuestions(count, unit, maxUnit) {
    const uFilter = unit && unit > 0 ? [unit] : null;
    // 优先选 3-7 个字母的词，降低三年级女孩挫败感，且跨单元防重轮抽
    const targets = pickEnglishWords(
      count,
      uFilter,
      unit ? `eng_spell_u${unit}` : "eng_spell",
      w => /^[a-z]{3,7}$/i.test(w.word),
      maxUnit
    );
    return targets.map(w => makeSpellQuestionObj(w, false));
  }

  function buildEngPhonicsQuestions(count, unit, maxUnit) {
    let pool = (window.APP_DATA.englishPhonics || []).map((p, i) => Object.assign({ _id: p.id || `eph_${i}` }, p));
    pool = filterByUnitScope(pool, unit, maxUnit, 3);
    const picked = window.LearningEngine && window.LearningEngine.pickSmartQuestions
      ? window.LearningEngine.pickSmartQuestions(pool, count, {
          bucket: unit ? `eng_phonics_u${unit}` : "eng_phonics",
          keyFn: p => p._id,
          topicFn: p => `u${p.unit}_${p.pos || "first"}`,
          dueRatio: 0.35
        })
      : shuffle(pool).slice(0, count);
    return picked.map(p => ({
      type: "eng_phonics",
      ...p,
      target: p.letter[0].toLowerCase(),
      options: shuffle(p.options)
    }));
  }

  // ---- 语文题目构造器（防重冷却 + 跨单元轮抽 + 30% FSRS 精准召回） ----
  function buildCnVocabQuestions(count, unit, maxUnit) {
    let all = window.APP_DATA.chineseVocab.slice();
    all = filterByUnitScope(all, unit, maxUnit, 3);
    const picked = window.LearningEngine && window.LearningEngine.pickSmartQuestions
      ? window.LearningEngine.pickSmartQuestions(all, count, {
          bucket: unit ? `cn_vocab_u${unit}` : "cn_vocab",
          keyFn: v => v.id,
          fsrsKeyFn: v => `cn:${v.id}`,
          topicFn: v => `u${v.unit}`,
          dueRatio: 0.35
        })
      : shuffle(all).slice(0, count);
    return picked.map(v => ({
      type: "cn_vocab",
      ...v,
      options: shuffle(v.options)
    }));
  }

  function buildCnPoemQuestions(count, unit, maxUnit) {
    let pool = window.APP_DATA.chinesePoems.slice();
    pool = filterByUnitScope(pool, unit, maxUnit, 2);
    const picked = window.LearningEngine && window.LearningEngine.pickSmartQuestions
      ? window.LearningEngine.pickSmartQuestions(pool, count, {
          bucket: unit ? `cn_poem_u${unit}` : "cn_poem",
          keyFn: p => p.id,
          fsrsKeyFn: p => `cn:${p.id}`,
          topicFn: p => `u${p.unit}`,
          dueRatio: 0.35
        })
      : shuffle(pool).slice(0, count);
    return picked.map(p => ({
      type: "cn_poem",
      ...p,
      options: shuffle(p.options)
    }));
  }

  function buildCnPolyQuestions(count, unit, maxUnit) {
    let pool = window.APP_DATA.chinesePolyphones.slice();
    pool = filterByUnitScope(pool, unit, maxUnit, 2);
    const picked = window.LearningEngine && window.LearningEngine.pickSmartQuestions
      ? window.LearningEngine.pickSmartQuestions(pool, count, {
          bucket: unit ? `cn_poly_u${unit}` : "cn_poly",
          keyFn: p => p.id,
          fsrsKeyFn: p => `cn:${p.id}`,
          topicFn: p => `u${p.unit}`,
          dueRatio: 0.35
        })
      : shuffle(pool).slice(0, count);
    return picked.map(p => ({
      type: "cn_poly",
      ...p,
      options: shuffle(p.options)
    }));
  }

  function buildCnGardenQuestions(count, unit, maxUnit) {
    let pool = (window.APP_DATA.chineseGarden || []).slice();
    pool = filterByUnitScope(pool, unit, maxUnit, 2);
    const picked = window.LearningEngine && window.LearningEngine.pickSmartQuestions
      ? window.LearningEngine.pickSmartQuestions(pool, count, {
          bucket: unit ? `cn_garden_u${unit}` : "cn_garden",
          keyFn: g => g.id,
          fsrsKeyFn: g => `cn:${g.id}`,
          topicFn: g => `u${g.unit}_${g.kind || "g"}`,
          dueRatio: 0.35
        })
      : shuffle(pool).slice(0, count);
    return picked.map(g => ({
      type: "cn_garden",
      ...g,
      options: shuffle(g.options)
    }));
  }

  // ---- 启动入口 ----
  function start(mode, opts, onFinish) {
    onFinishCallback = onFinish || function () {};
    const unit = opts && opts.unit ? Number(opts.unit) : 0;
    const maxUnit = opts && opts.maxUnit ? Number(opts.maxUnit) : 0;
    const unitBadge = unit > 0 ? ` · 第${unit}单元` : "";
    let subject = "math";
    let title = "";
    let questions = [];

    if (mode === "math_mul") {
      subject = "math";
      title = opts && opts.singlePair ? `口诀专项 ${opts.singlePair[0]}×${opts.singlePair[1]}` : "九九乘法彩虹爆破";
      questions = buildMulQuestions(opts && opts.singlePair ? 1 : 6, opts && opts.singlePair);
    } else if (mode === "math_vertical") {
      subject = "math";
      const labelMap = { mix: "竖式分步亮灯板（综合）", add: "三位数进位加法竖式", sub: "三位数退位减法竖式", mul: "多位数乘一位数竖式" };
      title = labelMap[(opts && opts.kind) || "mix"] || "竖式分步亮灯板";
      questions = buildVerticalQuestions((opts && opts.kind) || "mix", maxUnit);
    } else if (mode === "math_sync") {
      subject = "math";
      title = maxUnit && maxUnit < 7 ? `三上同步（1~${maxUnit} 单元）` : "三上同步（混合运算+小数测量）";
      questions = buildMathSyncQuestions(unit, maxUnit);
    } else if (mode === "math_shape") {
      subject = "math";
      title = `图形与空间观察${unitBadge}`;
      questions = buildMathShapeQuestions(6, unit, maxUnit);
    } else if (mode === "math_word") {
      subject = "math";
      title = `两步应用题拆解${unitBadge}`;
      questions = buildMathWordQuestions(5, unit, maxUnit);
    } else if (mode === "eng_listen") {
      subject = "english";
      title = `英语听音认图大冒险${unit > 0 ? ` · Unit ${unit}` : ""}`;
      questions = buildEngListenQuestions(6, unit, maxUnit);
    } else if (mode === "eng_dialogue") {
      subject = "english";
      title = `英语情景问答小剧场${unit > 0 ? ` · Unit ${unit}` : ""}`;
      questions = buildEngDialogueQuestions(6, unit, maxUnit);
    } else if (mode === "eng_spell") {
      subject = "english";
      title = `字母积木拼词魔法${unit > 0 ? ` · Unit ${unit}` : ""}`;
      questions = buildEngSpellQuestions(5, unit, maxUnit);
    } else if (mode === "eng_phonics") {
      subject = "english";
      title = `26 字母自然拼读${unit > 0 ? ` · Unit ${unit}` : ""}`;
      questions = buildEngPhonicsQuestions(6, unit, maxUnit);
    } else if (mode === "cn_vocab") {
      subject = "chinese";
      title = `看拼音选字词小侦探${unitBadge}`;
      questions = buildCnVocabQuestions(6, unit, maxUnit);
    } else if (mode === "cn_poem") {
      subject = "chinese";
      title = `古诗与日积月累接龙${unitBadge}`;
      questions = buildCnPoemQuestions(6, unit, maxUnit);
    } else if (mode === "cn_poly") {
      subject = "chinese";
      title = `多音字读音大挑战${unitBadge}`;
      questions = buildCnPolyQuestions(5, unit, maxUnit);
    } else if (mode === "cn_garden") {
      subject = "chinese";
      title = `语文园地·词句段闯关${unitBadge}`;
      questions = buildCnGardenQuestions(6, unit, maxUnit);
    } else if (mode === "fsrs_rescue") {
      title = "记忆急救站（最值 3 分钟）";
      questions = buildFsrsRescueQuestions();
      // 按急救题里占比最多的学科记账（原版一律记成语文，做完口诀急救却点亮了语文关）
      const tally = { math: 0, english: 0, chinese: 0 };
      questions.forEach(x => {
        if (x.type === "mul") tally.math += 1;
        else if (String(x.type).startsWith("eng")) tally.english += 1;
        else tally.chinese += 1;
      });
      subject = Object.keys(tally).sort((a, b) => tally[b] - tally[a])[0];
    }

    activeGame = {
      mode,
      subject,
      title,
      questions,
      origTotal: questions.length,
      index: 0,
      firstTryCorrect: 0,
      hadWrongOnCurrent: false,
      wrongTriesOnCurrent: 0,
      rapidStreak: 0,
      pausedUntil: 0,
      rematchAdded: 0,
      anchorDone: false,
      questionStartAt: Date.now(),
      hintText: "",
      hintGood: false,
      awaitNext: false,
      completed: false,
      locked: false,
      singlePractice: !!(opts && opts.singlePair)
    };

    renderStage();
  }

  function closeStage() {
    clearTimeout(gamePauseTimer);
    window.AppSound.stopSpeech();
    const el = document.getElementById("game-overlay");
    if (el) el.remove();
    activeGame = null;
    if (onFinishCallback) onFinishCallback(false);
  }

  // 反盲猜温和暂停 + 门控两级提示（第1次绝不剧透答案，第2次才放 L2 并安排回马枪验证）
  function handleWrongWithGuard(q, l2Hint, textLen) {
    const g = activeGame;
    const elapsed = Date.now() - g.questionStartAt;
    g.hadWrongOnCurrent = true;
    g.wrongTriesOnCurrent = (g.wrongTriesOnCurrent || 0) + 1;

    const minMs = window.LearningEngine ? window.LearningEngine.getMinReadMs(textLen, q.type) : 900;
    if (elapsed < minMs) {
      g.rapidStreak = (g.rapidStreak || 0) + 1;
      if (g.rapidStreak >= 2) {
        g.pausedUntil = Date.now() + 2500;
        g.rapidStreak = 0;
        window.AppStore.recordRapidGuess(g.subject, g.title);
        g.hintText = "小猫提醒：慢一点不着急哦，先点一下「🔊 朗读」听清关键条件再选！";
        g.hintGood = false;
        renderStage();
        clearTimeout(gamePauseTimer);
        gamePauseTimer = setTimeout(() => {
          if (!activeGame) return;
          activeGame.pausedUntil = 0;
          renderStage();
        }, 2550);
        return;
      }
    } else {
      g.rapidStreak = 0;
    }

    // 门控两级提示：第 1 次错给 L1 方向线索（不剧透答案），第 2 次错才给 L2 完整拆解
    if (g.wrongTriesOnCurrent === 1 && window.LearningEngine) {
      g.hintText = `线索提示（L1）：${window.LearningEngine.buildL1Clue(q)}`;
    } else {
      g.hintText = `思路拆解（L2）：${l2Hint}`;
      // 靠 L2 提示才过的难点，本关末尾追加 1 道回马枪复查（最多追加 2 题）
      if (!q._rematched && g.rematchAdded < 2 && g.questions.length < 9) {
        q._rematched = true;
        g.rematchAdded += 1;
        const clone = Object.assign({}, q, {
          _rematched: true,
          _isRematch: true,
          _autoSpoken: false, // 修复：回马枪复查题沿用原题的已朗读标记，导致听音题不再自动播放
          _wrong: [],
          solved: false,
          stage: 1,
          input: "",
          options: q.options ? shuffle(q.options) : undefined,
          finalOptions: q.finalOptions ? shuffle(q.finalOptions) : undefined
        });
        g.questions.push(clone);
      }
    }
    g.hintGood = false;
    renderStage();
  }

  function ensureOverlay() {
    let el = document.getElementById("game-overlay");
    if (!el) {
      el = document.createElement("div");
      el.id = "game-overlay";
      el.className = "game-overlay";
      document.body.appendChild(el);
    }
    return el;
  }

  function renderStage() {
    if (!activeGame) return;
    const overlay = ensureOverlay();
    const g = activeGame;
    if (g.index >= g.questions.length) {
      if (!g.singlePractice && !g.anchorDone && window.LearningEngine) {
        renderConceptAnchor(overlay);
      } else {
        renderComplete(overlay);
      }
      return;
    }

    const q = g.questions[g.index];
    const pct = Math.round((g.index / g.questions.length) * 100);
    const isPaused = Date.now() < (g.pausedUntil || 0);
    const lockCls = isPaused ? "is-metacog-locked" : "";
    const rematchBadge = q._isRematch ? `<span class="rematch-badge">回马枪复查</span>` : "";
    let bodyHtml = "";

    if (q.type === "mul") {
      const digits = String(q.answer).length;
      const shown = q.input ? escHtml(q.input) : "?";
      const readyConfirm = digits >= 2 && (q.input || "").length === digits;
      bodyHtml = `
        <span class="q-tag">⚡ 九九乘法口诀 · 自己想出来再按数字 ${rematchBadge}</span>
        <div class="q-big-expr">${q.a} × ${q.b} = <span class="mul-input-box ${q.input ? "has-val" : ""}">${shown}</span></div>
        <div class="cog-sub-note" style="text-align:center;">${digits === 1 ? "答案是 1 位数，按下数字自动检查" : "答案是 2 位数，按好数字后点「✓ 确定」提交（按偏可先点清除）"}</div>
        <div class="numpad ${lockCls} ${g.awaitNext ? "is-metacog-locked" : ""}">
          ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button class="num-key" data-action="mul-digit" data-val="${n}">${n}</button>`).join("")}
        </div>
        <div class="numpad-actions">
          <button class="btn btn-soft btn-sm" data-action="mul-clear">⌫ 清除重按</button>
          ${digits >= 2 ? `<button class="btn btn-primary btn-sm" data-action="mul-submit" ${readyConfirm ? "" : "disabled"}>✓ 确定提交</button>` : ""}
        </div>
      `;
    } else if (q.type === "vertical") {
      bodyHtml = renderVerticalHtml(q);
    } else if (q.type === "div_split") {
      bodyHtml = `
        <span class="q-tag">✂️ 除法拆分小魔法（北师大三上）</span>
        <div class="q-big-expr">${q.a} ÷ ${q.b} = ?</div>
        <div style="font-size:13px;color:var(--text-muted);margin-bottom:8px;">${g.wrongTriesOnCurrent > 0 ? `提示：把 ${q.a} 拆成 ${q.tens} 和 ${q.ones}，分别除以 ${q.b} 再相加` : `先想一想：${q.a} 可以拆成哪两个好除的数？`}</div>
        <div class="options-grid ${lockCls}">
          ${q.options.map(v => optBtn("option-btn", optAttrs(q, `d:${v}`, v === q.answer), v, `data-action="ans-div" data-val="${v}"`)).join("")}
        </div>
      `;
    } else if (q.type === "mixed_order") {
      if (q.stage === 1) {
        bodyHtml = `
          <span class="q-tag">🚦 第1步：先点选「应该先算哪一步」？</span>
          <div class="q-big-expr" style="font-size:30px;">${escHtml(q.expr)}</div>
          <div class="options-grid">
            ${q.stepChoices.map(s => optBtn("option-btn", optAttrs(q, `s1:${s}`, false), `先算 ${escHtml(s)}`, `data-action="ans-mixed-step" data-val="${escHtml(s)}"`)).join("")}
          </div>
        `;
      } else {
        bodyHtml = `
          <span class="q-tag" style="background:var(--mint-soft);color:var(--mint-dark);">✨ 第2步：先算的是 ${escHtml(q.firstStep)}，它等于几？最后又等于几？</span>
          <div class="q-big-expr" style="font-size:30px;">${escHtml(q.expr)} = ?</div>
          <div class="options-grid ${lockCls}">
            ${q.finalOptions.map(v => optBtn("option-btn", optAttrs(q, `s2:${v}`, v === q.finalVal), v, `data-action="ans-mixed-final" data-val="${v}"`)).join("")}
          </div>
        `;
      }
    } else if (q.type === "mcq_math") {
      bodyHtml = `
        <div class="q-top-flex">
          <span class="q-tag">📐 北师大三上 · ${escHtml(q.unit)} ${rematchBadge}</span>
          <button class="btn-voice-chip" data-action="speak-cn" data-text="${escHtml(q.q)}">🔊 朗读（再点慢放）</button>
        </div>
        <div class="q-text centered q-gb-body">${escHtml(q.q)}</div>
        <div class="options-grid ${lockCls} ${q.options.some(o => String(o).length > 6) ? "one-col" : ""}">
          ${q.options.map(o => optBtn("option-btn option-gb", optAttrs(q, `m:${o}`, o === q.answer), escHtml(o), `data-action="ans-math-mcq" data-val="${escHtml(o)}"`, `font-size:${String(o).length > 6 ? "16.5px" : "19px"};`)).join("")}
        </div>
      `;
    } else if (q.type === "math_word") {
      if (q.stage === 1) {
        bodyHtml = `
          <div class="q-top-flex">
            <span class="q-tag">🧩 第1步读题拆解 · ${escHtml(q.unitLabel)}</span>
            <button class="btn-voice-chip" data-action="speak-cn" data-text="${escHtml(q.story)}">🔊 朗读题目</button>
          </div>
          <div class="q-text q-gb-body">${escHtml(q.story)}</div>
          <div style="font-size:13px;font-weight:800;color:var(--trad-blue);margin-bottom:8px;">想一想：解题第 1 步应该先算什么？</div>
          <div class="options-grid one-col ${lockCls}">
            ${q.stepChoices.map(s => optBtn("option-btn option-gb", optAttrs(q, `w1:${s}`, false), escHtml(s), `data-action="ans-word-step" data-val="${escHtml(s)}"`, "font-size:16px;")).join("")}
          </div>
        `;
      } else {
        bodyHtml = `
          <div class="q-top-flex">
            <span class="q-tag" style="background:var(--wash-green);color:var(--trad-green);">✨ 第2步算出答案 · ${escHtml(q.unitLabel)}</span>
            <button class="btn-voice-chip" data-action="speak-cn" data-text="${escHtml(q.story)}">🔊 再听一遍</button>
          </div>
          <div class="q-text q-gb-body">${escHtml(q.story)}</div>
          <div style="font-size:13px;font-weight:800;color:var(--trad-green);margin-bottom:8px;">已理清第 1 步：${escHtml(q.stepPrompt)}</div>
          <div class="options-grid ${lockCls}">
            ${q.finalOptions.map(v => optBtn("option-btn option-gb", optAttrs(q, `w2:${v}`, Math.abs(Number(v) - q.finalAns) < 0.001), v, `data-action="ans-word-final" data-val="${v}"`)).join("")}
          </div>
        `;
      }
    } else if (q.type === "eng_phonics") {
      const posTip = q.pos === "last" ? "听一听尾音（最后一个字母）发什么音？" : "听一听首音（开头第 1 个字母）发什么音？";
      const isSolved = !!q.solved;
      const isLastQ = g.index >= g.questions.length - 1;
      bodyHtml = `
        <span class="q-tag" style="background:var(--wash-green);color:var(--trad-green);">${isSolved ? `✓ 答对啦 · 自然拼读 ${escHtml(q.sound)}` : `🔤 Unit ${q.unit} · 自然拼读 ${escHtml(q.sound)}`}</span>
        <div style="font-size:46px;line-height:1.15;margin:4px 0;">${q.emoji}</div>
        <div style="font-size:15px;font-weight:800;margin-bottom:6px;">${escHtml(q.meaning)}</div>
        ${isSolved ? `
          <div class="eng-memory-card" role="region" aria-label="自然拼读记忆卡">
            <div class="eng-phonics-answer-badge">${escHtml(q.letter)} <span>${escHtml(q.sound)}</span></div>
            <div class="eng-phonics-words">${escHtml(q.word)} · ${escHtml(q.word2)}</div>
            <div class="vd-tip" style="border-top:none;padding-top:2px;">🎵 拼读歌谣：${escHtml(q.chant)}</div>
          </div>
          <div class="vocab-dict-actions">
            <button class="btn btn-soft" data-action="speak" data-text="${escHtml(q.word + ', ' + q.word2)}" data-slow="0">🔊 再听例词</button>
            <button class="btn btn-primary foil-shimmer" data-action="stage-next">${isLastQ ? "完成本关 →" : "下一题 →"}</button>
          </div>
        ` : `
          <div style="font-size:12.5px;color:var(--muted);margin-bottom:8px;">${posTip}</div>
          <div class="audio-row">
            <button class="btn btn-mint btn-sm" data-action="speak" data-text="${escHtml(q.word + ', ' + q.word2)}" data-slow="0">🔊 听两个例词</button>
            <button class="btn btn-soft btn-sm" data-action="speak" data-text="${escHtml(q.word + ', ' + q.word2)}" data-slow="1">🐢 慢速听音</button>
          </div>
          <div class="options-grid ${lockCls}">
            ${q.options.map(o => optBtn("option-btn", optAttrs(q, `p:${o}`, false), escHtml(o.toUpperCase() + o), `data-action="ans-eng-phonics" data-val="${escHtml(o)}"`, "font-size:26px;font-family:var(--font-title);")).join("")}
          </div>
        `}
      `;
    } else if (q.type === "eng_listen_pic") {
      const w = q.wordObj;
      const isSolved = !!q.solved;
      const isLastQ = g.index >= g.questions.length - 1;
      if (isSolved) {
        bodyHtml = renderEngMemoryCard(w, q, isLastQ, "听音认图");
      } else {
        bodyHtml = `
          <span class="q-tag" style="background:var(--mint-soft);color:var(--mint-dark);">🔊 听声音，点出正确的图片 (${escHtml(w.unitName)}) ${rematchBadge}</span>
          <div class="audio-row">
            <button class="btn btn-mint" data-action="speak" data-text="${escHtml(w.word)}" data-slow="0">🔊 听单词</button>
            <button class="btn btn-soft" data-action="speak" data-text="${escHtml(w.word)}" data-slow="1">🐢 慢速读</button>
          </div>
          <div style="font-size:13px;color:var(--text-muted);">提示音标：${escHtml(w.phonetic)}</div>
          <div class="options-grid ${lockCls}">
            ${q.options.map(o => optBtn("option-btn", optAttrs(q, `e:${o.id}`, false),
              `<span class="opt-emoji">${o.emoji}</span><span class="opt-sub">${escHtml(o.meaning)}</span>`,
              `data-action="ans-eng-pic" data-id="${o.id}"`)).join("")}
          </div>
        `;
      }
    } else if (q.type === "eng_pic_word") {
      const w = q.wordObj;
      const isSolved = !!q.solved;
      const isLastQ = g.index >= g.questions.length - 1;
      if (isSolved) {
        bodyHtml = renderEngMemoryCard(w, q, isLastQ, "看图选词");
      } else {
        bodyHtml = `
          <span class="q-tag" style="background:var(--mint-soft);color:var(--mint-dark);">👀 看图选英语单词 (${escHtml(w.unitName)}) ${rematchBadge}</span>
          <div style="font-size:56px;line-height:1.2;margin:6px 0;">${w.emoji}</div>
          <div style="font-size:17px;font-weight:800;margin-bottom:8px;">${escHtml(w.meaning)}</div>
          <div class="audio-row">
            <button class="btn btn-soft btn-sm" data-action="speak" data-text="${escHtml(w.word)}" data-slow="1">🔊 听一下读音提示</button>
          </div>
          <div class="options-grid ${lockCls}">
            ${q.options.map(o => optBtn("option-btn", optAttrs(q, `e:${o.id}`, false),
              `<span>${escHtml(o.word)}</span><span class="opt-sub">${escHtml(o.phonetic)}</span>`,
              `data-action="ans-eng-pic" data-id="${o.id}"`)).join("")}
          </div>
        `;
      }
    } else if (q.type === "eng_dialogue") {
      bodyHtml = `
        <span class="q-tag" style="background:var(--mint-soft);color:var(--mint-dark);">💬 Unit ${q.unit} 课本情景对话</span>
        <div class="q-text centered" style="font-size:20px;color:var(--mint-dark);">“${escHtml(q.prompt)}”</div>
        <div style="font-size:13px;color:var(--text-muted);margin-bottom:8px;">（${escHtml(q.promptCn)}）怎么礼貌回答？</div>
        <div class="audio-row">
          <button class="btn btn-mint btn-sm" data-action="speak" data-text="${escHtml(q.prompt)}" data-slow="0">🔊 听句子</button>
          <button class="btn btn-soft btn-sm" data-action="speak" data-text="${escHtml(q.prompt)}" data-slow="1">🐢 慢读</button>
        </div>
        <div class="options-grid one-col ${lockCls}">
          ${q.options.map(o => optBtn("option-btn", optAttrs(q, `g:${o}`, o === q.answer), escHtml(o), `data-action="ans-eng-dlg" data-val="${escHtml(o)}"`, "font-size:16px;")).join("")}
        </div>
      `;
    } else if (q.type === "eng_spell") {
      const w = q.wordObj;
      const isSolved = !!q.solved;
      const isLastQ = g.index >= g.questions.length - 1;
      if (isSolved) {
        bodyHtml = renderEngMemoryCard(w, q, isLastQ, "拼词成功");
      } else {
        const curPos = q.picked.length;
        const syls = getWordSyllables(w.word);
        const slots = q.letters.map((ch, idx) => {
          const tileId = q.picked[idx];
          const tile = tileId !== undefined ? q.tiles.find(t => t.id === tileId) : null;
          const isCursor = idx === curPos;
          const ghost = !tile && q.scaffActive ? `<span class="slot-ghost">${escHtml(ch)}</span>` : "";
          return `<div class="letter-slot ${tile ? "filled" : ""} ${isCursor ? "is-cursor" : ""} ${q.scaffActive && isCursor ? "is-scaff-target" : ""}">${tile ? escHtml(tile.ch) : ghost}</div>`;
        }).join("");
        const pool = q.tiles.map(t => {
          const used = q.picked.includes(t.id);
          return `<button class="letter-tile ${used ? "used" : ""}" data-action="pick-letter" data-tid="${t.id}" ${used ? "disabled" : ""}>${escHtml(t.ch)}</button>`;
        }).join("");
        bodyHtml = `
          <span class="q-tag" style="background:var(--mint-soft);color:var(--mint-dark);">🧩 字母积木拼词 (${escHtml(w.unitName)}) ${rematchBadge}</span>
          <div style="font-size:44px;line-height:1.12;margin:4px 0;">${w.emoji}</div>
          <div style="font-size:18px;font-weight:800;">${escHtml(w.meaning)} <span style="font-size:13px;color:var(--text-muted);">${escHtml(w.phonetic)}</span></div>
          <div class="audio-row">
            <button class="btn btn-mint btn-sm" data-action="speak" data-text="${escHtml(w.word)}" data-slow="0">🔊 听发音</button>
            <button class="btn btn-soft btn-sm" data-action="speak" data-text="${escHtml(w.word)}" data-slow="1">🐢 慢读</button>
            <button class="btn btn-soft btn-sm" data-action="spell-hint">💡 提示这一格</button>
          </div>
          ${q.scaffActive ? `
            <div class="spell-scaffold-banner">
              <strong>自然拼读跟着点：</strong><span>${syls.map(s => `<mark>${escHtml(s)}</mark>`).join(" · ")}</span>（请按上面灰影亲手点完记住它！）
            </div>
          ` : `
            <div style="font-size:12px;color:var(--muted);margin-bottom:4px;">按顺序填亮框里的第 ${curPos + 1} 个字母（注意：下面藏了 2 块捣蛋干扰字母哦！）</div>
          `}
          <div class="letter-slots">${slots}</div>
          <div class="letter-pool">${pool}</div>
        `;
      }
    } else if (q.type === "cn_vocab") {
      const isSolved = !!q.solved;
      const chars = q.word.split("").map((ch, idx) => {
        if (idx !== q.maskIndex) return `<span>${escHtml(ch)}</span>`;
        return isSolved
          ? `<span class="q-mask-filled">${escHtml(ch)}</span>`
          : `<span class="q-mask-blank">?</span>`;
      }).join("");

      const synHtml = Array.isArray(q.syn) && q.syn.length
        ? `<div class="vd-rel-item"><span class="vd-chip chip-syn">近义</span><span class="vd-rel-words">${q.syn.map(escHtml).join(" / ")}</span></div>`
        : "";
      const antHtml = Array.isArray(q.ant) && q.ant.length
        ? `<div class="vd-rel-item"><span class="vd-chip chip-ant">反义</span><span class="vd-rel-words">${q.ant.map(escHtml).join(" / ")}</span></div>`
        : "";
      const isLastQ = g.index >= g.questions.length - 1;

      bodyHtml = `
        <div class="q-top-flex">
          <span class="q-tag" style="background:${isSolved ? "var(--wash-green)" : "var(--indigo-soft)"};color:${isSolved ? "var(--trad-green)" : "var(--indigo-dark)"};">${isSolved ? `✓ 答对啦 · 第 ${q.unit} 单元` : `✍️ 第 ${q.unit} 单元 · 看拼音选对字`} ${rematchBadge}</span>
          <button class="btn-voice-chip" data-action="speak-cn" data-text="${escHtml(q.word)}">🔊 听词音</button>
        </div>
        <div class="q-pinyin">${escHtml(q.pinyin)}</div>
        <div class="q-mask-word ${isSolved ? "is-complete" : ""}">${chars}</div>
        ${isSolved ? `
          <div class="vocab-dict-card" role="region" aria-label="词语解析卡片">
            ${q.meaning ? `
              <div class="vd-row">
                <span class="vd-lbl">词义</span>
                <div class="vd-val">${escHtml(q.meaning)}</div>
              </div>
            ` : ""}
            ${(synHtml || antHtml) ? `
              <div class="vd-rel-grid">${synHtml}${antHtml}</div>
            ` : ""}
            ${q.colloc ? `
              <div class="vd-row">
                <span class="vd-lbl lbl-gold">搭配</span>
                <div class="vd-val">${escHtml(q.colloc)}</div>
              </div>
            ` : ""}
            ${q.hint ? `
              <div class="vd-tip">💡 记字巧招：${escHtml(q.hint)}</div>
            ` : ""}
          </div>
          <div class="vocab-dict-actions">
            <button class="btn btn-soft" data-action="speak-cn" data-text="${escHtml(q.word)}">🔊 再听读音</button>
            <button class="btn btn-primary foil-shimmer" data-action="cn-vocab-next">${isLastQ ? "完成本关 →" : "下一题 →"}</button>
          </div>
        ` : `
          <div class="options-grid ${lockCls}">
            ${q.options.map(o => optBtn("option-btn option-gb", optAttrs(q, `v:${o}`, false), escHtml(o), `data-action="ans-cn-vocab" data-val="${escHtml(o)}"`, "font-size:28px;")).join("")}
          </div>
        `}
      `;
    } else if (q.type === "cn_poem") {
      const hasBlank = /_+/.test(q.prompt);
      const poemSpeakText = g.awaitNext && hasBlank
        ? q.prompt.replace(/_+/g, q.answer)
        : q.prompt.replace(/_+/g, "下一句是什么");
      bodyHtml = `
        <div class="q-top-flex">
          <span class="q-tag" style="background:var(--indigo-soft);color:var(--indigo-dark);">📜 ${escHtml(q.source)} ${rematchBadge}</span>
          <button class="btn-voice-chip" data-action="speak-cn" data-text="${escHtml(poemSpeakText)}">${g.awaitNext && hasBlank ? "🔊 朗读全句" : "🔊 朗读"}</button>
        </div>
        <div class="q-text q-gb-body">${g.awaitNext
          ? escHtml(q.prompt).replace(/_+/, `<span class="q-mask-filled">${escHtml(q.answer)}</span>`)
          : escHtml(q.prompt)}</div>
        <div class="options-grid one-col ${lockCls}">
          ${q.options.map(o => optBtn("option-btn option-gb", optAttrs(q, `pm:${o}`, o === q.answer), escHtml(o), `data-action="ans-cn-poem" data-val="${escHtml(o)}"`, "font-size:18px;")).join("")}
        </div>
      `;
    } else if (q.type === "cn_poly") {
      const highlighted = escHtml(q.sentence).replace(/【(.+?)】/, '<span style="color:var(--peach-dark);background:var(--peach-soft);padding:1px 6px;">$1</span>');
      bodyHtml = `
        <div class="q-top-flex">
          <span class="q-tag" style="background:var(--indigo-soft);color:var(--indigo-dark);">🔤 多音字（第 ${q.unit} 单元）${rematchBadge}</span>
        </div>
        <div class="q-text q-gb-body">${highlighted}</div>
        <div style="font-size:13.5px;color:var(--text-muted);margin-bottom:8px;">这句话里「${escHtml(q.char)}」应该读哪个音？</div>
        <div class="options-grid ${lockCls}">
          ${q.options.map(o => optBtn("option-btn option-gb", optAttrs(q, `py:${o}`, o === q.answer), escHtml(o), `data-action="ans-cn-poly" data-val="${escHtml(o)}"`, "font-size:23px;")).join("")}
        </div>
      `;
    } else if (q.type === "cn_garden") {
      bodyHtml = `
        <div class="q-top-flex">
          <span class="q-tag" style="background:var(--wash-red);color:var(--trad-red);">🌿 ${escHtml(q.tag)} ${rematchBadge}</span>
          <button class="btn-voice-chip" data-action="speak-cn" data-text="${escHtml(q.q)}">🔊 朗读题目</button>
        </div>
        <div class="q-text q-gb-body" style="white-space:pre-line;">${escHtml(q.q)}</div>
        <div class="options-grid one-col ${lockCls}">
          ${q.options.map(o => optBtn("option-btn option-gb", optAttrs(q, `cg:${o}`, o === q.answer), escHtml(o), `data-action="ans-cn-garden" data-val="${escHtml(o)}"`, "font-size:16.5px;")).join("")}
        </div>
      `;
    }

    overlay.innerHTML = `
      <div class="game-container">
        <div class="game-topbar">
          <button class="btn btn-soft btn-sm" id="btn-exit-game">✕ 退出</button>
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
          <div style="font-size:13px;font-weight:800;color:var(--text-muted);min-width:44px;text-align:right;">${g.index + 1}/${g.questions.length}</div>
        </div>
        <div style="font-size:14px;font-weight:800;color:var(--text-muted);margin-bottom:8px;text-align:center;">${escHtml(g.title)}</div>
        <div class="game-question-card">
          ${bodyHtml}
          ${g.hintText ? `<div class="hint-box ${g.hintGood ? "good" : ""}" role="status">${escHtml(g.hintText)}</div>` : ""}
          ${g.awaitNext ? `
            <button class="btn btn-primary btn-block" data-action="stage-next" style="margin-top:12px;">
              ${g.index >= g.questions.length - 1 ? "读懂啦，完成本关 →" : "读懂啦，下一题 →"}
            </button>` : ""}
        </div>
      </div>
    `;

    bindStageEvents(overlay);

    // 英语听音题仅在首次亮相时自动朗读一次（绝不打断逐字母落位音或答对后的逐字母亮灯拼读）
    if (!q._autoSpoken && !q.solved && !g.hintText) {
      if (q.type === "eng_listen_pic" || q.type === "eng_spell") {
        q._autoSpoken = true;
        setTimeout(() => {
          if (activeGame && activeGame.questions[activeGame.index] === q && !q.solved) {
            window.AppSound.speakEnglish(q.wordObj.word, false);
          }
        }, 220);
      } else if (q.type === "eng_phonics") {
        q._autoSpoken = true;
        setTimeout(() => {
          if (activeGame && activeGame.questions[activeGame.index] === q && !q.solved) {
            window.AppSound.speakEnglish(`${q.word}, ${q.word2}`, true);
          }
        }, 240);
      }
    }
  }

  function renderVerticalHtml(q) {
    const curStep = q.steps[q.stepIdx];
    const opLabel = q.op === "+" ? "进位加法竖式" : q.op === "-" ? "退位减法竖式" : "乘法竖式";
    const carryCells = [];
    for (let c = 0; c < q.cols; c++) {
      let badge = "";
      if (q.carries[c]) badge = `<span class="carry-badge">+${q.carries[c]}</span>`;
      else if (q.borrows[c]) badge = `<span class="borrow-dot" title="被借走1"></span>`;
      carryCells.push(`<div class="v-cell carry-row">${badge}</div>`);
    }
    const rowA = q.aDigits.map(d => `<div class="v-cell">${d === " " ? "" : d}</div>`).join("");
    const rowB = q.bDigits.map(d => `<div class="v-cell">${d === " " ? "" : d}</div>`).join("");
    const rowAns = [];
    for (let c = 0; c < q.cols; c++) {
      const isFilled = q.filled[c] !== undefined;
      const isActive = curStep && curStep.pos === c;
      const cls = isFilled ? "done" : (isActive ? "active" : "");
      rowAns.push(`<div class="v-input-box ${cls}">${isFilled ? q.filled[c] : (isActive ? "?" : "")}</div>`);
    }
    return `
      <span class="q-tag">🧮 ${opLabel} · 跟着亮灯格子一步步填</span>
      <div style="font-size:13.5px;font-weight:700;color:var(--amber-dark);margin-bottom:4px;">
        现在算 <strong>${curStep ? curStep.pName : ""}</strong>：点下方数字填入亮灯格
      </div>
      <div class="vertical-board">
        <div class="v-row"><div class="v-cell carry-row"></div>${carryCells.join("")}</div>
        <div class="v-row"><div class="v-cell op"></div>${rowA}</div>
        <div class="v-row"><div class="v-cell op">${q.op}</div>${rowB}</div>
        <div class="v-line"></div>
        <div class="v-row"><div class="v-cell op"></div>${rowAns.join("")}</div>
      </div>
      <div class="numpad">
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button class="num-key" data-action="v-digit" data-val="${n}">${n}</button>`).join("")}
      </div>
    `;
  }

  function bindStageEvents(overlay) {
    const exitBtn = overlay.querySelector("#btn-exit-game");
    if (exitBtn) exitBtn.onclick = () => { window.AppSound.playClick(); closeStage(); };

    overlay.querySelectorAll("[data-action]").forEach(btn => {
      btn.onclick = () => handleAction(btn);
    });
  }

  // ---- 英语答对定格：宣纸拼读记忆卡（音节色块 + 逐字母亮灯拼读 + 课本例句 + 手动下一题） ----
  function renderEngMemoryCard(w, q, isLastQ, tagPrefix) {
    const syls = getWordSyllables(w.word);
    let globalIdx = 0;
    const sylHtml = syls.map((chunk, cIdx) => {
      const tiles = chunk.split("").map(ch => {
        const idx = globalIdx++;
        return `<button type="button" class="eng-spell-tile tone-s${cIdx % 3}" data-action="speak-letter" data-ch="${escHtml(ch)}" data-sidx="${idx}">${escHtml(ch)}</button>`;
      }).join("");
      return `<span class="eng-syl-group">${tiles}</span>`;
    }).join(`<span class="eng-syl-dot" aria-hidden="true">·</span>`);

    const rematchNote = q.usedScaffold && !q._isRematch
      ? `<div class="eng-rematch-note">✨ 刚才跟着音节示范学会了它，待会儿本关末尾我会再考你 1 次独立默写哦！</div>`
      : "";

    return `
      <div class="q-top-flex">
        <span class="q-tag" style="background:var(--wash-green);color:var(--trad-green);">✓ ${escHtml(tagPrefix)} · ${escHtml(w.unitName)}</span>
        <button class="btn-voice-chip" data-action="speak" data-text="${escHtml(w.word)}" data-slow="0">🔊 整词</button>
      </div>
      <div class="eng-mem-hero">
        <span class="eng-mem-emoji">${w.emoji}</span>
        <div class="eng-mem-meaning-box">
          <div class="eng-mem-meaning">${escHtml(w.meaning)}</div>
          <div class="eng-mem-phonetic">${escHtml(w.phonetic)} · <span>${syls.map(escHtml).join(" · ")}</span></div>
        </div>
      </div>
      <div class="eng-spell-strip" id="eng-spell-strip" aria-label="逐字母拼读区">${sylHtml}</div>
      <div class="eng-spell-caption" id="eng-spell-caption">正在逐字母拼读并连读整词（点任意字母也能单独听音）</div>
      <div class="eng-memory-card" role="region" aria-label="课本例句卡片">
        <div class="eng-ex-row" data-action="speak" data-text="${escHtml(w.example)}" data-slow="0" role="button" tabindex="0">
          <div class="eng-ex-texts">
            <div class="eng-ex-en">${escHtml(w.example)}</div>
            <div class="eng-ex-cn">${escHtml(w.exampleCn || "")}</div>
          </div>
          <span class="eng-ex-play">🔊 听例句</span>
        </div>
        ${rematchNote}
      </div>
      <div class="vocab-dict-actions">
        <button class="btn btn-soft" data-action="replay-eng-spell" data-word="${escHtml(w.word)}">🔊 再听拼读</button>
        <button class="btn btn-primary foil-shimmer" data-action="stage-next">${isLastQ ? "完成本关 →" : "下一题 →"}</button>
      </div>
    `;
  }

  // 触发逐字母亮灯拼读 → 整词连读（纯 DOM class 切换，60fps 零整页重绘）
  function triggerEngSpellSpotlight(word) {
    if (!window.AppSound || !window.AppSound.speakEnglishSpell) return;
    window.AppSound.speakEnglishSpell(
      word,
      (stepIdx) => {
        const strip = document.getElementById("eng-spell-strip");
        const cap = document.getElementById("eng-spell-caption");
        if (!strip) return;
        const tiles = strip.querySelectorAll(".eng-spell-tile");
        tiles.forEach(t => t.classList.remove("is-speaking"));
        strip.classList.remove("is-whole-speaking");
        if (stepIdx >= 0 && stepIdx < tiles.length) {
          tiles[stepIdx].classList.add("is-speaking");
          if (cap) cap.textContent = `拼读第 ${stepIdx + 1}/${tiles.length} 个字母：${tiles[stepIdx].textContent.toUpperCase()}`;
        } else if (stepIdx === -1) {
          strip.classList.add("is-whole-speaking");
          if (cap) cap.textContent = `整词连读：${word} 🔊`;
        } else if (stepIdx === -2) {
          if (cap) cap.textContent = `跟读完成啦！点「🔊 再听拼读」可重听，记牢后点「下一题」`;
        }
      }
    );
  }

  function stepToNextQuestion() {
    if (!activeGame) return;
    window.AppSound.stopSpeech();
    activeGame.index += 1;
    activeGame.hadWrongOnCurrent = false;
    activeGame.wrongTriesOnCurrent = 0;
    activeGame.rapidStreak = 0;
    activeGame.pausedUntil = 0;
    activeGame.questionStartAt = Date.now();
    activeGame.hintText = "";
    activeGame.hintGood = false;
    activeGame.awaitNext = false;
    activeGame.locked = false;
    renderStage();
  }

  function advanceNext() {
    activeGame.locked = true;
    setTimeout(stepToNextQuestion, 850);
  }

  function handleAction(btn) {
    if (!activeGame || activeGame.locked) return;
    const g = activeGame;
    const q = g.questions[g.index];
    const action = btn.getAttribute("data-action");

    if (action === "speak") {
      const ok = window.AppSound.speakEnglish(btn.getAttribute("data-text"), btn.getAttribute("data-slow") === "1");
      if (!ok) window.AppUI && window.AppUI.toast("当前浏览器不支持自动语音，请用手机自带浏览器打开哦");
      return;
    }

    if (action === "speak-cn") {
      const res = window.AppSound.speakChinese(btn.getAttribute("data-text"));
      if (res && res.ok) {
        if (res.slow && window.AppUI) window.AppUI.toast("已切换为 0.72× 慢速清晰带读");
      } else if (window.AppUI) {
        window.AppUI.toast("当前浏览器暂不支持中文朗读");
      }
      return;
    }

    if (action === "speak-letter") {
      window.AppSound.speakEnglishLetter(btn.getAttribute("data-ch"));
      return;
    }

    if (action === "replay-eng-spell") {
      triggerEngSpellSpotlight(btn.getAttribute("data-word"));
      return;
    }

    if (action === "stage-next" || action === "cn-vocab-next") {
      window.AppSound.stopSpeech();
      window.AppSound.playClick();
      stepToNextQuestion();
      return;
    }

    if (g.awaitNext) return;
    if (Date.now() < (g.pausedUntil || 0)) return;

    if (action === "spell-hint") {
      if (q.solved) return;
      window.AppSound.playClick();
      const curPos = q.picked.length;
      const expectedCh = q.letters[curPos] || q.letters[0];
      q.usedScaffold = true;
      q.scaffActive = true;
      window.AppSound.speakEnglishLetter(expectedCh);
      g.hintText = `💡 第 ${curPos + 1} 个字母是「${expectedCh}」，已为你点亮音节灰影，跟着亲手点完它吧！`;
      g.hintGood = false;
      renderStage();
      return;
    }

    // 1. 九九乘法（数字键盘回忆作答：1位数即判，2位数显式点「确定提交」防手滑清空 goodDays）
    function submitMulAnswer() {
      const val = Number(q.input);
      const elapsed = Date.now() - g.questionStartAt;
      const mx = Math.min(q.a, q.b), my = Math.max(q.a, q.b);
      if (val === q.answer) {
        window.AppSound.playCorrect();
        const clean = !g.hadWrongOnCurrent;
        recordOriginalFirstTry(g, q, clean);
        window.AppStore.recordMulAttempt(q.a, q.b, clean, elapsed);
        if (window.LearningEngine) {
          const r = clean ? (elapsed <= 4500 ? 4 : 3) : 2;
          window.LearningEngine.reviewNode(`mul:${mx}x${my}`, r, { subject: "math", label: `${mx}×${my}`, unit: 6, mode: "math_mul" });
        }
        const rec = window.AppStore.getState().mulMatrix[`${mx}x${my}`];
        g.hintText = !clean
          ? `🌟 改对啦！${q.a} × ${q.b} = ${q.answer}，这句口诀明天还会再考你一次`
          : rec && rec.status === "green"
            ? `⚡ ${q.a} × ${q.b} = ${q.answer}！两天都又快又准，这格亮绿灯啦！`
            : elapsed <= 4500
              ? `⚡ 又快又准！${q.a} × ${q.b} = ${q.answer}（换一天再答对就亮绿灯）`
              : `🌟 答对啦！${q.a} × ${q.b} = ${q.answer}，下次争取 4.5 秒内想出来`;
        g.hintGood = true;
        renderStage();
        // 口诀练的是「流利度」，保留自动跳题节奏
        advanceNext();
      } else {
        window.AppSound.playWrong();
        const wrongVal = q.input;
        q.input = "";
        // 同一道题多次按错只记 1 次遗忘，避免记忆稳定度被一道题连续打穿
        if (!g.hadWrongOnCurrent) {
          window.AppStore.recordMulAttempt(q.a, q.b, false, elapsed);
          if (window.LearningEngine) {
            window.LearningEngine.reviewNode(`mul:${mx}x${my}`, 1, { subject: "math", label: `${mx}×${my}`, unit: 6, mode: "math_mul" });
          }
        }
        handleWrongWithGuard(q, `你刚才按了 ${wrongVal}，差一点点！${q.tip}`, 10);
        if (g.wrongTriesOnCurrent === 1 && !String(g.hintText).includes(wrongVal)) {
          g.hintText = `你刚才按了 ${wrongVal}。${g.hintText}`;
          renderStage();
        }
      }
    }
    if (action === "mul-clear") {
      q.input = "";
      renderStage();
      return;
    }
    if (action === "mul-submit") {
      const digits = String(q.answer).length;
      if (!q.input || q.input.length < digits) return;
      submitMulAnswer();
      return;
    }
    if (action === "mul-digit") {
      const digits = String(q.answer).length;
      if ((q.input || "").length >= digits) return;
      q.input = ((q.input || "") + btn.getAttribute("data-val")).slice(0, digits);
      if (digits === 1) {
        submitMulAnswer();
      } else {
        window.AppSound.playClick();
        renderStage();
      }
      return;
    }

    // 2. 竖式分步填数字
    if (action === "v-digit") {
      const d = Number(btn.getAttribute("data-val"));
      const step = q.steps[q.stepIdx];
      if (!step) return;
      if (d === step.expected) {
        window.AppSound.playCorrect();
        q.filled[step.pos] = d;
        if (step.carryOut > 0 && step.pos - 1 >= 0) q.carries[step.pos - 1] = step.carryOut;
        if (step.borrowOut > 0 && step.pos - 1 >= 0) q.borrows[step.pos - 1] = 1;
        g.hintText = `✅ ${step.explain}`;
        g.hintGood = true;
        q.stepIdx += 1;
        if (q.stepIdx >= q.steps.length) {
          recordOriginalFirstTry(g, q, !g.hadWrongOnCurrent);
          g.hintText = `🎉 整道竖式算对啦！${q.a} ${q.op} ${q.b} = ${q.answer}`;
          renderStage();
          advanceNext();
        } else {
          renderStage();
        }
      } else {
        window.AppSound.playWrong();
        if (!g.hadWrongOnCurrent) window.AppStore.recordMathWrong(`${q.a} ${q.op} ${q.b}`, `${step.pName}填错`, step.explain);
        g.hadWrongOnCurrent = true;
        q._stepWrong = q._stepWrong || {};
        q._stepWrong[q.stepIdx] = (q._stepWrong[q.stepIdx] || 0) + 1;
        if (q._stepWrong[q.stepIdx] === 1) {
          // 门控提示 L1：只指方向不给数字，让她自己再算一次
          const cue = q.op === "+"
            ? (step.carryIn ? "别忘了加上后一位进上来的小 1" : "两个数相加，满 10 要向前一位进 1")
            : q.op === "-"
              ? (step.borrowIn ? "这一位已经被后一位借走了 1，先减掉它" : "上面的数不够减时，要向前一位借 1 当 10")
              : (step.carryIn ? "乘完别忘了加上进上来的数" : "用这一位乘下面的数，满几十就进几");
          g.hintText = `💡 再算一次${step.pName}：${cue}。`;
        } else {
          g.hintText = `💡 一起拆开看 → ${step.explain}，再按正确的数字吧！`;
        }
        g.hintGood = false;
        renderStage();
      }
      return;
    }

    // 3. 除法拆分
    if (action === "ans-div") {
      const val = Number(btn.getAttribute("data-val"));
      if (val === q.answer) {
        window.AppSound.playCorrect();
        recordOriginalFirstTry(g, q, !g.hadWrongOnCurrent);
        showExplainAndWait(`🌟 真棒！${q.a} ÷ ${q.b} = ${q.answer}。${q.tip.replace(/^拆分小魔法：/, "拆分想法：")}`);
      } else {
        window.AppSound.playWrong();
        markWrong(q, `d:${val}`);
        if (!g.hadWrongOnCurrent) window.AppStore.recordMathWrong(`${q.a} ÷ ${q.b}`, "两位数除法", q.tip);
        handleWrongWithGuard(q, q.tip, 10);
      }
      return;
    }

    // 4. 混合运算两步交互
    if (action === "ans-mixed-step") {
      const val = btn.getAttribute("data-val");
      if (val === q.firstStep) {
        window.AppSound.playCorrect();
        q.stage = 2;
        g.wrongTriesOnCurrent = 0;
        g.hintText = `✅ 顺序对啦！先算 ${q.firstStep}，在草稿纸上算出它，再算最终结果！`;
        g.hintGood = true;
        renderStage();
      } else {
        window.AppSound.playWrong();
        markWrong(q, `s1:${val}`);
        if (!g.hadWrongOnCurrent) window.AppStore.recordMathWrong(q.expr, "混合运算顺序", q.tip);
        g.hadWrongOnCurrent = true;
        g.hintText = `💡 运算规则口诀：有小括号先算括号里，没括号先乘除后加减！再选一次先算哪一步？`;
        g.hintGood = false;
        renderStage();
      }
      return;
    }

    if (action === "ans-mixed-final") {
      const val = Number(btn.getAttribute("data-val"));
      if (val === q.finalVal) {
        window.AppSound.playCorrect();
        recordOriginalFirstTry(g, q, !g.hadWrongOnCurrent);
        showExplainAndWait(`🎉 完全正确！${q.tip}`);
      } else {
        window.AppSound.playWrong();
        markWrong(q, `s2:${val}`);
        if (!g.hadWrongOnCurrent) window.AppStore.recordMathWrong(q.expr, "混合运算计算", q.tip);
        handleWrongWithGuard(q, q.tip, q.expr.length);
      }
      return;
    }

    // 5. 数学同步选择题
    if (action === "ans-math-mcq") {
      const val = btn.getAttribute("data-val");
      if (val === q.answer) {
        window.AppSound.playCorrect();
        recordOriginalFirstTry(g, q, !g.hadWrongOnCurrent);
        showExplainAndWait(`🌟 答对啦！${q.hint}`);
      } else {
        window.AppSound.playWrong();
        markWrong(q, `m:${val}`);
        if (!g.hadWrongOnCurrent) window.AppStore.recordMathWrong(q.q.slice(0, 18), q.unit, q.hint);
        handleWrongWithGuard(q, q.hint, q.q.length);
      }
      return;
    }

    // 5b. 数学两步应用题拆解
    if (action === "ans-word-step") {
      const val = btn.getAttribute("data-val");
      if (val === q.stepPrompt) {
        window.AppSound.playCorrect();
        q.stage = 2;
        g.wrongTriesOnCurrent = 0;
        g.hintText = `✅ 思路超清晰！接着算出最终答案吧！`;
        g.hintGood = true;
        renderStage();
      } else {
        window.AppSound.playWrong();
        markWrong(q, `w1:${val}`);
        if (!g.hadWrongOnCurrent) window.AppStore.recordMathWrong(q.unitLabel, "两步应用题思路", q.tip);
        g.hadWrongOnCurrent = true;
        g.hintText = `💡 慢慢读一遍题目，想想问题最后要求什么？要先知道哪个中间的数？`;
        g.hintGood = false;
        renderStage();
      }
      return;
    }

    if (action === "ans-word-final") {
      const val = Number(btn.getAttribute("data-val"));
      if (Math.abs(val - q.finalAns) < 0.001) {
        window.AppSound.playCorrect();
        recordOriginalFirstTry(g, q, !g.hadWrongOnCurrent);
        showExplainAndWait(`🎉 完全正确！${q.tip}。考试时别忘了写单位和“答：”`);
      } else {
        window.AppSound.playWrong();
        markWrong(q, `w2:${val}`);
        if (!g.hadWrongOnCurrent) window.AppStore.recordMathWrong(q.unitLabel, "两步应用题计算", q.tip);
        handleWrongWithGuard(q, `再算一下：${q.tip}`, q.story.length);
      }
      return;
    }

    // 5c. 英语 26 字母自然拼读（答对定格拼读歌谣卡 + 手动下一题）
    if (action === "ans-eng-phonics") {
      if (q.solved) return;
      const val = btn.getAttribute("data-val");
      if (val === q.target) {
        q.solved = true;
        window.AppSound.playCorrect();
        recordOriginalFirstTry(g, q, !g.hadWrongOnCurrent);
        g.hintText = "";
        g.hintGood = true;
        renderStage();
        setTimeout(() => {
          if (activeGame && activeGame.questions[activeGame.index] === q) {
            window.AppSound.speakEnglish(`${q.word}, ${q.word2}`, false);
          }
        }, 200);
      } else {
        window.AppSound.playWrong();
        markWrong(q, `p:${val}`);
        g.hadWrongOnCurrent = true;
        window.AppSound.speakEnglish(`${q.word}, ${q.word2}`, true);
        g.hintText = `💡 仔细听慢速发音：${q.word} / ${q.word2}（${q.sound}），再选一次！`;
        g.hintGood = false;
        renderStage();
      }
      return;
    }

    // 6. 英语听音选图 / 看图选词（选错 1.5s 防瞎点锁 + 选对定格逐字母亮灯拼读卡 + 手动下一题）
    if (action === "ans-eng-pic") {
      if (q.solved) return;
      const id = btn.getAttribute("data-id");
      const w = q.wordObj;
      if (id === w.id) {
        q.solved = true;
        window.AppSound.playCorrect();
        recordOriginalFirstTry(g, q, !g.hadWrongOnCurrent);
        window.AppStore.recordEngAttempt(w.id, !g.hadWrongOnCurrent);
        if (window.LearningEngine) {
          window.LearningEngine.reviewNode(`eng:${w.id}`, g.hadWrongOnCurrent ? 2 : 3, { subject: "english", label: `${w.word}(${w.meaning})`, unit: w.unit, mode: "eng_listen" });
        }
        g.hintText = "";
        g.hintGood = true;
        renderStage();
        setTimeout(() => {
          if (activeGame && activeGame.questions[activeGame.index] === q) {
            triggerEngSpellSpotlight(w.word);
          }
        }, 240);
      } else {
        window.AppSound.playWrong();
        markWrong(q, `e:${id}`);
        if (!g.hadWrongOnCurrent) {
          window.AppStore.recordEngAttempt(w.id, false);
          if (window.LearningEngine) {
            window.LearningEngine.reviewNode(`eng:${w.id}`, 1, { subject: "english", label: `${w.word}(${w.meaning})`, unit: w.unit, mode: "eng_listen" });
          }
        }
        window.AppSound.speakEnglish(w.word, true);
        // 柔和 1.5 秒防连续狂点锁，强迫耳朵听完这遍慢速读音
        g.pausedUntil = Date.now() + 1500;
        clearTimeout(gamePauseTimer);
        gamePauseTimer = setTimeout(() => {
          if (!activeGame) return;
          activeGame.pausedUntil = 0;
          renderStage();
        }, 1550);
        handleWrongWithGuard(q, `先别急着乱点，听完这遍慢速读音，找「${w.meaning}」(${w.word})！`, 14);
      }
      return;
    }

    // 7. 英语情景问答
    if (action === "ans-eng-dlg") {
      const val = btn.getAttribute("data-val");
      if (val === q.answer) {
        window.AppSound.playCorrect();
        window.AppSound.speakEnglish(q.answer, false);
        recordOriginalFirstTry(g, q, !g.hadWrongOnCurrent);
        showExplainAndWait(`💬 太地道啦！“${q.prompt}” → “${q.answer}” 跟着读一遍再点下一题～`);
      } else {
        window.AppSound.playWrong();
        markWrong(q, `g:${val}`);
        g.hadWrongOnCurrent = true;
        g.hintText = `💡 对方问的是「${q.promptCn}」，想想应该怎么接话？`;
        g.hintGood = false;
        renderStage();
      }
      return;
    }

    // 8. 英语字母积木拼词（2 枚干扰字母 + 逐位亮格校验 + 连错2次自然拼读熔断示范 + 末尾无提示回马枪 + 答对逐字母亮灯拼读卡）
    if (action === "pick-letter") {
      if (q.solved) return;
      const tid = Number(btn.getAttribute("data-tid"));
      if (q.picked.includes(tid)) return;
      const tile = q.tiles.find(t => t.id === tid);
      if (!tile) return;

      const curPos = q.picked.length;
      const expectedCh = q.letters[curPos];

      if (tile.ch === expectedCh) {
        q.picked.push(tid);
        q.slotWrongCount = 0;
        if (q.picked.length === q.letters.length) {
          // 完整拼完：定格进入逐字母亮灯拼读记忆卡！
          q.solved = true;
          window.AppSound.playCorrect();
          const cleanPass = !g.hadWrongOnCurrent && !q.usedScaffold;
          recordOriginalFirstTry(g, q, cleanPass);
          // 拼错时已记过一次错，这里不重复扣；只靠提示拼完（没拼错）也要记为未掌握
          if (cleanPass || !g.hadWrongOnCurrent) window.AppStore.recordEngAttempt(q.wordObj.id, cleanPass);
          if (window.LearningEngine) {
            window.LearningEngine.reviewNode(`eng:${q.wordObj.id}`, cleanPass ? 3 : 2, {
              subject: "english",
              label: `${q.wordObj.word}(${q.wordObj.meaning})`,
              unit: q.wordObj.unit,
              mode: "eng_spell"
            });
          }
          // 只要靠脚手架/熔断示范才拼对，就在本关末尾追加 1 次无提示回马枪验证（ALEKS Learned → Mastered）
          if (q.usedScaffold && !q._rematched && g.rematchAdded < 2 && g.questions.length < 8) {
            q._rematched = true;
            g.rematchAdded += 1;
            g.questions.push(makeSpellQuestionObj(q.wordObj, true));
          }
          g.hintText = "";
          g.hintGood = true;
          renderStage();
          setTimeout(() => {
            if (activeGame && activeGame.questions[activeGame.index] === q) {
              triggerEngSpellSpotlight(q.wordObj.word);
            }
          }, 260);
        } else {
          window.AppSound.speakEnglishLetter(tile.ch);
          g.hintText = "";
          renderStage();
        }
      } else {
        // 逐位实时拦截错误字母（绝不让孩子乱点凑齐 5 个）
        window.AppSound.playWrong();
        q.slotWrongCount = (q.slotWrongCount || 0) + 1;
        if (!g.hadWrongOnCurrent) {
          window.AppStore.recordEngAttempt(q.wordObj.id, false);
          if (window.LearningEngine) {
            window.LearningEngine.reviewNode(`eng:${q.wordObj.id}`, 1, {
              subject: "english",
              label: `${q.wordObj.word}(${q.wordObj.meaning})`,
              unit: q.wordObj.unit,
              mode: "eng_spell"
            });
          }
        }
        g.hadWrongOnCurrent = true;
        if (q.slotWrongCount >= 2) {
          // 同一格连错 2 次 → 乱点熔断，切换为自然拼读示范跟拼模式 + 安排回马枪
          q.scaffActive = true;
          q.usedScaffold = true;
          window.AppSound.speakEnglish(q.wordObj.word, true);
          g.hintText = `✨ 别乱点啦，先记住它！看亮框里的淡灰提示「${expectedCh}」，跟着音节影子亲手点完，过两题我们再来独立挑战！`;
        } else {
          window.AppSound.speakEnglish(q.wordObj.word, true);
          g.hintText = tile.isDecoy
            ? `💡 「${tile.ch}」是混进来的捣蛋干扰字母哦！再听一遍慢速发音，想想第 ${curPos + 1} 个字母是什么？`
            : `💡 第 ${curPos + 1} 个字母不是「${tile.ch}」哦，先仔细听一遍慢速读音再选！`;
        }
        g.hintGood = false;
        renderStage();
      }
      return;
    }

    // 9. 语文看拼音选字（答对填回完整汉字 + 自动真人读音 + 词语小词典卡 + 手动点下一题）
    if (action === "ans-cn-vocab") {
      if (q.solved) return;
      const val = btn.getAttribute("data-val");
      if (val === q.target) {
        q.solved = true;
        window.AppSound.playCorrect();
        if (!g.hadWrongOnCurrent) {
          recordOriginalFirstTry(g, q, true);
          window.AppStore.clearCnWrong(q.id);
        }
        if (window.LearningEngine) {
          window.LearningEngine.reviewNode(`cn:${q.id}`, g.hadWrongOnCurrent ? 2 : 3, { subject: "chinese", label: q.word, unit: q.unit, mode: "cn_vocab" });
        }
        g.hintText = "";
        g.hintGood = true;
        renderStage();
        // 自动播放一次微软真人标准中文词音（用户刚点击过答案，微信/手机音频已解锁直接出声）
        setTimeout(() => {
          if (activeGame && activeGame.questions[activeGame.index] === q) {
            window.AppSound.speakChinese(q.word, false);
          }
        }, 200);
      } else {
        window.AppSound.playWrong();
        markWrong(q, `v:${val}`);
        if (!g.hadWrongOnCurrent) {
          window.AppStore.recordCnWrong(q.id, `${q.word}(${q.pinyin})`, q.target, q.hint);
          if (window.LearningEngine) {
            window.LearningEngine.reviewNode(`cn:${q.id}`, 1, { subject: "chinese", label: q.word, unit: q.unit, mode: "cn_vocab" });
          }
        }
        handleWrongWithGuard(q, q.hint, 12);
      }
      return;
    }

    // 10. 语文古诗/日积月累
    if (action === "ans-cn-poem") {
      const val = btn.getAttribute("data-val");
      if (val === q.answer) {
        window.AppSound.playCorrect();
        if (!g.hadWrongOnCurrent) {
          recordOriginalFirstTry(g, q, true);
          window.AppStore.clearCnWrong(q.id);
        }
        if (window.LearningEngine) {
          window.LearningEngine.reviewNode(`cn:${q.id}`, g.hadWrongOnCurrent ? 2 : 3, { subject: "chinese", label: q.source, unit: q.unit, mode: "cn_poem" });
        }
        showExplainAndWait(`📜 接对啦！${q.hint}。小声把整句读一遍再点下一题～`);
      } else {
        window.AppSound.playWrong();
        markWrong(q, `pm:${val}`);
        if (!g.hadWrongOnCurrent) {
          window.AppStore.recordCnWrong(q.id, q.source, q.answer, q.hint);
          if (window.LearningEngine) {
            window.LearningEngine.reviewNode(`cn:${q.id}`, 1, { subject: "chinese", label: q.source, unit: q.unit, mode: "cn_poem" });
          }
        }
        handleWrongWithGuard(q, q.hint, q.prompt.length);
      }
      return;
    }

    // 11. 语文多音字
    if (action === "ans-cn-poly") {
      const val = btn.getAttribute("data-val");
      if (val === q.answer) {
        window.AppSound.playCorrect();
        if (!g.hadWrongOnCurrent) {
          recordOriginalFirstTry(g, q, true);
          window.AppStore.clearCnWrong(q.id);
        }
        if (window.LearningEngine) {
          window.LearningEngine.reviewNode(`cn:${q.id}`, g.hadWrongOnCurrent ? 2 : 3, { subject: "chinese", label: `多音字「${q.char}」`, unit: q.unit, mode: "cn_poly" });
        }
        showExplainAndWait(`✅ 读音准确！${q.hint}`);
      } else {
        window.AppSound.playWrong();
        markWrong(q, `py:${val}`);
        if (!g.hadWrongOnCurrent) {
          window.AppStore.recordCnWrong(q.id, `多音字「${q.char}」`, q.answer, q.hint);
          if (window.LearningEngine) {
            window.LearningEngine.reviewNode(`cn:${q.id}`, 1, { subject: "chinese", label: `多音字「${q.char}」`, unit: q.unit, mode: "cn_poly" });
          }
        }
        handleWrongWithGuard(q, q.hint, q.sentence.length);
      }
      return;
    }

    // 12. 语文园地词句段运用
    if (action === "ans-cn-garden") {
      const val = btn.getAttribute("data-val");
      if (val === q.answer) {
        window.AppSound.playCorrect();
        if (!g.hadWrongOnCurrent) {
          recordOriginalFirstTry(g, q, true);
          window.AppStore.clearCnWrong(q.id);
        }
        if (window.LearningEngine) {
          window.LearningEngine.reviewNode(`cn:${q.id}`, g.hadWrongOnCurrent ? 2 : 3, { subject: "chinese", label: q.tag, unit: q.unit, mode: "cn_garden" });
        }
        showExplainAndWait(`🌿 太棒啦！${q.hint}`);
      } else {
        window.AppSound.playWrong();
        markWrong(q, `cg:${val}`);
        if (!g.hadWrongOnCurrent) {
          window.AppStore.recordCnWrong(q.id, q.tag, q.answer, q.hint);
          if (window.LearningEngine) {
            window.LearningEngine.reviewNode(`cn:${q.id}`, 1, { subject: "chinese", label: q.tag, unit: q.unit, mode: "cn_garden" });
          }
        }
        handleWrongWithGuard(q, q.hint, q.q.length);
      }
    }
  }

  // ---- 每关末尾 15 秒「考场拿分对齐卡（Concept Anchor）」：打通游戏与纸面试卷迁移 ----
  function renderConceptAnchor(overlay) {
    const g = activeGame;
    const anchor = window.LearningEngine.getConceptAnchor(g.mode);
    overlay.innerHTML = `
      <div class="game-container">
        <div class="anchor-card">
          <div class="anchor-kicker">考场拿分对齐卡 · 15 秒把游戏变成卷面分</div>
          <h2 class="anchor-title">${escHtml(anchor.title)}</h2>
          <div class="anchor-compare">
            <div class="anchor-box">
              <div class="anchor-box-lbl">刚才在安静书里</div>
              <div class="anchor-box-txt">${escHtml(anchor.gameWay)}</div>
            </div>
            <div class="anchor-arrow">↓ 迁移到学校纸质试卷</div>
            <div class="anchor-box is-exam">
              <div class="anchor-box-lbl">考场标准拿分法则</div>
              <div class="anchor-box-txt">${escHtml(anchor.examRule)}</div>
            </div>
          </div>
          <div class="anchor-life-box">
            <strong>生活小发现：</strong>${escHtml(anchor.lifeTip)}
          </div>
          <button class="btn btn-gold foil-shimmer btn-block" id="btn-anchor-continue" style="margin-top:14px;">我记住考场秘诀啦 · 领星星与贴纸 →</button>
        </div>
      </div>
    `;
    overlay.querySelector("#btn-anchor-continue").onclick = () => {
      g.anchorDone = true;
      renderComplete(overlay);
    };
  }

  function renderComplete(overlay) {
    const g = activeGame;
    // 防重复结算：任何延迟回调再次触发 renderStage 时不会二次发星星和贴纸
    if (g.completed) return;
    g.completed = true;
    window.AppSound.playCelebrate();
    const st = window.AppStore.getState();

    if (g.singlePractice) {
      const spRes = window.AppStore.grantStarsCapped ? window.AppStore.grantStarsCapped(1) : { granted: 1, capped: false };
      window.AppStore.save();
      overlay.innerHTML = `
        <div class="game-container">
          <div class="game-question-card" style="margin-top:40px;">
            <div style="font-size:48px;">🌈</div>
            <h2 style="margin:8px 0;">攻克这句口诀啦！</h2>
            <p style="color:var(--text-muted);font-size:14px;">${spRes.granted > 0 ? `送给${escHtml(st.childName)} +${spRes.granted} 颗星星 ⭐` : "今日星星已攒满，这句口诀已经牢牢记住啦！"}</p>
            <button class="btn btn-peach btn-block" id="btn-finish-done">回到首页</button>
          </div>
        </div>
      `;
      overlay.querySelector("#btn-finish-done").onclick = () => {
        const el = document.getElementById("game-overlay");
        if (el) el.remove();
        activeGame = null;
        onFinishCallback(true);
      };
      return;
    }

    // 分子分母统一只计原始题（排除回马枪），四处（星星/贴纸/7天趋势/完成页）严格同口径
    const total = g.origTotal || g.questions.length;
    const perfect = g.firstTryCorrect >= total;
    const acc = total ? g.firstTryCorrect / total : 0;
    const earned = window.AppStore.starsForAccuracy(g.firstTryCorrect, total);
    const res = window.AppStore.recordRoundComplete(g.subject, earned, 4, {
      firstTry: g.firstTryCorrect,
      total,
      allowSticker: acc >= 0.6
    });
    const actualStars = typeof res.grantedStars === "number" ? res.grantedStars : earned;
    // 成长型反馈：夸努力和方法，不夸“聪明”；低正确率时告诉她错题去了哪里
    const coachLine = acc >= 0.9
      ? "几乎每题都是第一次就想对的，这才是真本事！"
      : acc >= 0.6
        ? "大部分题一次就想对了。答错的题已经放进「记忆急救站」，过两天再考你一次！"
        : "今天的题有点难，没关系！错题都记下来了，明天在「记忆急救站」再挑战一次会更稳。";

    overlay.innerHTML = `
      <div class="game-container">
        <div class="game-question-card" style="margin-top:24px;">
          <div style="font-size:52px;">${perfect ? "👑" : "🎉"}</div>
          <h2 style="margin:6px 0;">${escHtml(st.childName)}闯关成功！</h2>
          <div style="font-size:14px;color:var(--text-muted);margin-bottom:10px;">
            一次答对 ${g.firstTryCorrect} / ${total} 题 · ${actualStars > 0 ? `获得 <strong>+${actualStars} 颗星星 ★</strong>` : `<strong>今日星星已攒满（${res.earnedToday}/${res.cap} ★）</strong>`}
          </div>
          <div class="hint-box ${acc >= 0.6 ? "good" : ""}" style="text-align:center;margin:0 0 10px;">${escHtml(coachLine)}</div>
          <div style="font-size:12px;color:var(--muted);margin-bottom:10px;">星星规则：一次答对 9 成以上 3 ★ · 6 成以上 2 ★ · 其余 1 ★</div>
          ${res.capped ? `
            <div class="hint-box" style="text-align:center;margin-bottom:10px;">
              ✨ 今天的小星星已经全部攒满（${res.earnedToday}/${res.cap} ★）！继续练习还能领贴纸长本事，明天再来攒新星星哦。
            </div>` : ""}
          ${res.bonusTriggered ? `
            <div class="hint-box good" style="text-align:center;margin-bottom:10px;">
              🌸 今日 6 朵三科能量花瓣全部点亮！${res.bonusGranted > 0 ? `额外奖励 <strong>+${res.bonusGranted} 颗满星礼包 ★</strong>！` : "今日满星打卡达成！"}
            </div>` : ""}
          ${res.newSticker ? `
            <div class="blindbox-reveal">
              <div style="font-size:13px;font-weight:800;color:var(--peach-dark);">🎁 拆开盲盒！获得全新安静书贴纸</div>
              ${res.newSticker.svg}
              <div style="font-size:16px;font-weight:900;">「${escHtml(res.newSticker.name)}」</div>
            </div>` : res.stickerWithheld ? `
            <div class="hint-box" style="text-align:center;">🎁 贴纸盲盒要「一次答对 6 成以上」才能拆哦，下一关慢慢读题试试！</div>` : `
            <div class="hint-box good" style="text-align:center;">✨ 你已经集齐全部安静书贴纸啦，超级厉害！</div>`}
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px;">
            <button class="btn btn-soft" id="btn-back-home">继续闯关</button>
            <button class="btn btn-peach" id="btn-go-book">${res.newSticker ? "看看新贴纸 ✨" : "去贴纸册看看"}</button>
          </div>
        </div>
      </div>
    `;

    overlay.querySelector("#btn-back-home").onclick = () => {
      const el = document.getElementById("game-overlay");
      if (el) el.remove();
      activeGame = null;
      onFinishCallback(true, "home");
    };
    overlay.querySelector("#btn-go-book").onclick = () => {
      const el = document.getElementById("game-overlay");
      if (el) el.remove();
      activeGame = null;
      onFinishCallback(true, "book");
    };
  }

  // ---- 渲染 9×9 彩虹乘法表热力图（首页弹窗 & 爸爸看板复用） ----
  function renderMulHeatmapHtml(clickable) {
    const st = window.AppStore.getState();
    const cells = [];
    for (let row = 2; row <= 9; row++) {
      for (let col = 2; col <= 9; col++) {
        if (col < row) {
          cells.push(`<div class="mul-cell empty"></div>`);
          continue;
        }
        const key = `${row}x${col}`;
        const rec = st.mulMatrix[key];
        const status = rec ? rec.status : "";
        cells.push(
          `<div class="mul-cell ${status}" ${clickable ? `data-mul-pair="${row},${col}"` : ""}>
            <span>${row}×${col}</span>
            ${rec ? `<span style="font-size:9px;opacity:0.8;">${row * col}</span>` : ""}
          </div>`
        );
      }
    }
    return `
      <div class="mul-heatmap">${cells.join("")}</div>
      <div class="legend-row">
        <span><i class="legend-dot" style="background:#D7F5EB;border:1px solid #76D1B8;"></i>两天都流利＝掌握</span>
        <span><i class="legend-dot" style="background:#FFF0C7;border:1px solid #F2C14E;"></i>会了待巩固</span>
        <span><i class="legend-dot" style="background:#FFE0E3;border:1px solid #F08A93;"></i>红灯易错</span>
        <span><i class="legend-dot" style="background:#F6F1EA;border:1px solid #EAE0D2;"></i>未测</span>
      </div>
    `;
  }

  // ---- 英语 6 单元点读词卡弹窗 ----
  function openEnglishCardsModal() {
    let activeUnit = 1;
    function renderModal() {
      const st = window.AppStore.getState();
      const units = [1, 2, 3, 4, 5, 6];
      const words = window.APP_DATA.englishWords.filter(w => w.unit === activeUnit);
      window.AppUI.openModal(`
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
          <h3 style="margin:0;font-size:17px;">🎧 三上英语全册点读词卡</h3>
          <button class="btn btn-soft btn-sm" id="modal-close-btn">关闭</button>
        </div>
        <div class="unit-pills">
          ${units.map(u => `<button class="unit-pill ${u === activeUnit ? "active" : ""}" data-unit="${u}">Unit ${u}</button>`).join("")}
        </div>
        <div style="font-size:12px;color:var(--text-muted);margin-bottom:8px;">点任意卡片立刻发音（再点右下角🐢可慢速跟读）</div>
        <div class="word-card-grid">
          ${words.map(w => {
            const m = st.engMastery[w.id];
            const dot = m && m.status === "green" ? "🟢" : (m && m.status === "red" ? "🔴" : "⚪");
            return `
              <div class="word-mini-card" data-speak="${escHtml(w.word)}">
                <div style="display:flex;justify-content:space-between;font-size:11px;"><span>${dot}</span><span data-slow-speak="${escHtml(w.word)}" style="cursor:pointer;">🐢</span></div>
                <div style="font-size:32px;line-height:1.1;">${w.emoji}</div>
                <div style="font-size:16px;font-weight:900;margin-top:2px;">${escHtml(w.word)}</div>
                <div style="font-size:11px;color:var(--text-muted);">${escHtml(w.phonetic)}</div>
                <div style="font-size:12.5px;font-weight:700;color:var(--mint-dark);margin-top:2px;">${escHtml(w.meaning)}</div>
              </div>`;
          }).join("")}
        </div>
      `, (modalEl) => {
        modalEl.querySelector("#modal-close-btn").onclick = window.AppUI.closeModal;
        modalEl.querySelectorAll("[data-unit]").forEach(b => {
          b.onclick = () => { activeUnit = Number(b.getAttribute("data-unit")); renderModal(); };
        });
        modalEl.querySelectorAll("[data-slow-speak]").forEach(sp => {
          sp.onclick = (e) => {
            e.stopPropagation();
            window.AppSound.speakEnglish(sp.getAttribute("data-slow-speak"), true);
          };
        });
        modalEl.querySelectorAll("[data-speak]").forEach(card => {
          card.onclick = () => {
            window.AppSound.speakEnglish(card.getAttribute("data-speak"), false);
          };
        });
      });
    }
    renderModal();
  }

  return {
    start,
    renderMulHeatmapHtml,
    openEnglishCardsModal
  };
})();
