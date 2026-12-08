/* =========================================================
 * sound.js — 真人级 MP3 语音引擎（100% 兼容微信/手机浏览器）
 *   + 轻量 Web Audio 萌系交互音效
 * 播放优先级：
 *   1. 离线内联 base64 MP3 (APP_OFFLINE_AUDIO)
 *   2. 站内按需加载 MP3 (audio/en/*.mp3, audio/cn/*.mp3 via APP_AUDIO_INDEX)
 *   3. 英文在线音频流兜底 / 浏览器 speechSynthesis 兜底
 * 微信与 iOS Safari 专项优化：
 *   - 复用单个全局 <audio playsinline> 实例，避免异步回调被手势策略静音
 *   - 监听 WeixinJSBridgeReady 与首次点击自动解锁音频通道
 *   - loadedmetadata + play 双重设定 playbackRate(0.72× 慢放不变调)
 * ========================================================= */

window.AppSound = (function () {
  let ctx = null;
  let player = null;
  let audioUnlocked = false;
  let playToken = 0;

  // 将 window.APP_AUDIO_INDEX 转为 O(1) Set 缓存
  let indexSets = null;
  function getIndexSets() {
    if (indexSets) return indexSets;
    const raw = window.APP_AUDIO_INDEX || {};
    indexSets = {
      en: new Set(Array.isArray(raw.en) ? raw.en : []),
      cn: new Set(Array.isArray(raw.cn) ? raw.cn : [])
    };
    return indexSets;
  }

  // 与 generate_audio.py 逐字节一致的 UTF-8 编码 + 双 32-bit FNV-1a 哈希
  function toUtf8Bytes(str) {
    if (typeof TextEncoder !== "undefined") {
      return new TextEncoder().encode(str);
    }
    const enc = unescape(encodeURIComponent(str));
    const out = new Uint8Array(enc.length);
    for (let i = 0; i < enc.length; i++) out[i] = enc.charCodeAt(i);
    return out;
  }

  function normalizeText(lang, text) {
    let s = String(text == null ? "" : text).trim().replace(/\s+/g, " ");
    if (lang === "en") s = s.toLowerCase();
    return s;
  }

  function audioKey(lang, text) {
    const norm = normalizeText(lang, text);
    const bytes = toUtf8Bytes(norm);
    let h1 = 0x811c9dc5;
    let h2 = 0x9e3779b9;
    for (let i = 0; i < bytes.length; i++) {
      const b = bytes[i];
      h1 ^= b;
      h1 = Math.imul(h1, 0x01000193) >>> 0;
      h2 ^= b;
      h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
      h2 = (((h2 << 5) | (h2 >>> 27)) >>> 0);
    }
    return h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0");
  }

  function resolveLocalAudioSrc(lang, text) {
    const k = audioKey(lang, text);
    const rel = `audio/${lang}/${k}.mp3`;
    if (window.APP_OFFLINE_AUDIO && window.APP_OFFLINE_AUDIO[rel]) {
      return window.APP_OFFLINE_AUDIO[rel];
    }
    const sets = getIndexSets();
    if (sets[lang] && sets[lang].has(k)) {
      const base = window.APP_AUDIO_BASE_URL || "";
      return base + rel;
    }
    return null;
  }

  function ensurePlayer() {
    if (!player && typeof Audio !== "undefined") {
      player = new Audio();
      player.preload = "auto";
      try {
        player.setAttribute("playsinline", "");
        player.setAttribute("webkit-playsinline", "");
      } catch (e) {}
    }
    return player;
  }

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

  // 极短 0.05s 合法静音 WAV，专用于微信 / iOS 首次触摸预解锁单一 <audio> 通道
  const SILENT_WAV = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";

  function unlockAudio() {
    if (audioUnlocked) return;
    audioUnlocked = true;
    ensureCtx();
    const p = ensurePlayer();
    if (p && !p.src) {
      try {
        p.muted = true;
        p.src = SILENT_WAV;
        const pr = p.play();
        if (pr && pr.then) {
          pr.then(() => {
            p.pause();
            p.muted = false;
            p.currentTime = 0;
          }).catch(() => {
            p.muted = false;
          });
        } else {
          p.muted = false;
        }
      } catch (e) {
        p.muted = false;
      }
    }
  }

  if (typeof document !== "undefined") {
    const onFirstGesture = () => {
      unlockAudio();
      document.removeEventListener("touchstart", onFirstGesture, true);
      document.removeEventListener("pointerdown", onFirstGesture, true);
      document.removeEventListener("click", onFirstGesture, true);
    };
    document.addEventListener("touchstart", onFirstGesture, true);
    document.addEventListener("pointerdown", onFirstGesture, true);
    document.addEventListener("click", onFirstGesture, true);
    document.addEventListener("WeixinJSBridgeReady", unlockAudio, false);
  }

  // ---- 轻量 Web Audio 萌系交互音效 ----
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

  // ---- HTML5 Audio 单例播放器（微信 & 手机浏览器 100% 通用） ----
  function playAudioSrc(src, rate, token, onDone, onError) {
    const p = ensurePlayer();
    if (!p || !src) {
      if (onError) onError();
      return false;
    }
    try {
      p.pause();
      p.onended = null;
      p.onerror = null;
      p.onloadedmetadata = null;
      p.muted = false;
      const applyRate = () => {
        try {
          p.preservesPitch = true;
          p.webkitPreservesPitch = true;
          p.mozPreservesPitch = true;
          p.playbackRate = rate || 1.0;
        } catch (e) {}
      };
      p.src = src;
      applyRate();
      p.onloadedmetadata = () => {
        if (token !== playToken) return;
        applyRate();
      };
      p.onended = () => {
        if (token !== playToken) return;
        if (onDone) onDone();
      };
      p.onerror = () => {
        if (token !== playToken) return;
        if (onError) onError();
      };
      const pr = p.play();
      if (pr && pr.then) {
        pr.then(() => {
          if (token === playToken) applyRate();
        }).catch(() => {
          if (token === playToken && onError) onError();
        });
      }
      return true;
    } catch (e) {
      if (onError) onError();
      return false;
    }
  }

  // 浏览器原生 speechSynthesis 兜底（仅在确实可用时使用）
  function canUseSpeechSynth() {
    return typeof window !== "undefined" &&
      "speechSynthesis" in window &&
      typeof window.SpeechSynthesisUtterance === "function";
  }

  function speakViaSynth(text, lang, rate, token, onDone) {
    if (!canUseSpeechSynth()) return false;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      u.rate = rate;
      u.pitch = 1.04;
      const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      if (lang.startsWith("en")) {
        const v = voices.find(x => /en[-_]US/i.test(x.lang) && /Samantha|Google|Jenny|Aria|Zira|Natural/i.test(x.name))
          || voices.find(x => /en[-_](US|GB)/i.test(x.lang));
        if (v) u.voice = v;
      } else {
        const v = voices.find(x => /zh[-_]CN/i.test(x.lang) && /Xiaoxiao|Ting-?Ting|Google|Natural|Microsoft/i.test(x.name))
          || voices.find(x => /zh/i.test(x.lang));
        if (v) u.voice = v;
      }
      u.onend = () => {
        if (token === playToken && onDone) onDone();
      };
      u.onerror = () => {
        if (token === playToken && onDone) onDone();
      };
      window.speechSynthesis.speak(u);
      return true;
    } catch (e) {
      return false;
    }
  }

  function stopSpeech() {
    playToken += 1;
    try {
      if (player) {
        player.onended = null;
        player.onerror = null;
        player.pause();
      }
    } catch (e) {}
    try {
      if (canUseSpeechSynth()) window.speechSynthesis.cancel();
    } catch (e) {}
  }

  // ---- 单个英文字母清晰发音（A–Z 预生成微软真人 MP3） ----
  function speakEnglishLetter(ch) {
    const c = String(ch || "").trim().toLowerCase();
    if (!/^[a-z]$/.test(c)) return false;
    stopSpeech();
    const token = playToken;
    const localSrc = resolveLocalAudioSrc("en", `letter:${c}`);
    if (localSrc) {
      return playAudioSrc(localSrc, 1.0, token, null, () => {
        speakViaSynth(c.toUpperCase(), "en-US", 0.85, token);
      });
    }
    return speakViaSynth(c.toUpperCase(), "en-US", 0.85, token);
  }

  // ---- 逐字母亮灯拼读 → 紧接整词标准连读（杜绝“点得快没记住”） ----
  // onStep(idx): 0..N-1 为当前朗读字母序号；-1 为整词连读高亮；-2 为播完收尾
  function speakEnglishSpell(word, onStep, onDone) {
    const clean = String(word == null ? "" : word).trim();
    const letters = clean.toLowerCase().replace(/[^a-z]/g, "").split("");
    if (!letters.length) return false;

    stopSpeech();
    const token = playToken;
    let i = 0;

    function nextLetter() {
      if (token !== playToken) return;
      if (i >= letters.length) {
        // 全部字母拼读完毕，微停 200ms 后整词连读
        setTimeout(() => {
          if (token !== playToken) return;
          if (onStep) onStep(-1);
          const wordSrc = resolveLocalAudioSrc("en", clean);
          const finish = () => {
            if (token !== playToken) return;
            if (onStep) onStep(-2);
            if (onDone) onDone();
          };
          if (wordSrc) {
            playAudioSrc(wordSrc, 1.0, token, finish, () => {
              if (!speakViaSynth(clean, "en-US", 0.88, token, finish)) finish();
            });
          } else {
            const ydUrl = `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(clean)}&type=2`;
            playAudioSrc(ydUrl, 1.0, token, finish, () => {
              if (!speakViaSynth(clean, "en-US", 0.88, token, finish)) finish();
            });
          }
        }, 200);
        return;
      }

      const idx = i++;
      const ch = letters[idx];
      if (onStep) onStep(idx);
      const afterOne = () => {
        if (token !== playToken) return;
        setTimeout(nextLetter, 55);
      };
      const src = resolveLocalAudioSrc("en", `letter:${ch}`);
      if (src) {
        playAudioSrc(src, 1.12, token, afterOne, () => {
          if (!speakViaSynth(ch.toUpperCase(), "en-US", 0.96, token, afterOne)) afterOne();
        });
      } else {
        if (!speakViaSynth(ch.toUpperCase(), "en-US", 0.96, token, afterOne)) afterOne();
      }
    }

    nextLetter();
    return true;
  }

  // ---- 英文朗读（单词清晰自然 1.0× / 慢读 0.82×；整句 MP3 已按三年级偏慢 -15% 预生成） ----
  // onDone（可选）：整句真正播完后回调，供绘本「连播本课」按真实时长顺序播放
  function speakEnglish(text, slow, onDone) {
    const clean = String(text == null ? "" : text).trim();
    if (!clean) return false;
    stopSpeech();
    const token = playToken;
    const isSentence = /\s+/.test(clean);
    const rate = slow ? (isSentence ? 0.86 : 0.82) : 1.0;
    const synthRate = slow ? 0.78 : (isSentence ? 0.84 : 0.96);
    let finished = false;
    const done = () => {
      if (finished || token !== playToken) return;
      finished = true;
      if (onDone) onDone();
    };
    const lastResort = () => {
      if (!speakViaSynth(clean, "en-US", synthRate, token, done)) done();
    };
    const ydUrl = `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(clean)}&type=2`;

    // 1. 首选：预生成的站内/离线内联真人级 MP3（微信/手机 100% 原生支持）
    const localSrc = resolveLocalAudioSrc("en", clean);
    if (localSrc) {
      const ok = playAudioSrc(localSrc, rate, token, done, () => {
        // MP3 加载异常时平滑降级到有道英音或原生语音
        playAudioSrc(ydUrl, rate, token, done, lastResort);
      });
      if (ok) return true;
    }

    // 2. 次选：联网有道美音 MP3 流（同样基于 <audio>，微信可用）
    if (typeof Audio !== "undefined") {
      const ok = playAudioSrc(ydUrl, rate, token, done, lastResort);
      if (ok) return true;
    }

    // 3. 最终兜底：浏览器原生 speechSynthesis
    return speakViaSynth(clean, "en-US", synthRate, token, done);
  }

  let lastCnSpoken = "";
  let lastCnAt = 0;

  function computeCnSlow(signature, forceSlow) {
    const now = Date.now();
    const autoSlow = !forceSlow && signature === lastCnSpoken && (now - lastCnAt) < 12000;
    const isSlow = !!(forceSlow || autoSlow);
    lastCnSpoken = isSlow ? "" : signature;
    lastCnAt = now;
    return isSlow;
  }

  // ---- 中文队列顺序连播（专供吹泡泡对比 & 8 篇作文佳作逐段真人朗读） ----
  function speakChineseQueue(segments, forceSlow) {
    const parts = (Array.isArray(segments) ? segments : [segments])
      .map(s => String(s == null ? "" : s).trim())
      .filter(Boolean);
    if (!parts.length) return { ok: false, slow: false };

    const sig = parts.join("|");
    const isSlow = computeCnSlow(sig, forceSlow);
    const rate = isSlow ? 0.72 : 1.0;

    // 确认至少有一段能播（命中站内 MP3 或浏览器支持 speechSynthesis）
    const hasAnyLocal = parts.some(p => !!resolveLocalAudioSrc("cn", p));
    if (!hasAnyLocal && !canUseSpeechSynth()) {
      return { ok: false, slow: isSlow };
    }

    stopSpeech();
    const token = playToken;
    let idx = 0;

    function playNext() {
      if (token !== playToken || idx >= parts.length) return;
      const seg = parts[idx++];
      const src = resolveLocalAudioSrc("cn", seg);
      if (src) {
        playAudioSrc(src, rate, token, playNext, () => {
          if (!speakViaSynth(seg, "zh-CN", isSlow ? 0.72 : 0.94, token, playNext)) {
            playNext();
          }
        });
      } else {
        if (!speakViaSynth(seg, "zh-CN", isSlow ? 0.72 : 0.94, token, playNext)) {
          playNext();
        }
      }
    }

    playNext();
    return { ok: true, slow: isSlow };
  }

  // ---- 中文温柔朗读（连续二次点击自动切 0.72× 慢速清晰带读！） ----
  function speakChinese(text, forceSlow) {
    const clean = String(text == null ? "" : text).trim();
    if (!clean) return { ok: false, slow: false };

    // 1. 整段直接命中站内/离线 MP3
    if (resolveLocalAudioSrc("cn", clean)) {
      return speakChineseQueue([clean], forceSlow);
    }

    // 2. 尝试按句拆段（如作文或拼段），命中任意站内 MP3 即分段连播
    const splitParts = clean.split(/[。\n]+/).map(s => s.trim()).filter(Boolean);
    if (splitParts.length > 1 && splitParts.some(p => !!resolveLocalAudioSrc("cn", p) || !!resolveLocalAudioSrc("cn", p + "。"))) {
      const normalizedParts = splitParts.map(p => (resolveLocalAudioSrc("cn", p + "。") ? p + "。" : p));
      return speakChineseQueue(normalizedParts, forceSlow);
    }

    // 3. 动态自由文本兜底走浏览器原生 speechSynthesis
    const isSlow = computeCnSlow(clean, forceSlow);
    if (!canUseSpeechSynth()) {
      return { ok: false, slow: isSlow };
    }
    stopSpeech();
    const token = playToken;
    const ok = speakViaSynth(clean, "zh-CN", isSlow ? 0.72 : 0.94, token);
    return { ok, slow: isSlow };
  }

  return {
    playClick,
    playCorrect,
    playWrong,
    playCelebrate,
    playStickerPop,
    playStamp,
    speakEnglish,
    speakEnglishLetter,
    speakEnglishSpell,
    speakChinese,
    speakChineseQueue,
    stopSpeech,
    audioKey
  };
})();
