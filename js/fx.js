/* =========================================================
 * fx.js — 60fps 星光云端魔法书境：实时光学星河、视差流萤、
 *         流星系统、指尖魔法星尘拖尾 & 物理礼花粒子引擎
 * ========================================================= */

window.AppFX = (function () {
  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const PALETTES = {
    rose: ["#FF9ECF", "#FFD166", "#FFFFFF", "#F472B6", "#FDE68A"],
    gold: ["#FFE066", "#FFC800", "#FFFFFF", "#FDBA74", "#FEF08A"],
    math: ["#7DD3FC", "#38BDF8", "#FFFFFF", "#BAE6FD", "#FDE68A"],
    english: ["#6EE7B7", "#34D399", "#FFFFFF", "#A7F3D0", "#FDE68A"],
    chinese: ["#D8B4FE", "#C084FC", "#FFFFFF", "#E9D5FF", "#FDE68A"]
  };

  let bgCanvas, bgCtx, fgCanvas, fgCtx;
  let width = 390;
  let height = 844;
  let dpr = 1;
  let rafId = null;
  let paused = false;
  let t = 0;

  let stars = [];
  let fireflies = [];
  let meteors = [];
  let particles = [];
  let rings = [];
  let nextMeteorAt = 2.4;
  let lastTrailAt = 0;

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
    const starCount = Math.min(95, Math.max(55, Math.floor((width * height) / 5600)));
    stars = [];
    for (let i = 0; i < starCount; i++) {
      const layer = i % 3; // 0 远景 1 中景 2 近景亮星
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: layer === 2 ? rand(1.4, 2.3) : layer === 1 ? rand(0.9, 1.5) : rand(0.5, 1.0),
        layer,
        phase: Math.random() * Math.PI * 2,
        speed: rand(0.8, 2.2),
        sparkle: layer === 2 && Math.random() < 0.45,
        hue: Math.random() < 0.35 ? "#FFE8B6" : Math.random() < 0.55 ? "#E0E7FF" : "#FCE7F3"
      });
    }

    fireflies = [];
    const flyCount = 16;
    for (let i = 0; i < flyCount; i++) {
      fireflies.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: rand(2.5, 8.5),
        vx: rand(-7, 7),
        vy: rand(-14, -4),
        phase: Math.random() * Math.PI * 2,
        alpha: rand(0.18, 0.52),
        color: i % 3 === 0 ? "255, 214, 118" : i % 3 === 1 ? "255, 168, 212" : "147, 197, 253"
      });
    }
  }

  function spawnMeteor() {
    meteors.push({
      x: rand(width * 0.35, width * 1.08),
      y: rand(-20, height * 0.28),
      vx: rand(-340, -220),
      vy: rand(150, 230),
      len: rand(70, 125),
      life: 0,
      maxLife: rand(0.65, 1.05)
    });
  }

  function drawFourPointStar(ctx, x, y, r, rot, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.fillStyle = color;
    ctx.beginPath();
    const inner = r * 0.28;
    for (let i = 0; i < 8; i++) {
      const rad = i % 2 === 0 ? r : inner;
      const ang = (i * Math.PI) / 4;
      const px = Math.cos(ang) * rad;
      const py = Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawBackground(dt) {
    if (!bgCtx) return;
    bgCtx.clearRect(0, 0, width, height);

    const scrollY = window.scrollY || 0;

    // 1. 流动暮光极光星云光团（三团缓慢交织）
    const orbs = [
      {
        cx: width * (0.2 + 0.08 * Math.sin(t * 0.23)),
        cy: height * (0.16 + 0.04 * Math.cos(t * 0.19)) - scrollY * 0.06,
        r: width * 0.72,
        c1: "rgba(236, 116, 178, 0.20)",
        c2: "rgba(236, 116, 178, 0)"
      },
      {
        cx: width * (0.85 + 0.08 * Math.cos(t * 0.21)),
        cy: height * (0.34 + 0.05 * Math.sin(t * 0.17)) - scrollY * 0.08,
        r: width * 0.76,
        c1: "rgba(124, 92, 255, 0.22)",
        c2: "rgba(124, 92, 255, 0)"
      },
      {
        cx: width * (0.48 + 0.12 * Math.sin(t * 0.15 + 1.2)),
        cy: height * (0.76 + 0.05 * Math.cos(t * 0.2)) - scrollY * 0.04,
        r: width * 0.68,
        c1: "rgba(56, 189, 248, 0.14)",
        c2: "rgba(56, 189, 248, 0)"
      }
    ];

    bgCtx.save();
    bgCtx.globalCompositeOperation = "screen";
    for (const o of orbs) {
      const g = bgCtx.createRadialGradient(o.cx, o.cy, 0, o.cx, o.cy, o.r);
      g.addColorStop(0, o.c1);
      g.addColorStop(1, o.c2);
      bgCtx.fillStyle = g;
      bgCtx.fillRect(0, 0, width, height);
    }
    bgCtx.restore();

    // 2. 三层景深闪烁繁星（响应滚动视差）
    for (const s of stars) {
      const parallax = s.layer === 2 ? 0.16 : s.layer === 1 ? 0.09 : 0.04;
      let py = (s.y - scrollY * parallax) % height;
      if (py < 0) py += height;
      const tw = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));

      if (s.sparkle) {
        drawFourPointStar(bgCtx, s.x, py, s.r * 2.5, t * 0.35 + s.phase, s.hue, tw * 0.9);
      } else {
        bgCtx.globalAlpha = tw * (s.layer === 2 ? 0.92 : 0.68);
        bgCtx.fillStyle = s.hue;
        bgCtx.beginPath();
        bgCtx.arc(s.x, py, s.r, 0, Math.PI * 2);
        bgCtx.fill();
      }
    }
    bgCtx.globalAlpha = 1;

    // 3. 浮游柔和散景萤火（Bokeh）
    for (const f of fireflies) {
      f.x += (f.vx + Math.sin(t * 0.8 + f.phase) * 6) * dt;
      f.y += f.vy * dt;
      if (f.y < -20) {
        f.y = height + 20;
        f.x = Math.random() * width;
      }
      if (f.x < -20) f.x = width + 20;
      if (f.x > width + 20) f.x = -20;

      const glowA = f.alpha * (0.65 + 0.35 * Math.sin(t * 1.4 + f.phase));
      const g = bgCtx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 2.6);
      g.addColorStop(0, `rgba(${f.color}, ${glowA})`);
      g.addColorStop(0.45, `rgba(${f.color}, ${glowA * 0.38})`);
      g.addColorStop(1, `rgba(${f.color}, 0)`);
      bgCtx.fillStyle = g;
      bgCtx.beginPath();
      bgCtx.arc(f.x, f.y, f.r * 2.6, 0, Math.PI * 2);
      bgCtx.fill();
    }

    // 4. 偶发金色流星
    if (t >= nextMeteorAt) {
      spawnMeteor();
      nextMeteorAt = t + rand(3.6, 7.2);
    }
    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      m.life += dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.life >= m.maxLife) {
        meteors.splice(i, 1);
        continue;
      }
      const p = m.life / m.maxLife;
      const alpha = p < 0.2 ? p / 0.2 : 1 - (p - 0.2) / 0.8;
      const spd = Math.hypot(m.vx, m.vy) || 1;
      const tx = m.x - (m.vx / spd) * m.len;
      const ty = m.y - (m.vy / spd) * m.len;
      const grad = bgCtx.createLinearGradient(m.x, m.y, tx, ty);
      grad.addColorStop(0, `rgba(255, 248, 220, ${alpha})`);
      grad.addColorStop(0.35, `rgba(255, 200, 120, ${alpha * 0.55})`);
      grad.addColorStop(1, "rgba(255, 200, 120, 0)");

      bgCtx.strokeStyle = grad;
      bgCtx.lineWidth = 2.2;
      bgCtx.lineCap = "round";
      bgCtx.beginPath();
      bgCtx.moveTo(m.x, m.y);
      bgCtx.lineTo(tx, ty);
      bgCtx.stroke();

      drawFourPointStar(bgCtx, m.x, m.y, 4.5, t * 3, "#FFFDF0", alpha);
    }
  }

  function drawForeground(dt) {
    if (!fgCtx) return;
    if (particles.length === 0 && rings.length === 0) {
      fgCtx.clearRect(0, 0, width, height);
      return;
    }
    fgCtx.clearRect(0, 0, width, height);

    // 1. 扩散魔法光环波
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.life += dt;
      if (r.life >= r.maxLife) {
        rings.splice(i, 1);
        continue;
      }
      const p = r.life / r.maxLife;
      const ease = 1 - Math.pow(1 - p, 3);
      const radius = r.startR + (r.endR - r.startR) * ease;
      fgCtx.save();
      fgCtx.globalAlpha = (1 - p) * 0.72;
      fgCtx.strokeStyle = r.color;
      fgCtx.lineWidth = Math.max(1, 3.2 * (1 - p));
      fgCtx.beginPath();
      fgCtx.arc(r.x, r.y, radius, 0, Math.PI * 2);
      fgCtx.stroke();
      fgCtx.restore();
    }

    // 2. 物理星光粒子（指尖拖尾 & 点击/通关礼花）
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.life += dt;
      if (pt.life >= pt.maxLife) {
        particles.splice(i, 1);
        continue;
      }
      pt.vx *= Math.pow(pt.drag, dt * 60);
      pt.vy = pt.vy * Math.pow(pt.drag, dt * 60) + pt.gravity * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.rot += pt.vrot * dt;

      const p = pt.life / pt.maxLife;
      const alpha = p < 0.15 ? p / 0.15 : Math.pow(1 - (p - 0.15) / 0.85, 1.35);
      const size = pt.size * (1 - p * 0.35);

      if (pt.shape === "star") {
        drawFourPointStar(fgCtx, pt.x, pt.y, size, pt.rot, pt.color, alpha);
      } else {
        fgCtx.save();
        fgCtx.globalAlpha = Math.max(0, alpha);
        fgCtx.fillStyle = pt.color;
        fgCtx.beginPath();
        fgCtx.arc(pt.x, pt.y, size * 0.55, 0, Math.PI * 2);
        fgCtx.fill();
        fgCtx.restore();
      }
    }
  }

  let lastTs = 0;
  function tick(ts) {
    if (paused) return;
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    t += dt;
    drawBackground(dt);
    drawForeground(dt);
    rafId = requestAnimationFrame(tick);
  }

  function pushParticle(opts) {
    if (particles.length > 220) particles.shift();
    particles.push(opts);
  }

  function burst(x, y, theme, count) {
    if (prefersReduced) return;
    const colors = PALETTES[theme] || PALETTES.gold;
    const n = count || 24;
    rings.push({
      x,
      y,
      startR: 8,
      endR: 68,
      color: colors[0],
      life: 0,
      maxLife: 0.48
    });
    for (let i = 0; i < n; i++) {
      const ang = (Math.PI * 2 * i) / n + rand(-0.22, 0.22);
      const spd = rand(70, 230);
      pushParticle({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - rand(15, 65),
        gravity: 260,
        drag: 0.94,
        size: rand(3.5, 8.5),
        rot: rand(0, Math.PI),
        vrot: rand(-6, 6),
        color: colors[i % colors.length],
        shape: i % 3 === 0 ? "dot" : "star",
        life: 0,
        maxLife: rand(0.55, 0.95)
      });
    }
  }

  function burstElement(el, theme, count) {
    if (!el || !el.getBoundingClientRect) {
      burst(width / 2, height * 0.45, theme, count);
      return;
    }
    const r = el.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, theme, count);
  }

  function celebrate() {
    if (prefersReduced) return;
    const themes = ["gold", "rose", "math", "english", "chinese"];
    burst(width * 0.25, height * 0.34, "rose", 28);
    burst(width * 0.75, height * 0.32, "gold", 28);
    setTimeout(() => burst(width * 0.5, height * 0.25, "math", 32), 160);
    for (let i = 0; i < 36; i++) {
      const th = PALETTES[themes[i % themes.length]];
      pushParticle({
        x: rand(width * 0.08, width * 0.92),
        y: rand(-10, height * 0.16),
        vx: rand(-55, 55),
        vy: rand(40, 130),
        gravity: 165,
        drag: 0.985,
        size: rand(4.5, 9),
        rot: rand(0, Math.PI),
        vrot: rand(-5, 5),
        color: th[i % th.length],
        shape: i % 4 === 0 ? "dot" : "star",
        life: 0,
        maxLife: rand(1.1, 1.8)
      });
    }
  }

  function trail(x, y) {
    if (prefersReduced) return;
    const now = performance.now();
    if (now - lastTrailAt < 26) return;
    lastTrailAt = now;
    const colors = PALETTES.gold;
    pushParticle({
      x: x + rand(-4, 4),
      y: y + rand(-4, 4),
      vx: rand(-18, 18),
      vy: rand(-26, -6),
      gravity: 25,
      drag: 0.95,
      size: rand(2.8, 6.2),
      rot: rand(0, Math.PI),
      vrot: rand(-4, 4),
      color: colors[Math.floor(Math.random() * colors.length)],
      shape: Math.random() < 0.7 ? "star" : "dot",
      life: 0,
      maxLife: rand(0.42, 0.72)
    });
  }

  function bindGlobalPointer() {
    window.addEventListener(
      "pointermove",
      (e) => {
        trail(e.clientX, e.clientY);
        const card = e.target && e.target.closest ? e.target.closest(".glass-tilt") : null;
        if (card) {
          const rect = card.getBoundingClientRect();
          const mx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
          const my = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
          card.style.setProperty("--mx", mx.toFixed(1) + "%");
          card.style.setProperty("--my", my.toFixed(1) + "%");
        }
      },
      { passive: true }
    );

    window.addEventListener(
      "pointerdown",
      (e) => {
        const target = e.target && e.target.closest ? e.target.closest("button, .quest-node-btn, .quest-chest-btn, .lab-tile, .option-btn") : null;
        if (!target) return;
        let theme = "gold";
        if (target.classList.contains("theme-math") || target.classList.contains("btn-math") || target.classList.contains("btn-amber")) theme = "math";
        else if (target.classList.contains("theme-eng") || target.classList.contains("btn-english") || target.classList.contains("btn-mint")) theme = "english";
        else if (target.classList.contains("theme-cn") || target.classList.contains("btn-chinese") || target.classList.contains("btn-indigo")) theme = "chinese";
        else if (target.classList.contains("btn-primary") || target.classList.contains("btn-peach")) theme = "rose";
        burst(e.clientX, e.clientY, theme, 16);
      },
      { passive: true }
    );
  }

  function init() {
    if (bgCanvas) return;
    bgCanvas = document.createElement("canvas");
    bgCanvas.id = "fx-bg-canvas";
    bgCanvas.setAttribute("aria-hidden", "true");
    document.body.prepend(bgCanvas);
    bgCtx = bgCanvas.getContext("2d");

    fgCanvas = document.createElement("canvas");
    fgCanvas.id = "fx-fg-canvas";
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

    bindGlobalPointer();

    if (prefersReduced) {
      drawBackground(0.016);
    } else {
      rafId = requestAnimationFrame(tick);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  return { burst, burstElement, celebrate };
})();
