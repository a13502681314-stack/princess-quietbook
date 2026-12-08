/* =========================================================
 * paper_fx.js — 60fps 东方宣纸光影粒子、3D 纸雕视差与物理纸花礼花引擎
 * 日间：午后日光微尘 + 缓缓飘旋的妃色樱花纸片 & 微金箔屑
 * 夜间：自动无缝切换为松烟纸雕灯暖金萤火虫 & 细碎星金尘
 * 交互：点击/答对/通关/盖章迸发传统色纸花与金箔物理抛物线礼花 + 墨金水波纹
 * ========================================================= */

window.PaperFX = (function () {
  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const PALETTES = {
    trad: ["#E89AA4", "#F8DF72", "#9DC4D1", "#9EC99A", "#D9A441"],
    gold: ["#F8DF72", "#FFE9A3", "#D9A441", "#F2D2D6", "#FFF8DC"],
    math: ["#9DC4D1", "#5A8EA3", "#F8DF72", "#DCE8EC", "#FFFFFF"],
    eng:  ["#9EC99A", "#57926F", "#F8DF72", "#DCEBD5", "#FFFFFF"],
    cn:   ["#E89AA4", "#B85560", "#F8DF72", "#F3DCE0", "#FFFFFF"]
  };

  let bgCanvas, bgCtx, fgCanvas, fgCtx;
  let width = 390;
  let height = 844;
  let dpr = 1;
  let rafId = null;
  let paused = false;
  let t = 0;

  let motes = [];      // 阳光微尘 / 夜间萤火
  let petals = [];     // 飘旋传统色樱花纸片 / 金箔屑
  let bursts = [];     // 点击/答对/通关物理纸花礼花
  let ripples = [];    // 细腻墨金水波扩散环

  // 3D 视差平滑插值坐标 (-1..1)
  let targetPx = 0;
  let targetPy = 0;
  let curPx = 0;
  let curPy = 0;

  function isDark() {
    return document.documentElement.dataset.theme === "dark";
  }

  function rand(a, b) {
    return a + Math.random() * (b - a);
  }

  function resize() {
    width = window.innerWidth || 390;
    height = window.innerHeight || 844;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    [bgCanvas, fgCanvas].forEach((c) => {
      if (!c) return;
      c.width = Math.floor(width * dpr);
      c.height = Math.floor(height * dpr);
      c.style.width = width + "px";
      c.style.height = height + "px";
    });
    if (bgCtx) bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (fgCtx) fgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedAmbient();
  }

  function seedAmbient() {
    motes = [];
    for (let i = 0; i < 24; i++) {
      motes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: rand(1.6, 4.6),
        vx: rand(-5, 6),
        vy: rand(-10, -2.5),
        phase: Math.random() * Math.PI * 2,
        speed: rand(0.9, 2.0),
        depth: rand(0.35, 1.0)
      });
    }

    petals = [];
    const petalColors = ["#F0C4CA", "#F6D9DE", "#F8DF72", "#DCE8EC", "#DCEBD5"];
    for (let i = 0; i < 12; i++) {
      petals.push({
        x: Math.random() * width,
        y: Math.random() * height,
        w: rand(5.5, 9.5),
        h: rand(3.5, 6.2),
        vx: rand(6, 16),
        vy: rand(10, 22),
        rot: rand(0, Math.PI * 2),
        vrot: rand(-1.2, 1.2),
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: rand(10, 26),
        flipPhase: Math.random() * Math.PI * 2,
        flipSpeed: rand(1.4, 2.8),
        color: petalColors[i % petalColors.length],
        isFoil: i % 4 === 0
      });
    }
  }

  function drawPaperPetal(ctx, x, y, w, h, rot, flipScale, color, alpha, isFoil) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(1, Math.max(0.22, Math.abs(flipScale)));
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.fillStyle = color;

    if (isFoil) {
      // 精致菱形手工金箔碎屑
      ctx.beginPath();
      ctx.moveTo(0, -h);
      ctx.lineTo(w * 0.65, 0);
      ctx.lineTo(0, h);
      ctx.lineTo(-w * 0.65, 0);
      ctx.closePath();
      ctx.fill();
    } else {
      // 柔和日系樱花花瓣纸片
      ctx.beginPath();
      ctx.moveTo(-w * 0.5, 0);
      ctx.bezierCurveTo(-w * 0.4, -h * 0.9, w * 0.4, -h * 0.9, w * 0.55, 0);
      ctx.bezierCurveTo(w * 0.35, h * 0.85, -w * 0.35, h * 0.85, -w * 0.5, 0);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawAmbient(dt) {
    if (!bgCtx) return;
    bgCtx.clearRect(0, 0, width, height);

    const dark = isDark();
    const scrollY = window.scrollY || 0;

    // 1. 午后花窗斜阳丁达尔体积光束（日间） / 柔和月灯暖晕（夜间）
    bgCtx.save();
    const sway = Math.sin(t * 0.35) * 18;
    if (!dark) {
      const rayGrad = bgCtx.createLinearGradient(width * 0.92 + sway, 0, width * 0.15, height * 0.68);
      rayGrad.addColorStop(0, "rgba(252, 232, 166, 0.28)");
      rayGrad.addColorStop(0.45, "rgba(248, 223, 180, 0.11)");
      rayGrad.addColorStop(1, "rgba(248, 223, 180, 0)");
      bgCtx.fillStyle = rayGrad;
      bgCtx.beginPath();
      bgCtx.moveTo(width * 0.58 + sway, 0);
      bgCtx.lineTo(width + 30, 0);
      bgCtx.lineTo(width * 0.52 + sway * 0.5, height * 0.72);
      bgCtx.lineTo(width * 0.04 + sway * 0.5, height * 0.56);
      bgCtx.closePath();
      bgCtx.fill();
    } else {
      const lampGrad = bgCtx.createRadialGradient(width * 0.5, 190 - scrollY * 0.12, 12, width * 0.5, 190 - scrollY * 0.12, width * 0.85);
      lampGrad.addColorStop(0, "rgba(248, 214, 118, 0.14)");
      lampGrad.addColorStop(0.45, "rgba(232, 154, 164, 0.06)");
      lampGrad.addColorStop(1, "rgba(17, 16, 14, 0)");
      bgCtx.fillStyle = lampGrad;
      bgCtx.fillRect(0, 0, width, height);
    }
    bgCtx.restore();

    // 2. 日光柔尘 / 夜间纸雕灯暖金萤火
    for (const m of motes) {
      m.x += (m.vx + Math.sin(t * 0.7 + m.phase) * 4) * dt;
      m.y += m.vy * dt;
      if (m.y < -15) { m.y = height + 15; m.x = Math.random() * width; }
      if (m.x < -15) m.x = width + 15;
      if (m.x > width + 15) m.x = -15;

      let py = (m.y - scrollY * 0.08 * m.depth) % height;
      if (py < 0) py += height;

      const pulse = 0.45 + 0.55 * Math.sin(t * m.speed + m.phase);
      const rad = m.r * (dark ? 2.4 : 1.9);
      const g = bgCtx.createRadialGradient(m.x, py, 0, m.x, py, rad);
      if (dark) {
        g.addColorStop(0, `rgba(255, 228, 140, ${0.52 * pulse})`);
        g.addColorStop(0.5, `rgba(248, 200, 110, ${0.18 * pulse})`);
        g.addColorStop(1, "rgba(248, 200, 110, 0)");
      } else {
        g.addColorStop(0, `rgba(218, 168, 62, ${0.34 * pulse})`);
        g.addColorStop(0.55, `rgba(248, 223, 114, ${0.14 * pulse})`);
        g.addColorStop(1, "rgba(248, 223, 114, 0)");
      }
      bgCtx.fillStyle = g;
      bgCtx.beginPath();
      bgCtx.arc(m.x, py, rad, 0, Math.PI * 2);
      bgCtx.fill();
    }

    // 3. 缓缓飘旋的樱花纸片 & 细碎手工金箔（克制 12 片，雅致诗意）
    for (const p of petals) {
      p.x += (p.vx + Math.sin(t * 0.9 + p.swayPhase) * p.swayAmp * 0.35) * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
      if (p.y > height + 20) {
        p.y = -18;
        p.x = rand(-20, width * 0.9);
      }
      if (p.x > width + 24) p.x = -20;

      const flip = Math.cos(t * p.flipSpeed + p.flipPhase);
      const alpha = dark ? (p.isFoil ? 0.55 : 0.34) : (p.isFoil ? 0.65 : 0.52);
      drawPaperPetal(bgCtx, p.x, p.y, p.w, p.h, p.rot, flip, p.isFoil ? "#E6BC5A" : p.color, alpha, p.isFoil);
    }
  }

  function drawForeground(dt) {
    if (!fgCtx) return;
    if (bursts.length === 0 && ripples.length === 0) {
      fgCtx.clearRect(0, 0, width, height);
      return;
    }
    fgCtx.clearRect(0, 0, width, height);

    // 墨金涟漪水波纹
    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i];
      r.life += dt;
      if (r.life >= r.maxLife) { ripples.splice(i, 1); continue; }
      const p = r.life / r.maxLife;
      const ease = 1 - Math.pow(1 - p, 3);
      fgCtx.save();
      fgCtx.globalAlpha = (1 - p) * 0.52;
      fgCtx.strokeStyle = r.color;
      fgCtx.lineWidth = Math.max(0.8, 2.2 * (1 - p));
      fgCtx.beginPath();
      fgCtx.arc(r.x, r.y, r.startR + (r.endR - r.startR) * ease, 0, Math.PI * 2);
      fgCtx.stroke();
      fgCtx.restore();
    }

    // 传统色纸花与金箔物理抛物线礼花
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.life += dt;
      if (b.life >= b.maxLife) { bursts.splice(i, 1); continue; }
      b.vx *= Math.pow(b.drag, dt * 60);
      b.vy = b.vy * Math.pow(b.drag, dt * 60) + b.gravity * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.rot += b.vrot * dt;

      const p = b.life / b.maxLife;
      const alpha = p < 0.14 ? p / 0.14 : Math.pow(1 - (p - 0.14) / 0.86, 1.3);
      const flip = Math.cos(b.life * b.flipSpeed + b.rot);
      drawPaperPetal(fgCtx, b.x, b.y, b.size, b.size * 0.62, b.rot, flip, b.color, alpha, b.isFoil);
    }
  }

  function updateDioramaParallax() {
    curPx += (targetPx - curPx) * 0.08;
    curPy += (targetPy - curPy) * 0.08;
    const stage = document.querySelector(".diorama-stage");
    if (!stage) return;
    const scrollOffset = Math.max(-1, Math.min(1, (window.scrollY || 0) / 240));
    stage.querySelectorAll("[data-depth]").forEach((el) => {
      const d = Number(el.getAttribute("data-depth")) || 0;
      const tx = (curPx * d * 12).toFixed(2);
      const ty = (curPy * d * 7 - scrollOffset * d * 10).toFixed(2);
      el.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
    });
  }

  let lastTs = 0;
  let ambientCleared = false;
  function tick(ts) {
    if (paused) return;
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    t += dt;
    // 答题/写作全屏层打开时暂停背景飘落动画：既不分心，也给手机省电
    const learningOpen = !!document.querySelector(".game-overlay");
    if (learningOpen) {
      if (!ambientCleared && bgCtx) { bgCtx.clearRect(0, 0, width, height); ambientCleared = true; }
    } else {
      ambientCleared = false;
      drawAmbient(dt);
      updateDioramaParallax();
    }
    drawForeground(dt);
    rafId = requestAnimationFrame(tick);
  }

  function burst(x, y, theme, count) {
    if (prefersReduced) return;
    const colors = PALETTES[theme] || PALETTES.trad;
    const n = count || 18;
    ripples.push({
      x,
      y,
      startR: 6,
      endR: 54,
      color: isDark() ? "#F8DF72" : "#B89342",
      life: 0,
      maxLife: 0.45
    });
    for (let i = 0; i < n; i++) {
      const ang = (Math.PI * 2 * i) / n + rand(-0.25, 0.25);
      const spd = rand(65, 200);
      if (bursts.length > 180) bursts.shift();
      bursts.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - rand(25, 70),
        gravity: 250,
        drag: 0.94,
        size: rand(6, 11),
        rot: rand(0, Math.PI * 2),
        vrot: rand(-5, 5),
        flipSpeed: rand(4, 8),
        color: colors[i % colors.length],
        isFoil: i % 3 === 0,
        life: 0,
        maxLife: rand(0.6, 1.05)
      });
    }
  }

  function celebrate() {
    if (prefersReduced) return;
    burst(width * 0.28, height * 0.36, "cn", 22);
    burst(width * 0.72, height * 0.34, "gold", 22);
    setTimeout(() => burst(width * 0.5, height * 0.28, "trad", 28), 150);
  }

  function bindInteractions() {
    window.addEventListener("pointermove", (e) => {
      targetPx = (e.clientX / Math.max(1, width)) * 2 - 1;
      targetPy = (e.clientY / Math.max(1, height)) * 2 - 1;

      const card = e.target && e.target.closest ? e.target.closest(".craft-tilt") : null;
      if (card) {
        const rect = card.getBoundingClientRect();
        const mx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
        const my = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
        card.style.setProperty("--mx", mx.toFixed(1) + "%");
        card.style.setProperty("--my", my.toFixed(1) + "%");
      }
    }, { passive: true });

    window.addEventListener("pointerdown", (e) => {
      // 不再给答题选项加点击礼花：原版点错答案也会迸发彩纸，等于在奖励“乱点”
      if (document.querySelector(".game-overlay")) return;
      const btn = e.target && e.target.closest ? e.target.closest(".swatch-card, .btn-primary, .btn-gold, .bonus-swatch-bar") : null;
      if (!btn) return;
      let theme = "trad";
      if (btn.querySelector && btn.querySelector(".tone-math")) theme = "math";
      else if (btn.querySelector && btn.querySelector(".tone-eng")) theme = "eng";
      else if (btn.querySelector && btn.querySelector(".tone-cn")) theme = "cn";
      else if (btn.classList.contains("btn-gold") || btn.classList.contains("bonus-swatch-bar")) theme = "gold";
      burst(e.clientX, e.clientY, theme, 14);
    }, { passive: true });
  }

  function init() {
    if (bgCanvas) return;
    bgCanvas = document.createElement("canvas");
    bgCanvas.id = "paper-bg-canvas";
    bgCanvas.setAttribute("aria-hidden", "true");
    document.body.prepend(bgCanvas);
    bgCtx = bgCanvas.getContext("2d");

    fgCanvas = document.createElement("canvas");
    fgCanvas.id = "paper-fg-canvas";
    fgCanvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(fgCanvas);
    fgCtx = fgCanvas.getContext("2d");

    resize();
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        paused = true;
        if (rafId) cancelAnimationFrame(rafId);
      } else {
        paused = false;
        lastTs = 0;
        if (!prefersReduced) rafId = requestAnimationFrame(tick);
      }
    });

    bindInteractions();
    if (prefersReduced) drawAmbient(0.016);
    else rafId = requestAnimationFrame(tick);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  return { burst, celebrate };
})();
