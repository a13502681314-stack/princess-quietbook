/* =========================================================
 * sound.js — 轻量 Web Audio 萌系音效 + 浏览器原生英文朗读 TTS
 * ========================================================= */

window.AppSound = (function () {
  let ctx = null;

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type, startDelay, gainVal) {
    const st = window.AppStore ? window.AppStore.getState() : { soundOn: true };
    if (!st.soundOn) return;
    const ac = ensureCtx();
    if (!ac) return;
    try {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type || "sine";
      osc.frequency.value = freq;
      const now = ac.currentTime + (startDelay || 0);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(gainVal || 0.14, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch (e) {}
  }

  function playClick() {
    playTone(580, 0.06, "triangle", 0, 0.08);
  }

  function playCorrect() {
    playTone(587.3, 0.12, "sine", 0, 0.14);     // D5
    playTone(783.99, 0.16, "sine", 0.09, 0.16); // G5
    if (window.PaperFX) {
      window.PaperFX.burst(window.innerWidth * 0.5, window.innerHeight * 0.42, "eng", 18);
    }
  }

  function playWrong() {
    playTone(330, 0.14, "triangle", 0, 0.1);
    playTone(293.6, 0.18, "triangle", 0.11, 0.09);
  }

  function playCelebrate() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => playTone(f, 0.22, "sine", idx * 0.09, 0.16));
    if (window.PaperFX) window.PaperFX.celebrate();
  }

  function playStickerPop() {
    playTone(440, 0.07, "sine", 0, 0.12);
    playTone(880, 0.12, "triangle", 0.06, 0.14);
    if (window.PaperFX) {
      window.PaperFX.burst(window.innerWidth * 0.5, window.innerHeight * 0.4, "cn", 22);
    }
  }

  function playStamp() {
    playTone(220, 0.08, "square", 0, 0.1);
    playTone(523.25, 0.16, "sine", 0.07, 0.16);
    playTone(659.25, 0.24, "sine", 0.16, 0.16);
    if (window.PaperFX) window.PaperFX.celebrate();
  }

  // 英文朗读（支持慢速 0.72 / 常速 0.95）
  function speakEnglish(text, slow) {
    if (!("speechSynthesis" in window)) {
      return false;
    }
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "en-US";
      u.rate = slow ? 0.68 : (window.AppStore ? window.AppStore.getState().speechRate || 0.85 : 0.85);
      u.pitch = 1.05;
      const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      const preferred =
        voices.find(v => /en[-_]US/i.test(v.lang) && /Samantha|Google|Jenny|Aria|Zira|Natural/i.test(v.name)) ||
        voices.find(v => /en[-_](US|GB)/i.test(v.lang));
      if (preferred) u.voice = preferred;
      window.speechSynthesis.speak(u);
      return true;
    } catch (e) {
      return false;
    }
  }

  let lastCnSpoken = "";
  let lastCnAt = 0;

  // 中文温柔朗读（严格遵循多邻国慢放机制：连续二次点击自动切 0.72× 慢速清晰带读！）
  function speakChinese(text, forceSlow) {
    if (!("speechSynthesis" in window)) {
      return { ok: false, slow: false };
    }
    try {
      const now = Date.now();
      const autoSlow = !forceSlow && text === lastCnSpoken && (now - lastCnAt) < 12000;
      const isSlow = !!(forceSlow || autoSlow);
      lastCnSpoken = isSlow ? "" : text;
      lastCnAt = now;

      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "zh-CN";
      u.rate = isSlow ? 0.72 : 0.94;
      u.pitch = 1.04;
      const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      const preferred =
        voices.find(v => /zh[-_]CN/i.test(v.lang) && /Xiaoxiao|Ting-?Ting|Google|Natural|Microsoft/i.test(v.name)) ||
        voices.find(v => /zh/i.test(v.lang));
      if (preferred) u.voice = preferred;
      window.speechSynthesis.speak(u);
      return { ok: true, slow: isSlow };
    } catch (e) {
      return { ok: false, slow: false };
    }
  }

  function stopSpeech() {
    try {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    } catch (e) {}
  }

  return {
    playClick,
    playCorrect,
    playWrong,
    playCelebrate,
    playStickerPop,
    playStamp,
    speakEnglish,
    speakChinese,
    stopSpeech
  };
})();
