/* =========================================================
 * kawaii_art.js — 小小东宣纸美学 × 日韩高定童书绘本矢量插画库
 * 统一规范：1.8px 暖墨可可线稿 (#2C2421) + 中华传统色柔彩填色
 *           (天缥 #D8E3E7 / 竹青 #D7E8D0 / 妃色 #F2D2D6 / 鹅黄 #F8DF72)
 * ========================================================= */

window.KawaiiArt = (function () {
  const INK = "#2C2421";

  // 0. 殿堂级首屏：5层真3D景深「东方宣纸手工纸雕光影立体剧场盒」
  // 日间暖阳斜照丁达尔光束，夜间切至松烟主题时自动点亮暖金纸雕小夜灯背光！
  function dioramaHero(mood) {
    const happyEyes = mood === "celebrate";
    const eyes = happyEyes
      ? `<path d="M189 124c2.4-3.2 6.2-3.2 8.6 0M213.4 124c2.4-3.2 6.2-3.2 8.6 0" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`
      : `<circle cx="193.5" cy="123.5" r="3.1" fill="${INK}"/><circle cx="192.5" cy="122.3" r="1.1" fill="#FFF"/><circle cx="217.5" cy="123.5" r="3.1" fill="${INK}"/><circle cx="216.5" cy="122.3" r="1.1" fill="#FFF"/>`;
    const mouth = mood === "ready"
      ? `<path d="M202 132c2.2 2.4 4.8 2.4 7 0" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`
      : `<path d="M201 131.5c2.4 4 6.6 4 9 0Z" fill="#E48894" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`;

    return `
    <div class="diorama-stage" aria-hidden="true">
      <!-- L0: 纸雕灯箱透光背板（随日夜主题切换暖阳/夜灯背光） -->
      <div class="diorama-layer layer-sky" data-depth="0.22">
        <svg viewBox="0 0 420 220" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="dio-sun-day" cx="76%" cy="28%" r="62%">
              <stop offset="0%" stop-color="#FFF9DC"/>
              <stop offset="32%" stop-color="#FCE59B" stop-opacity="0.82"/>
              <stop offset="68%" stop-color="#F5D5D9" stop-opacity="0.58"/>
              <stop offset="100%" stop-color="#DCE8EC" stop-opacity="0.3"/>
            </radialGradient>
            <linearGradient id="dio-ray" x1="330" y1="10" x2="145" y2="215" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#FFFDF0" stop-opacity="0.55"/>
              <stop offset="65%" stop-color="#FCE7B0" stop-opacity="0.16"/>
              <stop offset="100%" stop-color="#FCE7B0" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <rect width="420" height="220" class="dio-sky-base"/>
          <rect width="420" height="220" fill="url(#dio-sun-day)" class="dio-day-glow"/>
          <!-- 镂空大圆月/柔光日轮 -->
          <circle cx="316" cy="58" r="34" class="dio-orb"/>
          <circle cx="316" cy="58" r="52" class="dio-orb-halo"/>
          <!-- 斜照丁达尔纸雕光束 -->
          <polygon points="304,22 365,32 232,220 132,220" fill="url(#dio-ray)" class="dio-rays"/>
          <!-- 极细烫金星轨装饰环 -->
          <circle cx="206" cy="118" r="88" fill="none" stroke="currentColor" stroke-opacity="0.14" stroke-width="1" stroke-dasharray="3 5" class="dio-ring"/>
        </svg>
      </div>

      <!-- L1: 远景手工剪纸云海与远山（柔和纸层投影） -->
      <div class="diorama-layer layer-hills" data-depth="0.45">
        <svg viewBox="0 0 420 220" preserveAspectRatio="xMidYMid slice">
          <path d="M-10 156 Q68 118 148 142 Q226 112 308 138 Q372 118 430 148 L430 225 L-10 225 Z" class="dio-paper-far"/>
          <path d="M-10 174 Q54 146 116 164 Q178 136 246 160 Q318 138 386 162 L430 154 L430 225 L-10 225 Z" class="dio-paper-mid"/>
        </svg>
      </div>

      <!-- L2: 中景镂空透光童话纸雕小城堡 -->
      <div class="diorama-layer layer-castle" data-depth="0.68">
        <svg viewBox="0 0 420 220" preserveAspectRatio="xMidYMid slice">
          <!-- 左侧远景小塔 -->
          <g class="dio-castle-left">
            <rect x="64" y="106" width="28" height="72" class="dio-paper-ivory"/>
            <polygon points="78,76 58,108 98,108" class="dio-roof-blue"/>
            <rect x="74" y="122" width="8" height="13" rx="4" class="dio-win"/>
            <line x1="78" y1="68" x2="78" y2="78" stroke="${INK}" stroke-width="1.3"/>
            <polygon points="78,68 90,72 78,76" fill="#E89AA4"/>
          </g>
          <!-- 右侧远景小塔 -->
          <g class="dio-castle-right">
            <rect x="322" y="102" width="30" height="76" class="dio-paper-ivory"/>
            <polygon points="337,70 316,104 358,104" class="dio-roof-rose"/>
            <rect x="333" y="118" width="8" height="14" rx="4" class="dio-win"/>
            <rect x="333" y="140" width="8" height="12" rx="4" class="dio-win"/>
          </g>
          <!-- 城堡中景拱墙与双子尖塔 -->
          <rect x="112" y="114" width="190" height="74" class="dio-paper-soft"/>
          <rect x="122" y="92" width="34" height="86" class="dio-paper-ivory"/>
          <polygon points="139,62 117,94 161,94" class="dio-roof-rose"/>
          <rect x="135" y="108" width="8" height="14" rx="4" class="dio-win"/>

          <rect x="258" y="92" width="34" height="86" class="dio-paper-ivory"/>
          <polygon points="275,62 253,94 297,94" class="dio-roof-blue"/>
          <rect x="271" y="108" width="8" height="14" rx="4" class="dio-win"/>
          <!-- 中央高塔尖顶 -->
          <polygon points="206,30 184,78 228,78" class="dio-roof-rose"/>
          <rect x="190" y="76" width="32" height="40" class="dio-paper-ivory"/>
          <path d="M206 18l2 4.8 4.8 2-4.8 2-2 4.8-2-4.8-4.8-2 4.8-2L206 18Z" fill="#F8DF72" stroke="${INK}" stroke-width="1"/>
        </svg>
      </div>

      <!-- L3: 主角立体浮雕层 —— 精绘小公主抱着布丁小猫摊开魔法书 -->
      <div class="diorama-layer layer-hero" data-depth="0.95">
        <svg viewBox="0 0 420 220" preserveAspectRatio="xMidYMid slice">
          <!-- 主角背后象牙宣纸立体光晕圆盘 -->
          <circle cx="206" cy="134" r="64" class="dio-medallion"/>

          <!-- 双丸子头与丝带蝴蝶结 -->
          <circle cx="174" cy="112" r="13.5" fill="#5A4036" stroke="${INK}" stroke-width="2"/>
          <circle cx="238" cy="112" r="13.5" fill="#5A4036" stroke="${INK}" stroke-width="2"/>
          <path d="M176 99l9 6.5-9 5.5v-12Z" fill="#E89AA4" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M236 99l-9 6.5 9 5.5v-12Z" fill="#E89AA4" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M176 122c0-18 13-30 30-30s30 12 30 30v30c0 8-9 13-30 13s-30-5-30-13v-30Z" fill="#5A4036" stroke="${INK}" stroke-width="2"/>

          <!-- 妃色丝绸公主小礼服 -->
          <path d="M176 172c5-14 15-20 30-20s25 6 30 20v36h-60v-36Z" fill="#E99FA9" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
          <path d="M192 154l14 11 14-11c-4-1.5-9-2.5-14-2.5s-10 1-14 2.5Z" fill="#FFFDF8" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
          <circle cx="206" cy="164" r="3" fill="#F8DF72" stroke="${INK}" stroke-width="1.3"/>

          <!-- 圆润小脸蛋与立体刘海 -->
          <ellipse cx="206" cy="124" rx="23.5" ry="21.5" fill="#FFF2E7" stroke="${INK}" stroke-width="2"/>
          <path d="M183 118c4.5-12 13-17.5 23-17.5s18.5 5.5 23 17.5c-5.5-2.5-10.5-6-15-10.5-3 5-8 8.5-13.5 9.8-5 1.1-12 1.5-17.5.7Z" fill="#5A4036" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>

          <!-- 鎏金立体小皇冠 -->
          <path d="M192 100.5L195.2 86.5L201.8 93.2L206 83L210.2 93.2L216.8 86.5L220 100.5Z" fill="#F8DF72" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
          <circle cx="206" cy="94.5" r="2.2" fill="#C95965"/>

          <!-- 柔和桃红腮红与星眸 -->
          <ellipse cx="188" cy="129.5" rx="4.6" ry="2.6" fill="#F0A0AB" opacity="0.72"/>
          <ellipse cx="224" cy="129.5" rx="4.6" ry="2.6" fill="#F0A0AB" opacity="0.72"/>
          ${eyes}
          ${mouth}

          <!-- 手中摊开的精装安静书 + 怀中布丁猫 -->
          <path d="M162 174h44v28h-44v-28ZM206 174h44v28h-44v-28Z" fill="#FFFDF8" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
          <path d="M172 184h22M172 191h16" stroke="#B2A599" stroke-width="1.7" stroke-linecap="round"/>
          <!-- 布丁小猫 -->
          <path d="M220 160l3.5-9.5 7 6h10l7-6 3.5 9.5c2 3.8 2 10-1.8 14.2-3 3.5-8 4.8-13.7 4.8s-10.7-1.3-13.7-4.8C218 170 218 163.8 220 160Z" fill="#FBE8C2" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M232 156v4.8M236.5 156v4" stroke="#D99B4E" stroke-width="1.7" stroke-linecap="round"/>
          <circle cx="229.5" cy="166.5" r="1.7" fill="${INK}"/><circle cx="240.5" cy="166.5" r="1.7" fill="${INK}"/>
          <path d="M233.2 169.8c1.2 1.4 2.4 1.4 3.6 0" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>

          <!-- 小公主身旁悬浮的小星星与花朵贴片 -->
          <path d="M148 134l2.2 5.2 5.2 2.2-5.2 2.2-2.2 5.2-2.2-5.2-5.2-2.2 5.2-2.2L148 134Z" fill="#F8DF72" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round" class="dio-twinkle"/>
          <path d="M270 122l1.8 4.2 4.2 1.8-4.2 1.8-1.8 4.2-1.8-4.2-4.2-1.8 4.2-1.8L270 122Z" fill="#F2D2D6" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round" class="dio-twinkle-alt"/>
        </svg>
      </div>

      <!-- L4: 前景镂空立体纸雕花窗边框与垂落樱花枝（营造强烈裸眼 3D 影盒纵深！） -->
      <div class="diorama-layer layer-frame" data-depth="1.28">
        <svg viewBox="0 0 420 220" preserveAspectRatio="xMidYMid slice">
          <!-- 左右两侧柔美剪纸花窗压框 -->
          <path d="M0 0h420v220H0V0Zm34 18C26 18 20 24 20 32v162c0 8 6 14 14 14h352c8 0 14-6 14-14V32c0-8-6-14-14-14H34Z" class="dio-frame-cut" fill-rule="evenodd"/>
          <!-- 左上轻垂樱花纸雕枝 -->
          <path d="M14 26 Q54 34 86 58" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
          <circle cx="46" cy="36" r="8" fill="#F3DCE0" stroke="${INK}" stroke-width="1.3"/>
          <circle cx="46" cy="36" r="2.2" fill="#F8DF72"/>
          <circle cx="72" cy="50" r="6.5" fill="#FFFDF8" stroke="${INK}" stroke-width="1.2"/>
          <circle cx="72" cy="50" r="1.8" fill="#E89AA4"/>
          <!-- 前景底部两朵剪纸白云托底 -->
          <path d="M-8 220 Q28 182 78 196 Q114 186 146 220 Z" class="dio-paper-front"/>
          <path d="M278 220 Q314 184 358 196 Q392 184 428 220 Z" class="dio-paper-front"/>
        </svg>
      </div>
    </div>`;
  }

  // 1. 绘本封面主插画：小公主抱着布丁小猫翻开魔法书（日系温柔扁平绘本风）
  function coverIllustration(mood) {
    const happyEyes = mood === "celebrate";
    const eyes = happyEyes
      ? `<path d="M51 54c2-2.6 5.2-2.6 7.2 0M69.8 54c2-2.6 5.2-2.6 7.2 0" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>`
      : `<circle cx="54.5" cy="53.5" r="2.6" fill="${INK}"/><circle cx="53.7" cy="52.6" r="0.9" fill="#FFF"/><circle cx="73.5" cy="53.5" r="2.6" fill="${INK}"/><circle cx="72.7" cy="52.6" r="0.9" fill="#FFF"/>`;

    const mouth = mood === "ready"
      ? `<path d="M61 60.5c1.8 2 4.2 2 6 0" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`
      : `<path d="M60.2 60c2 3.2 5.6 3.2 7.6 0Z" fill="#E48894" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`;

    return `
    <svg viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <!-- 宣纸妃色淡彩拱门背景 -->
      <path d="M18 114V56a46 46 0 0 1 92 0v58H18Z" fill="#F4DFE1" stroke="${INK}" stroke-width="1.6"/>
      <!-- 窗外小弯月与樱花星点 -->
      <path d="M93 30a9 9 0 1 0 6 14 7.5 7.5 0 1 1-6-14Z" fill="#F8DF72" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M31 35l1.4 3.2 3.2 1.4-3.2 1.4-1.4 3.2-1.4-3.2-3.2-1.4 3.2-1.4L31 35Z" fill="#F8DF72" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>
      <circle cx="96" cy="56" r="2.6" fill="#FFFFFF" stroke="${INK}" stroke-width="1.2"/>

      <!-- 双丸子头与温润栗棕发 -->
      <circle cx="38" cy="45" r="10.5" fill="#5A4036" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="90" cy="45" r="10.5" fill="#5A4036" stroke="${INK}" stroke-width="1.8"/>
      <!-- 妃色丝带小蝴蝶结 -->
      <path d="M40 35l7 5-7 4v-9Z" fill="#E89AA4" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M88 35l-7 5 7 4v-9Z" fill="#E89AA4" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>

      <!-- 长发背影 -->
      <path d="M40 53c0-14 10.5-24 24-24s24 10 24 24v24c0 6-7 10-24 10s-24-4-24-10V53Z" fill="#5A4036" stroke="${INK}" stroke-width="1.8"/>

      <!-- 妃色与象牙白小礼服 -->
      <path d="M40 94c4-11 12-16 24-16s20 5 24 16v20H40V94Z" fill="#E99FA9" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M53 79l11 9 11-9c-3-1.2-7-2-11-2s-8 .8-11 2Z" fill="#FFFDF8" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>

      <!-- 圆润小脸蛋 -->
      <ellipse cx="64" cy="54.5" rx="19" ry="17.5" fill="#FFF1E6" stroke="${INK}" stroke-width="1.8"/>
      <!-- 柔顺齐刘海 -->
      <path d="M45.5 49c3.5-9.5 10.5-14 18.5-14s15 4.5 18.5 14c-4.5-2-8.5-5-12-8.5-2.5 4-6.5 6.8-11 7.8-4 .9-9.5 1.2-14 .7Z" fill="#5A4036" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>

      <!-- 鹅黄迷你绘本小皇冠 -->
      <path d="M53 35.5L55.5 24.5L60.8 29.8L64 22L67.2 29.8L72.5 24.5L75 35.5Z" fill="#F8DF72" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <circle cx="64" cy="31" r="1.8" fill="#C95965"/>

      <!-- 腮红与五官 -->
      <ellipse cx="49.5" cy="58.5" rx="3.8" ry="2.2" fill="#F0A5AE" opacity="0.72"/>
      <ellipse cx="78.5" cy="58.5" rx="3.8" ry="2.2" fill="#F0A5AE" opacity="0.72"/>
      ${eyes}
      ${mouth}

      <!-- 怀里摊开的小安静书 + 探头布丁小猫 -->
      <path d="M32 95h32v19H32V95ZM64 95h32v19H64V95Z" fill="#FFFDF8" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M39 102h16M39 107h12" stroke="#9A8F84" stroke-width="1.4" stroke-linecap="round"/>
      <!-- 怀中探头布丁猫 -->
      <path d="M72 86l3-8 6 5h8l6-5 3 8c1.5 3 1.5 8-1.5 11.5-2.5 3-6.5 4-11.5 4s-9-1-11.5-4C70.5 94 70.5 89 72 86Z" fill="#FBE8C2" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M82 83v4M86 83v3.5" stroke="#D99B4E" stroke-width="1.5" stroke-linecap="round"/>
      <circle cx="80" cy="91.5" r="1.4" fill="${INK}"/><circle cx="89" cy="91.5" r="1.4" fill="${INK}"/>
      <path d="M83 94c1 1.2 2 1.2 3 0" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>
    </svg>`;
  }

  // 2. 6 关专属日系绘本萌物小插画（对应 01–06 中华传统色卡）
  const QUEST_MASCOTS = {
    // 01 九九乘法：草莓甜品小熊与星算珠
    q1: `<svg viewBox="0 0 56 56" fill="none" aria-hidden="true">
      <circle cx="17" cy="18" r="6" fill="#F5DEC0" stroke="${INK}" stroke-width="1.7"/>
      <circle cx="39" cy="18" r="6" fill="#F5DEC0" stroke="${INK}" stroke-width="1.7"/>
      <circle cx="17" cy="18" r="2.6" fill="#F2D2D6"/>
      <circle cx="39" cy="18" r="2.6" fill="#F2D2D6"/>
      <ellipse cx="28" cy="30" rx="15" ry="13.5" fill="#F5DEC0" stroke="${INK}" stroke-width="1.7"/>
      <ellipse cx="28" cy="33.5" rx="6" ry="4.2" fill="#FFFDF8"/>
      <circle cx="22.5" cy="27.5" r="1.8" fill="${INK}"/><circle cx="33.5" cy="27.5" r="1.8" fill="${INK}"/>
      <ellipse cx="19" cy="31" rx="2.5" ry="1.4" fill="#E89AA4" opacity="0.75"/>
      <ellipse cx="37" cy="31" rx="2.5" ry="1.4" fill="#E89AA4" opacity="0.75"/>
      <path d="M26.5 32h3l-1.5 2-1.5-2Z" fill="${INK}"/>
      <path d="M28 11l1.4 3 3.2.5-2.3 2.2.5 3.1-2.8-1.5-2.8 1.5.5-3.1-2.3-2.2 3.2-.5L28 11Z" fill="#F8DF72" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    </svg>`,

    // 02 竖式亮灯：戴蝴蝶结的萌趣小铅笔与云朵笔记
    q2: `<svg viewBox="0 0 56 56" fill="none" aria-hidden="true">
      <rect x="11" y="14" width="24" height="30" fill="#FFFDF8" stroke="${INK}" stroke-width="1.7"/>
      <path d="M16 22h14M16 28h10M16 34h12" stroke="#5A8396" stroke-width="1.7" stroke-linecap="round"/>
      <path d="M35 15l8 8-15 15-8 2 2-8 13-17Z" fill="#F8DF72" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M35 15l4-4 8 8-4 4-8-8Z" fill="#E89AA4" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
      <circle cx="24" cy="40" r="2.2" fill="#D9534F"/>
    </svg>`,

    // 03 听音认图：戴着音乐耳机的垂耳小兔
    q3: `<svg viewBox="0 0 56 56" fill="none" aria-hidden="true">
      <path d="M14 28a14 14 0 0 1 28 0" stroke="#2D6A4F" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="21" cy="18" rx="4" ry="9.5" transform="rotate(-10 21 18)" fill="#FFFDF8" stroke="${INK}" stroke-width="1.7"/>
      <ellipse cx="35" cy="18" rx="4" ry="9.5" transform="rotate(10 35 18)" fill="#FFFDF8" stroke="${INK}" stroke-width="1.7"/>
      <ellipse cx="28" cy="33" rx="13.5" ry="12" fill="#FFFDF8" stroke="${INK}" stroke-width="1.7"/>
      <rect x="10.5" y="26" width="5.5" height="11" fill="#F8DF72" stroke="${INK}" stroke-width="1.6"/>
      <rect x="40" y="26" width="5.5" height="11" fill="#F8DF72" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="23.5" cy="31.5" r="1.8" fill="${INK}"/><circle cx="32.5" cy="31.5" r="1.8" fill="${INK}"/>
      <ellipse cx="20" cy="34.8" rx="2.3" ry="1.3" fill="#E89AA4" opacity="0.8"/>
      <ellipse cx="36" cy="34.8" rx="2.3" ry="1.3" fill="#E89AA4" opacity="0.8"/>
      <path d="M26.5 35.5c1 1.2 2 1.2 3 0" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
    </svg>`,

    // 04 字母积木：叠在一起的 A/B 奶油方块与小花
    q4: `<svg viewBox="0 0 56 56" fill="none" aria-hidden="true">
      <rect x="10" y="25" width="19" height="19" fill="#FFFDF8" stroke="${INK}" stroke-width="1.7"/>
      <rect x="27" y="25" width="19" height="19" fill="#F8DF72" stroke="${INK}" stroke-width="1.7"/>
      <rect x="18.5" y="10" width="19" height="16" fill="#F4DFE1" stroke="${INK}" stroke-width="1.7"/>
      <path d="M25 22l3-8 3 8M26.2 19.5h3.6" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M16.5 38.5v-8h3.5a2 2 0 0 1 0 4h-3.5m0 0h4a2 2 0 0 1 0 4h-4" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="36.5" cy="34.5" r="3.2" fill="#FFFDF8" stroke="${INK}" stroke-width="1.5"/>
    </svg>`,

    // 05 看拼音选字：戴小花的萌系羽毛笔与田字格
    q5: `<svg viewBox="0 0 56 56" fill="none" aria-hidden="true">
      <rect x="11" y="16" width="26" height="26" fill="#FFFDF8" stroke="${INK}" stroke-width="1.7"/>
      <path d="M24 16v26M11 29h26" stroke="#D5C8BC" stroke-width="1.2" stroke-dasharray="2.5 2.5"/>
      <path d="M44 10c-8 1-16 6-20 15l-4 11 11-4c9-4 14-12 15-20l-2-2Z" fill="#E89AA4" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M20 36l14-14" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="41" cy="39" r="3.5" fill="#F8DF72" stroke="${INK}" stroke-width="1.4"/>
    </svg>`,

    // 06 古诗接龙：圆润小纸灯笼与弯月诗签
    q6: `<svg viewBox="0 0 56 56" fill="none" aria-hidden="true">
      <path d="M28 8v6" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
      <rect x="22" y="13" width="12" height="4" fill="#F8DF72" stroke="${INK}" stroke-width="1.5"/>
      <ellipse cx="28" cy="28" rx="14" ry="12" fill="#F4DFE1" stroke="${INK}" stroke-width="1.7"/>
      <ellipse cx="28" cy="28" rx="7" ry="12" stroke="${INK}" stroke-width="1.3" stroke-opacity="0.5"/>
      <rect x="22" y="39" width="12" height="4" fill="#F8DF72" stroke="${INK}" stroke-width="1.5"/>
      <path d="M28 43v6M25 44l-1 4M31 44l1 4" stroke="#B3424A" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="24.5" cy="27.5" r="1.4" fill="${INK}"/><circle cx="31.5" cy="27.5" r="1.4" fill="${INK}"/>
      <path d="M26.5 30.5c1 1 2 1 3 0" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>
    </svg>`
  };

  // 3. 满星小礼盒（鹅黄 + 妃色蝴蝶结）
  const GIFT_BOX = `<svg viewBox="0 0 52 52" fill="none" aria-hidden="true">
    <rect x="10" y="21" width="32" height="22" fill="#FFFDF8" stroke="${INK}" stroke-width="1.8"/>
    <rect x="8" y="15" width="36" height="7" fill="#F4DFE1" stroke="${INK}" stroke-width="1.8"/>
    <rect x="23" y="15" width="6" height="28" fill="#E89AA4" stroke="${INK}" stroke-width="1.6"/>
    <path d="M26 15c-5-6.5-11-3.5-8.5 0M26 15c5-6.5 11-3.5 8.5 0" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;

  // 4. 6 朵小花邮票进度印章（点亮/未点亮）
  function flowerStamp(lit, tone) {
    const fill = !lit ? "transparent" : tone === "math" ? "#B8D4DE" : tone === "eng" ? "#B8DBB0" : "#EBB4BC";
    const center = !lit ? "transparent" : "#F8DF72";
    const stroke = lit ? INK : "#B8AEA2";
    return `<svg viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <circle cx="14" cy="7.5" r="4.2" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>
      <circle cx="20.2" cy="12" r="4.2" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>
      <circle cx="17.8" cy="19.2" r="4.2" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>
      <circle cx="10.2" cy="19.2" r="4.2" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>
      <circle cx="7.8" cy="12" r="4.2" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>
      <circle cx="14" cy="14" r="3.6" fill="${center}" stroke="${stroke}" stroke-width="1.5"/>
    </svg>`;
  }

  // 5. 底栏 4 枚统一暖墨线稿绘本小图标
  const NAV_ICONS = {
    home: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 18L6.5 8.5L10.5 12.5L12 6.5L13.5 12.5L17.5 8.5L20 18H4Z" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M5 20.5h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    book: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4.5" y="3.5" width="15" height="17" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.8"/><path d="M8.5 3.5v17" stroke="currentColor" stroke-width="1.6"/><path d="M14 9.5c-1.2-1.4-3.3-.5-3.3 1.2 0 1.8 3.3 3.6 3.3 3.6s3.3-1.8 3.3-3.6c0-1.7-2.1-2.6-3.3-1.2Z" fill="currentColor"/></svg>`,
    vouchers: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M13 3.5l1.5 4M7 8.5h10l-1.2 11H8.2L7 8.5Z" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M6 8.5h12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="10.5" cy="16" r="1" fill="currentColor"/><circle cx="13.5" cy="16.5" r="1" fill="currentColor"/></svg>`,
    parent: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3.5l7 3v5.5c0 4.3-2.9 7.8-7 9-4.1-1.2-7-4.7-7-9V6.5l7-3Z" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.2 12l2 2 3.8-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  };

  // 6. 专项练习精致手绘小图标
  const LAB_ICONS = {
    grid: `<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><rect x="4" y="4" width="8.5" height="8.5" fill="#D8E3E7" stroke="${INK}" stroke-width="1.6"/><rect x="15.5" y="4" width="8.5" height="8.5" fill="#FFFDF8" stroke="${INK}" stroke-width="1.6"/><rect x="4" y="15.5" width="8.5" height="8.5" fill="#FFFDF8" stroke="${INK}" stroke-width="1.6"/><rect x="15.5" y="15.5" width="8.5" height="8.5" fill="#F8DF72" stroke="${INK}" stroke-width="1.6"/></svg>`,
    plus: `<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><rect x="4" y="4" width="20" height="20" fill="#D8E3E7" stroke="${INK}" stroke-width="1.6"/><path d="M14 9v10M9 14h10" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></svg>`,
    minus: `<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><rect x="4" y="4" width="20" height="20" fill="#F4DFE1" stroke="${INK}" stroke-width="1.6"/><path d="M9 14h10" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></svg>`,
    ruler: `<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M5 18L18 5l5 5L10 23l-5-5Z" fill="#F8DF72" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><path d="M14 9l2 2M11 12l2 2M8 15l2 2" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/></svg>`,
    cards: `<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><rect x="6" y="5" width="16" height="18" fill="#D7E8D0" stroke="${INK}" stroke-width="1.6"/><path d="M10 11h8M10 15.5h5.5" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/></svg>`,
    ear: `<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M6 15v-1a8 8 0 0 1 16 0v1" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/><rect x="4.5" y="14" width="4.5" height="7" fill="#D7E8D0" stroke="${INK}" stroke-width="1.6"/><rect x="19" y="14" width="4.5" height="7" fill="#D7E8D0" stroke="${INK}" stroke-width="1.6"/></svg>`,
    blocks: `<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><rect x="4" y="5" width="10" height="10" fill="#F8DF72" stroke="${INK}" stroke-width="1.6"/><rect x="14" y="13" width="10" height="10" fill="#D7E8D0" stroke="${INK}" stroke-width="1.6"/></svg>`,
    chat: `<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M5 6h18v12H12l-5 4v-4H5V6Z" fill="#FFFDF8" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><path d="M9.5 11h9M9.5 14.5h5.5" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/></svg>`,
    feather: `<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M22 6c-5 .5-10 3.5-12.5 8L6 22l8-3.5c4.5-2.5 7.5-7.5 8-12.5Z" fill="#F4DFE1" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><path d="M6 22l9.5-9.5" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/></svg>`,
    scroll: `<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><rect x="6" y="5" width="16" height="18" fill="#F4DFE1" stroke="${INK}" stroke-width="1.6"/><path d="M10 10.5h8M10 14.5h8M10 18.5h5" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/></svg>`,
    seal: `<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><rect x="5" y="5" width="18" height="18" fill="#FFFDF8" stroke="#9E3B44" stroke-width="1.7"/><path d="M10 11h8M14 9v10M10.5 15.5h7" stroke="#9E3B44" stroke-width="1.6" stroke-linecap="round"/></svg>`,
    spark: `<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M14 4l2.4 6.6L23 13l-6.6 2.4L14 22l-2.4-6.6L5 13l6.6-2.4L14 4Z" fill="#F8DF72" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
    shape: `<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M5 22L14 6l9 16H5Z" fill="#D8E3E7" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><rect x="11.5" y="15.5" width="5" height="6.5" fill="#F8DF72" stroke="${INK}" stroke-width="1.3"/></svg>`,
    story: `<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><rect x="4.5" y="5" width="19" height="18" fill="#FFFDF8" stroke="${INK}" stroke-width="1.6"/><path d="M9 10h10M9 14.5h10M9 19h6" stroke="#5A8396" stroke-width="1.6" stroke-linecap="round"/><circle cx="20" cy="19" r="2.2" fill="#F8DF72" stroke="${INK}" stroke-width="1.2"/></svg>`,
    phonics: `<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><rect x="4" y="5" width="20" height="18" fill="#D7E8D0" stroke="${INK}" stroke-width="1.6"/><path d="M9 18l3-8 3 8M10.2 15.5h3.6M17.5 11.5c1.5 1 1.5 4 0 5M20 9.5c2.2 2 2.2 7 0 9" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    garden: `<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M14 23V12" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/><path d="M14 14c-6 0-8-4.5-7-8 4.5 0 7.5 3 7 8Z" fill="#B8DBB0" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/><path d="M14 16c5.5 0 8-3.8 7-7.5-4.2 0-7 2.8-7 7.5Z" fill="#F4DFE1" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/></svg>`,
    quill: `<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><rect x="5" y="5" width="14" height="18" fill="#FFFDF8" stroke="${INK}" stroke-width="1.5"/><path d="M8 10h8M8 14h6M8 18h7" stroke="#D5C8BC" stroke-width="1.3"/><path d="M23 5c-4.5.8-8.5 4-10.5 8.5L11 19l5.5-1.5C21 15.5 23.5 11 24 6l-1-1Z" fill="#E89AA4" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/></svg>`,
    twotier: `<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><rect x="4" y="4.5" width="20" height="8" fill="#DDE8EC" stroke="${INK}" stroke-width="1.6"/><rect x="4" y="15.5" width="20" height="8" fill="#F8DF72" stroke="${INK}" stroke-width="1.6"/><path d="M9 8.5h6M9 19.5h8M19 8.5l1.5 1.5L22.5 7" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    sandbox: `<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="2.8" fill="#5A8396" stroke="${INK}" stroke-width="1.3"/><circle cx="15" cy="8" r="2.8" fill="#5A8396" stroke="${INK}" stroke-width="1.3"/><circle cx="22" cy="8" r="2.8" fill="#E89AA4" stroke="${INK}" stroke-width="1.3"/><circle cx="8" cy="15" r="2.8" fill="#5A8396" stroke="${INK}" stroke-width="1.3"/><circle cx="15" cy="15" r="2.8" fill="#5A8396" stroke="${INK}" stroke-width="1.3"/><circle cx="22" cy="15" r="2.8" fill="#E89AA4" stroke="${INK}" stroke-width="1.3"/><path d="M18.5 4.5v19" stroke="#91323D" stroke-width="1.6" stroke-dasharray="2.5 2"/><circle cx="8" cy="22" r="2.8" fill="#F8DF72" stroke="${INK}" stroke-width="1.3"/><circle cx="15" cy="22" r="2.8" fill="#F8DF72" stroke="${INK}" stroke-width="1.3"/></svg>`,
    parsons: `<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><rect x="4" y="4.5" width="16" height="5" fill="#DCEBD5" stroke="${INK}" stroke-width="1.5"/><rect x="8" y="11.5" width="16" height="5" fill="#F8DF72" stroke="${INK}" stroke-width="1.5"/><rect x="4" y="18.5" width="16" height="5" fill="#F3DCE0" stroke="${INK}" stroke-width="1.5"/></svg>`,
    detective: `<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><circle cx="12.5" cy="12.5" r="7.5" fill="#FFFDF8" stroke="${INK}" stroke-width="1.7"/><path d="M18 18l5.5 5.5" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/><path d="M9.5 12.5h6M12.5 9.5v6" stroke="#91323D" stroke-width="1.6" stroke-linecap="round"/></svg>`
  };

  // 6b. 首页「小公主作文魔法屋」横幅手绘插画（宣纸稿纸 + 粉色魔法羽毛笔 + 朱砂方印）
  const WRITING_BANNER_ART = `<svg viewBox="0 0 54 54" fill="none" aria-hidden="true">
    <rect x="8" y="9" width="28" height="36" fill="#FFFDF8" stroke="${INK}" stroke-width="1.7"/>
    <path d="M13 17h18M13 23h18M13 29h14M13 35h16" stroke="#D9CBBF" stroke-width="1.4" stroke-linecap="round"/>
    <rect x="25" y="34" width="7" height="7" fill="#F4DFE1" stroke="#91323D" stroke-width="1.3"/>
    <path d="M46 10c-7.5 1-14.5 6-18 14l-3.5 9.5 9.5-3.5c8-3.5 13-10.5 14-18l-2-2Z" fill="#E89AA4" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
    <path d="M24.5 33.5l13-13" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M42 36l1.3 3.2 3.2 1.3-3.2 1.3L42 45l-1.3-3.2-3.2-1.3 3.2-1.3L42 36Z" fill="#F8DF72" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>
  </svg>`;

  // 6c. 作文魔法屋专属可爱绘本贴图（12 组「句子吹泡泡」+ 8 篇单元习作，统一 1.8px 暖墨线稿）
  const WRITING_ART = {
    // 12 组句子吹泡泡贴图
    wb1: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M35 8l4 11" stroke="#91323D" stroke-width="3" stroke-linecap="round"/>
      <path d="M19 21h26l-3 31H22l-3-31Z" fill="#F7E3C6" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
      <path d="M20.5 33h23l-1.8 19H22.3l-1.8-19Z" fill="#E9C396"/>
      <path d="M16 21c0-4 6-6 16-6s16 2 16 6H16Z" fill="#FFFDF8" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="27" cy="46" r="2.7" fill="#4A3022"/><circle cx="34" cy="48" r="2.7" fill="#4A3022"/><circle cx="38" cy="43" r="2.4" fill="#4A3022"/><circle cx="30" cy="41" r="2.2" fill="#4A3022"/>
      <circle cx="27.5" cy="30" r="1.7" fill="${INK}"/><circle cx="36.5" cy="30" r="1.7" fill="${INK}"/>
      <ellipse cx="24" cy="32.5" rx="2.3" ry="1.3" fill="#E89AA4" opacity="0.8"/><ellipse cx="40" cy="32.5" rx="2.3" ry="1.3" fill="#E89AA4" opacity="0.8"/>
      <path d="M30 33.5c1.2 1.3 2.8 1.3 4 0" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
    </svg>`,
    wb2: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M19 30h26l-3 22H22l-3-22Z" fill="#F3DCE0" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
      <path d="M20.5 38h23" stroke="#FFFDF8" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M23 30c0-5.5 4-10 9-10s9 4.5 9 10" fill="#F0B556" stroke="${INK}" stroke-width="1.9"/>
      <path d="M16 30c0-4 3-7.5 6.8-7.5 2.4 0 4.5 1.4 5.4 3.4" fill="#F8DF72" stroke="${INK}" stroke-width="1.8"/>
      <path d="M35.8 25.8c1-2.2 3.2-3.8 5.8-3.8 3.6 0 6.4 3 6.4 8" fill="#F0B556" stroke="${INK}" stroke-width="1.8"/>
      <path d="M26 14c1.2-2.2 0-4.2 1-6M34 12c1.2-2.2 0-4.2 1-6" stroke="#C89E68" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="28" cy="45" r="1.5" fill="${INK}"/><circle cx="36" cy="45" r="1.5" fill="${INK}"/>
      <path d="M30.5 47.5c1 1 2 1 3 0" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
    </svg>`,
    wb3: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M18 30L14 14l14 8Z" fill="#F5DEC0" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
      <path d="M46 30l4-16-14 8Z" fill="#F5DEC0" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
      <path d="M18 24l-1.5-5.5 5.5 3.5" fill="#F2D2D6"/><path d="M46 24l1.5-5.5-5.5 3.5" fill="#F2D2D6"/>
      <ellipse cx="32" cy="39" rx="19" ry="16" fill="#FFF7E4" stroke="${INK}" stroke-width="1.9"/>
      <path d="M28 24v4M32 23v5M36 24v4" stroke="#E2A453" stroke-width="2" stroke-linecap="round"/>
      <circle cx="25" cy="37.5" r="2.2" fill="${INK}"/><circle cx="39" cy="37.5" r="2.2" fill="${INK}"/>
      <ellipse cx="20.5" cy="41.5" rx="2.8" ry="1.6" fill="#E89AA4" opacity="0.8"/><ellipse cx="43.5" cy="41.5" rx="2.8" ry="1.6" fill="#E89AA4" opacity="0.8"/>
      <path d="M30 41.5h4l-2 2-2-2Z" fill="#E89AA4"/><path d="M28.5 45c1.5 1.5 2.5 1 3.5-.5 1 1.5 2 2 3.5.5" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
    </svg>`,
    wb4: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M32 54V36" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
      <path d="M32 38C16 36 10 24 14 14c7 3 13 3 18-3 5 6 11 6 18 3 4 10-2 22-18 24Z" fill="#F8DF72" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
      <path d="M32 38V17M32 36L21 20M32 36l11-16" stroke="#C8922A" stroke-width="1.4" stroke-linecap="round"/>
      <circle cx="50" cy="42" r="4" fill="#F3DCE0" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="15" cy="45" r="3" fill="#DCEBD5" stroke="${INK}" stroke-width="1.3"/>
    </svg>`,
    wb5: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M32 10v4" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>
      <path d="M12 34a20 20 0 0 1 40 0c-5-3-10-3-13.5 0-4.2-3-8.8-3-13 0-3.5-3-8.5-3-13.5 0Z" fill="#DDE8EC" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
      <path d="M24 34c0-10 3.5-18 8-20 4.5 2 8 10 8 20" stroke="${INK}" stroke-width="1.4" stroke-opacity="0.5"/>
      <path d="M32 34v16c0 3-4.5 3.5-5.5 1" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
      <path d="M18 44l-2 4M46 43l-2 4M26 48l-1.5 3.5" stroke="#5A8396" stroke-width="1.8" stroke-linecap="round"/>
      <ellipse cx="42" cy="54" rx="10" ry="3" fill="#DDE8EC" stroke="#5A8396" stroke-width="1.3"/>
    </svg>`,
    wb6: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect x="8" y="42" width="48" height="12" fill="#F3DCE0" stroke="${INK}" stroke-width="1.7"/>
      <path d="M12 48h40" stroke="#FFFDF8" stroke-width="1.8" stroke-dasharray="5 4"/>
      <path d="M22 38l8-18h14l-3 10h6l-8 10H22Z" fill="#F8DF72" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
      <path d="M12 24h9M10 30h7" stroke="#5A8396" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="46" cy="17" r="4.5" fill="#DCEBD5" stroke="${INK}" stroke-width="1.6"/>
    </svg>`,
    wb7: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M32 52C16 41 11 30 15 21c3.2-7 12-7.5 17-1 5-6.5 13.8-6 17 1 4 9-1 20-17 31Z" fill="#F3DCE0" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
      <circle cx="25.5" cy="30" r="1.9" fill="${INK}"/><circle cx="38.5" cy="30" r="1.9" fill="${INK}"/>
      <path d="M28 35c2 2.2 6 2.2 8 0" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>
      <ellipse cx="21.5" cy="33.5" rx="2.5" ry="1.4" fill="#E48894" opacity="0.8"/><ellipse cx="42.5" cy="33.5" rx="2.5" ry="1.4" fill="#E48894" opacity="0.8"/>
      <path d="M48 12l1.5 3.5L53 17l-3.5 1.5L48 22l-1.5-3.5L43 17l3.5-1.5L48 12Z" fill="#F8DF72" stroke="${INK}" stroke-width="1.3"/>
    </svg>`,
    wb8: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect x="14" y="10" width="32" height="42" fill="#FFFDF8" stroke="${INK}" stroke-width="1.9"/>
      <path d="M21 24h18M21 31h14M21 38h16" stroke="#C8BEB2" stroke-width="1.7" stroke-linecap="round"/>
      <path d="M22 17c2-2 5 0 3 3-1 1.5-3 2-3 2h5M31 15c-2.5 0-3.5 3.5-1 5.5 2 1.5 4.5 0 3.5-2-.8-1.5-3-1-3.5 0" stroke="#91323D" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M46 34l2.4 5.5 6 .6-4.5 4 1.3 5.9L46 47l-5.2 3 1.3-5.9-4.5-4 6-.6L46 34Z" fill="#F8DF72" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
    </svg>`,
    wb9: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect x="14" y="32" width="36" height="20" fill="#F3DCE0" stroke="${INK}" stroke-width="1.9"/>
      <path d="M14 35c5 5 10 5 15 0 5 5 10 5 15 0 2 2 4 3 6 2v-7H14v5Z" fill="#FFFDF8" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M32 13c-5.5 0-7 8 0 14 7-6 5.5-14 0-14Z" fill="#D95360" stroke="${INK}" stroke-width="1.8"/>
      <path d="M28 14c2-3 6-3 8 0" stroke="#2D6A4F" stroke-width="2.2" stroke-linecap="round"/>
      <line x1="16" y1="43" x2="48" y2="43" stroke="#E48894" stroke-width="2.5" stroke-dasharray="5 3"/>
    </svg>`,
    wb10: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <ellipse cx="22" cy="40" rx="6.5" ry="5.5" fill="#4A3A34" stroke="${INK}" stroke-width="1.7"/>
      <ellipse cx="33" cy="39" rx="5.5" ry="4.8" fill="#4A3A34" stroke="${INK}" stroke-width="1.7"/>
      <circle cx="43" cy="36" r="5.5" fill="#4A3A34" stroke="${INK}" stroke-width="1.7"/>
      <circle cx="44.8" cy="34.8" r="1.2" fill="#FFFDF8"/>
      <path d="M45 31l4-5M47 33l5-3" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M22 45l-3 6M33 44v7M41 42l3 6" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M18 27c2-7 13-9 20-3 4 3 4 8-2 9-6 1-14 1-18-6Z" fill="#DCEBD5" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    </svg>`,
    wb11: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect x="10" y="10" width="44" height="44" fill="#DDE8EC" stroke="${INK}" stroke-width="1.8"/>
      <path d="M10 40c12-4 28-4 44 0v14H10V40Z" fill="#DCEBD5" stroke="${INK}" stroke-width="1.6"/>
      <path d="M27 17a10 10 0 1 0 11 14 8 8 0 1 1-11-14Z" fill="#F8DF72" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
      <circle cx="43" cy="22" r="2.2" fill="#F8DF72"/><circle cx="46" cy="32" r="2.8" fill="#F8DF72" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="20" cy="34" r="2.3" fill="#F8DF72" stroke="${INK}" stroke-width="1.2"/>
    </svg>`,
    wb12: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect x="12" y="22" width="38" height="28" fill="#F3DCE0" stroke="${INK}" stroke-width="1.9"/>
      <path d="M12 31h38" stroke="${INK}" stroke-width="1.7"/>
      <path d="M20 22l4-10h7l-2 10M35 22l5-12 6 3-4 9" fill="#F8DF72" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="31" cy="40" r="4.5" fill="#FFFDF8" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="29.6" cy="39.6" r="1" fill="${INK}"/><circle cx="32.4" cy="39.6" r="1" fill="${INK}"/>
    </svg>`,

    // 8 篇三上单元习作专属小贴图
    wp1: `<svg viewBox="0 0 56 56" fill="none" aria-hidden="true">
      <circle cx="28" cy="30" r="14" fill="#FFFDF8" stroke="${INK}" stroke-width="1.8"/>
      <path d="M15 26c1-8 7-12 13-12s12 4 13 12c-4-3-8-4-13-4s-9 1-13 4Z" fill="#5A453C" stroke="${INK}" stroke-width="1.6"/>
      <path d="M28 14l-6-4-1 6 7-2Zm0 0l6-4 1 6-7-2Z" fill="#E89AA4" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
      <circle cx="23" cy="30" r="1.8" fill="${INK}"/><circle cx="33" cy="30" r="1.8" fill="${INK}"/>
      <ellipse cx="19.5" cy="33" rx="2.3" ry="1.3" fill="#E89AA4" opacity="0.8"/><ellipse cx="36.5" cy="33" rx="2.3" ry="1.3" fill="#E89AA4" opacity="0.8"/>
      <path d="M25.5 34.5c1.5 1.6 3.5 1.6 5 0" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
    </svg>`,
    wp2: `<svg viewBox="0 0 56 56" fill="none" aria-hidden="true">
      <rect x="11" y="13" width="34" height="32" fill="#FFFDF8" stroke="${INK}" stroke-width="1.8"/>
      <rect x="11" y="13" width="34" height="9" fill="#DDE8EC" stroke="${INK}" stroke-width="1.8"/>
      <path d="M19 9v7M37 9v7" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
      <circle cx="22" cy="32" r="4.5" fill="#F8DF72" stroke="${INK}" stroke-width="1.5"/>
      <path d="M30 29h10M30 34h8M30 39h10" stroke="#5A8396" stroke-width="1.6" stroke-linecap="round"/>
    </svg>`,
    wp3: `<svg viewBox="0 0 56 56" fill="none" aria-hidden="true">
      <rect x="13" y="29" width="30" height="17" fill="#DCEBD5" stroke="${INK}" stroke-width="1.8"/>
      <path d="M13 32c5 4 10 4 15 0 5 4 10 4 15 0v-5H13v5Z" fill="#FFFDF8" stroke="${INK}" stroke-width="1.7"/>
      <rect x="26" y="17" width="4" height="10" fill="#F3DCE0" stroke="${INK}" stroke-width="1.5"/>
      <path d="M28 10c2.2 2.5 2.2 5 0 6.5-2.2-1.5-2.2-4 0-6.5Z" fill="#F8DF72" stroke="${INK}" stroke-width="1.4"/>
    </svg>`,
    wp4: `<svg viewBox="0 0 56 56" fill="none" aria-hidden="true">
      <path d="M14 42h28l-2-18-6 6-6-10-6 10-6-6-2 18Z" fill="#F8DF72" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="28" cy="17" r="2.8" fill="#E89AA4" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="14" cy="22" r="2.2" fill="#DDE8EC" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="42" cy="22" r="2.2" fill="#DCEBD5" stroke="${INK}" stroke-width="1.4"/>
      <path d="M21 36c3-3 11-3 14 0" stroke="#91323D" stroke-width="1.6" stroke-linecap="round"/>
    </svg>`,
    wp5: `<svg viewBox="0 0 56 56" fill="none" aria-hidden="true">
      <circle cx="25" cy="25" r="12" fill="#FFFDF8" stroke="${INK}" stroke-width="1.9"/>
      <path d="M34 34l10 10" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      <path d="M25 18c-4.5 0-5.8 6.5 0 11.5 5.8-5 4.5-11.5 0-11.5Z" fill="#E89AA4" stroke="${INK}" stroke-width="1.5"/>
      <path d="M22 19c1.5-2.5 4.5-2.5 6 0" stroke="#2D6A4F" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`,
    wp6: `<svg viewBox="0 0 56 56" fill="none" aria-hidden="true">
      <rect x="9" y="12" width="38" height="32" fill="#DDE8EC" stroke="${INK}" stroke-width="1.8"/>
      <path d="M9 36l11-11 9 8 8-10 10 13v8H9v-8Z" fill="#DCEBD5" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <circle cx="38" cy="20" r="4.5" fill="#F8DF72" stroke="${INK}" stroke-width="1.5"/>
    </svg>`,
    wp7: `<svg viewBox="0 0 56 56" fill="none" aria-hidden="true">
      <path d="M28 11c-7.5 0-13 5.5-13 12.5 0 4.5 2.5 8 5.5 10.5V39h15v-5c3-2.5 5.5-6 5.5-10.5C41 16.5 35.5 11 28 11Z" fill="#F8DF72" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <rect x="22" y="39" width="12" height="5" fill="#FFFDF8" stroke="${INK}" stroke-width="1.7"/>
      <path d="M24 25l4 4 5-6" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
    wp8: `<svg viewBox="0 0 56 56" fill="none" aria-hidden="true">
      <path d="M18 14h20v11c0 6.5-4.5 10.5-10 10.5S18 31.5 18 25V14Z" fill="#F8DF72" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M18 18h-5c0 6 2.5 8.5 5.5 8.5M38 18h5c0 6-2.5 8.5-5.5 8.5" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>
      <path d="M28 35.5V43M20 43h16" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
      <path d="M28 18l1.6 3.5 3.8.4-2.8 2.6.8 3.7L28 26.4l-3.4 1.8.8-3.7-2.8-2.6 3.8-.4L28 18Z" fill="#FFFDF8" stroke="${INK}" stroke-width="1.2"/>
    </svg>`
  };

  // 6d. 五感吹泡泡 3 枚步骤贴图小徽章（眼睛看 / 动作声音 / 味道心情）
  const SENSE_ICONS = [
    `<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M3.5 14C6.5 8.5 10.5 6.5 14 6.5s7.5 2 10.5 7.5c-3 5.5-7 7.5-10.5 7.5S6.5 19.5 3.5 14Z" fill="#DDE8EC" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><circle cx="14" cy="14" r="3.5" fill="#F8DF72" stroke="${INK}" stroke-width="1.5"/><circle cx="14" cy="14" r="1.4" fill="${INK}"/></svg>`,
    `<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><circle cx="11" cy="18" r="4" fill="#DCEBD5" stroke="${INK}" stroke-width="1.6"/><path d="M15 18V7l8-2v9" stroke="${INK}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="20" cy="15.5" r="3" fill="#F8DF72" stroke="${INK}" stroke-width="1.5"/></svg>`,
    `<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M14 23C7.5 18.2 5 13.5 6.8 9.6c1.5-3.2 5.4-3.4 7.2-.4 1.8-3 5.7-2.8 7.2.4 1.8 3.9-.7 8.6-7.2 13.4Z" fill="#F3DCE0" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><circle cx="10.5" cy="11.5" r="1.4" fill="#FFFDF8"/></svg>`
  ];

  // 7. 兑换券手绘绘本插画（奶茶 / 炸鸡 / 实体安静书 / 通用礼盒）
  function voucherIllustration(emoji) {
    if (emoji === "🧋") {
      return `<svg viewBox="0 0 56 56" fill="none" aria-hidden="true">
        <path d="M30 8l3.5 10" stroke="#B3424A" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M17 19h22l-2.5 25H19.5L17 19Z" fill="#F6E2C8" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M18.3 29h19.4l-1.4 15H19.7l-1.4-15Z" fill="#E9C296"/>
        <rect x="14" y="16" width="28" height="4.5" fill="#F2D2D6" stroke="${INK}" stroke-width="1.7"/>
        <circle cx="24" cy="39" r="2.1" fill="#4A3022"/><circle cx="29.5" cy="40.5" r="2.1" fill="#4A3022"/><circle cx="33" cy="36.5" r="2.1" fill="#4A3022"/><circle cx="27" cy="35" r="1.9" fill="#4A3022"/>
      </svg>`;
    }
    if (emoji === "🍗") {
      return `<svg viewBox="0 0 56 56" fill="none" aria-hidden="true">
        <path d="M17 26h22l-2.5 19H19.5L17 26Z" fill="#E89AA4" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M18.5 33h19" stroke="#FFFDF8" stroke-width="3" stroke-linecap="round"/>
        <path d="M21 26c0-4.5 3.2-8 7-8s7 3.5 7 8" fill="#F2BE63" stroke="${INK}" stroke-width="1.8"/>
        <path d="M15 26c0-3.2 2.4-6 5.5-6 2 0 3.8 1.2 4.6 2.8" fill="#F8DF72" stroke="${INK}" stroke-width="1.7"/>
        <path d="M31 22.8c.9-1.8 2.8-3.2 5-3.2 3 0 5 2.4 5 5.4" fill="#F2BE63" stroke="${INK}" stroke-width="1.7"/>
        <circle cx="28" cy="39" r="2.4" fill="#F8DF72"/>
      </svg>`;
    }
    if (emoji === "🎀") {
      return `<svg viewBox="0 0 56 56" fill="none" aria-hidden="true">
        <rect x="13" y="12" width="30" height="33" fill="#F4DFE1" stroke="${INK}" stroke-width="1.8"/>
        <path d="M20 12v33" stroke="${INK}" stroke-width="1.6"/>
        <path d="M32 24.5c-2.2-2.4-6-.8-6 2 0 3 6 6.2 6 6.2s6-3.2 6-6.2c0-2.8-3.8-4.4-6-2Z" fill="#E48894" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M24 8l4 4 4-4" stroke="#B3424A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;
    }
    if (emoji) return `<span style="font-size:28px;line-height:1;">${emoji}</span>`;
    return GIFT_BOX;
  }

  // 8. 安静书 4 页宣纸手绘窗景绘本底画（温润克制线稿 + 中华传统淡彩水洗，不抢贴纸主角）
  function quietbookSceneArt(sceneId) {
    if (sceneId === "cafe") {
      return `<svg class="qb-scene-svg" viewBox="0 0 400 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="400" height="222" fill="#FBF6E8"/>
        <rect y="222" width="400" height="118" fill="#E8DAC2"/>
        <line x1="0" y1="222" x2="400" y2="222" stroke="${INK}" stroke-width="1.4" stroke-opacity="0.35"/>
        <!-- 波浪粉彩雨棚 -->
        <path d="M0 0h400v26c-20 14-40 14-60 0-20 14-40 14-60 0-20 14-40 14-60 0-20 14-40 14-60 0-20 14-40 14-60 0-20 14-40 14-60 0-14 10-28 12-40 4Z" fill="#F2D2D6" stroke="${INK}" stroke-width="1.3" stroke-opacity="0.32"/>
        <!-- 精致手绘小窗与柔光吊灯 -->
        <rect x="138" y="66" width="124" height="118" fill="#D8E3E7" fill-opacity="0.6" stroke="${INK}" stroke-width="1.4" stroke-opacity="0.32"/>
        <line x1="200" y1="66" x2="200" y2="184" stroke="${INK}" stroke-width="1.1" stroke-opacity="0.22"/>
        <line x1="138" y1="125" x2="262" y2="125" stroke="${INK}" stroke-width="1.1" stroke-opacity="0.22"/>
        <line x1="200" y1="28" x2="200" y2="54" stroke="${INK}" stroke-width="1.4" stroke-opacity="0.38"/>
        <path d="M184 54h32l-5 10h-22l-5-10Z" fill="#F8DF72" stroke="${INK}" stroke-width="1.3" stroke-opacity="0.4"/>
        <!-- 两侧小壁架 -->
        <line x1="24" y1="128" x2="96" y2="128" stroke="${INK}" stroke-width="1.8" stroke-opacity="0.3"/>
        <line x1="304" y1="128" x2="376" y2="128" stroke="${INK}" stroke-width="1.8" stroke-opacity="0.3"/>
      </svg>`;
    }
    if (sceneId === "garden") {
      return `<svg class="qb-scene-svg" viewBox="0 0 400 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="400" height="206" fill="#E6EEF0"/>
        <path d="M0 206 Q110 184 210 202 Q310 186 400 206 L400 340 L0 340 Z" fill="#D7E8D0"/>
        <path d="M0 206 Q110 184 210 202 Q310 186 400 206" fill="none" stroke="${INK}" stroke-width="1.3" stroke-opacity="0.28"/>
        <!-- 软萌宣纸云朵与暖阳 -->
        <circle cx="322" cy="64" r="22" fill="#F8DF72" fill-opacity="0.82"/>
        <path d="M52 78a14 14 0 0 1 26-6 18 18 0 0 1 32 6H52Z" fill="#FFFDF8" stroke="${INK}" stroke-width="1.2" stroke-opacity="0.25"/>
        <!-- 极简庭院白色矮栅栏 -->
        <g stroke="${INK}" stroke-opacity="0.22" stroke-width="1.3" fill="#FFFDF8" fill-opacity="0.72">
          <rect x="20" y="182" width="12" height="38"/><rect x="46" y="182" width="12" height="38"/>
          <rect x="342" y="182" width="12" height="38"/><rect x="368" y="182" width="12" height="38"/>
        </g>
        <!-- 小花点缀 -->
        <circle cx="96" cy="278" r="4" fill="#F2D2D6"/><circle cx="312" cy="266" r="4.5" fill="#F8DF72"/><circle cx="242" cy="302" r="3.5" fill="#FFFDF8"/>
      </svg>`;
    }
    if (sceneId === "study") {
      return `<svg class="qb-scene-svg" viewBox="0 0 400 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="400" height="224" fill="#E4ECF0"/>
        <rect y="224" width="400" height="116" fill="#EBE5DA"/>
        <line x1="0" y1="224" x2="400" y2="224" stroke="${INK}" stroke-width="1.4" stroke-opacity="0.32"/>
        <!-- 中央拱形书房大窗 -->
        <path d="M138 224V104a62 62 0 0 1 124 0v120Z" fill="#FFFDF8" stroke="${INK}" stroke-width="1.5" stroke-opacity="0.35"/>
        <path d="M222 72a12 12 0 1 0 8 19 10 10 0 1 1-8-19Z" fill="#F8DF72"/>
        <!-- 两侧手绘书架与彩脊小书 -->
        <g stroke="${INK}" stroke-opacity="0.28" stroke-width="1.2">
          <rect x="16" y="72" width="58" height="152" fill="#F7F4EC"/>
          <rect x="326" y="72" width="58" height="152" fill="#F7F4EC"/>
          <line x1="16" y1="122" x2="74" y2="122"/><line x1="16" y1="172" x2="74" y2="172"/>
          <line x1="326" y1="122" x2="384" y2="122"/><line x1="326" y1="172" x2="384" y2="172"/>
          <rect x="24" y="96" width="10" height="26" fill="#F2D2D6"/><rect x="36" y="102" width="11" height="20" fill="#D7E8D0"/>
          <rect x="336" y="98" width="11" height="24" fill="#F8DF72"/><rect x="350" y="102" width="10" height="20" fill="#D8E3E7"/>
        </g>
        <ellipse cx="200" cy="278" rx="116" ry="26" fill="#D8E3E7" fill-opacity="0.65" stroke="${INK}" stroke-width="1.2" stroke-opacity="0.22"/>
      </svg>`;
    }
    // 默认 room：妃色萌宠绘本小屋
    return `<svg class="qb-scene-svg" viewBox="0 0 400 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="400" height="222" fill="#F6E6E8"/>
      <rect y="222" width="400" height="118" fill="#EFE4D2"/>
      <line x1="0" y1="222" x2="400" y2="222" stroke="${INK}" stroke-width="1.4" stroke-opacity="0.32"/>
      <!-- 拱形小窗 + 弯月 -->
      <path d="M140 222V106a60 60 0 0 1 120 0v116Z" fill="#FFFDF8" stroke="${INK}" stroke-width="1.5" stroke-opacity="0.34"/>
      <path d="M224 72a11 11 0 1 0 7 18 9 9 0 1 1-7-18Z" fill="#F8DF72"/>
      <!-- 柔粉帷幔 -->
      <path d="M0 0h76C58 84 48 148 60 222H0V0Z" fill="#EED0D4" stroke="${INK}" stroke-width="1.2" stroke-opacity="0.24"/>
      <path d="M400 0h-76c18 84 28 148 16 222h60V0Z" fill="#EED0D4" stroke="${INK}" stroke-width="1.2" stroke-opacity="0.24"/>
      <!-- 暖金小串灯 -->
      <path d="M22 36 Q200 76 378 36" fill="none" stroke="${INK}" stroke-width="1.1" stroke-opacity="0.28"/>
      <g fill="#F8DF72" stroke="${INK}" stroke-width="1" stroke-opacity="0.32">
        <circle cx="88" cy="50" r="4"/><circle cx="144" cy="56" r="4"/><circle cx="200" cy="58" r="4"/><circle cx="256" cy="56" r="4"/><circle cx="312" cy="50" r="4"/>
      </g>
      <!-- 毛绒奶油地毯 -->
      <ellipse cx="200" cy="276" rx="126" ry="28" fill="#FFFDF8" stroke="${INK}" stroke-width="1.2" stroke-opacity="0.22"/>
    </svg>`;
  }

  return {
    dioramaHero,
    coverIllustration,
    questMascot: (id) => QUEST_MASCOTS[id] || QUEST_MASCOTS.q1,
    giftBox: () => GIFT_BOX,
    writingBannerArt: () => WRITING_BANNER_ART,
    writingSceneArt: (id) => WRITING_ART[id] || WRITING_BANNER_ART,
    senseIcon: (idx) => SENSE_ICONS[idx] || SENSE_ICONS[0],
    flowerStamp,
    navIcon: (k) => NAV_ICONS[k] || "",
    labIcon: (k) => LAB_ICONS[k] || LAB_ICONS.spark,
    voucherIllustration,
    quietbookSceneArt
  };
})();
