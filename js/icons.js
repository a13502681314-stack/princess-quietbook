/* =========================================================
 * icons.js — 统一 2px 描边定制双色矢量 SVG 图标与小公主陪伴角色
 * 零外部图片依赖，离线与视网膜屏高清渲染
 * ========================================================= */

window.AppIcons = (function () {
  const ICONS = {
    flame: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12.6 2.6c.4 3.1-1.9 4.7-2.6 6.7-.5 1.4.1 2.7 1.1 3.3-.2-1.4.7-2.6 1.9-3.3 2.5 1.6 4.5 4.2 4.5 7.2 0 3.2-2.6 5.5-5.8 5.5S6 19.7 6 16.4c0-3.4 2.2-6.2 4.1-8.7.9-1.2 1.8-2.8 2.5-5.1Z" fill="#FF9600" stroke="#CC6E00" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 20.4c1.8 0 3.1-1.3 3.1-3 0-1.5-.8-2.6-1.9-3.4-.3 1-.9 1.6-1.6 1.8-.3-.8-.1-1.6.2-2.2-1.3.9-2.7 2.2-2.7 3.9 0 1.6 1.3 2.9 2.9 2.9Z" fill="#FFE066"/></svg>`,

    star: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2.8l2.75 5.58 6.16.9-4.46 4.35 1.05 6.13L12 16.86l-5.5 2.9 1.05-6.13-4.46-4.35 6.16-.9L12 2.8Z" fill="#FFC800" stroke="#D99B00" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 5.7l1.5 3.05" stroke="#FFF6BF" stroke-width="1.8" stroke-linecap="round"/></svg>`,

    soundOn: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 9.5h3.6L13.5 5.5v13l-4.9-4H5a1.5 1.5 0 0 1-1.5-1.5v-2A1.5 1.5 0 0 1 5 9.5Z" fill="#E0E7FF" fill-opacity="0.28" stroke="#F8FAFC" stroke-width="2" stroke-linejoin="round"/><path d="M16.8 8.8a4.6 4.6 0 0 1 0 6.4M19.3 6.3a8.1 8.1 0 0 1 0 11.4" stroke="#7DD3FC" stroke-width="2" stroke-linecap="round"/></svg>`,

    soundOff: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 9.5h3.6L13.5 5.5v13l-4.9-4H5a1.5 1.5 0 0 1-1.5-1.5v-2A1.5 1.5 0 0 1 5 9.5Z" fill="#94A3B8" fill-opacity="0.2" stroke="#CBD5E1" stroke-width="2" stroke-linejoin="round"/><path d="M16.5 9.5l4.5 4.5M21 9.5l-4.5 4.5" stroke="#FB7185" stroke-width="2" stroke-linecap="round"/></svg>`,

    navMap: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 6.5l5-2 6 2 5-2v13l-5 2-6-2-5 2v-13Z" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9 4.5v13M15 6.5v13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="11.5" r="2" fill="currentColor"/></svg>`,

    navBook: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H19v18H7.5A2.5 2.5 0 0 0 5 22V4.5Z" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M5 19.5A2.5 2.5 0 0 1 7.5 17H19" stroke="currentColor" stroke-width="2"/><path d="M12 6.5l.9 1.8 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2L9.1 8.6l2-.3L12 6.5Z" fill="currentColor"/></svg>`,

    navTicket: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4V7Z" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9.5 6v12" stroke="currentColor" stroke-width="1.8" stroke-dasharray="2.5 2.5" stroke-linecap="round"/><circle cx="15" cy="12" r="2" fill="currentColor"/></svg>`,

    navParent: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3l7.5 3.2v5.4c0 4.6-3.1 8.4-7.5 9.9-4.4-1.5-7.5-5.3-7.5-9.9V6.2L12 3Z" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9 12.2l2 2 4.2-4.4" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>`,

    check: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5.5 12.5l4.3 4.3L18.8 7.8" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,

    bolt: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M13.3 2.5L4.8 13.2h6.1L9.8 21.5l9.4-11.2h-6.1l.2-7.8Z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`,

    calc: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4.5" y="3" width="15" height="18" rx="3" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="2"/><rect x="7.5" y="6" width="9" height="4" rx="1.2" fill="currentColor" fill-opacity="0.3"/><circle cx="8.8" cy="13.5" r="1.2" fill="currentColor"/><circle cx="12" cy="13.5" r="1.2" fill="currentColor"/><circle cx="15.2" cy="13.5" r="1.2" fill="currentColor"/><circle cx="8.8" cy="17.2" r="1.2" fill="currentColor"/><rect x="11" y="16.1" width="5.4" height="2.2" rx="1.1" fill="currentColor"/></svg>`,

    headphones: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4.5 13v-1a7.5 7.5 0 0 1 15 0v1" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><rect x="3.5" y="12.5" width="4" height="6.5" rx="2" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="2"/><rect x="16.5" y="12.5" width="4" height="6.5" rx="2" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="2"/></svg>`,

    blocks: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.5" y="4" width="8" height="8" rx="2" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="2"/><rect x="12.5" y="12" width="8" height="8" rx="2" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="2"/><path d="M6.2 9.4L7.5 6.2l1.3 3.2M6.7 8.4h1.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M15.2 14.5h2.4a1.2 1.2 0 0 1 0 2.4h-2.4v-2.4Zm0 2.4h2.6a1.1 1.1 0 0 1 0 2.2h-2.6v-2.2Z" stroke="currentColor" stroke-width="1.3"/></svg>`,

    feather: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M19.5 4.5c-4.5.3-9 2.9-11.4 7.1L5 19l7.4-3.1c4.2-2.4 6.8-6.9 7.1-11.4Z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M5 19l8.5-8.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,

    scroll: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 4.5h11a2 2 0 0 1 2 2V9H9V6.5a2 2 0 0 0-2-2Zm0 0a2 2 0 0 0-2 2V18a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-9" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9.5 12h6M9.5 15.5h4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,

    grid: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.8" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.9"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.8" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.9"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.8" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.9"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.8" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.9"/></svg>`,

    cards: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="5" y="5" width="14" height="15" rx="2.5" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="2"/><path d="M8.5 10.5h7M8.5 14h4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,

    chat: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4.5 6.5A2.5 2.5 0 0 1 7 4h10a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 17 16h-6l-4.5 3.5V16H7a2.5 2.5 0 0 1-2.5-2.5v-7Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M8.5 9.5h7M8.5 12.5h4.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>`,

    poly: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="2"/><path d="M9 9.5h6M12 7.5v8.5M9.2 13.2h5.6" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>`,

    plus: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="2"/><path d="M12 8v8M8 12h8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,

    minus: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="2"/><path d="M8 12h8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,

    ruler: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4.5 15.5l11-11 4 4-11 11-4-4Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12.5 7.5l1.6 1.6M9.8 10.2l1.6 1.6M7.1 12.9l1.6 1.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,

    bell: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6.5 16.5h11l-1.2-2.2V10a4.3 4.3 0 1 0-8.6 0v4.3l-1.2 2.2Z" fill="#FFC800" stroke="#92400E" stroke-width="1.9" stroke-linejoin="round"/><path d="M10.2 19a1.9 1.9 0 0 0 3.6 0" stroke="#92400E" stroke-width="1.9" stroke-linecap="round"/></svg>`,

    lock: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="5" y="10.5" width="14" height="9.5" rx="2.5" fill="#C4B5FD" fill-opacity="0.25" stroke="#E9D5FF" stroke-width="2"/><path d="M8.5 10.5V7.8a3.5 3.5 0 0 1 7 0v2.7" stroke="#FFE066" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="15.2" r="1.5" fill="#FFE066"/></svg>`,

    arrowRight: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,

    chestClosed: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><rect x="7" y="16" width="34" height="24" rx="6" fill="#FFC800" stroke="#92400E" stroke-width="2.6"/><path d="M7 23h34" stroke="#92400E" stroke-width="2.6"/><path d="M11 16c0-4.4 3.6-8 8-8h10c4.4 0 8 3.6 8 8" fill="#FFE066" stroke="#92400E" stroke-width="2.6"/><rect x="20" y="19" width="8" height="9" rx="2.5" fill="#FFFFFF" stroke="#92400E" stroke-width="2.2"/><circle cx="24" cy="23.5" r="1.5" fill="#D92D6B"/></svg>`,

    chestOpen: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M9 19l4-10h22l4 10" fill="#FFE066" stroke="#92400E" stroke-width="2.4" stroke-linejoin="round"/><rect x="7" y="19" width="34" height="21" rx="6" fill="#FFC800" stroke="#92400E" stroke-width="2.6"/><path d="M24 6l1.7 3.8 4 .6-2.9 2.7.7 4-3.5-1.9-3.5 1.9.7-4-2.9-2.7 4-.6L24 6Z" fill="#FF4B8B" stroke="#9D174D" stroke-width="1.6" stroke-linejoin="round"/><circle cx="13" cy="11" r="2" fill="#38BDF8"/><circle cx="36" cy="10" r="2.2" fill="#22C55E"/><rect x="20" y="24" width="8" height="8" rx="2.5" fill="#FFFFFF" stroke="#92400E" stroke-width="2.2"/></svg>`,

    // 兑换券专属高质感矢量插画
    voucherMilktea: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M26 7l3 8" stroke="#D92D6B" stroke-width="3.2" stroke-linecap="round"/><path d="M14 17h20l-2.4 22a3 3 0 0 1-3 2.7h-9.2a3 3 0 0 1-3-2.7L14 17Z" fill="#FFE4CC" stroke="#92400E" stroke-width="2.4" stroke-linejoin="round"/><path d="M15.4 26h17.2l-1.3 13a2 2 0 0 1-2 1.8H18.7a2 2 0 0 1-2-1.8l-1.3-13Z" fill="#F5B87A"/><rect x="11.5" y="14" width="25" height="4.5" rx="2.2" fill="#FF9EBB" stroke="#9D174D" stroke-width="2"/><circle cx="20" cy="34" r="2.1" fill="#5C3A21"/><circle cx="25.5" cy="36" r="2.1" fill="#5C3A21"/><circle cx="28.5" cy="32.5" r="2.1" fill="#5C3A21"/><circle cx="23" cy="30.5" r="1.8" fill="#5C3A21"/></svg>`,

    voucherChicken: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M14 23h20l-2.2 16a3 3 0 0 1-3 2.6h-9.6a3 3 0 0 1-3-2.6L14 23Z" fill="#FF5A79" stroke="#9D174D" stroke-width="2.4" stroke-linejoin="round"/><path d="M15.5 29h17" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/><path d="M18 22c0-4.2 2.8-7.5 6.2-7.5 3.3 0 5.8 2.8 5.8 6.5" fill="#F59E0B" stroke="#92400E" stroke-width="2.4"/><path d="M13 22.5c0-3 2.2-5.5 5-5.5 1.8 0 3.4 1 4.2 2.4" fill="#FBBF24" stroke="#92400E" stroke-width="2.2"/><path d="M26 19.5c.8-1.8 2.6-3 4.6-3 2.6 0 4.6 2 4.6 4.6" fill="#F59E0B" stroke="#92400E" stroke-width="2.2"/><circle cx="24" cy="35" r="2.4" fill="#FFE066"/></svg>`,

    voucherBook: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><rect x="10" y="10" width="28" height="30" rx="5" fill="#FFD6E7" stroke="#BE185D" stroke-width="2.4"/><path d="M16 10v30" stroke="#BE185D" stroke-width="2.2"/><path d="M27 21c-2-2.2-5.5-.8-5.5 1.8 0 2.8 5.5 5.6 5.5 5.6s5.5-2.8 5.5-5.6c0-2.6-3.5-4-5.5-1.8Z" fill="#FF4B8B" stroke="#9D174D" stroke-width="1.8" stroke-linejoin="round"/><path d="M20 7l4 4 4-4" stroke="#FFC800" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,

    voucherDefault: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><rect x="9" y="18" width="30" height="21" rx="4" fill="#FDE68A" stroke="#92400E" stroke-width="2.4"/><rect x="7" y="13" width="34" height="7" rx="3" fill="#FF6B9D" stroke="#9D174D" stroke-width="2.2"/><path d="M24 13v26" stroke="#9D174D" stroke-width="2.6"/><path d="M24 13c-3.5-5-9-3.2-7.5.5M24 13c3.5-5 9-3.2 7.5.5" stroke="#9D174D" stroke-width="2.2" stroke-linecap="round"/></svg>`
  };

  function get(name, cls) {
    const svg = ICONS[name] || "";
    if (!cls) return svg;
    return svg.replace("<svg ", `<svg class="${cls}" `);
  }

  function voucherArt(emoji) {
    if (emoji === "🧋") return ICONS.voucherMilktea;
    if (emoji === "🍗") return ICONS.voucherChicken;
    if (emoji === "🎀") return ICONS.voucherBook;
    if (emoji) return `<span class="voucher-emoji-fallback">${emoji}</span>`;
    return ICONS.voucherDefault;
  }

  // 手绘级小公主陪伴矢量角色（支持 ready / cheer / celebrate 三种神态）
  function princessMascot(mood) {
    const isCelebrate = mood === "celebrate";
    const isCheer = mood === "cheer";
    const eyes = isCelebrate
      ? `<path d="M32 45c2-2.6 5.2-2.6 7.2 0M52.8 45c2-2.6 5.2-2.6 7.2 0" stroke="#2D1B18" stroke-width="2.6" stroke-linecap="round"/>`
      : `<circle cx="35.6" cy="44.5" r="3.4" fill="#2D1B18"/><circle cx="34.5" cy="43.3" r="1.2" fill="#FFF"/><circle cx="56.4" cy="44.5" r="3.4" fill="#2D1B18"/><circle cx="55.3" cy="43.3" r="1.2" fill="#FFF"/>`;
    const mouth = isCelebrate || isCheer
      ? `<path d="M41.5 52.5c2 3.8 7 3.8 9 0Z" fill="#FF6B9D" stroke="#2D1B18" stroke-width="2" stroke-linejoin="round"/>`
      : `<path d="M42.2 52.8c2 2.4 5.6 2.4 7.6 0" stroke="#2D1B18" stroke-width="2.3" stroke-linecap="round"/>`;
    const sparkles = isCelebrate
      ? `<path d="M12 20l1.6 3.4 3.4 1.6-3.4 1.6-1.6 3.4-1.6-3.4L7 25l3.4-1.6L12 20Z" fill="#FFC800"/><path d="M80 18l1.4 3 3 1.4-3 1.4-1.4 3-1.4-3-3-1.4 3-1.4 1.4-3Z" fill="#1570EF"/>`
      : `<circle cx="15" cy="24" r="2.4" fill="#FFC800"/><circle cx="77" cy="22" r="2" fill="#FF9EBB"/>`;

    return `<svg viewBox="0 0 92 92" fill="none" aria-hidden="true">
      <circle cx="46" cy="48" r="40" fill="#FFF1F6"/>
      ${sparkles}
      <!-- 双丸子发型 -->
      <circle cx="21" cy="36" r="10.5" fill="#5B3A29" stroke="#2D1B18" stroke-width="2.4"/>
      <circle cx="71" cy="36" r="10.5" fill="#5B3A29" stroke="#2D1B18" stroke-width="2.4"/>
      <path d="M22 46c0-15 10.5-25 24-25s24 10 24 25v16c0 6-6 10-24 10s-24-4-24-10V46Z" fill="#5B3A29" stroke="#2D1B18" stroke-width="2.4"/>
      <!-- 小蝴蝶结发饰 -->
      <path d="M24 27l5 4-5 3v-7ZM68 27l-5 4 5 3v-7Z" fill="#FF4B8B" stroke="#9D174D" stroke-width="1.6" stroke-linejoin="round"/>
      <!-- 脸蛋 -->
      <ellipse cx="46" cy="46.5" rx="19.5" ry="18" fill="#FFE6D5" stroke="#2D1B18" stroke-width="2.4"/>
      <!-- 刘海 -->
      <path d="M27.5 41c4-8.5 11.5-12.5 18.5-12.5S60.5 32.5 64.5 41c-5-2-9.5-5-13-8.5-2.5 4-6.5 6.5-11 7.5-3.5.8-8.5 1-13 1Z" fill="#5B3A29" stroke="#2D1B18" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- 小金冠 -->
      <path d="M35 27.5L37.5 17l5.5 5 3-6.5 3 6.5 5.5-5 2.5 10.5H35Z" fill="#FFC800" stroke="#92400E" stroke-width="2.1" stroke-linejoin="round"/>
      <circle cx="46" cy="23.5" r="2" fill="#FF4B8B"/>
      <!-- 腮红与五官 -->
      <ellipse cx="31.5" cy="50.5" rx="3.8" ry="2.2" fill="#FF9EBB" opacity="0.7"/>
      <ellipse cx="60.5" cy="50.5" rx="3.8" ry="2.2" fill="#FF9EBB" opacity="0.7"/>
      ${eyes}
      ${mouth}
      <!-- 公主裙领口 -->
      <path d="M28 73c3.5-8 10.5-11 18-11s14.5 3 18 11c-5 4-11.5 6-18 6s-13-2-18-6Z" fill="#FF4B8B" stroke="#9D174D" stroke-width="2.3" stroke-linejoin="round"/>
      <path d="M38 63.5l8 5.5 8-5.5" fill="#FFFFFF" stroke="#9D174D" stroke-width="1.8" stroke-linejoin="round"/>
      <!-- 星星魔法棒 -->
      <path d="M74 68l7-17" stroke="#D99B00" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M81 45l1.6 3.4 3.8.5-2.7 2.6.6 3.8-3.3-1.8-3.3 1.8.6-3.8-2.7-2.6 3.8-.5L81 45Z" fill="#FFC800" stroke="#92400E" stroke-width="1.6" stroke-linejoin="round"/>
    </svg>`;
  }

  return { get, voucherArt, princessMascot };
})();
