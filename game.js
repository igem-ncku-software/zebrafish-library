/* ============================================
   小遊戲：斑馬魚器官配對
   1. 配對：把名牌拖到魚身旁的空格（或先點名牌、再點空格）
   2. 對答案後：點器官，把它拉出來看講解
   圖是依據解剖資料自己畫的示意圖，比例經過簡化
   ============================================ */
(() => {
  const root = document.getElementById('fish-game');
  const heroFish = document.querySelector('.hero-fish');
  const glowRoot = document.getElementById('glow-game');
  const riverRoot = document.getElementById('river-game');
  if (!root && !heroFish && !glowRoot && !riverRoot) return;

  const NS = 'http://www.w3.org/2000/svg';
  const W = 900;   // 圖的座標系 900 × 400，頭朝左

  const r1 = n => Math.round(n * 10) / 10;

  /* ---------- 外形參考點 ----------
     依白底斑馬魚側面照片量出的輪廓（照片座標，頭朝左；吻端 x=14，尾鰭基部 x=382），
     再換算到圖的座標。 */
  const toMy = ([x, y]) => [r1(60 + (x - 14) * 1.799), r1(198 + (y - 160) * 1.799)];
  const REF = {
    top: [[14, 162.5], [18, 155], [22, 150], [30, 147], [38, 143], [46, 140], [54, 138], [66, 135], [78, 132], [90, 129], [102, 126], [114, 124], [126, 122], [142, 120], [170, 118], [200, 118], [230, 119], [250, 120], [290, 129], [326, 138], [338, 140], [350, 141], [362, 143], [378, 143], [382, 142.5]],
    bottom: [[382, 186], [378, 184], [370, 182], [362, 180], [350, 179], [326, 181], [290, 189], [256, 196], [246, 197], [236, 199], [220, 201], [200, 202], [170, 202], [150, 202.5], [110, 202], [102, 199], [94, 198], [86, 196], [78, 193], [70, 191], [62, 190], [54, 187], [46, 183], [38, 179], [30, 174], [22, 167], [18, 164], [14, 163]],
    dorsal: [[250, 121], [262, 111], [278, 97], [294, 86], [306, 81], [314, 80], [320, 84], [326, 94], [331, 106], [333, 118], [330, 127], [318, 132], [300, 133], [280, 128]],
    anal: [[254, 196], [262, 198], [270, 206], [282, 216], [294, 224], [306, 230], [314, 232], [320, 231], [326, 221], [334, 209], [342, 200], [348, 192], [346, 186], [336, 183], [324, 181], [290, 189]],
    pelvic: [[198, 202], [206, 216], [214, 225], [222, 231], [230, 235], [236, 236], [240, 232], [244, 222], [245, 210], [242, 203], [236, 199], [220, 201]],
    pectoral: [[98, 182], [112, 183], [128, 186], [142, 191], [150, 198], [152, 206], [149, 214], [142, 219], [132, 217], [122, 212], [112, 204], [104, 196], [98, 188]],
    tail: [[380, 143], [390, 139], [398, 137], [406, 133], [414, 130], [422, 127], [430, 124], [438, 121], [446, 118], [454, 115], [462, 114], [468, 114], [470, 118], [466, 124], [462, 130], [458, 137], [454, 144], [450, 150], [446, 157], [443, 164], [446, 172], [450, 179], [454, 184], [458, 190], [462, 198], [466, 206], [469, 214], [467, 220], [460, 220], [454, 219], [446, 217], [438, 214], [430, 210], [422, 207], [414, 203], [406, 198], [398, 194], [390, 190], [380, 185]]
  };
  const TOP_PTS = REF.top.map(toMy);
  const BOT_PTS = REF.bottom.map(toMy);
  const TOP_ASC = TOP_PTS;
  const BOT_ASC = [...BOT_PTS].reverse();
  const lerpPts = (pts, x) => {
    if (x <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) {
      if (x <= pts[i][0]) return pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * (x - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]);
    }
    return pts[pts.length - 1][1];
  };
  const top = x => lerpPts(TOP_ASC, x);
  const bot = x => lerpPts(BOT_ASC, x);
  const spineY = x => 186 + 0.00006 * (x - 205) ** 2;

  /* ---------- 器官資料 ----------
     slot：名牌空格的中心；anchor：引線指到器官的點
     side：拉出來時往上（top）或往下（bottom） */
  const ORGANS = [
    {
      id: 'eye', name: '眼睛', side: 'top', slot: [100, 46], anchor: [112, 186],
      say: '斑馬魚的眼睛又大又圓，構造和人的眼睛很像。眼睛裡的視網膜受傷了，還能自己長回來。'
    },
    {
      id: 'brain', name: '腦', side: 'top', slot: [215, 46], anchor: [172, 168],
      say: '看東西、游泳、找食物，都靠腦指揮。斑馬魚的腦受傷了，還能長出新的神經細胞。'
    },
    {
      id: 'bladder', name: '魚鰾', side: 'top', slot: [360, 46], anchor: [330, 212],
      say: '魚鰾像一個小氣球，裡面裝著空氣，讓魚在水裡浮上浮下。人類沒有魚鰾。'
    },
    {
      id: 'spine', name: '脊椎', side: 'top', slot: [740, 46], anchor: [700, 201],
      say: '脊椎是一節一節的骨頭，撐住身體，讓魚可以左右擺動來游泳。人類也有脊椎，我們和斑馬魚都是脊椎動物。'
    },
    {
      id: 'gill', name: '鰓', side: 'bottom', slot: [110, 360], anchor: [190, 226],
      say: '魚用鰓呼吸，把水裡的氧氣吸進身體。人類用肺呼吸，斑馬魚沒有肺。'
    },
    {
      id: 'heart', name: '心臟', side: 'bottom', slot: [235, 360], anchor: [228, 256],
      say: '心臟把血液送到全身。斑馬魚寶寶還沒破卵，心臟就開始跳了；心臟受傷了，還能長回來。'
    },
    {
      id: 'liver', name: '肝臟', side: 'bottom', slot: [360, 360], anchor: [292, 262],
      say: '肝臟幫身體處理吃進來的營養，也會分解有毒的東西。切掉一小塊，它還能長回來。'
    },
    {
      id: 'gut', name: '腸道', side: 'bottom', slot: [485, 360], anchor: [440, 259],
      say: '腸道負責消化食物、吸收營養。斑馬魚沒有胃，吃下去的食物直接進到腸道。'
    }
  ];

  const EXTRA_WORDS = ['肺', '胃'];
  const EXTRA_NOTE = '斑馬魚沒有肺，也沒有胃。';

  /* ============ 魚的外觀 ============ */
  // Catmull-Rom 曲線轉成貝茲曲線（closed：頭尾相接）
  function smooth(pts, closed) {
    const n = pts.length;
    const at = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
    let d = '';
    const last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${r1(c1[0])} ${r1(c1[1])} ${r1(c2[0])} ${r1(c2[1])} ${p2[0]} ${p2[1]}`;
    }
    return d;
  }
  const closedPath = ref => { const p = ref.map(toMy); return `M${p[0].join(' ')}${smooth(p, true)} Z`; };

  const BODY = `M${TOP_PTS[0].join(' ')}${smooth(TOP_PTS)} L${BOT_PTS[0].join(' ')}${smooth(BOT_PTS)} Z`;
  const TAIL = closedPath(REF.tail);
  const DORSAL = closedPath(REF.dorsal);
  const ANAL = closedPath(REF.anal);
  const PELVIC = closedPath(REF.pelvic);
  const PECTORAL = closedPath(REF.pectoral);
  const WINDOW = 'M230 238 C232 210 262 200 310 198 C390 195 460 198 500 206 L502 258 C460 266 400 270 340 270 C280 270 250 266 236 258 C230 252 229 246 230 238 Z';

  /* 條紋：照片上由上到下是 淡色線、藍、淡色線、藍（最寬）、淡色線、藍、淡色線、淡藍
     [上緣, 下緣, 從哪個 x 開始, 種類]，上下緣用「離身體中線多遠」的比例表示 */
  const BANDS = [
    [-0.76, -0.64, 178, 'silver'],
    [-0.64, -0.46, 200, 'blue'],
    [-0.46, -0.32, 193, 'silver'],
    [-0.32, -0.08, 209, 'blue'],
    [-0.08, 0.04, 205, 'silver'],
    [0.04, 0.30, 224, 'blue'],
    [0.30, 0.43, 229, 'silver'],
    [0.43, 0.62, 260, 'pale']
  ];

  // 沿著身體畫出一條帶子；midAt、halfAt 決定每個 x 的中線和半高
  function band(f0, f1, x0, x1, step, midAt, halfAt, rampLen) {
    const up = [], dn = [], mid = [];
    for (let x = x0; x <= x1; x += step) {
      const m = midAt(x), h = halfAt(x);
      const ramp = rampLen ? Math.min(1, (x - x0) / rampLen) : 1;
      const c = m + ((f0 + f1) / 2) * h;
      const w = ((f1 - f0) / 2) * h * ramp;
      up.push(`${x} ${r1(c - w)}`);
      dn.unshift(`${x} ${r1(c + w)}`);
      mid.push(`${x} ${r1(c)}`);
    }
    return { shape: `M${up.join(' L')} L${dn.join(' L')} Z`, line: `M${mid.join(' L')}` };
  }

  function bodyStripes() {
    const midAt = x => (top(x) + bot(x)) / 2;
    const halfAt = x => (bot(x) - top(x)) / 2;
    return BANDS.map(([f0, f1, x0, kind]) => {
      const b = band(f0, f1, x0, 740, 6, midAt, halfAt, 40);
      const sheen = kind === 'blue' ? `<path class="st-sheen" d="${b.line}"/>` : '';
      return `<path class="st-${kind}" d="${b.shape}"/>${sheen}`;
    }).join('');
  }

  // 尾鰭：身體的條紋從尾柄一路散開到兩片尾鰭
  function tailStripes() {
    const midAt = () => 205;
    const halfAt = x => 40 + (x - 716) * 0.36;
    return BANDS.map(([f0, f1, , kind]) => {
      const b = band(f0, f1, 716, 884, 6, midAt, halfAt, 0);
      return `<path class="st-${kind}" d="${b.shape}"/>`;
    }).join('');
  }

  // 背鰭、臀鰭：藍色條紋和鰭的前緣平行
  function finBands(p0, p1, ds, width) {
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;   // 往鰭內側
    return ds.map(d => {
      const ax = p0[0] + nx * d - ux * 80, ay = p0[1] + ny * d - uy * 80;
      const bx = p0[0] + nx * d + ux * 260, by = p0[1] + ny * d + uy * 260;
      return `<path d="M${r1(ax)} ${r1(ay)} L${r1(bx)} ${r1(by)}" stroke-width="${width}"/>`;
    }).join('');
  }
  const dorsalStripes = finBands(toMy([250, 121]), toMy([310, 80]), [14, 34, 54, 74], 6);
  const analStripes = finBands(toMy([254, 196]), toMy([314, 232]), [-14, -34, -54, -74], 6);

  // 尾鰭的鰭條
  const rays = (from, tos) => tos.map(p => { const [x, y] = toMy(p); return `<path d="M${from[0]} ${from[1]} L${x} ${y}"/>`; }).join('');
  const tailRays = rays([722, 205], [[468, 116], [462, 130], [454, 144], [446, 157], [443, 164], [446, 172], [454, 184], [462, 198], [468, 218]]);

  // 肋骨（透過腹部看得到，不屬於可配對的器官）
  function ribs() {
    let d = '';
    for (let x = 250; x <= 490; x += 19) {
      const y0 = spineY(x) + 5;
      const y1 = bot(x + 16) - 9;
      d += `M${x} ${r1(y0)} Q${x + 3} ${r1((y0 + y1) / 2)} ${x + 16} ${r1(y1)} `;
    }
    return `<path d="${d}"/>`;
  }

  /* ============ 器官圖形 ============ */
  // 器官用的漸層：做出立體感和光澤
  const ORGAN_DEFS = `
    <radialGradient id="g-iris" cx=".45" cy=".4" r=".65">
      <stop offset="0" stop-color="#fbf6e6"/><stop offset=".7" stop-color="#e6dab6"/><stop offset="1" stop-color="#c2b388"/>
    </radialGradient>
    <radialGradient id="g-brain" cx=".4" cy=".3" r=".75">
      <stop offset="0" stop-color="#fdf1ec"/><stop offset=".6" stop-color="#f0d2c7"/><stop offset="1" stop-color="#d4a99c"/>
    </radialGradient>
    <radialGradient id="g-liver" cx=".38" cy=".3" r=".8">
      <stop offset="0" stop-color="#c98262"/><stop offset=".55" stop-color="#94503a"/><stop offset="1" stop-color="#5e2d1f"/>
    </radialGradient>
    <radialGradient id="g-ventricle" cx=".35" cy=".3" r=".75">
      <stop offset="0" stop-color="#e46a5d"/><stop offset=".55" stop-color="#b3322a"/><stop offset="1" stop-color="#6e1712"/>
    </radialGradient>
    <radialGradient id="g-atrium" cx=".4" cy=".35" r=".7">
      <stop offset="0" stop-color="#f4aca1"/><stop offset=".6" stop-color="#d4685c"/><stop offset="1" stop-color="#a83f36"/>
    </radialGradient>
    <radialGradient id="g-bulbus" cx=".4" cy=".35" r=".7">
      <stop offset="0" stop-color="#fff3ee"/><stop offset=".6" stop-color="#f0c3b8"/><stop offset="1" stop-color="#cf8f84"/>
    </radialGradient>
    <radialGradient id="g-bladder" cx=".38" cy=".3" r=".78">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#eef2f6"/>
      <stop offset=".85" stop-color="#c9d3de"/><stop offset="1" stop-color="#9eabba"/>
    </radialGradient>
    <radialGradient id="g-gutbulb" cx=".4" cy=".35" r=".75">
      <stop offset="0" stop-color="#f3cba6"/><stop offset=".6" stop-color="#d6a174"/><stop offset="1" stop-color="#a87048"/>
    </radialGradient>
    <linearGradient id="g-bone" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fdfaf2"/><stop offset=".5" stop-color="#efe6d2"/><stop offset="1" stop-color="#c9ba98"/>
    </linearGradient>`;

  // 脊椎：一節一節的椎骨（中間細、兩頭寬），上方有神經棘，尾巴段下方有血管棘
  const SPINE_LINE = (() => {
    const pts = [];
    for (let x = 224; x <= 736; x += 16) pts.push(`${x} ${r1(spineY(x))}`);
    return 'M' + pts.join(' L');
  })();
  function vertebrae() {
    let s = `<path d="${SPINE_LINE}" transform="translate(0 -6)" fill="none" stroke="#e8cfc4" stroke-width="2.2" stroke-linecap="round"/>`;
    for (let x = 226; x <= 736; x += 12) {
      const y = spineY(x);
      const ang = Math.atan(0.00012 * (x - 205)) * 180 / Math.PI;
      const half = (bot(x) - top(x)) / 2;
      const len = Math.min(16, half * 0.5);
      s += `<g transform="translate(${x} ${r1(y)}) rotate(${r1(ang)})">
        <path d="M-1.6 -4 L1.6 -4 L${r1(len * 0.75)} ${r1(-len)} Z" fill="#dccfb1"/>
        ${x > 500 ? `<path d="M-1.6 4 L1.6 4 L${r1(len * 0.75)} ${r1(len)} Z" fill="#dccfb1"/>` : ''}
        <path d="M-5.6 -4.6 Q0 -2.4 5.6 -4.6 L5.6 4.6 Q0 2.4 -5.6 4.6 Z" fill="url(#g-bone)" stroke="#a39373" stroke-width=".7"/>
      </g>`;
    }
    return s;
  }

  // 鰓：四條鰓弓，每條上面有一排細細的紅色鰓絲
  function gills() {
    let arches = '', fil = '';
    [174, 184, 194, 204].forEach(x0 => {
      const P0 = [x0, 200], C = [x0 - 15, 224], P2 = [x0 - 1, 248];
      arches += `<path d="M${P0.join(' ')} Q${C.join(' ')} ${P2.join(' ')}"/>`;
      for (let t = 0.04; t <= 0.97; t += 0.04) {
        const x = (1 - t) ** 2 * P0[0] + 2 * (1 - t) * t * C[0] + t * t * P2[0];
        const y = (1 - t) ** 2 * P0[1] + 2 * (1 - t) * t * C[1] + t * t * P2[1];
        const tx = 2 * (1 - t) * (C[0] - P0[0]) + 2 * t * (P2[0] - C[0]);
        const ty = 2 * (1 - t) * (C[1] - P0[1]) + 2 * t * (P2[1] - C[1]);
        const L = Math.hypot(tx, ty);
        let nx = ty / L, ny = -tx / L;
        if (nx < 0) { nx = -nx; ny = -ny; }
        const len = 7 * Math.sin(Math.PI * t) + 3;
        fil += `M${r1(x)} ${r1(y)} l${r1(nx * len)} ${r1(ny * len)} `;
      }
    });
    return `
      <path d="${fil}" fill="none" stroke="#c4453c" stroke-width="1.5" stroke-linecap="round"/>
      <path d="${fil}" fill="none" stroke="#e8857a" stroke-width=".6" stroke-linecap="round" transform="translate(.4 -.4)"/>
      <g fill="none" stroke="#f1d9d0" stroke-width="2.4" stroke-linecap="round">${arches}</g>`;
  }

  const GUT = 'M266 242 C290 238 324 245 352 246 C384 246 404 238 410 250 C416 262 380 258 360 254 C344 251 338 260 360 263 C392 266 440 257 470 257 C482 257 490 258 496 258';

  // 腦的側面輪廓：前面是嗅球和前腦，中間最大的圓頂是視葉，後面隆起的是小腦，最後接到脊髓；下面是兩個下葉
  const BRAIN_PTS = [[141, 186], [143, 180], [148, 177], [152, 179], [156, 174], [162, 174], [166, 171], [171, 165], [178, 161], [187, 162], [193, 167], [196, 170], [200, 165], [206, 163], [211, 166], [214, 172], [220, 178], [228, 182], [228, 189], [218, 191], [210, 193], [204, 197], [196, 201], [186, 202], [176, 199], [170, 194], [162, 191], [154, 190], [147, 190]];
  const TOP_BRAIN = `${BRAIN_PTS[0].join(' ')}${smooth(BRAIN_PTS, true)} Z`;
  // 心臟的整體輪廓：左邊動脈球、中間下方心室、右上心房
  const HEART_PTS = [[198, 245], [201, 240], [208, 238], [216, 239], [224, 236], [234, 235], [245, 236], [252, 240], [254, 246], [249, 252], [244, 256], [238, 262], [231, 268], [224, 268], [219, 262], [214, 255], [208, 251], [201, 250]];
  const HEART_OUTLINE = `${HEART_PTS[0].join(' ')}${smooth(HEART_PTS, true)} Z`;

  // 魚鰾：前室是橢圓形，後室細長、往尾巴漸細，中間一道縮起來的窄頸相連
  const BLADDER_PTS = [[288, 221], [294, 208], [310, 203], [328, 204], [343, 210], [350, 216], [357, 213], [374, 207], [398, 205], [426, 207], [452, 213], [471, 222], [480, 231], [470, 238], [446, 242], [418, 245], [390, 245], [368, 242], [357, 235], [350, 229], [343, 234], [328, 239], [310, 240], [295, 234]];
  const BLADDER_OUTLINE = `${BLADDER_PTS[0].join(' ')}${smooth(BLADDER_PTS, true)} Z`;

  const LIVER_D = 'M252 252 C254 240 270 236 290 240 C306 243 320 246 332 252 C340 257 338 266 326 268 C316 270 306 268 298 264 C292 270 284 272 274 271 C259 271 251 263 252 252 Z';

  const SHAPES = {
    eye: `
      <circle cx="116" cy="194" r="21" fill="url(#g-iris)" stroke="#3b3d38" stroke-width="1.6"/>
      <circle cx="117" cy="195" r="12.5" fill="#23272d"/>
      <circle cx="111.5" cy="189" r="4.6" fill="#fff"/>
      <circle cx="122" cy="200.5" r="2" fill="#fff"/>`,
    brain: `
      <path d="M${TOP_BRAIN}" fill="url(#g-brain)" stroke="#b08478" stroke-width=".9"/>
      <path d="M151 179 C152 183 151 187 150 190 M164 173 C166 180 167 186 168 192 M195 169 C196 175 197 180 199 185 M170 193 C180 191 192 191 203 196" fill="none" stroke="#b08478" stroke-opacity=".6" stroke-width=".9" stroke-linecap="round"/>
      <path d="M168 168 C174 164 182 163 188 165 M200 167 C203 165 207 165 210 167" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/>`,
    liver: `
      <path d="${LIVER_D}" fill="url(#g-liver)" stroke="#4d2418" stroke-width=".8"/>
      <path d="M288 241 C290 250 294 258 298 264" fill="none" stroke="#4d2418" stroke-opacity=".5" stroke-width=".9"/>
      <path d="M262 246 C270 241 282 241 290 243" fill="none" stroke="#e7a98c" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round"/>`,
    gill: gills(),
    heart: `
      <path d="M204 244 C198 241 192 239 186 234" fill="none" stroke="#c9665c" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M${HEART_OUTLINE}" fill="url(#g-ventricle)" stroke="#6e1712" stroke-width=".9"/>
      <path d="M232 237 C240 234 250 236 253 242 C254 248 248 252 240 251 C234 250 230 244 232 237 Z" fill="url(#g-atrium)" opacity=".9"/>
      <path d="M199 245 C200 240 207 238 213 240 C216 243 215 249 210 251 C204 252 199 249 199 245 Z" fill="url(#g-bulbus)" opacity=".95"/>
      <path d="M216 241 C215 246 214 250 211 252 M231 238 C230 244 233 249 240 252" fill="none" stroke="#6e1712" stroke-opacity=".5" stroke-width=".8"/>
      <path d="M220 246 C224 242 230 241 234 244" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/>`,
    bladder: `
      <path d="M${BLADDER_OUTLINE}" fill="url(#g-bladder)" stroke="#8d9aab" stroke-width=".9"/>
      <path d="M349 213 C352 218 352 224 349 231" fill="none" stroke="#8d9aab" stroke-opacity=".7" stroke-width=".9"/>
      <path d="M298 212 C306 206 320 205 332 208" fill="none" stroke="#fff" stroke-opacity=".95" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M368 212 C390 207 420 208 446 214" fill="none" stroke="#fff" stroke-opacity=".95" stroke-width="3.2" stroke-linecap="round"/>`,
    gut: `
      <path d="${GUT}" fill="none" stroke="#8c5f40" stroke-width="12.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${GUT}" fill="none" stroke="#d6a174" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${GUT}" fill="none" stroke="#b98258" stroke-width="2.6" stroke-linecap="round" opacity=".55" transform="translate(0 2.8)"/>
      <path d="${GUT}" fill="none" stroke="#f6d8b8" stroke-width="2.4" stroke-linecap="round" opacity=".85" transform="translate(0 -2.6)"/>
      <path d="M256 241 C258 231 282 231 312 237 C324 240 324 251 312 253 C288 257 258 253 256 241 Z" fill="url(#g-gutbulb)" stroke="#8c5f40" stroke-width=".8"/>
      <ellipse cx="282" cy="236.5" rx="14" ry="2.6" fill="#fbe3cb" opacity=".8"/>`,
    spine: `<g class="vertebrae">${vertebrae()}</g>`
  };

  // 點擊範圍：比器官本身大一點，比較好點
  const HITS = {
    eye: '<circle cx="116" cy="194" r="24"/>',
    brain: '<path d="M140 160 H226 V198 H140 Z"/>',
    liver: '<path d="M248 236 H340 V273 H248 Z"/>',
    gill: '<path d="M158 196 H218 V252 H158 Z"/>',
    heart: '<circle cx="224" cy="250" r="22"/>',
    bladder: '<path d="M284 200 H484 V248 H284 Z"/>',
    gut: `<path d="${GUT}" fill="none" stroke-width="18"/><path d="M252 228 H326 V258 H252 Z"/>`,
    spine: `<path d="${SPINE_LINE}" fill="none" stroke-width="18"/>`
  };

  // 畫的先後順序（後畫的在上面）：肝臟蓋住腸道前端，心臟在肝臟前面
  const DRAW_ORDER = ['spine', 'bladder', 'gut', 'liver', 'heart', 'gill', 'brain', 'eye'];
  const organsSvg = DRAW_ORDER.map(id => ORGANS.find(o => o.id === id)).map(o => `
    <g class="fg-organ" data-id="${o.id}">
      <g class="fg-shape">${SHAPES[o.id]}</g>
      <g class="fg-hit">${HITS[o.id]}</g>
    </g>`).join('');

  /* ============ 魚的外觀（封面和遊戲共用；p 是 id 的前綴，避免重複） ============ */
  function fishDefs(p) {
    return `
          <linearGradient id="${p}-skin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#6f6a4e"/>
            <stop offset=".2" stop-color="#928c6c"/>
            <stop offset=".42" stop-color="#bdbaa8"/>
            <stop offset=".72" stop-color="#efede7"/>
            <stop offset="1" stop-color="#e2dfd6"/>
          </linearGradient>
          <clipPath id="${p}-clip-body"><path d="${BODY}"/></clipPath>
          <clipPath id="${p}-clip-tail"><path d="${TAIL}"/></clipPath>
          <clipPath id="${p}-clip-dorsal"><path d="${DORSAL}"/></clipPath>
          <clipPath id="${p}-clip-anal"><path d="${ANAL}"/></clipPath>`;
  }
  // cutaway：遊戲用，打開腹腔；封面不打開，改畫上眼睛
  function fishBody(p, cutaway) {
    return `
        <g class="fg-fish">
          <path class="fg-fin" d="${TAIL}"/>
          <g class="fg-stripe fg-stripe-fin" clip-path="url(#${p}-clip-tail)">${tailStripes()}</g>
          <g class="fg-rays">${tailRays}</g>
          <path class="fg-fin" d="${DORSAL}"/>
          <g class="fg-finband" clip-path="url(#${p}-clip-dorsal)">${dorsalStripes}</g>
          <path class="fg-fin" d="${ANAL}"/>
          <g class="fg-finband" clip-path="url(#${p}-clip-anal)">${analStripes}</g>
          <path class="fg-fin" d="${PELVIC}"/>
          <path d="${BODY}" fill="url(#${p}-skin)"/>
          <g class="fg-stripe" clip-path="url(#${p}-clip-body)">${bodyStripes()}</g>
          <path class="fg-outline" d="M${TOP_PTS[0].join(' ')}${smooth(TOP_PTS)} M${BOT_PTS[0].join(' ')}${smooth(BOT_PTS)}"/>
          <ellipse class="fg-cheek" cx="200" cy="214" rx="30" ry="36" clip-path="url(#${p}-clip-body)"/>
          <path class="fg-gloss" d="M176 196 C188 188 206 192 214 206 C206 200 190 198 176 202 Z"/>
          <path class="fg-detail" d="M190 158 C218 176 232 214 211 263"/>
          <path class="fg-detail" d="M60 203 L73 205 M62 206 C70 214 80 222 92 226"/>
          ${cutaway ? `<path class="fg-window" d="${WINDOW}"/><g class="fg-ribs">${ribs()}</g>` : `
          <circle cx="116" cy="194" r="21" fill="#ece2c6" stroke="#3b3d38" stroke-width="1.6"/>
          <circle cx="117" cy="195" r="12.5" fill="#23272d"/>
          <circle cx="111.5" cy="189" r="4.6" fill="#fff"/>
          <circle cx="122" cy="200.5" r="2" fill="#fff"/>`}
          <path class="fg-fin fg-pectoral" d="${PECTORAL}"/>
        </g>`;
  }

  // 封面的魚
  if (heroFish) {
    heroFish.innerHTML = `
      <svg viewBox="40 44 850 300" role="img" aria-label="斑馬魚">
        <defs>${fishDefs('hero')}</defs>
        ${fishBody('hero', false)}
      </svg>`;
  }
  // 共用的器官漸層
  if (!document.querySelector('.svg-defs')) {
    document.body.insertAdjacentHTML('afterbegin',
      `<svg class="svg-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>${ORGAN_DEFS}</defs></svg>`);
  }

  /* ============ 分頁：器官配對／螢光偵探 ============ */
  const tabs = [...document.querySelectorAll('.game-tabs [role="tab"]')];
  tabs.forEach(tab => tab.addEventListener('click', () => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
  }));

  /* ============ 遊戲二：螢光偵探 ============
     藍光下只有一個地方發光，猜是哪裡；開燈後對照正常的斑馬魚。
     題目都是研究室真的在用的螢光斑馬魚：心臟、腦和神經、肝臟、眼睛水晶體、血管 */
  function vessels(aorta, vein, width) {
    let d1 = '', d2 = '', d3 = '';
    const a = [], v = [];
    for (let x = 236; x <= 716; x += 12) {
      a.push(`${x} ${r1(spineY(x) + 9)}`);
      v.push(`${x} ${r1(spineY(x) + 14)}`);
    }
    d1 = 'M' + a.join(' L');
    d2 = 'M' + v.join(' L');
    // 體節之間的小血管，一節一節往上，看起來像梯子
    for (let x = 242; x <= 704; x += 13) {
      const y0 = spineY(x) + 8;
      const y1 = top(x + 4) + 9;
      d3 += `M${x} ${r1(y0)} L${x + 4} ${r1(y1)} `;
    }
    return `
      <path d="${d2}" fill="none" stroke="${vein}" stroke-width="${width}" stroke-linecap="round"/>
      <path d="${d1}" fill="none" stroke="${aorta}" stroke-width="${width + 0.6}" stroke-linecap="round"/>
      <path d="${d3}" fill="none" stroke="${aorta}" stroke-width="${width * 0.7}" stroke-linecap="round"/>`;
  }

  const GLOW_ROUNDS = [
    {
      id: 'heart', name: '心臟',
      glow: `<path d="M${HEART_OUTLINE}"/>`,
      say: '科學家把水母會發光的基因，接在只有心臟才會打開的「開關」後面，所以只有心臟會亮。這樣不用解剖，就能在顯微鏡下看到小魚的心臟一下一下地跳。'
    },
    {
      id: 'brain', name: '腦',
      glow: `<path d="M${TOP_BRAIN}"/><path d="${SPINE_LINE}" transform="translate(0 -6)" fill="none" stroke-width="3" opacity=".55"/>`,
      say: '這隻魚的腦和神經會發光，連沿著背後的脊髓也亮起來。科學家用它來看神經細胞長在哪裡、怎麼連在一起。'
    },
    {
      id: 'liver', name: '肝臟',
      glow: `<path d="${LIVER_D}"/>`,
      say: '這隻魚的肝臟會發光。肝臟長大、受傷或生病時，發光的範圍會跟著改變，科學家一看就知道肝臟發生了什麼事。'
    },
    {
      id: 'eye', name: '眼睛',
      glow: '<circle cx="116" cy="194" r="9.5"/>',
      say: '亮的是眼睛裡的水晶體。科學家常拿它當記號：只要看眼睛有沒有亮，就知道這隻魚身上有沒有帶著發光的基因。'
    },
    {
      id: 'vessel', name: '血管',
      glow: vessels('#a8ffbd', '#a8ffbd', 2.4),
      say: '這隻魚全身的血管都會發光，背上一節一節的小血管像一排梯子。科學家用它觀察血管怎麼長出來，也用來測試藥物會不會影響血管。'
    }
  ];
  const GLOW_CHOICES = ['心臟', '腦', '肝臟', '眼睛', '血管', '腸道', '鰓', '魚鰾'];

  function initGlow() {
    const lightShape = id => id === 'vessel' ? vessels('#c0453c', '#6f2a3a', 2.2) : SHAPES[id];
    glowRoot.innerHTML = `
      <p class="gl-hint">在藍光下，斑馬魚身上只有一個地方會發光。猜猜看是哪裡？</p>
      <div class="gl-figure">
        <svg class="gl-svg" viewBox="40 40 850 320" role="img" aria-label="藍光下的斑馬魚">
          <defs>
            ${fishDefs('gl')}
            <filter id="gl-blur" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="4" result="b"/>
              <feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
          </defs>
          <g class="gl-light">
            ${fishBody('gl', true)}
            <g class="gl-light-organ"></g>
          </g>
          <g class="gl-dark">
            <rect x="0" y="0" width="${W}" height="400" fill="#0b1411"/>
            <g class="gl-ghost">
              <path d="${TAIL}"/><path d="${DORSAL}"/><path d="${ANAL}"/><path d="${PELVIC}"/>
              <path d="${BODY}" stroke="none"/>
              <path d="M${TOP_PTS[0].join(' ')}${smooth(TOP_PTS)} M${BOT_PTS[0].join(' ')}${smooth(BOT_PTS)}" fill="none"/>
              <path d="${PECTORAL}"/>
              <circle cx="116" cy="194" r="21" fill="none"/>
            </g>
            <g class="gl-glow" fill="#a8ffbd" stroke="#a8ffbd" filter="url(#gl-blur)"></g>
          </g>
        </svg>
      </div>
      <p class="gl-progress" aria-live="polite"></p>
      <div class="gl-options"></div>
      <div class="gl-feedback" aria-live="polite"></div>
      <div class="gl-actions">
        <button type="button" class="btn btn-quiet" data-gl="toggle" hidden></button>
        <button type="button" class="btn" data-gl="next" hidden>下一題</button>
      </div>`;

    const svg = glowRoot.querySelector('.gl-svg');
    const glowG = svg.querySelector('.gl-glow');
    const lightG = svg.querySelector('.gl-light-organ');
    const progress = glowRoot.querySelector('.gl-progress');
    const optionsEl = glowRoot.querySelector('.gl-options');
    const feedback = glowRoot.querySelector('.gl-feedback');
    const toggleBtn = glowRoot.querySelector('[data-gl="toggle"]');
    const nextBtn = glowRoot.querySelector('[data-gl="next"]');
    let order = [], step = 0, right = 0, answered = false, light = false;

    function setLight(on) {
      light = on;
      svg.classList.toggle('is-light', on);
      toggleBtn.textContent = on ? '關燈看螢光' : '開燈看看';
    }

    function start() {
      order = shuffle([...GLOW_ROUNDS]);
      step = 0;
      right = 0;
      show();
    }

    function show() {
      const q = order[step];
      answered = false;
      setLight(false);
      glowG.innerHTML = q.glow;
      lightG.innerHTML = lightShape(q.id);
      progress.textContent = `第 ${step + 1} / ${order.length} 題`;
      const others = shuffle(GLOW_CHOICES.filter(n => n !== q.name)).slice(0, 3);
      const opts = shuffle([q.name, ...others]);
      optionsEl.innerHTML = opts.map(n => `<button type="button" class="fg-card gl-option" data-name="${n}">${n}</button>`).join('');
      feedback.innerHTML = '';
      toggleBtn.hidden = true;
      nextBtn.hidden = true;
    }

    function answer(name) {
      if (answered) return;
      answered = true;
      const q = order[step];
      const ok = name === q.name;
      if (ok) right++;
      optionsEl.querySelectorAll('.gl-option').forEach(b => {
        b.disabled = true;
        if (b.dataset.name === q.name) b.classList.add('is-right');
        else if (b.dataset.name === name) b.classList.add('is-wrong');
      });
      feedback.innerHTML = `<p class="gl-result">${ok ? '答對了！' : `是${q.name}喔。`}</p><p>${q.say}</p>`;
      setLight(true);
      toggleBtn.hidden = false;
      nextBtn.hidden = false;
      nextBtn.textContent = step === order.length - 1 ? '看結果' : '下一題';
    }

    function finish() {
      setLight(false);
      glowG.innerHTML = GLOW_ROUNDS.map(r => r.glow).join('');
      lightG.innerHTML = '';
      progress.textContent = '';
      optionsEl.innerHTML = '';
      feedback.innerHTML = `<p class="gl-result">答對 ${right} / ${order.length}</p><p>這些會發光的斑馬魚，都是研究室裡真的在用的。</p>`;
      toggleBtn.hidden = true;
      nextBtn.hidden = false;
      nextBtn.textContent = '再玩一次';
      step = order.length;
    }

    optionsEl.addEventListener('click', e => {
      const b = e.target.closest('.gl-option');
      if (b) answer(b.dataset.name);
    });
    toggleBtn.addEventListener('click', () => setLight(!light));
    nextBtn.addEventListener('click', () => {
      if (step >= order.length) { start(); return; }
      step++;
      if (step >= order.length) finish();
      else show();
    });

    start();
  }


  /* ============ 遊戲三：溪流守護隊 ============
     內容照關卡三和企劃書：塑膠垃圾、生活廢水、假賀爾蒙。
     點河邊的污染來源，選出對的做法，河水就會一步步變乾淨 */
  const RIVER_ITEMS = [
    {
      id: 'plastic', name: '塑膠垃圾',
      clue: '塑膠瓶和塑膠袋丟進河裡不會消失，而是慢慢碎成很小的「微塑膠」，小魚可能把它當成食物吃下肚。研究人員會觀察吃到微塑膠的斑馬魚，看牠們的活動和身體有沒有改變。',
      choices: [
        { t: '做好垃圾分類和回收，不亂丟', ok: true },
        { t: '丟進河裡，水會把它沖走', why: '河水只會把垃圾帶到別的地方，最後流進大海。' },
        { t: '埋在河邊的土裡', why: '塑膠埋在土裡也不會分解，下雨時還可能被沖回河裡。' }
      ]
    },
    {
      id: 'waste', name: '生活廢水',
      clue: '我們洗碗、洗衣服的水裡有清潔劑和油，沒處理就流進河裡，會讓河水變髒。科學家會把斑馬魚胚胎養在不同的水裡，比較牠們長得好不好。',
      choices: [
        { t: '清潔劑適量就好，不倒太多', ok: true },
        { t: '清潔劑倒越多，洗得越乾淨', why: '多出來的清潔劑沒有用，最後都流進河裡。' },
        { t: '炸過東西的油直接倒進水槽', why: '廢油會讓水管堵住，也會汙染河水，應該裝起來回收。' }
      ]
    },
    {
      id: 'hormone', name: '假賀爾蒙',
      clue: '有些藥物、清潔用品和塑膠裡的物質進到水裡後，會假裝成身體裡的賀爾蒙，影響魚的發育，所以叫「假賀爾蒙」。科學家觀察斑馬魚胚胎的發育和存活，就能知道這些水會不會傷害生物。',
      choices: [
        { t: '沒吃完的藥拿回藥局回收', ok: true },
        { t: '用不到的藥丟進馬桶沖掉', why: '沖進馬桶的藥，最後還是會流進河裡。' },
        { t: '把藥倒在河邊的草地上', why: '下雨的時候，藥會被沖進河裡。' }
      ]
    }
  ];

  function initRiver() {
    // 污染來源的圖：都是自己畫的簡單造型
    const ITEM_ART = {
      plastic: `
        <g transform="translate(468 204) rotate(-12)">
          <rect x="-24" y="-8" width="48" height="16" rx="6" fill="#d9eef0" stroke="#6f8f95" stroke-width="1.2"/>
          <rect x="24" y="-4" width="7" height="8" rx="1.5" fill="#4a7fb0"/>
          <rect x="-14" y="-6" width="18" height="12" fill="#f2f2ea" opacity=".9"/>
        </g>
        <path d="M512 214 C522 204 540 206 544 216 C548 228 536 236 526 232 C516 236 506 226 512 214 Z" fill="#fbfbf7" stroke="#a9b1b0" stroke-width="1" opacity=".85"/>
        <g fill="#d9534f" opacity=".8"><rect x="470" y="246" width="3" height="3"/><rect x="492" y="258" width="2.5" height="2.5" fill="#4a7fb0"/><rect x="506" y="243" width="2.5" height="2.5" fill="#e3b341"/><rect x="520" y="262" width="3" height="3"/></g>`,
      waste: `
        <path d="M226 205 C214 214 212 232 226 244 C240 256 270 254 284 244 C298 232 292 214 276 208 C262 202 238 198 226 205 Z" fill="#7d6440" opacity=".5"/>
        <g fill="#fff" opacity=".85"><circle cx="236" cy="206" r="4"/><circle cx="246" cy="203" r="3"/><circle cx="258" cy="206" r="4.5"/><circle cx="270" cy="204" r="3"/></g>`,
      hormone: `
        <g transform="translate(700 138) rotate(70)">
          <rect x="-12" y="-16" width="24" height="32" rx="3" fill="#e39b4f" stroke="#8a5a2c" stroke-width="1"/>
          <rect x="-13" y="-21" width="26" height="7" rx="2" fill="#f4f1ea" stroke="#8a5a2c" stroke-width="1"/>
          <rect x="-9" y="-6" width="18" height="12" fill="#fbf6ea"/>
        </g>
        <g transform="translate(662 222) rotate(-20)"><rect x="-9" y="-4" width="18" height="8" rx="4" fill="#fbfbf7" stroke="#8a5a2c" stroke-width=".8"/><path d="M0 -4 H5 A4 4 0 0 1 5 4 H0 Z" fill="#d9534f"/></g>
        <g transform="translate(690 236) rotate(25)"><rect x="-9" y="-4" width="18" height="8" rx="4" fill="#fbfbf7" stroke="#8a5a2c" stroke-width=".8"/><path d="M0 -4 H5 A4 4 0 0 1 5 4 H0 Z" fill="#4a7fb0"/></g>`
    };
    const RING = { plastic: [496, 220, 46], waste: [254, 226, 42], hormone: [684, 196, 52] };

    const itemsSvg = RIVER_ITEMS.map(it => {
      const [cx, cy, r] = RING[it.id];
      return `
        <g class="rv-item" data-id="${it.id}" tabindex="0" role="button" aria-label="${it.name}">
          <circle class="rv-hit" cx="${cx}" cy="${cy}" r="${r}"/>
          <circle class="rv-ring" cx="${cx}" cy="${cy}" r="${r - 6}"/>
          ${ITEM_ART[it.id]}
        </g>`;
    }).join('');

    // 河裡的斑馬魚：沿用網站上畫好的斑馬魚，縮小放進河裡
    const fishUse = (x, y, k, flip, delay) => `
      <g class="rv-swimmer" style="animation-delay:${delay}s">
        <use href="#rv-fish" transform="translate(${x} ${y}) scale(${flip ? -k : k} ${k})"/>
      </g>`;

    riverRoot.innerHTML = `
      <p class="rv-hint">河邊有三個污染來源。點點看，幫斑馬魚把河水變乾淨。</p>
      <div class="rv-figure">
        <svg class="rv-svg" viewBox="0 40 900 320" data-level="0" role="img" aria-label="有斑馬魚的河流，河邊有污染來源">
          <defs>
            ${fishDefs('rv')}
            <g id="rv-fish">${fishBody('rv', false)}</g>
          </defs>
          <rect x="0" y="0" width="900" height="400" fill="#efe9dc"/>
          <path d="M0 132 C150 104 300 124 450 108 C600 92 750 118 900 102 L900 210 L0 210 Z" fill="#e2d8c3"/>
          <path class="rv-water" d="M0 206 Q225 199 450 206 T900 206 L900 400 L0 400 Z"/>
          <path d="M0 334 C200 324 400 344 600 332 C750 324 850 336 900 330 L900 400 L0 400 Z" fill="#b9a77f" opacity=".75"/>
          <g fill="#a2916a" opacity=".7"><ellipse cx="120" cy="342" rx="9" ry="4"/><ellipse cx="380" cy="348" rx="7" ry="3"/><ellipse cx="560" cy="338" rx="10" ry="4"/><ellipse cx="800" cy="344" rx="8" ry="3"/></g>
          <!-- 左岸、房子、排水管 -->
          <path d="M0 150 L210 150 C245 150 262 172 282 214 L0 214 Z" fill="#c8b48a"/>
          <path d="M0 150 L210 150 C245 150 262 172 282 214" fill="none" stroke="#8fa06a" stroke-width="4"/>
          <rect x="50" y="94" width="110" height="56" fill="#efe6d2" stroke="#6b6355" stroke-width="1.2"/>
          <path d="M40 96 L105 60 L170 96 Z" fill="#a5654b"/>
          <rect x="68" y="108" width="24" height="20" fill="#cfe0ea" stroke="#6b6355" stroke-width="1"/>
          <rect x="120" y="116" width="22" height="34" fill="#8a6a4c"/>
          <path d="M160 136 H222 Q232 136 234 150 L238 198" fill="none" stroke="#8f8a80" stroke-width="9" stroke-linecap="round"/>
          <!-- 右岸 -->
          <path d="M900 140 L702 140 C670 140 652 166 638 214 L900 214 Z" fill="#c8b48a"/>
          <path d="M900 140 L702 140 C670 140 652 166 638 214" fill="none" stroke="#8fa06a" stroke-width="4"/>
          <g fill="#8fa06a"><circle cx="820" cy="126" r="16"/><circle cx="842" cy="120" r="20"/><circle cx="864" cy="128" r="15"/></g>
          <!-- 斑馬魚 -->
          ${fishUse(330, 262, 0.11, false, 0)}
          ${fishUse(700, 290, 0.1, true, 0.8)}
          ${fishUse(110, 278, 0.09, false, 1.6)}
          <!-- 污染來源 -->
          ${itemsSvg}
        </svg>
      </div>
      <p class="rv-progress" aria-live="polite"></p>
      <div class="rv-card" aria-live="polite" hidden></div>
      <div class="rv-end" aria-live="polite" hidden></div>`;

    const svg = riverRoot.querySelector('.rv-svg');
    const card = riverRoot.querySelector('.rv-card');
    const end = riverRoot.querySelector('.rv-end');
    const progress = riverRoot.querySelector('.rv-progress');
    let fixed = new Set();
    let current = null;

    function update() {
      svg.dataset.level = fixed.size;
      svg.classList.toggle('is-clean', fixed.size === RIVER_ITEMS.length);
      progress.textContent = `已經解決 ${fixed.size} / ${RIVER_ITEMS.length} 個污染`;
      svg.querySelectorAll('.rv-item').forEach(g => g.classList.toggle('is-fixed', fixed.has(g.dataset.id)));
    }

    function open(id) {
      if (fixed.has(id)) return;
      current = RIVER_ITEMS.find(x => x.id === id);
      const opts = shuffle(current.choices.map((c, i) => ({ ...c, i })));
      card.hidden = false;
      card.innerHTML = `
        <h4>${current.name}</h4>
        <p>${current.clue}</p>
        <p class="rv-q">我們可以怎麼做？</p>
        <div class="rv-choices">${opts.map(c => `<button type="button" class="fg-card rv-choice" data-i="${c.i}">${c.t}</button>`).join('')}</div>
        <div class="rv-feedback"></div>`;
      const r = card.getBoundingClientRect();
      if (r.top > window.innerHeight - 120) {
        window.scrollBy({ top: r.top - window.innerHeight + 260, behavior: 'smooth' });
      }
    }

    function choose(i, btn) {
      const c = current.choices[i];
      const fb = card.querySelector('.rv-feedback');
      if (c.ok) {
        card.querySelectorAll('.rv-choice').forEach(b => { b.disabled = true; });
        btn.classList.add('is-right');
        fixed.add(current.id);
        update();
        if (fixed.size === RIVER_ITEMS.length) {
          fb.innerHTML = '<p>答對了！</p>';
          setTimeout(finish, 900);
        } else {
          fb.innerHTML = '<p>答對了！河水乾淨了一點。再找找看還有哪裡有污染。</p>';
        }
      } else {
        btn.classList.add('is-wrong');
        btn.disabled = true;
        fb.innerHTML = `<p>${c.why} 再想想看。</p>`;
      }
    }

    function finish() {
      card.hidden = true;
      end.hidden = false;
      end.innerHTML = `
        <p class="gl-result">河水變乾淨了，斑馬魚也恢復了活力！</p>
        <p>科學家就是用斑馬魚來檢查，河水裡的污染會不會傷害生物。保護河川，也是在保護生活在裡面的小魚。</p>
        <button type="button" class="btn" data-rv="again">再玩一次</button>`;
    }

    function reset() {
      fixed = new Set();
      current = null;
      card.hidden = true;
      end.hidden = true;
      update();
    }

    svg.addEventListener('click', e => {
      const g = e.target.closest('.rv-item');
      if (g) open(g.dataset.id);
    });
    svg.addEventListener('keydown', e => {
      const g = e.target.closest('.rv-item');
      if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(g.dataset.id); }
    });
    card.addEventListener('click', e => {
      const b = e.target.closest('.rv-choice');
      if (b && !b.disabled) choose(Number(b.dataset.i), b);
    });
    end.addEventListener('click', e => {
      if (e.target.closest('[data-rv="again"]')) reset();
    });

    update();
  }

  if (!root) {
    if (glowRoot) initGlow();
    if (riverRoot) initRiver();
    return;
  }

  /* ============ 名牌空格 ============
     手機上整張圖會縮小，所以空格和字要放大，才看得清楚、點得到 */
  const compactMQ = window.matchMedia('(max-width: 640px)');
  const SLOT_X_COMPACT = { eye: 85, brain: 225, gill: 100, liver: 370, gut: 505 };
  function slotsSvg(compact) {
    const w = compact ? 130 : 104, h = compact ? 66 : 40;
    return ORGANS.map((o, i) => {
      const sx = compact && SLOT_X_COMPACT[o.id] ? SLOT_X_COMPACT[o.id] : o.slot[0];
      const sy = o.slot[1] + (compact ? (o.side === 'top' ? -4 : 2) : 0);
      const [ax, ay] = o.anchor;
      const edge = o.side === 'top' ? sy + h / 2 : sy - h / 2;
      return `
      <g class="fg-slot" data-index="${i}" tabindex="0" role="button" aria-label="第 ${i + 1} 個空格">
        <line x1="${sx}" y1="${edge}" x2="${ax}" y2="${ay}"/>
        <circle class="fg-dot" cx="${ax}" cy="${ay}" r="2.6"/>
        <rect x="${sx - w / 2}" y="${sy - h / 2}" width="${w}" height="${h}" rx="4"/>
        <text x="${sx}" y="${sy + (compact ? 13 : 8)}"></text>
      </g>`;
    }).join('');
  }

  root.innerHTML = `
    <p class="fg-hint" id="fg-hint"></p>
    <div class="fg-figure">
      <svg class="fg-svg" viewBox="0 0 ${W} 400" role="img" aria-labelledby="fg-svg-title">
        <title id="fg-svg-title">斑馬魚側面解剖示意圖，旁邊有 8 個器官名稱空格</title>
        <defs>${fishDefs('fg')}</defs>
        ${fishBody('fg', true)}

        <g class="fg-ghosts"></g>
        <g class="fg-organs">${organsSvg}</g>
        <g class="fg-slots">${slotsSvg(compactMQ.matches)}</g>
      </svg>
    </div>
    <div class="fg-tray" aria-label="器官名牌"></div>
    <div class="fg-actions">
      <button type="button" class="btn" data-act="check">對答案</button>
      <button type="button" class="btn btn-quiet" data-act="reset">重來</button>
    </div>
    <div class="fg-result" aria-live="polite"></div>
    <div class="fg-panel" aria-live="polite" hidden></div>`;

  /* ============ 狀態 ============ */
  const svg = root.querySelector('.fg-svg');
  const hint = root.querySelector('#fg-hint');
  const tray = root.querySelector('.fg-tray');
  const resultEl = root.querySelector('.fg-result');
  const panelEl = root.querySelector('.fg-panel');
  const ghostsEl = svg.querySelector('.fg-ghosts');
  const organsEl = svg.querySelector('.fg-organs');
  let slotEls = [...svg.querySelectorAll('.fg-slot')];
  const slotsEl = svg.querySelector('.fg-slots');
  root.classList.toggle('is-compact', compactMQ.matches);
  compactMQ.addEventListener('change', () => {
    root.classList.toggle('is-compact', compactMQ.matches);
    slotsEl.innerHTML = slotsSvg(compactMQ.matches);
    slotEls = [...svg.querySelectorAll('.fg-slot')];
    render();
  });

  const words = shuffle([...ORGANS.map(o => o.name), ...EXTRA_WORDS]);
  let answers = ORGANS.map(() => null);
  let picked = null;        // 目前拿在手上的名牌
  let phase = 'fill';       // fill：配對中；learn：看講解
  let scored = false;
  let pulledId = null;

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  /* ============ 畫面更新 ============ */
  function render() {
    root.classList.toggle('is-learn', phase === 'learn');
    root.classList.toggle('is-picking', picked !== null);

    hint.textContent = phase === 'fill'
      ? '把名牌拖到正確的位置，有兩張是多出來的。'
      : '點器官看看它在做什麼。';

    slotEls.forEach((g, i) => {
      const o = ORGANS[i];
      const a = answers[i];
      const text = g.querySelector('text');
      g.classList.remove('is-filled', 'is-right', 'is-wrong');
      if (phase === 'learn') {
        if (scored) {
          const ok = a === o.name;
          g.classList.add(ok ? 'is-right' : 'is-wrong');
          text.textContent = (ok ? '✓ ' : '✗ ') + o.name;
        } else {
          g.classList.add('is-filled');
          text.textContent = o.name;
        }
      } else {
        text.textContent = a || '';
        if (a) g.classList.add('is-filled');
      }
      g.setAttribute('aria-label', `第 ${i + 1} 個空格：${text.textContent || '空的'}`);
    });

    tray.innerHTML = words.map(w => {
      const used = answers.includes(w);
      const cls = ['fg-card', used ? 'is-used' : '', picked === w ? 'is-picked' : ''].join(' ');
      return `<button type="button" class="${cls}" data-word="${w}" ${used ? 'disabled' : ''}>${w}</button>`;
    }).join('');

    root.querySelector('[data-act="check"]').hidden = phase !== 'fill';
  }

  function place(word, i) {
    if (phase !== 'fill') return;
    const prev = answers.indexOf(word);
    if (prev !== -1) answers[prev] = null;
    answers[i] = word;          // 原本在這格的名牌會自動回到名牌區
    picked = null;
    render();
  }

  function slotClicked(i) {
    if (phase === 'learn') { pull(ORGANS[i].id); return; }
    if (picked) place(picked, i);
    else if (answers[i]) { answers[i] = null; render(); }
  }

  function check(withScore) {
    picked = null;
    phase = 'learn';
    scored = withScore;
    const right = ORGANS.filter((o, i) => answers[i] === o.name).length;
    resultEl.innerHTML = `<p class="fg-score">答對 ${right} / ${ORGANS.length}</p><p>${EXTRA_NOTE}</p>`;
    panelEl.hidden = true;
    render();
  }

  function reset() {
    putBack();
    answers = ORGANS.map(() => null);
    picked = null;
    phase = 'fill';
    scored = false;
    resultEl.innerHTML = '';
    panelEl.hidden = true;
    shuffle(words);
    render();
  }

  /* ============ 拉開器官 ============ */
  function pull(id) {
    if (pulledId === id) { putBack(); return; }
    putBack();
    const o = ORGANS.find(x => x.id === id);
    const g = svg.querySelector(`.fg-organ[data-id="${id}"]`);
    const shape = g.querySelector('.fg-shape');
    const box = shape.getBBox();
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;

    // 放大到差不多的大小，但不超出畫面
    const s = Math.min(2.4, Math.max(1, Math.min(340 / box.width, 110 / box.height)));
    const half = (box.width * s) / 2;
    const tx = Math.min(Math.max(cx, half + 10), W - 10 - half);
    const ty = o.side === 'top' ? 70 : 330;

    // 原位置留下虛線輪廓，並用虛線連到拉出來的位置
    const ghost = shape.cloneNode(true);
    ghost.setAttribute('class', 'fg-ghost');
    ghostsEl.appendChild(ghost);
    const tether = document.createElementNS(NS, 'line');
    tether.setAttribute('class', 'fg-tether');
    tether.setAttribute('x1', cx); tether.setAttribute('y1', cy);
    tether.setAttribute('x2', tx); tether.setAttribute('y2', ty);
    ghostsEl.appendChild(tether);

    organsEl.appendChild(g);          // 移到最上層
    g.style.transformOrigin = `${cx}px ${cy}px`;
    requestAnimationFrame(() => {
      g.style.transform = `translate(${tx - cx}px, ${ty - cy}px) scale(${s})`;
    });
    g.classList.add('is-pulled');
    svg.classList.add('is-exploring');
    pulledId = id;

    panelEl.hidden = false;
    panelEl.innerHTML = `
      <h4>${o.name}</h4>
      <p>${o.say}</p>
      <button type="button" class="fg-link" data-act="putback">放回去</button>`;

    // 講解在圖的下方，完全看不到時稍微往下捲，讓講解的開頭露出來
    const r = panelEl.getBoundingClientRect();
    if (r.top > window.innerHeight - 120) {
      window.scrollBy({ top: r.top - window.innerHeight + 200, behavior: 'smooth' });
    }
  }

  function putBack() {
    if (!pulledId) return;
    const g = svg.querySelector(`.fg-organ[data-id="${pulledId}"]`);
    g.style.transform = '';
    g.classList.remove('is-pulled');
    ghostsEl.innerHTML = '';
    svg.classList.remove('is-exploring');
    pulledId = null;
    panelEl.hidden = true;
  }

  /* ============ 拖曳名牌 ============ */
  let drag = null;
  let skipClick = false;

  function slotAt(x, y) {
    const el = document.elementFromPoint(x, y);
    return el ? el.closest('.fg-slot') : null;
  }
  function markHover(slot) {
    slotEls.forEach(s => s.classList.toggle('is-hover', s === slot));
  }

  tray.addEventListener('pointerdown', e => {
    const card = e.target.closest('.fg-card');
    if (!card || card.disabled || phase !== 'fill') return;
    skipClick = false;
    drag = { card, word: card.dataset.word, x0: e.clientX, y0: e.clientY, float: null };
    card.setPointerCapture(e.pointerId);
  });

  tray.addEventListener('pointermove', e => {
    if (!drag) return;
    if (!drag.float) {
      if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 6) return;
      drag.float = drag.card.cloneNode(true);
      drag.float.classList.add('fg-card-float');
      document.body.appendChild(drag.float);
      drag.card.classList.add('is-dragging');
    }
    drag.float.style.left = `${e.clientX}px`;
    drag.float.style.top = `${e.clientY}px`;
    markHover(slotAt(e.clientX, e.clientY));
  });

  function endDrag(e, drop) {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (!d.float) return;           // 沒有移動：當成點一下，交給 click 處理
    d.float.remove();
    d.card.classList.remove('is-dragging');
    markHover(null);
    // 拖曳結束後瀏覽器可能會補送一次 click，這一次要忽略
    skipClick = true;
    setTimeout(() => { skipClick = false; }, 0);
    const slot = drop ? slotAt(e.clientX, e.clientY) : null;
    if (slot) place(d.word, Number(slot.dataset.index));
  }
  tray.addEventListener('pointerup', e => endDrag(e, true));
  tray.addEventListener('pointercancel', e => endDrag(e, false));

  tray.addEventListener('click', e => {
    if (skipClick) { skipClick = false; return; }
    const card = e.target.closest('.fg-card');
    if (!card || card.disabled || phase !== 'fill') return;
    picked = picked === card.dataset.word ? null : card.dataset.word;
    render();
  });

  /* ============ 其他事件 ============ */
  svg.addEventListener('click', e => {
    const slot = e.target.closest('.fg-slot');
    const organ = e.target.closest('.fg-organ');
    if (slot) { slotClicked(Number(slot.dataset.index)); return; }
    if (phase === 'learn') {
      if (organ) pull(organ.dataset.id);
      else putBack();
    }
  });

  svg.addEventListener('keydown', e => {
    const slot = e.target.closest('.fg-slot');
    if (slot && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      slotClicked(Number(slot.dataset.index));
    }
  });

  root.addEventListener('click', e => {
    const act = e.target.closest('[data-act]');
    if (!act) return;
    const a = act.dataset.act;
    if (a === 'check') check(true);
    else if (a === 'skip') check(false);
    else if (a === 'reset') reset();
    else if (a === 'putback') putBack();
  });

  render();
  if (glowRoot) initGlow();
  if (riverRoot) initRiver();
})();
