/* =========================================================
 * artwork.js — 电影级程序化多层次光影原画引擎
 * 包含：云端水晶城堡全景天幕、光影星冠小公主立绘、安静书4大童话实景绘本
 * 全部采用多层径向/线性光学渐变、体积光柱与平滑呼吸动效，零外链无限锐利
 * ========================================================= */

window.AppArtwork = (function () {
  // 1. 首屏全景穹顶：星光云端水晶魔法城堡（新海诚暮光 × 纪念碑谷立体光影）
  function heroCastleScene() {
    return `
    <svg class="castle-hero-svg" viewBox="0 0 460 286" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <!-- 天穹暮光渐变 -->
        <linearGradient id="hc-sky" x1="230" y1="0" x2="230" y2="286" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#0B1033" stop-opacity="0.1"/>
          <stop offset="42%" stop-color="#271E5E" stop-opacity="0.72"/>
          <stop offset="72%" stop-color="#6B3278" stop-opacity="0.78"/>
          <stop offset="92%" stop-color="#C86D8A" stop-opacity="0.42"/>
          <stop offset="100%" stop-color="#090C24" stop-opacity="0"/>
        </linearGradient>

        <!-- 柔焦满月与暮霞光晕 -->
        <radialGradient id="hc-moon-halo" cx="352" cy="68" r="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FFF7D6" stop-opacity="0.92"/>
          <stop offset="22%" stop-color="#FFE09E" stop-opacity="0.45"/>
          <stop offset="56%" stop-color="#F472B6" stop-opacity="0.18"/>
          <stop offset="100%" stop-color="#F472B6" stop-opacity="0"/>
        </radialGradient>

        <!-- 城堡中央圣光 -->
        <radialGradient id="hc-castle-glow" cx="230" cy="146" r="145" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FFE4B8" stop-opacity="0.58"/>
          <stop offset="45%" stop-color="#F472B6" stop-opacity="0.26"/>
          <stop offset="100%" stop-color="#4C1D95" stop-opacity="0"/>
        </radialGradient>

        <!-- 丁达尔体积光柱 -->
        <linearGradient id="hc-ray-1" x1="340" y1="30" x2="180" y2="245" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FFF5D6" stop-opacity="0.24"/>
          <stop offset="65%" stop-color="#FBCFE8" stop-opacity="0.09"/>
          <stop offset="100%" stop-color="#FBCFE8" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="hc-ray-2" x1="230" y1="40" x2="230" y2="260" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FFE8B6" stop-opacity="0.18"/>
          <stop offset="100%" stop-color="#FFE8B6" stop-opacity="0"/>
        </linearGradient>

        <!-- 城堡建筑受光面与背光面立体材质 -->
        <linearGradient id="hc-wall-lit" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFF5F9"/>
          <stop offset="45%" stop-color="#E7D8FA"/>
          <stop offset="100%" stop-color="#9A89D4"/>
        </linearGradient>
        <linearGradient id="hc-wall-dark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#7E6BBE"/>
          <stop offset="100%" stop-color="#352B6B"/>
        </linearGradient>
        <linearGradient id="hc-roof-rose" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FF97C6"/>
          <stop offset="52%" stop-color="#D9468F"/>
          <stop offset="100%" stop-color="#6D2889"/>
        </linearGradient>
        <linearGradient id="hc-roof-sky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#93C5FD"/>
          <stop offset="55%" stop-color="#6366F1"/>
          <stop offset="100%" stop-color="#312E81"/>
        </linearGradient>

        <!-- 浮空岛岩底与星光瀑布 -->
        <linearGradient id="hc-island" x1="230" y1="196" x2="230" y2="256" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#58479A"/>
          <stop offset="55%" stop-color="#2D235C"/>
          <stop offset="100%" stop-color="#141134" stop-opacity="0.2"/>
        </linearGradient>
        <linearGradient id="hc-waterfall" x1="230" y1="196" x2="230" y2="278" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FFF7D6" stop-opacity="0.9"/>
          <stop offset="45%" stop-color="#7DD3FC" stop-opacity="0.62"/>
          <stop offset="100%" stop-color="#7DD3FC" stop-opacity="0"/>
        </linearGradient>

        <!-- 三层柔光粉金云海 -->
        <linearGradient id="hc-cloud-back" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#F9A8D4" stop-opacity="0.42"/>
          <stop offset="100%" stop-color="#4C1D95" stop-opacity="0.06"/>
        </linearGradient>
        <linearGradient id="hc-cloud-mid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFE6F2" stop-opacity="0.82"/>
          <stop offset="55%" stop-color="#C4B5FD" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#1E1B4B" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="hc-cloud-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFF5FA" stop-opacity="0.92"/>
          <stop offset="48%" stop-color="#F5D0FE" stop-opacity="0.52"/>
          <stop offset="100%" stop-color="#0B0E26" stop-opacity="0"/>
        </linearGradient>

        <filter id="hc-soft-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3.5" result="blur"/>
          <feMerge>
            <feMergeNode in="blur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      <!-- 背景暮光天穹融合层 -->
      <rect width="460" height="286" fill="url(#hc-sky)"/>

      <!-- 旋转星轨魔法罗盘法阵 -->
      <g class="astrolabe-spin" style="transform-origin:230px 136px;">
        <circle cx="230" cy="136" r="106" stroke="#FFE4B5" stroke-opacity="0.22" stroke-width="1" stroke-dasharray="4 6"/>
        <circle cx="230" cy="136" r="88" stroke="#FBCFE8" stroke-opacity="0.18" stroke-width="0.9"/>
        <path d="M230 22v10M230 240v10M116 136h10M334 136h10" stroke="#FFE4B5" stroke-opacity="0.35" stroke-width="1.2" stroke-linecap="round"/>
      </g>

      <!-- 柔光月晕与弯月 -->
      <circle cx="352" cy="68" r="96" fill="url(#hc-moon-halo)"/>
      <path d="M362 44a24 24 0 1 0 15 39 20 20 0 1 1-15-39Z" fill="#FFFDF0" filter="url(#hc-soft-glow)"/>

      <!-- 丁达尔体积光柱 -->
      <polygon points="348,66 132,262 214,262 368,78" fill="url(#hc-ray-1)"/>
      <polygon points="212,48 164,256 296,256 248,48" fill="url(#hc-ray-2)"/>
      <circle cx="230" cy="146" r="145" fill="url(#hc-castle-glow)"/>

      <!-- 远景左右浮空小岛 -->
      <g class="float-slow">
        <path d="M52 158h48l-14 20-12 10-10-12-12-18Z" fill="url(#hc-island)" opacity="0.72"/>
        <ellipse cx="76" cy="158" rx="26" ry="6" fill="#C4B5FD" opacity="0.55"/>
        <path d="M74 134l6 14h-12l6-14Z" fill="url(#hc-roof-sky)"/>
        <rect x="70" y="148" width="8" height="10" fill="url(#hc-wall-lit)"/>
      </g>
      <g class="float-slow-alt">
        <path d="M368 168h44l-12 18-10 9-10-10-12-17Z" fill="url(#hc-island)" opacity="0.68"/>
        <ellipse cx="390" cy="168" rx="23" ry="5.5" fill="#F9A8D4" opacity="0.55"/>
        <path d="M390 146l5 12h-10l5-12Z" fill="url(#hc-roof-rose)"/>
        <rect x="386" y="158" width="8" height="10" fill="url(#hc-wall-lit)"/>
      </g>

      <!-- 后景粉紫云海 -->
      <g class="cloud-drift-1">
        <path d="M-20 226 Q35 186 92 204 Q142 174 206 196 Q272 172 332 198 Q396 178 480 218 L480 286 L-20 286 Z" fill="url(#hc-cloud-back)"/>
      </g>

      <!-- 主体悬浮水晶城堡 + 浮岛底座（带极轻柔悬浮呼吸） -->
      <g class="castle-float">
        <!-- 浮空岛星晶底部与垂落星光瀑布 -->
        <path d="M144 198 L316 198 L288 232 L254 248 L230 264 L204 246 L172 230 Z" fill="url(#hc-island)"/>
        <path d="M214 198 L246 198 L230 264 Z" fill="#4C3B8D" opacity="0.55"/>
        <path d="M225 198 Q230 236 227 278 L236 278 Q239 236 234 198 Z" fill="url(#hc-waterfall)" filter="url(#hc-soft-glow)"/>

        <!-- 城堡左侧远塔 -->
        <rect x="150" y="138" width="24" height="60" rx="2" fill="url(#hc-wall-dark)"/>
        <rect x="150" y="138" width="14" height="60" fill="url(#hc-wall-lit)" opacity="0.88"/>
        <polygon points="162,102 146,140 178,140" fill="url(#hc-roof-sky)"/>
        <path d="M162 92v11m0-11 10 3-10 3" stroke="#FFE066" stroke-width="1.4" fill="#FF97C6"/>

        <!-- 城堡右侧远塔 -->
        <rect x="286" y="138" width="24" height="60" rx="2" fill="url(#hc-wall-dark)"/>
        <rect x="286" y="138" width="13" height="60" fill="url(#hc-wall-lit)" opacity="0.85"/>
        <polygon points="298,102 282,140 314,140" fill="url(#hc-roof-sky)"/>
        <path d="M298 92v11m0-11 10 3-10 3" stroke="#FFE066" stroke-width="1.4" fill="#93C5FD"/>

        <!-- 左右中层双子塔 -->
        <rect x="174" y="122" width="32" height="76" fill="url(#hc-wall-dark)"/>
        <rect x="174" y="122" width="19" height="76" fill="url(#hc-wall-lit)"/>
        <polygon points="190,82 170,124 210,124" fill="url(#hc-roof-rose)"/>

        <rect x="254" y="122" width="32" height="76" fill="url(#hc-wall-dark)"/>
        <rect x="254" y="122" width="19" height="76" fill="url(#hc-wall-lit)"/>
        <polygon points="270,82 250,124 290,124" fill="url(#hc-roof-rose)"/>

        <!-- 中央水晶主殿与最高星冠尖塔 -->
        <rect x="200" y="114" width="60" height="84" fill="url(#hc-wall-dark)"/>
        <rect x="200" y="114" width="36" height="84" fill="url(#hc-wall-lit)"/>
        <rect x="212" y="88" width="36" height="32" fill="url(#hc-wall-lit)"/>
        <polygon points="230,36 207,90 253,90" fill="url(#hc-roof-rose)"/>
        <!-- 塔尖受光金脊与发光星芒 -->
        <line x1="230" y1="36" x2="218" y2="90" stroke="#FFF1F6" stroke-opacity="0.55" stroke-width="1.5"/>
        <path d="M230 20l2.2 5.2 5.2 2.2-5.2 2.2-2.2 5.2-2.2-5.2-5.2-2.2 5.2-2.2L230 20Z" fill="#FFF7C2" filter="url(#hc-soft-glow)"/>

        <!-- 城墙暖金发光拱门与呼吸窗火 -->
        <path d="M219 198v-20a11 11 0 0 1 22 0v20Z" fill="#FFE082" filter="url(#hc-soft-glow)"/>
        <path d="M223 198v-17a7 7 0 0 1 14 0v17Z" fill="#FFFDF0"/>
        <g class="window-glow" fill="#FFE082">
          <rect x="226" y="100" width="8" height="13" rx="4"/>
          <rect x="210" y="132" width="7" height="12" rx="3.5"/>
          <rect x="243" y="132" width="7" height="12" rx="3.5"/>
          <rect x="226" y="130" width="8" height="14" rx="4"/>
          <rect x="186" y="138" width="6" height="11" rx="3"/>
          <rect x="268" y="138" width="6" height="11" rx="3"/>
          <rect x="159" y="152" width="5" height="9" rx="2.5"/>
          <rect x="296" y="152" width="5" height="9" rx="2.5"/>
        </g>

        <!-- 城墙顶部女儿墙高光带 -->
        <path d="M148 196h164" stroke="#FFF1F6" stroke-opacity="0.7" stroke-width="2.5" stroke-linecap="round"/>
      </g>

      <!-- 中景与前景漂浮粉金云海（羽化无缝衔接星夜底色） -->
      <g class="cloud-drift-2">
        <path d="M-30 232 Q20 198 76 212 Q118 184 176 206 Q230 192 286 208 Q342 184 396 210 Q438 198 490 226 L490 286 L-30 286 Z" fill="url(#hc-cloud-mid)"/>
      </g>
      <g class="cloud-drift-3">
        <path d="M-20 250 Q48 214 114 234 Q182 216 244 238 Q314 212 384 236 Q436 220 484 248 L484 286 L-20 286 Z" fill="url(#hc-cloud-front)"/>
      </g>

      <!-- 前景精致闪烁四芒星点缀 -->
      <g fill="#FFFDF0">
        <path d="M112 68l1.8 4.2 4.2 1.8-4.2 1.8-1.8 4.2-1.8-4.2-4.2-1.8 4.2-1.8L112 68Z" opacity="0.9"/>
        <path d="M316 112l1.4 3.2 3.2 1.4-3.2 1.4-1.4 3.2-1.4-3.2-3.2-1.4 3.2-1.4L316 112Z" opacity="0.85"/>
        <circle cx="84" cy="108" r="1.8" opacity="0.75"/>
        <circle cx="176" cy="54" r="1.6" opacity="0.8"/>
        <circle cx="388" cy="118" r="1.8" opacity="0.75"/>
      </g>
    </svg>`;
  }

  // 2. 电影级立体光影小公主精绘肖像（带柔光逆光发丝、星空大瞳孔、鎏金宝石皇冠）
  function princessPortrait(mood) {
    const isCelebrate = mood === "celebrate";
    const isCheer = mood === "cheer";
    const eyes = isCelebrate
      ? `<path d="M40 59c3-4.2 8.2-4.2 11.2 0M68.8 59c3-4.2 8.2-4.2 11.2 0" stroke="#2B1A1E" stroke-width="3.1" stroke-linecap="round"/>`
      : `
        <!-- 左星空大眼 -->
        <ellipse cx="46" cy="58.5" rx="6.2" ry="7" fill="#1E1438"/>
        <ellipse cx="46" cy="60.5" rx="4.4" ry="4.4" fill="url(#pp-iris)"/>
        <circle cx="43.8" cy="55.6" r="2.3" fill="#FFFFFF"/>
        <circle cx="48.5" cy="61.5" r="1.1" fill="#FFE8B6"/>
        <!-- 右星空大眼 -->
        <ellipse cx="74" cy="58.5" rx="6.2" ry="7" fill="#1E1438"/>
        <ellipse cx="74" cy="60.5" rx="4.4" ry="4.4" fill="url(#pp-iris)"/>
        <circle cx="71.8" cy="55.6" r="2.3" fill="#FFFFFF"/>
        <circle cx="76.5" cy="61.5" r="1.1" fill="#FFE8B6"/>
        <!-- 精致眼睫毛 -->
        <path d="M39 54.5c3-2.6 10.5-2.6 13.5 0M67.5 54.5c3-2.6 10.5-2.6 13.5 0" stroke="#2B1A1E" stroke-width="2.1" stroke-linecap="round"/>
      `;

    const mouth = isCelebrate || isCheer
      ? `<path d="M54 70.5c2.6 5.2 9.4 5.2 12 0Z" fill="#FB7185" stroke="#881337" stroke-width="1.6" stroke-linejoin="round"/><path d="M56.5 72.2c2 1.8 5 1.8 7 0" fill="#FDA4AF"/>`
      : `<path d="M54.8 71c2.8 3.2 7.6 3.2 10.4 0" stroke="#9F3A4D" stroke-width="2.3" stroke-linecap="round"/>`;

    return `
    <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <radialGradient id="pp-bg" cx="50%" cy="38%" r="60%">
          <stop offset="0%" stop-color="#5B3698"/>
          <stop offset="58%" stop-color="#251A52"/>
          <stop offset="100%" stop-color="#11102E"/>
        </radialGradient>
        <radialGradient id="pp-skin" cx="48%" cy="40%" r="58%">
          <stop offset="0%" stop-color="#FFF2E8"/>
          <stop offset="68%" stop-color="#FFE0CC"/>
          <stop offset="100%" stop-color="#F2BFA5"/>
        </radialGradient>
        <linearGradient id="pp-hair" x1="60" y1="20" x2="60" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#6B443E"/>
          <stop offset="48%" stop-color="#43262A"/>
          <stop offset="100%" stop-color="#25131B"/>
        </linearGradient>
        <radialGradient id="pp-iris" cx="50%" cy="60%" r="55%">
          <stop offset="0%" stop-color="#A855F7"/>
          <stop offset="65%" stop-color="#4C1D95"/>
          <stop offset="100%" stop-color="#1E103D"/>
        </radialGradient>
        <linearGradient id="pp-gold" x1="44" y1="16" x2="76" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FFF7C2"/>
          <stop offset="45%" stop-color="#FFC800"/>
          <stop offset="100%" stop-color="#D97706"/>
        </linearGradient>
        <linearGradient id="pp-dress" x1="60" y1="80" x2="60" y2="116" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FF85B8"/>
          <stop offset="55%" stop-color="#E11D74"/>
          <stop offset="100%" stop-color="#831843"/>
        </linearGradient>
      </defs>

      <!-- 星夜柔光圆底 -->
      <circle cx="60" cy="60" r="58" fill="url(#pp-bg)"/>
      <circle cx="60" cy="48" r="44" fill="#F472B6" opacity="0.18"/>

      <!-- 立体双丸子头 + 暖金轮廓逆光 -->
      <circle cx="24" cy="46" r="15" fill="url(#pp-hair)" stroke="#F9A8D4" stroke-opacity="0.45" stroke-width="1.5"/>
      <circle cx="96" cy="46" r="15" fill="url(#pp-hair)" stroke="#F9A8D4" stroke-opacity="0.45" stroke-width="1.5"/>
      <!-- 丝绸蝴蝶结 -->
      <path d="M27 33l8 6-8 5v-11Z" fill="#F472B6" stroke="#FFE4F0" stroke-width="1"/>
      <path d="M93 33l-8 6 8 5v-11Z" fill="#F472B6" stroke="#FFE4F0" stroke-width="1"/>

      <!-- 柔顺长发背影 -->
      <path d="M27 58c0-20 14-34 33-34s33 14 33 34v24c0 10-12 16-33 16s-33-6-33-16V58Z" fill="url(#pp-hair)" stroke="#FDE68A" stroke-opacity="0.35" stroke-width="1.4"/>

      <!-- 丝绸公主裙与珍珠领 -->
      <path d="M28 104c5-14 16-20 32-20s27 6 32 20c-8 8-19 12-32 12s-24-4-32-12Z" fill="url(#pp-dress)"/>
      <path d="M46 86l14 10 14-10c-4-2-9-3-14-3s-10 1-14 3Z" fill="#FFF5F8"/>
      <circle cx="60" cy="94" r="3.4" fill="url(#pp-gold)"/>

      <!-- 立体圆润脸庞 -->
      <ellipse cx="60" cy="60" rx="26" ry="24.5" fill="url(#pp-skin)"/>
      <!-- 空气刘海与天使发环高光 -->
      <path d="M34 54c4-15 14-21 26-21s22 6 26 21c-6-3-12-7-17-12-3 6-9 10-15 11.5-5 1.2-13 1.5-20 .5Z" fill="url(#pp-hair)"/>
      <path d="M42 42c6-4 12-5 18-5s12 1 18 5" stroke="#FBCFE8" stroke-opacity="0.48" stroke-width="2.6" stroke-linecap="round"/>

      <!-- 鎏金立体小皇冠 -->
      <path d="M45 34.5L48.5 19.5L55.5 26.5L60 16.5L64.5 26.5L71.5 19.5L75 34.5Z" fill="url(#pp-gold)" stroke="#92400E" stroke-width="1.3" stroke-linejoin="round"/>
      <circle cx="60" cy="28.5" r="2.6" fill="#FF4B8B"/>
      <circle cx="51.5" cy="30" r="1.7" fill="#38BDF8"/>
      <circle cx="68.5" cy="30" r="1.7" fill="#38BDF8"/>

      <!-- 柔和桃红腮红与星眸 -->
      <ellipse cx="40" cy="66.5" rx="5.5" ry="3.2" fill="#FB7185" opacity="0.34"/>
      <ellipse cx="80" cy="66.5" rx="5.5" ry="3.2" fill="#FB7185" opacity="0.34"/>
      ${eyes}
      ${mouth}

      <!-- 发光星星魔法棒 -->
      <line x1="94" y1="95" x2="104" y2="68" stroke="url(#pp-gold)" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="105" cy="63" r="11" fill="#FFE066" opacity="0.28"/>
      <path d="M105 54l2.1 4.8 5.2.7-3.8 3.6.9 5.1-4.4-2.4-4.4 2.4.9-5.1-3.8-3.6 5.2-.7L105 54Z" fill="#FFF7C2" stroke="#D97706" stroke-width="1.2" stroke-linejoin="round"/>
    </svg>`;
  }

  // 3. 安静书 4 大童话光影实景绘本背景（中景留透，完美托出 7 枚收藏贴纸）
  function quietbookBackdrop(sceneId) {
    if (sceneId === "cafe") {
      return `
      <svg class="qb-backdrop-svg" viewBox="0 0 400 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="qb-cf-wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#3E2346"/><stop offset="55%" stop-color="#7C3F61"/><stop offset="100%" stop-color="#D68C7B"/>
          </linearGradient>
          <radialGradient id="qb-cf-lamp" cx="200" cy="52" r="170" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#FFF3C4" stop-opacity="0.72"/><stop offset="52%" stop-color="#FDBA74" stop-opacity="0.24"/><stop offset="100%" stop-color="#FDBA74" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="qb-cf-wood" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#B97248"/><stop offset="100%" stop-color="#6B3A24"/>
          </linearGradient>
        </defs>
        <rect width="400" height="340" fill="url(#qb-cf-wall)"/>
        <!-- 复古拱形星空窗 -->
        <path d="M126 218V102a74 74 0 0 1 148 0v116Z" fill="#181744" stroke="#FCD34D" stroke-opacity="0.5" stroke-width="3"/>
        <circle cx="242" cy="86" r="14" fill="#FFF7C2" opacity="0.88"/>
        <circle cx="164" cy="96" r="2" fill="#FFF"/><circle cx="192" cy="72" r="1.8" fill="#FFE066"/><circle cx="218" cy="116" r="2.2" fill="#F9A8D4"/>
        <!-- 水晶吊灯与暖金光锥 -->
        <circle cx="200" cy="52" r="170" fill="url(#qb-cf-lamp)"/>
        <line x1="200" y1="0" x2="200" y2="36" stroke="#FDE68A" stroke-width="2.5"/>
        <path d="M180 44h40l-7 14h-26l-7-14Z" fill="#FFFBEB" stroke="#F59E0B" stroke-width="1.8"/>
        <!-- 顶沿甜品波浪雨棚 -->
        <path d="M0 0h400v26c-20 14-40 14-60 0-20 14-40 14-60 0-20 14-40 14-60 0-20 14-40 14-60 0-20 14-40 14-60 0-20 14-40 14-60 0-14 10-28 12-40 4Z" fill="#F9A8D4" opacity="0.82"/>
        <!-- 两侧柔光展示壁架 -->
        <rect x="16" y="114" width="76" height="8" rx="4" fill="#FDE68A" opacity="0.65"/>
        <rect x="308" y="114" width="76" height="8" rx="4" fill="#FDE68A" opacity="0.65"/>
        <!-- 底部焦糖木质吧台与高光边 -->
        <rect x="0" y="218" width="400" height="122" fill="url(#qb-cf-wood)"/>
        <rect x="0" y="216" width="400" height="10" fill="#FDE68A" opacity="0.62"/>
      </svg>`;
    }

    if (sceneId === "garden") {
      return `
      <svg class="qb-backdrop-svg" viewBox="0 0 400 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="qb-gd-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0E1542"/><stop offset="58%" stop-color="#2D2B78"/><stop offset="100%" stop-color="#5B449E"/>
          </linearGradient>
          <radialGradient id="qb-gd-moon" cx="200" cy="92" r="98" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#FFFDF0" stop-opacity="0.95"/><stop offset="32%" stop-color="#BAE6FD" stop-opacity="0.38"/><stop offset="100%" stop-color="#BAE6FD" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="qb-gd-hill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#34D399"/><stop offset="55%" stop-color="#0D946B"/><stop offset="100%" stop-color="#064E3B"/>
          </linearGradient>
        </defs>
        <rect width="400" height="340" fill="url(#qb-gd-sky)"/>
        <circle cx="200" cy="92" r="98" fill="url(#qb-gd-moon)"/>
        <circle cx="200" cy="86" r="32" fill="#FFFDF5" opacity="0.92"/>
        <!-- 远山层叠与月光草坪 -->
        <path d="M0 218 Q100 172 200 198 Q305 170 400 212 L400 340 L0 340 Z" fill="#1F4A59" opacity="0.72"/>
        <path d="M0 230 Q120 198 228 216 Q328 200 400 228 L400 340 L0 340 Z" fill="url(#qb-gd-hill)"/>
        <!-- 发光星池 -->
        <ellipse cx="200" cy="272" rx="92" ry="22" fill="#7DD3FC" opacity="0.35"/>
        <ellipse cx="200" cy="272" rx="64" ry="12" fill="#E0F2FE" opacity="0.45"/>
        <!-- 两侧浪漫花藤拱门 -->
        <path d="M16 340 C16 140 58 26 200 22 C342 26 384 140 384 340" fill="none" stroke="#10B981" stroke-opacity="0.55" stroke-width="14"/>
        <g fill="#F472B6" opacity="0.82">
          <circle cx="38" cy="148" r="10"/><circle cx="62" cy="86" r="9"/><circle cx="118" cy="38" r="8"/>
          <circle cx="362" cy="148" r="10"/><circle cx="338" cy="86" r="9"/><circle cx="282" cy="38" r="8"/>
        </g>
        <!-- 发光暖金萤火虫 -->
        <g fill="#FFE066">
          <circle cx="96" cy="166" r="3.5" opacity="0.88"/><circle cx="308" cy="174" r="4" opacity="0.85"/>
          <circle cx="144" cy="222" r="3" opacity="0.9"/><circle cx="268" cy="232" r="3.2" opacity="0.86"/>
          <circle cx="182" cy="144" r="2.5" opacity="0.78"/>
        </g>
      </svg>`;
    }

    if (sceneId === "study") {
      return `
      <svg class="qb-backdrop-svg" viewBox="0 0 400 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="qb-st-wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#191847"/><stop offset="65%" stop-color="#332C78"/><stop offset="100%" stop-color="#4A367A"/>
          </linearGradient>
          <linearGradient id="qb-st-beam" x1="200" y1="36" x2="256" y2="310" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#FFF3C4" stop-opacity="0.46"/><stop offset="70%" stop-color="#C4B5FD" stop-opacity="0.16"/><stop offset="100%" stop-color="#C4B5FD" stop-opacity="0"/>
          </linearGradient>
          <linearGradient id="qb-st-floor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#7B5038"/><stop offset="100%" stop-color="#3E251B"/>
          </linearGradient>
        </defs>
        <rect width="400" height="340" fill="url(#qb-st-wall)"/>
        <!-- 两侧复古魔法书架 -->
        <rect x="0" y="34" width="76" height="202" fill="#2E1C3F"/>
        <rect x="324" y="34" width="76" height="202" fill="#2E1C3F"/>
        <g opacity="0.75">
          <rect x="10" y="76" width="56" height="6" fill="#92400E"/><rect x="10" y="132" width="56" height="6" fill="#92400E"/><rect x="10" y="188" width="56" height="6" fill="#92400E"/>
          <rect x="334" y="76" width="56" height="6" fill="#92400E"/><rect x="334" y="132" width="56" height="6" fill="#92400E"/><rect x="334" y="188" width="56" height="6" fill="#92400E"/>
          <rect x="14" y="52" width="10" height="24" rx="2" fill="#F472B6"/><rect x="27" y="56" width="11" height="20" rx="2" fill="#38BDF8"/><rect x="41" y="50" width="10" height="26" rx="2" fill="#FBBF24"/>
          <rect x="342" y="108" width="10" height="24" rx="2" fill="#A78BFA"/><rect x="355" y="112" width="12" height="20" rx="2" fill="#34D399"/><rect x="370" y="106" width="10" height="26" rx="2" fill="#F472B6"/>
        </g>
        <!-- 中央哥特星空高窗与丁达尔光束 -->
        <path d="M134 226V96a66 66 0 0 1 132 0v130Z" fill="#0F153E" stroke="#FDE68A" stroke-opacity="0.58" stroke-width="3"/>
        <line x1="200" y1="30" x2="200" y2="226" stroke="#FDE68A" stroke-opacity="0.32" stroke-width="2"/>
        <polygon points="154,66 254,66 334,320 116,320" fill="url(#qb-st-beam)"/>
        <!-- 悬浮金色星象仪 -->
        <circle cx="200" cy="112" r="24" stroke="#FFE066" stroke-opacity="0.65" stroke-width="1.6" fill="none"/>
        <ellipse cx="200" cy="112" rx="34" ry="10" stroke="#FBCFE8" stroke-opacity="0.55" stroke-width="1.4" fill="none" transform="rotate(-18 200 112)"/>
        <!-- 木质地板与星光圆毯 -->
        <rect x="0" y="226" width="400" height="114" fill="url(#qb-st-floor)"/>
        <ellipse cx="200" cy="284" rx="124" ry="30" fill="#6D4AFF" opacity="0.45" stroke="#FDE68A" stroke-opacity="0.45" stroke-width="2"/>
      </svg>`;
    }

    // 默认 room：萌宠星光公主卧室
    return `
    <svg class="qb-backdrop-svg" viewBox="0 0 400 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="qb-rm-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3B1D5E"/><stop offset="56%" stop-color="#7E3B7B"/><stop offset="100%" stop-color="#D784A3"/>
        </linearGradient>
        <radialGradient id="qb-rm-glow" cx="200" cy="120" r="165" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FFE8F3" stop-opacity="0.52"/><stop offset="60%" stop-color="#F472B6" stop-opacity="0.16"/><stop offset="100%" stop-color="#F472B6" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="qb-rm-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#E5B994"/><stop offset="100%" stop-color="#A67255"/>
        </linearGradient>
      </defs>
      <rect width="400" height="340" fill="url(#qb-rm-wall)"/>
      <circle cx="200" cy="120" r="165" fill="url(#qb-rm-glow)"/>
      <!-- 拱形星月落地大飘窗 -->
      <path d="M126 218V104a74 74 0 0 1 148 0v114Z" fill="#12143D" stroke="#FFE4F0" stroke-opacity="0.65" stroke-width="3.5"/>
      <path d="M236 66a15 15 0 1 0 10 24 12.5 12.5 0 1 1-10-24Z" fill="#FFF7C2"/>
      <circle cx="164" cy="84" r="2.2" fill="#FFF"/><circle cx="192" cy="64" r="1.8" fill="#FFE066"/><circle cx="212" cy="104" r="2" fill="#FBCFE8"/>
      <!-- 暖金串灯弧线 -->
      <path d="M24 38 Q200 84 376 38" fill="none" stroke="#FDE68A" stroke-opacity="0.55" stroke-width="1.5"/>
      <g fill="#FFF3B0">
        <circle cx="76" cy="52" r="4"/><circle cx="136" cy="61" r="4.5"/><circle cx="200" cy="63" r="4.5"/><circle cx="264" cy="61" r="4.5"/><circle cx="324" cy="52" r="4"/>
      </g>
      <!-- 两侧玫瑰天鹅绒落地幔帐 -->
      <path d="M0 0h88 C68 88 52 152 68 226 L0 226 Z" fill="#BE185D" opacity="0.55"/>
      <path d="M400 0h-88 C332 88 348 152 332 226 L400 226 Z" fill="#BE185D" opacity="0.55"/>
      <!-- 蜜糖木地板与奶油粉毛绒圆毯 -->
      <rect x="0" y="218" width="400" height="122" fill="url(#qb-rm-floor)"/>
      <ellipse cx="200" cy="276" rx="134" ry="34" fill="#FFF1F6" opacity="0.88" stroke="#FBCFE8" stroke-width="3"/>
    </svg>`;
  }

  return { heroCastleScene, princessPortrait, quietbookBackdrop };
})();
