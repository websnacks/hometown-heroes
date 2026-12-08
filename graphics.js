'use strict';
/* Hometown Heroes: all graphics in storybook style, drawn as SVG in code (no image files).
 * Dark ink outlines, warm paper colours, a slight hand-drawn wobble.
 * Characters: feet at (0,0). World objects: origin top-left, sizes in pixels at 48 px per tile. */

const HH = (() => {
  const INK = '#3d3027';
  const ST = `stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"`;
  const ST2 = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;

  const SKINS = ['#f7d7bd', '#eec09a', '#d9a77c', '#b9805a', '#8a5a3c', '#5e3c28'];
  const HAIR_COLORS = { black: '#2b1d14', brown: '#5a3a22', auburn: '#a0522d', blond: '#e3b857', grey: '#d4d0c8', red: '#c8553d' };
  const CLOTHES = { blue: '#5b8de0', red: '#e8705c', green: '#5fae5a', yellow: '#f2c14e', purple: '#9b6fd0', pink: '#ef8fb5', teal: '#4bb3b0', cream: '#f3ead6', grey: '#7d7a74', navy: '#3d4a7a' };
  const HAIR_STYLES = ['short', 'spiky', 'curly', 'pony', 'long', 'bun', 'bald'];
  const TOPS = ['tee', 'stripes', 'hoodie', 'cardigan'];
  const BOTTOMS = ['trousers', 'shorts', 'skirt'];
  const HATS = ['none', 'cap', 'beanie', 'chef'];

  const WOBBLE = `<filter id="hh-wob-s"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="1.5"/></filter>
    <filter id="hh-wob-l"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="3"/></filter>`;
  function svg(viewBox, content, { wobble = 's', cls = 'gfx', label = '' } = {}) {
    return `<svg class="${cls}" viewBox="${viewBox}"${label ? ` aria-label="${label}"` : ''}><defs>${WOBBLE}</defs><g${wobble ? ` filter="url(#hh-wob-${wobble})"` : ''}>${content}</g></svg>`;
  }
  const shade = (hex, amt) => {
    const n = parseInt(hex.slice(1), 16), t = amt < 0 ? 0 : 255, p = Math.abs(amt);
    const ch = (v) => Math.round((t - v) * p + v);
    return '#' + ((1 << 24) + (ch(n >> 16) << 16) + (ch((n >> 8) & 255) << 8) + ch(n & 255)).toString(16).slice(1);
  };

  /* ---------------- characters ----------------
   * look: { skin, hair, hairColor, top, topColor, bottom, bottomColor, glasses, hat, hatColor }
   * pose: { facing: 'down' | 'up' | 'left' | 'right', frame: 0 | 1 | 2 } (frames 1 and 2 are walking steps) */
  const DEFAULT_LOOK = { kid: false, skin: SKINS[1], hair: 'short', hairColor: HAIR_COLORS.brown, top: 'tee', topColor: CLOTHES.blue, bottom: 'trousers', bottomColor: CLOTHES.navy, glasses: false, hat: 'none', hatColor: CLOTHES.red };

  function hairParts(style, color, facing) {
    const f = `fill="${color}" ${ST}`;
    const cap = 'M-11.5 -33 Q-12.5 -47.5 0 -47.5 Q12.5 -47.5 11.5 -33 Q7 -40 0 -40 Q-7 -40 -11.5 -33Z';
    const sideCap = 'M-11.6 -30 Q-13.5 -47.5 1 -47.5 Q12 -47 11.2 -38 Q7 -41.5 3 -40.5 Q-1 -37 -3 -30Z';
    const back = { back: '', front: '' };
    if (facing === 'down') {
      if (style === 'long') back.back = `<rect x="-13.5" y="-43" width="27" height="23" rx="9" ${f}/>`;
      if (style === 'pony') back.back = `<ellipse cx="13.5" cy="-33" rx="4.2" ry="7.5" ${f}/>`;
      back.front = {
        short: `<path d="${cap}" ${f}/>`,
        spiky: `<path d="M-11.5 -33 L-12.5 -42 L-8 -40.5 L-6.5 -49 L-2 -42.5 L1 -50 L4 -42.5 L8.5 -48 L9 -40.5 L12.5 -42 L11.5 -33 Q7 -39.5 0 -39.5 Q-7 -39.5 -11.5 -33Z" ${f}/>`,
        curly: [[-11, -37], [-9, -43], [-4, -47], [2, -47], [8, -44], [11, -38]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.6" ${f}/>`).join(''),
        pony: `<path d="${cap}" ${f}/>`,
        long: `<path d="${cap}" ${f}/>`,
        bun: `<circle cx="0" cy="-50" r="6" ${f}/><path d="${cap}" ${f}/>`,
        bald: `<ellipse cx="-10.5" cy="-36" rx="2.8" ry="5" ${f}/><ellipse cx="10.5" cy="-36" rx="2.8" ry="5" ${f}/>`,
      }[style];
    } else if (facing === 'up') {
      const base = `<path d="M-11.8 -31 Q-13 -48 0 -48 Q13 -48 11.8 -31 Q6 -27.5 0 -27.5 Q-6 -27.5 -11.8 -31Z" ${f}/>`;
      back.front = {
        short: base,
        spiky: base + `<path d="M-9 -44 L-6.5 -50 L-3 -45 L0.5 -51 L3.5 -45 L7.5 -49.5 L9 -43" ${f}/>`,
        curly: [[-11, -34], [-10, -41], [-5, -46], [1, -47], [7, -45], [11, -40], [11, -33], [-4, -38], [4, -37], [0, -31]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.4" ${f}/>`).join(''),
        pony: base + `<ellipse cx="0" cy="-26" rx="4" ry="7" ${f}/>`,
        long: `<rect x="-13" y="-46" width="26" height="27" rx="10" ${f}/>`,
        bun: base + `<circle cx="0" cy="-49" r="6" ${f}/>`,
        bald: `<path d="M-11.5 -33 Q-11 -29 -6 -28 Q0 -27 6 -28 Q11 -29 11.5 -33 Q6 -31 0 -31 Q-6 -31 -11.5 -33Z" ${f}/>`,
      }[style];
    } else { // side, facing right
      if (style === 'long') back.back = `<rect x="-13.5" y="-43" width="15" height="23" rx="7" ${f}/>`;
      if (style === 'pony') back.back = `<ellipse cx="-14" cy="-33" rx="4.2" ry="7.5" ${f}/>`;
      back.front = {
        short: `<path d="${sideCap}" ${f}/>`,
        spiky: `<path d="M-11.6 -30 L-13.5 -40 L-10 -40 L-9.5 -48 L-4.5 -43.5 L-1.5 -50.5 L2 -44 L6.5 -48.5 L7 -42 L11.2 -38 Q7 -41.5 3 -40.5 Q-1 -37 -3 -30Z" ${f}/>`,
        curly: [[-11, -33], [-11, -40], [-6, -45], [0, -47], [6, -45], [10, -40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.6" ${f}/>`).join(''),
        pony: `<path d="${sideCap}" ${f}/>`,
        long: `<path d="${sideCap}" ${f}/>`,
        bun: `<circle cx="-5" cy="-49" r="6" ${f}/><path d="${sideCap}" ${f}/>`,
        bald: `<ellipse cx="-8" cy="-35" rx="3.5" ry="5" ${f}/>`,
      }[style];
    }
    return back;
  }

  function hat(kind, color, facing) {
    if (kind === 'none') return '';
    const f = `fill="${color}" ${ST}`;
    if (kind === 'chef') {
      return `<rect x="-10" y="-60" width="20" height="17" rx="6" fill="#fff" ${ST}/><circle cx="-6" cy="-58" r="6" fill="#fff" ${ST}/><circle cx="6" cy="-58" r="6" fill="#fff" ${ST}/>
        <rect x="-11" y="-46" width="22" height="6" rx="2" fill="#fff" ${ST}/>`;
    }
    const dome = `<path d="M-12 -38.5 Q-12.5 -51 0 -51 Q12.5 -51 12 -38.5Z" ${f}/>`;
    if (kind === 'cap') {
      const brim = facing === 'down' ? `<ellipse cx="0" cy="-38.5" rx="13.5" ry="3.2" fill="${shade(color, -0.15)}" ${ST}/>`
        : facing === 'right' ? `<path d="M8 -40 L20 -38 Q20 -36 17 -36 L8 -36.5Z" fill="${shade(color, -0.15)}" ${ST}/>`
          : `<path d="M-6 -39 h12" stroke="${INK}" stroke-width="2"/>`;
      return dome + brim + `<circle cx="0" cy="-51" r="1.8" fill="${shade(color, -0.2)}"/>`;
    }
    // beanie
    return dome + `<rect x="-12.5" y="-42" width="25" height="5.5" rx="2.5" fill="${shade(color, 0.25)}" ${ST}/><circle cx="0" cy="-52.5" r="3.6" fill="${shade(color, 0.3)}" ${ST}/>`;
  }

  function person(look = {}, { facing = 'down', frame = 0 } = {}) {
    const L = { ...DEFAULT_LOOK, ...look };
    const side = facing === 'left' || facing === 'right';
    const step = frame === 1 ? 1 : frame === 2 ? -1 : 0;
    const bob = step ? -1.2 : 0;
    const skin = `fill="${L.skin}" ${ST}`, top = `fill="${L.topColor}" ${ST}`, bot = `fill="${L.bottomColor}" ${ST}`;
    const hair = hairParts(L.hair, L.hairColor, side ? 'right' : facing);
    const parts = [];
    parts.push(`<ellipse cx="0" cy="0" rx="12" ry="3.8" fill="#000" opacity=".16"/>`);

    // legs + bottom
    const leg = (x, dy, rot = 0) => {
      const legTop = L.bottom === 'trousers' ? bot : skin;
      return `<g transform="rotate(${rot} ${x + 3} -12)"><rect x="${x}" y="${-13 - dy}" width="6" height="${13}" rx="2.6" ${legTop}/>
        ${L.bottom === 'shorts' ? `<rect x="${x - 0.5}" y="${-13 - dy}" width="7" height="6" rx="2" ${bot}/>` : ''}
        <ellipse cx="${x + 3}" cy="${-0.8 - dy}" rx="4" ry="2.4" fill="${INK}"/></g>`;
    };
    let legs;
    if (side) legs = leg(-3, 0, -20 * step) + leg(-3, 0, 20 * step);
    else legs = leg(-7, step > 0 ? 2.5 : 0) + leg(1, step < 0 ? 2.5 : 0);
    const skirt = L.bottom === 'skirt' ? `<path d="M-9 -18 L9 -18 L12 -8 Q0 -5.5 -12 -8Z" ${bot}/>` : '';

    // arms
    const arm = (x, swing, front = true) => `<g transform="rotate(${swing} ${x + 2.5} -23)">
        <rect x="${x}" y="-24" width="5" height="12.5" rx="2.5" ${top}/><circle cx="${x + 2.5}" cy="-11" r="2.8" ${skin}/></g>`;
    // body
    const body = side ? `<rect x="-7" y="-25.5" width="14" height="16" rx="6" ${top}/>` : `<rect x="-9.5" y="-25.5" width="19" height="16" rx="6.5" ${top}/>`;
    const topDetail = {
      tee: '',
      stripes: side ? `<path d="M-6.5 -20 h13 M-6.5 -15 h13" stroke="#fff" stroke-width="2.2"/>` : `<path d="M-9 -20 h18 M-9 -15 h18" stroke="#fff" stroke-width="2.2"/>`,
      hoodie: facing === 'down' ? `<path d="M-4 -14 h8" ${ST2}/><path d="M-6 -25 Q0 -19 6 -25" fill="none" ${ST2}/>` : facing === 'up' ? `<path d="M-8 -26 Q0 -16 8 -26" fill="${shade(L.topColor, -0.15)}" ${ST}/>` : `<path d="M-7 -26 Q-9 -18 -2 -22" fill="${shade(L.topColor, -0.15)}" ${ST}/>`,
      cardigan: facing === 'down' ? `<path d="M0 -25 V-10" ${ST2}/><circle cx="2" cy="-21" r="1" fill="${INK}"/><circle cx="2" cy="-16" r="1" fill="${INK}"/>` : '',
    }[L.top];

    // head + face
    const head = `<circle cx="0" cy="-35" r="11" ${skin}/>`;
    let face = '';
    if (facing === 'down') {
      face = `<circle cx="-4" cy="-34" r="1.9" fill="${INK}"/><circle cx="4" cy="-34" r="1.9" fill="${INK}"/>
        <path d="M-3.5 -29 Q0 -26.5 3.5 -29" stroke="${INK}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
        <circle cx="-7.5" cy="-30" r="2.2" fill="#ff7a8a" opacity=".35"/><circle cx="7.5" cy="-30" r="2.2" fill="#ff7a8a" opacity=".35"/>`;
      if (L.glasses) face += `<circle cx="-4.5" cy="-34" r="3.8" fill="none" ${ST2}/><circle cx="4.5" cy="-34" r="3.8" fill="none" ${ST2}/><path d="M-0.8 -34 h1.6" ${ST2}/>`;
    } else if (side) {
      face = `<circle cx="5.5" cy="-35" r="1.9" fill="${INK}"/><path d="M10.5 -34 q3 1.5 0 3" fill="${L.skin}" ${ST2}/>
        <path d="M5 -29 Q7 -28 8.5 -29.5" stroke="${INK}" stroke-width="1.5" fill="none" stroke-linecap="round"/>
        <circle cx="7" cy="-31" r="2" fill="#ff7a8a" opacity=".35"/><circle cx="-1.5" cy="-34" r="2.4" ${skin}/>`;
      if (L.glasses) face += `<circle cx="6" cy="-35" r="3.6" fill="none" ${ST2}/><path d="M2.4 -35 h-4" ${ST2}/>`;
    }

    if (facing === 'down') {
      parts.push(hair.back, legs, skirt, arm(-14, 14 * step), arm(9, 14 * -step), body, topDetail, head, face, hair.front, hat(L.hat, L.hatColor, 'down'));
    } else if (facing === 'up') {
      parts.push(legs, skirt, arm(-14, -14 * step), arm(9, 14 * step), body, topDetail, head, hair.front, hat(L.hat, L.hatColor, 'up'));
    } else {
      parts.push(hair.back, arm(-2.5, -25 * step), legs, skirt, body, topDetail, arm(-2.5, 25 * step), head, face, hair.front, hat(L.hat, L.hatColor, 'right'));
    }
    const inner = `<g transform="translate(0 ${bob})">${parts.join('')}</g>`;
    const sized = L.kid ? `<g transform="scale(.82)">${inner}</g>` : inner; // children are a bit smaller
    return facing === 'left' ? `<g transform="scale(-1 1)">${sized}</g>` : sized;
  }
  const personSvg = (look, pose, label) => svg('-27 -64 54 68', person(look, pose), { label });

  /* Animals for quests */
  const cat = () => svg('-24 -34 48 38', `<ellipse cx="0" cy="0" rx="15" ry="3.5" fill="#000" opacity=".15"/>
      <path d="M10 -4 Q22 -6 18 -18" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M10 -4 Q22 -6 18 -18" fill="none" stroke="#f0a04b" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M-11 0 Q-13 -16 0 -17 Q13 -16 11 0Z" fill="#f0a04b" ${ST}/>
      <path d="M-10 -22 L-11 -32 L-4 -27Z M10 -22 L11 -32 L4 -27Z" fill="#f0a04b" ${ST}/><circle cx="0" cy="-21" r="9" fill="#f0a04b" ${ST}/>
      <path d="M-5 -13 Q0 -16 5 -13 M-3 -6 h6" stroke="${INK}" stroke-width="1.4" fill="none" opacity=".5"/>
      <circle cx="-3.5" cy="-22" r="1.6" fill="${INK}"/><circle cx="3.5" cy="-22" r="1.6" fill="${INK}"/><path d="M-1 -18.5 h2 l-1 1.4z" fill="#e06a7a"/>
      <path d="M-4 -18 h-7 M-4 -16.5 l-6 1.5 M4 -18 h7 M4 -16.5 l6 1.5" stroke="${INK}" stroke-width="0.9"/>`, { label: 'cat' });
  const dog = () => svg('-26 -36 52 40', `<ellipse cx="0" cy="0" rx="17" ry="3.8" fill="#000" opacity=".15"/>
      <path d="M-12 -2 Q-15 -18 0 -19 Q15 -18 12 -2Z" fill="#c8915c" ${ST}/><rect x="-9" y="-6" width="5" height="7" rx="2" fill="#c8915c" ${ST}/><rect x="4" y="-6" width="5" height="7" rx="2" fill="#c8915c" ${ST}/>
      <circle cx="0" cy="-23" r="10" fill="#c8915c" ${ST}/><ellipse cx="-10" cy="-21" rx="4" ry="8" fill="#8a5a3c" ${ST} transform="rotate(15 -10 -21)"/><ellipse cx="10" cy="-21" rx="4" ry="8" fill="#8a5a3c" ${ST} transform="rotate(-15 10 -21)"/>
      <ellipse cx="0" cy="-19" rx="5" ry="3.6" fill="#f3ead6" ${ST2}/><circle cx="0" cy="-20.5" r="1.8" fill="${INK}"/>
      <circle cx="-4" cy="-25" r="1.6" fill="${INK}"/><circle cx="4" cy="-25" r="1.6" fill="${INK}"/><path d="M-8 -13 h16" stroke="#e8705c" stroke-width="3"/>`, { label: 'dog' });

  /* ---------------- world ---------------- */
  const tiles = {
    grass: () => svg('0 0 48 48', `<rect width="48" height="48" fill="#b9d68c"/><path d="M8 14 l2 -5 l2 5 M30 30 l2 -5 l2 5 M20 40 l1.5 -4 l1.5 4 M38 10 l1.5 -4 l1.5 4" stroke="#8fb366" stroke-width="1.6" fill="none" stroke-linecap="round"/>`, { wobble: '' }),
    path: () => svg('0 0 48 48', `<rect width="48" height="48" fill="#ecd9a9"/><circle cx="12" cy="14" r="1.6" fill="#c9b07c"/><circle cx="34" cy="28" r="1.6" fill="#c9b07c"/><circle cx="22" cy="38" r="1.2" fill="#c9b07c"/>`, { wobble: '' }),
    pavement: () => svg('0 0 48 48', `<rect width="48" height="48" fill="#d8d2c6"/><path d="M0 24 H48 M24 0 V24 M12 24 V48 M36 24 V48" stroke="#b9b1a3" stroke-width="2"/>`, { wobble: '' }),
    road: () => svg('0 0 48 48', `<rect width="48" height="48" fill="#6d6a66"/><rect x="6" y="22" width="16" height="4" rx="2" fill="#f2e6c4"/><rect x="30" y="22" width="16" height="4" rx="2" fill="#f2e6c4"/>`, { wobble: '' }),
  };

  // House, 3 x 3 tiles. broken = storm damage; fixed = repaired with flower boxes and warm lights.
  function house({ wall = '#f4e3c3', roof = '#cf6a50', door = '#7d5a3c', broken = false } = {}) {
    const glass = broken ? '#9fb3bd' : '#ffe39a';
    const c = [];
    c.push(`<ellipse cx="72" cy="138" rx="66" ry="6" fill="#000" opacity=".14"/>`);
    c.push(`<rect x="12" y="56" width="120" height="80" rx="4" fill="${wall}" ${ST}/>`);
    c.push(`<path d="M4 62 L28 14 L116 14 L140 62Z" fill="${roof}" ${ST}/>`);
    c.push(`<path d="M18 46 H126 M24 34 H120 M30 24 H114" stroke="${shade(roof, -0.25)}" stroke-width="2" opacity=".6"/>`);
    c.push(`<rect x="98" y="2" width="14" height="22" fill="#b08f72" ${ST}/>`);
    c.push(`<rect x="60" y="92" width="24" height="44" rx="4" fill="${door}" ${ST}/><circle cx="78" cy="115" r="2.2" fill="#ffd34d"/>`);
    for (const x of [24, 94]) c.push(`<rect x="${x}" y="72" width="26" height="22" rx="3" fill="${glass}" ${ST}/><path d="M${x + 13} 72 V94 M${x} 83 H${x + 26}" ${ST2}/>`);
    if (broken) {
      c.push(`<path d="M40 22 L62 20 L66 40 L44 44Z" fill="#4a3b30" ${ST}/>`);
      c.push(`<rect x="36" y="28" width="34" height="6" rx="2" fill="#c48a55" ${ST} transform="rotate(-20 53 31)"/>`);
      c.push(`<rect x="20" y="78" width="34" height="6" rx="2" fill="#c48a55" ${ST} transform="rotate(25 37 81)"/><rect x="20" y="78" width="34" height="6" rx="2" fill="#c48a55" ${ST} transform="rotate(-25 37 81)"/>`);
      c.push(`<rect x="122" y="76" width="10" height="24" rx="2" fill="#7693c2" ${ST} transform="rotate(22 122 76)"/>`);
      c.push(`<path d="M108 102 l6 8 l-4 6 l6 10" fill="none" ${ST2}/>`);
      c.push(`<path d="M86 132 l8 -4 l4 5 M20 130 l10 -3" fill="none" ${ST2}/>`);
    } else {
      for (const x of [22, 92]) c.push(`<rect x="${x}" y="95" width="30" height="8" rx="2" fill="#9a6a43" ${ST}/>${[6, 15, 24].map((d, i) => `<circle cx="${x + d}" cy="93" r="3.4" fill="${['#ef8fb5', '#f2c14e', '#e8705c'][i]}" ${ST2}/>`).join('')}`);
      c.push(`<rect x="56" y="134" width="32" height="5" rx="2" fill="#5fae5a" ${ST2}/>`);
    }
    return svg('0 0 144 144', c.join(''), { wobble: 'l', label: broken ? 'house (broken)' : 'house (repaired)' });
  }
  const treeRound = () => svg('0 0 96 112', `<ellipse cx="48" cy="104" rx="30" ry="6" fill="#000" opacity=".14"/>
      <path d="M42 104 L44 66 L52 66 L54 104Z" fill="#8a6244" ${ST}/>
      <circle cx="28" cy="56" r="22" fill="#6f9f4f" ${ST}/><circle cx="68" cy="56" r="22" fill="#6f9f4f" ${ST}/><circle cx="48" cy="34" r="28" fill="#8dbb62" ${ST}/>
      <circle cx="38" cy="26" r="6" fill="#fff" opacity=".22"/><circle cx="62" cy="44" r="3" fill="#e8705c" ${ST2}/><circle cx="30" cy="52" r="3" fill="#e8705c" ${ST2}/>`, { wobble: 'l', label: 'apple tree' });
  const treePine = () => svg('0 0 72 120', `<ellipse cx="36" cy="112" rx="22" ry="5" fill="#000" opacity=".14"/><rect x="31" y="92" width="10" height="20" fill="#8a6244" ${ST}/>
      <path d="M36 4 L60 46 L48 46 L66 74 L50 74 L70 98 L2 98 L22 74 L6 74 L24 46 L12 46Z" fill="#5c8f4e" ${ST}/>`, { wobble: 'l', label: 'pine tree' });
  const bush = () => svg('0 0 64 44', `<ellipse cx="32" cy="40" rx="26" ry="4" fill="#000" opacity=".14"/><circle cx="18" cy="26" r="14" fill="#6f9f4f" ${ST}/><circle cx="46" cy="26" r="14" fill="#6f9f4f" ${ST}/><circle cx="32" cy="18" r="15" fill="#8dbb62" ${ST}/>`, { wobble: 'l', label: 'bush' });
  const flowers = () => svg('0 0 56 32', [[8, 18, '#ef8fb5'], [20, 10, '#f2c14e'], [32, 20, '#fff'], [44, 12, '#e8705c'], [26, 26, '#9b6fd0']].map(([x, y, c]) =>
    `<path d="M${x} ${y + 3} v8" stroke="#5fae5a" stroke-width="2"/><circle cx="${x}" cy="${y}" r="4.5" fill="${c}" ${ST2}/><circle cx="${x}" cy="${y}" r="1.5" fill="#f2c14e"/>`).join(''), { label: 'flowers' });
  const fence = (broken = false) => svg('0 0 48 48', broken
    ? `<rect x="4" y="12" width="8" height="30" rx="2" fill="#f3ead6" ${ST}/><rect x="30" y="26" width="8" height="30" rx="2" fill="#f3ead6" ${ST} transform="rotate(70 34 41)"/><rect x="10" y="30" width="22" height="5" rx="2" fill="#f3ead6" ${ST} transform="rotate(-25 21 32)"/>`
    : `<rect x="4" y="12" width="8" height="30" rx="2" fill="#f3ead6" ${ST}/><rect x="36" y="12" width="8" height="30" rx="2" fill="#f3ead6" ${ST}/><rect x="0" y="18" width="48" height="5" fill="#f3ead6" ${ST}/><rect x="0" y="30" width="48" height="5" fill="#f3ead6" ${ST}/>`,
  { wobble: 'l', label: broken ? 'fence (broken)' : 'fence' });
  const bench = (broken = false) => svg('0 0 96 56', `<ellipse cx="48" cy="52" rx="40" ry="4" fill="#000" opacity=".14"/>
      <rect x="14" y="34" width="6" height="18" fill="#6d6a66" ${ST}/><rect x="76" y="34" width="6" height="18" fill="#6d6a66" ${ST}/>
      ${broken ? `<rect x="8" y="30" width="80" height="9" rx="3" fill="#c48a55" ${ST}/><rect x="4" y="14" width="46" height="9" rx="3" fill="#c48a55" ${ST} transform="rotate(-14 27 18)"/><rect x="56" y="38" width="36" height="8" rx="3" fill="#c48a55" ${ST} transform="rotate(24 74 42)"/>`
        : `<rect x="8" y="30" width="80" height="9" rx="3" fill="#c48a55" ${ST}/><rect x="8" y="10" width="80" height="9" rx="3" fill="#c48a55" ${ST}/><rect x="8" y="20" width="80" height="8" rx="3" fill="#d49a63" ${ST}/>`}`,
  { wobble: 'l', label: broken ? 'bench (broken)' : 'bench' });
  const swing = (broken = false) => svg('0 0 112 100', `<ellipse cx="56" cy="96" rx="48" ry="4" fill="#000" opacity=".14"/>
      <path d="M10 96 L26 8 L42 96 M70 96 L86 8 L102 96" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M10 96 L26 8 L42 96 M70 96 L86 8 L102 96" fill="none" stroke="#e8705c" stroke-width="3.6" stroke-linecap="round"/>
      <rect x="20" y="4" width="72" height="9" rx="4" fill="#e8705c" ${ST}/>
      ${broken ? `<path d="M46 13 V70 M64 13 V38" ${ST2}/><rect x="40" y="66" width="30" height="7" rx="2" fill="#c48a55" ${ST} transform="rotate(48 46 70)"/>`
        : `<path d="M44 13 V70 M68 13 V70" ${ST2}/><rect x="38" y="68" width="36" height="7" rx="2" fill="#c48a55" ${ST}/>`}`,
  { wobble: 'l', label: broken ? 'swing (broken)' : 'swing' });
  const lamp = (on = false) => svg('0 0 56 112', `${on ? `<circle cx="28" cy="20" r="26" fill="#ffe39a" opacity=".5"/>` : ''}
      <ellipse cx="28" cy="108" rx="14" ry="3" fill="#000" opacity=".14"/><rect x="25" y="26" width="6" height="82" fill="#5b5752" ${ST}/>
      <path d="M14 26 L18 10 L38 10 L42 26Z" fill="${on ? '#ffe39a' : '#9fb3bd'}" ${ST}/><rect x="12" y="24" width="32" height="6" rx="2" fill="#5b5752" ${ST}/><rect x="20" y="104" width="16" height="6" rx="2" fill="#5b5752" ${ST}/>`,
  { wobble: 'l', label: on ? 'lamp (on)' : 'lamp (off)' });
  const stage = (ready = true) => svg('0 0 220 150', `<ellipse cx="110" cy="144" rx="100" ry="6" fill="#000" opacity=".14"/>
      <rect x="20" y="20" width="180" height="80" fill="#9b6fd0" ${ST}/><path d="M30 20 V100 M190 20 V100" ${ST2}/>
      ${ready ? Array.from({ length: 9 }, (_, i) => `<path d="M${22 + i * 20} 24 l10 16 l10 -16Z" fill="${['#e8705c', '#f2c14e', '#5b8de0', '#5fae5a', '#ef8fb5'][i % 5]}" ${ST2}/>`).join('') + `<path d="M20 24 Q110 34 200 24" fill="none" ${ST2}/>` : ''}
      <rect x="8" y="96" width="204" height="44" rx="4" fill="#c48a55" ${ST}/><path d="M8 112 H212 M8 126 H212" ${ST2} opacity=".6"/>
      ${ready ? `<rect x="40" y="66" width="22" height="32" rx="3" fill="#3d3027" ${ST}/><circle cx="51" cy="78" r="6" fill="#7d7a74" ${ST2}/><circle cx="51" cy="91" r="3" fill="#7d7a74"/>
        <path d="M150 96 V70" ${ST}/><ellipse cx="150" cy="66" rx="4" ry="6" fill="#5b5752" ${ST}/>
        <text x="110" y="60" text-anchor="middle" font-family="system-ui, -apple-system, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif" font-weight="900" font-size="20" fill="#fff" stroke="${INK}" stroke-width="1">PARTY!</text>`
        : `<rect x="70" y="40" width="60" height="8" rx="2" fill="#c48a55" ${ST} transform="rotate(12 100 44)"/><rect x="120" y="60" width="50" height="8" rx="2" fill="#c48a55" ${ST} transform="rotate(-20 145 64)"/>`}`,
  { wobble: 'l', label: ready ? 'party stage' : 'stage (broken)' });
  const mailbox = () => svg('0 0 40 70', `<ellipse cx="20" cy="66" rx="10" ry="3" fill="#000" opacity=".14"/><rect x="17" y="30" width="6" height="36" fill="#8a6244" ${ST}/>
      <path d="M4 32 V16 Q4 6 20 6 Q36 6 36 16 V32Z" fill="#5b8de0" ${ST}/><rect x="34" y="10" width="4" height="14" fill="#e8705c" ${ST2}/>`, { wobble: 'l', label: 'mailbox' });
  const workbench = () => svg('0 0 104 68', `<ellipse cx="52" cy="64" rx="46" ry="4" fill="#000" opacity=".14"/>
      <rect x="12" y="30" width="7" height="32" fill="#8a6244" ${ST}/><rect x="85" y="30" width="7" height="32" fill="#8a6244" ${ST}/><rect x="16" y="48" width="72" height="5" fill="#8a6244" ${ST2}/>
      <rect x="4" y="24" width="96" height="10" rx="3" fill="#c48a55" ${ST}/>
      <rect x="18" y="14" width="22" height="7" rx="2" fill="#9a6a43" ${ST2} transform="rotate(-25 29 17)"/><rect x="30" y="8" width="12" height="8" rx="2" fill="#7d7a74" ${ST2} transform="rotate(-25 36 12)"/>
      <path d="M60 22 L84 12 L86 18 L64 25Z" fill="#c9ced9" ${ST2}/><rect x="56" y="20" width="10" height="7" rx="2" fill="#e8705c" ${ST2}/>`, { wobble: 'l', label: 'workbench' });

  // Garden shed, with a number lock (locked) or open door.
  const shed = (locked = true) => svg('0 0 110 110', `<ellipse cx="55" cy="106" rx="50" ry="4" fill="#000" opacity=".14"/>
      <rect x="10" y="22" width="90" height="84" rx="5" fill="#9a6a43" ${ST}/><path d="M3 26 L55 3 L107 26Z" fill="#cf6a50" ${ST}/>
      <path d="M24 30 V106 M86 30 V106" ${ST2} opacity=".45"/>
      ${locked ? `<rect x="35" y="46" width="40" height="60" fill="#b07a4c" ${ST}/><path d="M48 74 V66 A7 7 0 0 1 62 66 V74" fill="none" stroke="${INK}" stroke-width="5"/><path d="M48 74 V66 A7 7 0 0 1 62 66 V74" fill="none" stroke="#f2c14e" stroke-width="2.4"/><rect x="44" y="72" width="22" height="17" rx="4" fill="#f2c14e" ${ST}/><circle cx="55" cy="80" r="2.4" fill="${INK}"/>`
        : `<rect x="35" y="46" width="40" height="60" fill="#4a3b30" ${ST}/><path d="M35 46 L20 52 V110 L35 106Z" fill="#b07a4c" ${ST}/><rect x="44" y="80" width="22" height="8" rx="2" fill="#c48a55" ${ST2}/>`}`,
  { wobble: 'l', label: locked ? 'shed (locked)' : 'shed (open)' });

  // Leo's bike, side view. flat = flat back tyre.
  const bike = (flat = true) => svg('0 0 88 60', `<ellipse cx="44" cy="56" rx="38" ry="4" fill="#000" opacity=".14"/>
      ${flat ? `<ellipse cx="20" cy="47" rx="16" ry="9" fill="none" stroke="${INK}" stroke-width="6"/><ellipse cx="20" cy="47" rx="16" ry="9" fill="none" stroke="#5b5752" stroke-width="3"/>`
        : `<circle cx="20" cy="40" r="15" fill="none" stroke="${INK}" stroke-width="6"/><circle cx="20" cy="40" r="15" fill="none" stroke="#5b5752" stroke-width="3"/>`}
      <circle cx="68" cy="40" r="15" fill="none" stroke="${INK}" stroke-width="6"/><circle cx="68" cy="40" r="15" fill="none" stroke="#5b5752" stroke-width="3"/>
      <path d="M20 ${flat ? 47 : 40} L36 40 L60 20 L30 20 Z M36 40 L28 14 M60 20 L68 40 M60 20 L57 10" fill="none" stroke="${INK}" stroke-width="5.4" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M20 ${flat ? 47 : 40} L36 40 L60 20 L30 20 Z M36 40 L28 14 M60 20 L68 40 M60 20 L57 10" fill="none" stroke="#e8705c" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/>
      <rect x="21" y="9" width="15" height="6" rx="3" fill="#3d4a7a" ${ST2}/><path d="M51 10 h12" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      ${flat ? `<path d="M6 32 q-4 -6 2 -9 M2 40 h-1" fill="none" ${ST2}/>` : ''}`, { wobble: 's', label: flat ? 'bike (flat tyre)' : 'bike' });
  // Maya's lemonade stand.
  const lemonadeStand = (broken = true) => svg('0 0 100 100', `<ellipse cx="50" cy="96" rx="44" ry="4" fill="#000" opacity=".14"/>
      ${broken ? `<rect x="10" y="62" width="70" height="12" rx="3" fill="#c48a55" ${ST} transform="rotate(14 45 68)"/><rect x="14" y="80" width="40" height="8" rx="2" fill="#c48a55" ${ST} transform="rotate(-10 34 84)"/>
        <path d="M54 92 L70 70 L96 82 L80 96Z" fill="#f2c14e" ${ST}/><path d="M62 80 L88 90" stroke="#fff" stroke-width="4"/><circle cx="24" cy="90" r="5" fill="#f2c14e" ${ST2}/><circle cx="12" cy="84" r="4" fill="#f2c14e" ${ST2}/>`
        : `<rect x="16" y="30" width="5" height="40" fill="#9a6a43" ${ST2}/><rect x="79" y="30" width="5" height="40" fill="#9a6a43" ${ST2}/>
        <path d="M8 32 L18 8 H82 L92 32Z" fill="#f2c14e" ${ST}/><path d="M30 8 L26 32 M50 8 V32 M70 8 L74 32" stroke="#fff" stroke-width="5"/><path d="M8 32 L18 8 H82 L92 32Z" fill="none" ${ST}/>
        <rect x="10" y="56" width="80" height="38" rx="3" fill="#c48a55" ${ST}/><rect x="16" y="64" width="68" height="16" rx="3" fill="#fff8e6" ${ST2}/>
        <text x="50" y="76" text-anchor="middle" font-family="system-ui, Roboto, sans-serif" font-weight="900" font-size="10" fill="${INK}">LEMONADE</text>
        <path d="M32 56 V40 Q32 34 38 34 H44 Q50 34 50 40 V56Z" fill="#fff59a" opacity=".9" ${ST2}/><rect x="58" y="44" width="10" height="12" rx="2" fill="#fff59a" ${ST2}/><rect x="72" y="46" width="9" height="10" rx="2" fill="#fff59a" ${ST2}/>`}`,
  { wobble: 'l', label: broken ? 'lemonade stand (broken)' : 'lemonade stand' });
  // Sam's treehouse in a big tree.
  const treehouse = (broken = true) => svg('0 0 140 180', `<ellipse cx="70" cy="174" rx="44" ry="6" fill="#000" opacity=".14"/>
      <path d="M58 174 L62 70 L80 70 L84 174Z" fill="#8a6244" ${ST}/>
      <circle cx="30" cy="60" r="28" fill="#6f9f4f" ${ST}/><circle cx="110" cy="60" r="28" fill="#6f9f4f" ${ST}/><circle cx="70" cy="40" r="38" fill="#8dbb62" ${ST}/>
      ${broken ? `<rect x="30" y="84" width="34" height="7" rx="2" fill="#c48a55" ${ST} transform="rotate(-12 47 87)"/><rect x="86" y="80" width="26" height="7" rx="2" fill="#c48a55" ${ST} transform="rotate(30 99 83)"/>
        <rect x="40" y="150" width="30" height="7" rx="2" fill="#c48a55" ${ST} transform="rotate(8 55 153)"/><path d="M36 60 L52 52 L58 64" fill="none" ${ST}/>`
        : `<rect x="34" y="88" width="74" height="8" rx="2" fill="#9a6a43" ${ST}/><rect x="40" y="56" width="62" height="34" rx="3" fill="#e0b070" ${ST}/>
        <path d="M34 58 L71 30 L108 58Z" fill="#cf6a50" ${ST}/><rect x="52" y="64" width="16" height="14" rx="2" fill="#ffe39a" ${ST2}/><rect x="78" y="66" width="12" height="22" rx="2" fill="#7d5a3c" ${ST2}/>
        <path d="M46 96 V170 M58 96 V170" ${ST2}/><path d="M46 110 H58 M46 124 H58 M46 138 H58 M46 152 H58 M46 166 H58" stroke="${INK}" stroke-width="2.4"/>
        <path d="M100 96 l8 14 l-14 0Z" fill="#5b8de0" ${ST2}/>`}`,
  { wobble: 'l', label: broken ? 'treehouse (broken)' : 'treehouse' });

  /* ---------------- school (inside) ---------------- */
  const desk = () => svg('0 0 56 56', `<ellipse cx="28" cy="52" rx="24" ry="4" fill="#000" opacity=".14"/>
      <rect x="16" y="3" width="24" height="9" rx="3" fill="#5b8de0" ${ST}/><rect x="15" y="10" width="26" height="12" rx="3" fill="#7aa3ea" ${ST}/>
      <rect x="10" y="38" width="5" height="13" fill="#8a6244" ${ST2}/><rect x="41" y="38" width="5" height="13" fill="#8a6244" ${ST2}/>
      <rect x="4" y="20" width="48" height="22" rx="3" fill="#d9b483" ${ST}/><rect x="11" y="24" width="15" height="11" rx="1.5" fill="#e8705c" ${ST2}/><path d="M31 30 l14 -4" stroke="#f2c14e" stroke-width="3" stroke-linecap="round"/>`,
  { wobble: 'l', label: 'desk' });
  const teacherDesk = () => svg('0 0 100 64', `<ellipse cx="50" cy="60" rx="46" ry="4" fill="#000" opacity=".14"/>
      <rect x="8" y="34" width="10" height="26" fill="#8a6244" ${ST}/><rect x="82" y="34" width="10" height="26" fill="#8a6244" ${ST}/>
      <rect x="4" y="18" width="92" height="20" rx="3" fill="#b9875a" ${ST}/><rect x="20" y="38" width="60" height="14" fill="#a0724c" ${ST2}/>
      <rect x="12" y="8" width="26" height="12" rx="2" fill="#fff" ${ST2} transform="rotate(-6 25 14)"/><circle cx="70" cy="12" r="7" fill="#e8705c" ${ST2}/><path d="M70 5 q2 -3 5 -3" fill="none" ${ST2}/>`,
  { wobble: 'l', label: "teacher's desk" });
  const whiteboard = (clean = false) => svg('0 0 150 60', `<rect x="4" y="4" width="142" height="46" rx="3" fill="#fbfbf7" ${ST}/><rect x="40" y="48" width="70" height="7" rx="2" fill="#9a9a9a" ${ST2}/>
      ${clean ? `<text x="75" y="35" text-anchor="middle" font-family="system-ui, Roboto, sans-serif" font-weight="900" font-size="20" fill="#3d6fd0">SCHOOL</text><path d="M16 14 l4 4 l8 -9" fill="none" stroke="#5fae5a" stroke-width="2.4"/><path d="M126 12 l2 5 l5 1 l-4 3 l1 5 l-4 -3 l-4 3 l1 -5 l-4 -3 l5 -1z" fill="#f2c14e"/>`
        : `<path d="M14 18 q20 -8 40 4 t44 -2 M20 34 q30 10 60 -2 t50 6" fill="none" stroke="#8fb0e8" stroke-width="7" opacity=".6" stroke-linecap="round"/><path d="M60 8 v14 M100 6 q4 10 0 20" stroke="#9fb3bd" stroke-width="3" opacity=".7"/>`}`,
  { wobble: 's', label: clean ? 'whiteboard' : 'whiteboard (smudged)' });
  const bookshelf = (full = true) => {
    const books = (y, n, seed) => Array.from({ length: n }, (_, i) => {
      const c = ['#e8705c', '#5b8de0', '#5fae5a', '#f2c14e', '#9b6fd0', '#4bb3b0'][(i + seed) % 6], h = 16 + ((i * 7 + seed) % 5);
      return `<rect x="${11 + i * 11}" y="${y + 21 - h}" width="9" height="${h}" rx="1.5" fill="${c}" ${ST2}/>`;
    }).join('');
    return svg('0 0 96 84', `<ellipse cx="48" cy="81" rx="44" ry="3" fill="#000" opacity=".14"/><rect x="4" y="3" width="88" height="78" rx="3" fill="#9a6a43" ${ST}/>
      ${[7, 31, 55].map((y) => `<rect x="9" y="${y}" width="78" height="21" fill="#6e4a2f"/>`).join('')}
      ${books(7, 7, 1)}${full ? books(31, 7, 3) : `<rect x="14" y="42" width="22" height="8" rx="1.5" fill="#5b8de0" ${ST2} transform="rotate(-8 25 46)"/>`}${books(55, 6, 5)}`,
    { wobble: 's', label: full ? 'bookshelf' : 'bookshelf (empty shelf)' });
  };
  const readingTable = () => svg('0 0 100 60', `<ellipse cx="50" cy="56" rx="44" ry="4" fill="#000" opacity=".14"/>
      ${[[14, 44], [86, 44], [50, 52]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#e8705c" ${ST}/>`).join('')}
      <ellipse cx="50" cy="30" rx="40" ry="18" fill="#d9b483" ${ST}/><rect x="30" y="22" width="16" height="12" rx="1.5" fill="#5b8de0" ${ST2}/><rect x="52" y="24" width="18" height="10" rx="1.5" fill="#fff" ${ST2}/>`,
  { wobble: 'l', label: 'reading table' });
  const easel = () => svg('0 0 60 96', `<ellipse cx="30" cy="92" rx="22" ry="4" fill="#000" opacity=".14"/>
      <path d="M14 92 L30 6 L46 92 M30 6 V92" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M14 92 L30 6 L46 92 M30 6 V92" fill="none" stroke="#c48a55" stroke-width="2.6" stroke-linecap="round"/>
      <rect x="6" y="14" width="48" height="40" rx="2" fill="#fff" ${ST}/><circle cx="20" cy="28" r="6" fill="#f2c14e"/><path d="M8 48 q12 -14 22 -4 q10 -10 22 0 V52 H8Z" fill="#5fae5a"/><rect x="4" y="54" width="52" height="5" rx="2" fill="#c48a55" ${ST2}/>`,
  { wobble: 'l', label: 'easel' });
  const paints = () => svg('0 0 50 32', [['#e8705c', 4], ['#5b8de0', 18], ['#f2c14e', 32]].map(([c, x]) => `<rect x="${x}" y="10" width="13" height="18" rx="3" fill="#fff" ${ST2}/><rect x="${x}" y="10" width="13" height="7" rx="2" fill="${c}" ${ST2}/>`).join('') + `<path d="M40 8 l6 -6" stroke="#c48a55" stroke-width="3"/>`,
  { label: 'paint pots' });
  const canteenTable = () => svg('0 0 128 70', `<ellipse cx="64" cy="66" rx="60" ry="4" fill="#000" opacity=".14"/>
      <rect x="10" y="4" width="108" height="10" rx="4" fill="#5b8de0" ${ST}/><rect x="10" y="54" width="108" height="10" rx="4" fill="#5b8de0" ${ST}/>
      <rect x="4" y="16" width="120" height="34" rx="5" fill="#f3ead6" ${ST}/><circle cx="30" cy="33" r="8" fill="#fff" ${ST2}/><circle cx="64" cy="33" r="8" fill="#fff" ${ST2}/><circle cx="98" cy="33" r="8" fill="#fff" ${ST2}/><rect x="44" y="26" width="8" height="12" rx="2" fill="#fff59a" ${ST2}/>`,
  { wobble: 'l', label: 'canteen table' });
  const counter = () => svg('0 0 150 76', `<ellipse cx="75" cy="72" rx="70" ry="4" fill="#000" opacity=".14"/>
      <rect x="4" y="30" width="142" height="40" rx="3" fill="#c9ced9" ${ST}/><rect x="2" y="22" width="146" height="12" rx="3" fill="#e9ecf2" ${ST}/>
      <path d="M40 34 V70 M75 34 V70 M110 34 V70" ${ST2} opacity=".5"/>
      <ellipse cx="30" cy="20" rx="20" ry="8" fill="#c48a55" ${ST}/><circle cx="22" cy="14" r="6" fill="#e8705c" ${ST2}/><circle cx="36" cy="13" r="6" fill="#5fae5a" ${ST2}/><circle cx="29" cy="8" r="6" fill="#e8705c" ${ST2}/>
      <rect x="62" y="12" width="40" height="12" rx="3" fill="#9fb3bd" ${ST2}/><path d="M118 22 V8 Q118 4 124 4 H132 Q138 4 138 8 V22" fill="#f3ead6" ${ST}/><path d="M122 4 q2 -6 6 -2" fill="none" ${ST2}/>`,
  { wobble: 'l', label: 'serving counter' });
  const ballBasket = (full = false) => svg('0 0 70 64', `<ellipse cx="35" cy="60" rx="30" ry="4" fill="#000" opacity=".14"/>
      ${full ? `<circle cx="22" cy="20" r="10" fill="#f0a04b" ${ST}/><circle cx="46" cy="18" r="10" fill="#fff" ${ST}/><circle cx="34" cy="11" r="10" fill="#e8705c" ${ST}/><circle cx="34" cy="25" r="10" fill="#5b8de0" ${ST}/>` : ''}
      <path d="M8 24 L14 58 H56 L62 24Z" fill="rgba(200,200,210,.35)" ${ST}/><path d="M11 36 H59 M12.5 47 H57.5 M24 24 L26 58 M35 24 V58 M46 24 L44 58" ${ST2}/><rect x="5" y="20" width="60" height="6" rx="3" fill="#7d7a74" ${ST}/>`,
  { wobble: 's', label: full ? 'ball basket (full)' : 'ball basket (empty)' });
  const wallBars = () => svg('0 0 130 70', `<path d="M10 4 V68 M120 4 V68" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M10 4 V68 M120 4 V68" stroke="#c48a55" stroke-width="4" stroke-linecap="round"/>${[12, 24, 36, 48, 60].map((y) => `<path d="M10 ${y} H120" stroke="${INK}" stroke-width="5"/><path d="M10 ${y} H120" stroke="#e0b070" stroke-width="2.4"/>`).join('')}`,
  { wobble: 's', label: 'wall bars' });
  const banner = (up = true) => svg('0 0 150 56', up ? `<path d="M6 8 Q75 18 144 8" fill="none" ${ST2}/>
      <rect x="14" y="12" width="122" height="30" rx="4" fill="#fff8e6" ${ST}/><text x="75" y="33" text-anchor="middle" font-family="system-ui, Roboto, sans-serif" font-weight="900" font-size="15" fill="#e8705c">WELCOME!</text>
      ${[20, 50, 80, 110].map((x, i) => `<path d="M${x} 42 l8 10 l8 -10Z" fill="${['#5b8de0', '#f2c14e', '#5fae5a', '#9b6fd0'][i]}" ${ST2}/>`).join('')}`
    : `<circle cx="10" cy="8" r="3" fill="${INK}"/><circle cx="140" cy="8" r="3" fill="${INK}"/>`, { wobble: 's', label: up ? 'banner' : 'banner hooks' });
  const sconce = (on = false) => svg('0 0 36 44', `${on ? '<circle cx="18" cy="20" r="18" fill="#ffe39a" opacity=".55"/>' : ''}
      <rect x="14" y="30" width="8" height="12" rx="2" fill="#7d7a74" ${ST2}/><path d="M6 30 L11 12 H25 L30 30Z" fill="${on ? '#ffe39a' : '#9fb3bd'}" ${ST}/>${on ? '' : `<path d="M13 17 l4 5 l-3 4" fill="none" ${ST2}/>`}`,
  { wobble: 's', label: on ? 'wall lamp (on)' : 'wall lamp (broken)' });
  const lockers = () => svg('0 0 130 54', [0, 1, 2].map((i) => {
    const x = 4 + i * 41, c = ['#5b8de0', '#e8705c', '#5fae5a'][i];
    return `<rect x="${x}" y="2" width="40" height="50" rx="2" fill="${c}" ${ST}/><path d="M${x + 8} 10 h24 M${x + 8} 15 h24 M${x + 8} 20 h24" stroke="#fff" stroke-width="2" opacity=".6"/><rect x="${x + 30}" y="28" width="4" height="10" rx="1" fill="${INK}"/>`;
  }).join(''), { wobble: 's', label: 'lockers' });
  const plant = () => svg('0 0 44 64', `<ellipse cx="22" cy="60" rx="16" ry="4" fill="#000" opacity=".14"/><path d="M22 40 Q8 30 6 12 Q18 18 22 36 Q24 14 34 4 Q36 22 24 38 Q34 28 40 26 Q36 38 24 42" fill="#6f9f4f" ${ST}/><path d="M10 40 H34 L30 60 H14Z" fill="#cf6a50" ${ST}/>`,
  { wobble: 'l', label: 'plant' });
  const schoolDoors = (locked = true) => svg('0 0 144 60', `<rect x="4" y="4" width="136" height="52" rx="3" fill="#7d5a3c" ${ST}/>
      ${locked ? `<rect x="10" y="10" width="60" height="42" fill="#b07a4c" ${ST2}/><rect x="74" y="10" width="60" height="42" fill="#b07a4c" ${ST2}/><rect x="20" y="16" width="40" height="16" rx="2" fill="#cfe7ee" ${ST2}/><rect x="84" y="16" width="40" height="16" rx="2" fill="#cfe7ee" ${ST2}/>
        <path d="M40 40 Q72 52 104 40" fill="none" stroke="#7d7a74" stroke-width="4" stroke-dasharray="5 3"/><rect x="64" y="40" width="16" height="13" rx="3" fill="#f2c14e" ${ST2}/>`
      : `<rect x="10" y="10" width="124" height="42" fill="#b9d68c" ${ST2}/><rect x="10" y="10" width="14" height="42" fill="#b07a4c" ${ST2}/><rect x="120" y="10" width="14" height="42" fill="#b07a4c" ${ST2}/>`}`,
  { wobble: 's', label: locked ? 'front doors (locked)' : 'front doors (open)' });
  const reception = () => svg('0 0 80 60', `<ellipse cx="40" cy="56" rx="36" ry="4" fill="#000" opacity=".14"/><rect x="4" y="20" width="72" height="36" rx="4" fill="#4bb3b0" ${ST}/><rect x="2" y="14" width="76" height="10" rx="3" fill="#e9ecf2" ${ST}/>
      <rect x="44" y="0" width="24" height="16" rx="2" fill="#3d4a7a" ${ST2}/><path d="M14 14 a5 5 0 0 1 10 0Z" fill="#f2c14e" ${ST2}/><path d="M10 34 h60" stroke="#fff" stroke-width="2" opacity=".6"/>`,
  { wobble: 'l', label: 'reception desk' });

  /* ---------------- school (outside) ---------------- */
  const climbingFrame = (broken = true) => svg('0 0 140 120', `<ellipse cx="70" cy="114" rx="64" ry="6" fill="#000" opacity=".14"/>
      <path d="M14 114 L34 14 L54 114 M86 114 L106 14 L126 114" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
      <path d="M14 114 L34 14 L54 114 M86 114 L106 14 L126 114" fill="none" stroke="#c48a55" stroke-width="5" stroke-linecap="round"/>
      ${broken ? `<path d="M34 16 L80 26" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M34 16 L80 26" stroke="#e0b070" stroke-width="5" stroke-linecap="round"/><rect x="92" y="96" width="34" height="9" rx="3" fill="#e0b070" ${ST2} transform="rotate(18 108 100)"/>`
        : `<path d="M34 16 H106" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M34 16 H106" stroke="#e0b070" stroke-width="5" stroke-linecap="round"/>
        ${[40, 62, 84].map((y) => `<path d="M${30 - (y - 14) * 0.2} ${y} H${110 + (y - 14) * 0.2}" stroke="${INK}" stroke-width="5"/><path d="M${30 - (y - 14) * 0.2} ${y} H${110 + (y - 14) * 0.2}" stroke="#f2c14e" stroke-width="2.4"/>`).join('')}
        <path d="M70 16 V60" stroke="${INK}" stroke-width="3"/><circle cx="70" cy="64" r="6" fill="#e8705c" ${ST2}/>`}`,
  { wobble: 'l', label: broken ? 'climbing frame (broken)' : 'climbing frame' });
  const sandpit = () => svg('0 0 110 80', `<ellipse cx="55" cy="74" rx="52" ry="5" fill="#000" opacity=".14"/><rect x="4" y="8" width="102" height="64" rx="6" fill="#b07a4c" ${ST}/><rect x="12" y="15" width="86" height="50" rx="4" fill="#f3d98f" ${ST2}/>
      <path d="M22 50 q10 -8 20 0 M60 30 q8 -6 16 0" fill="none" stroke="#d9b65e" stroke-width="2.4"/><path d="M70 46 h16 l-2 14 h-12z" fill="#e8705c" ${ST2}/><path d="M28 26 l12 10" stroke="#5b8de0" stroke-width="4" stroke-linecap="round"/><ellipse cx="42" cy="37" rx="5" ry="3" fill="#5b8de0" ${ST2}/>`,
  { wobble: 'l', label: 'sandpit' });
  const vegBed = (grown = false) => svg('0 0 100 64', `<ellipse cx="50" cy="60" rx="46" ry="4" fill="#000" opacity=".14"/><rect x="4" y="12" width="92" height="46" rx="4" fill="#9a6a43" ${ST}/><rect x="11" y="18" width="78" height="32" rx="3" fill="#6e4a2f"/>
      ${grown ? [22, 42, 62, 80].map((x, i) => i % 2 ? `<path d="M${x} 42 q-8 -14 0 -22 q8 8 0 22" fill="#5fae5a" ${ST2}/><path d="M${x - 7} 40 q-6 -8 2 -12" fill="#7cc06b" ${ST2}/>` : `<path d="M${x} 44 l-4 -10 l4 3 l4 -3z" fill="#f0a04b" ${ST2}/><path d="M${x} 34 q-6 -10 -2 -16 M${x} 34 q6 -10 2 -16" fill="none" stroke="#5fae5a" stroke-width="3"/>`).join('')
        : `<path d="M18 30 h64 M18 40 h64" stroke="#8a6244" stroke-width="2" stroke-dasharray="6 6"/>`}`,
  { wobble: 'l', label: grown ? 'vegetable bed (growing)' : 'vegetable bed (empty)' });
  const goal = (broken = true) => svg('0 0 150 90', `<ellipse cx="75" cy="86" rx="70" ry="4" fill="#000" opacity=".12"/>
      <path d="M14 86 V10 H136 V86" fill="none" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/><path d="M14 86 V10 H136 V86" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>
      ${broken ? `<path d="M18 14 L40 40 M60 14 L48 34 M100 14 L110 30" stroke="#9fb3bd" stroke-width="2"/><path d="M110 30 q8 20 -4 40" fill="none" stroke="#9fb3bd" stroke-width="2"/>`
        : `<g stroke="#9fb3bd" stroke-width="1.6">${[30, 46, 62, 78, 94, 110, 126].map((x) => `<path d="M${x} 14 V84"/>`).join('')}${[26, 40, 54, 68, 82].map((y) => `<path d="M18 ${y} H132"/>`).join('')}</g>`}`,
  { wobble: 's', label: broken ? 'goal (torn net)' : 'goal' });
  const raceFlag = (n = 1, next = false) => svg('0 0 40 64', `<ellipse cx="12" cy="60" rx="9" ry="3" fill="#000" opacity=".15"/><path d="M12 60 V6" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <path d="M13 7 L38 16 L13 26Z" fill="${next ? '#e8705c' : '#f2c14e'}" ${ST2}/><text x="22" y="20" text-anchor="middle" font-family="system-ui, Roboto, sans-serif" font-weight="900" font-size="10" fill="#fff" stroke="${INK}" stroke-width=".6">${n}</text>`,
  { label: 'race flag' });
  const hamster = () => svg('0 0 40 30', `<ellipse cx="20" cy="27" rx="14" ry="3" fill="#000" opacity=".15"/><ellipse cx="20" cy="18" rx="15" ry="10" fill="#e0a865" ${ST}/><ellipse cx="22" cy="21" rx="8" ry="5" fill="#fbe6c4"/>
      <circle cx="11" cy="10" r="4" fill="#e0a865" ${ST2}/><circle cx="25" cy="9" r="4" fill="#e0a865" ${ST2}/><circle cx="14" cy="16" r="1.8" fill="${INK}"/><circle cx="24" cy="16" r="1.8" fill="${INK}"/><circle cx="19" cy="20" r="1.4" fill="#e8705c"/>`,
  { label: 'hamster' });
  const cage = (pet = false) => svg('0 0 60 56', `<ellipse cx="30" cy="53" rx="26" ry="3" fill="#000" opacity=".14"/><rect x="6" y="40" width="48" height="12" rx="3" fill="#5b8de0" ${ST}/>
      ${pet ? `<g transform="translate(13 20) scale(.85)">${''}<ellipse cx="20" cy="18" rx="15" ry="10" fill="#e0a865" ${ST2}/><circle cx="14" cy="16" r="1.8" fill="${INK}"/><circle cx="24" cy="16" r="1.8" fill="${INK}"/></g>` : ''}
      <path d="M8 40 V16 Q30 0 52 16 V40" fill="none" ${ST2}/>${[16, 24, 32, 40, 48].map((x) => `<path d="M${x} 40 V${x < 30 ? 14 - (x - 16) * 0.5 : 8 + (x - 32) * 0.5}" stroke="${INK}" stroke-width="1.6"/>`).join('')}`,
  { wobble: 's', label: pet ? 'hamster cage' : 'hamster cage (empty)' });

  /* ---------------- survival ---------------- */
  const waterTap = () => svg('0 0 40 60', `<ellipse cx="20" cy="57" rx="14" ry="3" fill="#000" opacity=".15"/><rect x="13" y="22" width="14" height="34" rx="3" fill="#9fb3bd" ${ST}/>
      <ellipse cx="20" cy="20" rx="17" ry="7" fill="#5b8de0" ${ST}/><ellipse cx="20" cy="19" rx="11" ry="3.5" fill="#a9d4f5"/><path d="M20 18 q4 -12 9 -8" fill="none" stroke="#7cc3f0" stroke-width="3" stroke-linecap="round"/><circle cx="29" cy="12" r="2" fill="#7cc3f0"/>`,
  { wobble: 's', label: 'water fountain' });

  /* ---------------- mall ---------------- */
  const shopSign = (text = 'SHOP', color = '#e8705c') => svg('0 0 120 34', `<rect x="3" y="3" width="114" height="28" rx="6" fill="${color}" ${ST}/>
      <text x="60" y="23" text-anchor="middle" font-family="system-ui, Roboto, sans-serif" font-weight="900" font-size="15" fill="#fff" stroke="${INK}" stroke-width=".8">${text}</text>`, { label: `sign ${text}` });
  const fountain = (on = false) => svg('0 0 130 96', `<ellipse cx="65" cy="88" rx="62" ry="7" fill="#000" opacity=".14"/>
      <ellipse cx="65" cy="66" rx="60" ry="24" fill="#c9ced9" ${ST}/><ellipse cx="65" cy="62" rx="50" ry="17" fill="${on ? '#7cc3f0' : '#b9b1a3'}" ${ST2}/>
      ${on ? `<path d="M40 62 q4 4 10 0 M78 66 q4 4 10 0" fill="none" stroke="#fff" stroke-width="2"/>` : `<path d="M44 58 l8 6 l-4 6 M84 60 l-6 6" fill="none" stroke="#8a8378" stroke-width="2"/>`}
      <rect x="58" y="30" width="14" height="32" rx="3" fill="#e9ecf2" ${ST}/><ellipse cx="65" cy="30" rx="20" ry="7" fill="#e9ecf2" ${ST}/>
      ${on ? `<path d="M65 28 q-4 -22 -22 -14 M65 28 q4 -22 22 -14 M65 28 V6" fill="none" stroke="#7cc3f0" stroke-width="4" stroke-linecap="round"/><circle cx="43" cy="16" r="3" fill="#7cc3f0"/><circle cx="87" cy="16" r="3" fill="#7cc3f0"/>` : ''}`,
  { wobble: 'l', label: on ? 'fountain (working)' : 'fountain (dry)' });
  const fuseBox = (on = false) => svg('0 0 50 60', `<rect x="5" y="4" width="40" height="52" rx="4" fill="#9fb3bd" ${ST}/><rect x="11" y="10" width="28" height="30" rx="2" fill="#e9ecf2" ${ST2}/>
      ${[0, 1, 2].map((i) => `<rect x="${14 + i * 8.5}" y="14" width="6" height="16" rx="2" fill="${on ? '#5fae5a' : i === 1 ? '#e9ecf2' : '#3d4a7a'}" ${ST2}/>`).join('')}
      <path d="M23 42 l-4 7 h5 l-3 6" fill="none" stroke="#f2c14e" stroke-width="2.6"/><circle cx="37" cy="47" r="3.5" fill="${on ? '#5fae5a' : '#e8705c'}" ${ST2}/>`,
  { wobble: 's', label: on ? 'fuse box (on)' : 'fuse box (off)' });
  const escalator = () => svg('0 0 90 110', `<ellipse cx="45" cy="106" rx="40" ry="4" fill="#000" opacity=".14"/><path d="M8 104 L60 8 H84 L32 104Z" fill="#c9ced9" ${ST}/>
      ${Array.from({ length: 9 }, (_, i) => `<path d="M${14 + i * 5.8} ${93 - i * 10.6} h22" stroke="#7d7a74" stroke-width="2"/>`).join('')}<path d="M4 100 L58 4 M30 106 L84 10" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`,
  { wobble: 's', label: 'escalator' });
  const lift = (on = false) => svg('0 0 96 80', `<rect x="4" y="4" width="88" height="72" rx="4" fill="#9fb3bd" ${ST}/><rect x="14" y="20" width="33" height="54" fill="#e9ecf2" ${ST2}/><rect x="49" y="20" width="33" height="54" fill="#e9ecf2" ${ST2}/>
      <rect x="34" y="6" width="28" height="11" rx="3" fill="${INK}"/><path d="M42 14 l4 -5 l4 5 M52 9 l4 5 l4 -5" fill="none" stroke="${on ? '#f2c14e' : '#5a5a5a'}" stroke-width="2"/>`,
  { wobble: 's', label: on ? 'lift (working)' : 'lift (no power)' });
  const toyShelf = () => svg('0 0 96 84', `<ellipse cx="48" cy="81" rx="44" ry="3" fill="#000" opacity=".14"/><rect x="4" y="3" width="88" height="78" rx="3" fill="#f2c14e" ${ST}/>
      <rect x="9" y="8" width="78" height="32" fill="#fff8e6"/><rect x="9" y="45" width="78" height="31" fill="#fff8e6"/>
      <circle cx="24" cy="26" r="9" fill="#c48a55" ${ST2}/><circle cx="18" cy="17" r="4" fill="#c48a55" ${ST2}/><circle cx="30" cy="17" r="4" fill="#c48a55" ${ST2}/><circle cx="52" cy="30" r="9" fill="#e8705c" ${ST2}/><path d="M66 38 l8 -22 l8 22z" fill="#5b8de0" ${ST2}/>
      <rect x="14" y="60" width="14" height="14" fill="#5fae5a" ${ST2}/><rect x="30" y="60" width="14" height="14" fill="#e8705c" ${ST2}/><rect x="22" y="47" width="14" height="13" fill="#5b8de0" ${ST2}/><rect x="56" y="54" width="26" height="20" rx="4" fill="#9b6fd0" ${ST2}/>`,
  { wobble: 's', label: 'toy shelf' });
  const freezer = () => svg('0 0 110 70', `<ellipse cx="55" cy="66" rx="52" ry="4" fill="#000" opacity=".14"/><rect x="4" y="22" width="102" height="42" rx="4" fill="#e9ecf2" ${ST}/>
      <rect x="10" y="10" width="90" height="16" rx="3" fill="#cfe7ee" ${ST2}/>${['#f6c3d4', '#fff1b5', '#c9a07a', '#b8e0c0', '#f0a04b'].map((c, i) => `<rect x="${14 + i * 17}" y="13" width="14" height="10" rx="2" fill="${c}" ${ST2}/>`).join('')}
      <path d="M20 40 h70" stroke="#9fb3bd" stroke-width="2"/>`, { wobble: 'l', label: 'ice cream freezer' });
  const clockWall = () => svg('0 0 100 70', `<rect x="3" y="3" width="94" height="64" rx="5" fill="#9b6fd0" ${ST}/>${[[24, 24, 14, 0], [64, 22, 12, 3], [44, 50, 12, 7], [80, 50, 10, 10]].map(([x, y, r, h]) => {
      const a = (h / 12) * Math.PI * 2; return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${ST2}/><path d="M${x} ${y} L${x + Math.sin(a) * r * 0.55} ${y - Math.cos(a) * r * 0.55} M${x} ${y} V${y - r * 0.8}" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`;
    }).join('')}`, { wobble: 's', label: 'clock wall' });
  const fruitStand = () => svg('0 0 110 70', `<ellipse cx="55" cy="66" rx="52" ry="4" fill="#000" opacity=".14"/>${[['#e8705c', 4], ['#f2c14e', 40], ['#5fae5a', 76]].map(([c, x]) => `<rect x="${x}" y="30" width="32" height="34" rx="3" fill="#c48a55" ${ST}/>
      ${[0, 1, 2].map((i) => `<circle cx="${x + 8 + i * 8}" cy="${28 - (i % 2) * 4}" r="6" fill="${c}" ${ST2}/>`).join('')}`).join('')}`, { wobble: 'l', label: 'fruit crates' });
  const pizzaOven = () => svg('0 0 100 90', `<ellipse cx="50" cy="86" rx="46" ry="4" fill="#000" opacity=".14"/><rect x="8" y="50" width="84" height="34" fill="#9a6a43" ${ST}/>
      <path d="M12 52 Q50 0 88 52Z" fill="#cf6a50" ${ST}/><path d="M34 52 Q50 26 66 52Z" fill="${INK}"/><path d="M42 52 q4 -12 8 -4 q4 -10 8 4z" fill="#f0a04b"/>
      <path d="M22 40 h10 M66 36 h10 M44 20 h10" stroke="#a8503c" stroke-width="2"/>`, { wobble: 'l', label: 'pizza oven' });
  const cinemaScreen = () => svg('0 0 190 64', `<rect x="4" y="4" width="182" height="52" rx="4" fill="#3d4a7a" ${ST}/><rect x="12" y="10" width="166" height="40" rx="2" fill="#dfe9f5"/>
      <path d="M40 44 q20 -24 40 0 q14 -14 28 0" fill="#5fae5a" opacity=".7"/><circle cx="140" cy="22" r="8" fill="#f2c14e" opacity=".8"/>`, { wobble: 's', label: 'cinema screen' });
  const cinemaSeats = () => svg('0 0 160 48', `<ellipse cx="80" cy="45" rx="76" ry="3" fill="#000" opacity=".12"/>${Array.from({ length: 6 }, (_, i) => `<rect x="${6 + i * 25}" y="6" width="22" height="20" rx="5" fill="#d95f5f" ${ST2}/><rect x="${4 + i * 25}" y="22" width="26" height="18" rx="5" fill="#e8705c" ${ST2}/>`).join('')}`,
  { wobble: 's', label: 'cinema seats' });
  const planter = (ok = false) => svg('0 0 90 64', `<ellipse cx="45" cy="60" rx="42" ry="4" fill="#000" opacity=".14"/><rect x="6" y="30" width="78" height="28" rx="4" fill="#c48a55" ${ST}/>
      ${ok ? [18, 34, 50, 66, 76].map((x, i) => `<path d="M${x} 32 V${14 + (i % 2) * 6}" stroke="#5fae5a" stroke-width="3"/><circle cx="${x}" cy="${12 + (i % 2) * 6}" r="6" fill="${['#e8705c', '#f2c14e', '#9b6fd0', '#f6c3d4', '#5b8de0'][i]}" ${ST2}/>`).join('')
        : [20, 40, 60, 74].map((x) => `<path d="M${x} 32 q2 -10 8 -12" fill="none" stroke="#a8a060" stroke-width="3"/><circle cx="${x + 9}" cy="${21}" r="4" fill="#c9b07c" ${ST2}/>`).join('')}`,
  { wobble: 'l', label: ok ? 'planter (watered)' : 'planter (dry)' });
  const balloonArch = (n = 0) => svg('0 0 150 110', `<ellipse cx="75" cy="106" rx="70" ry="4" fill="#000" opacity=".12"/><path d="M14 106 V60 Q14 12 75 12 Q136 12 136 60 V106" fill="none" stroke="${INK}" stroke-width="5"/><path d="M14 106 V60 Q14 12 75 12 Q136 12 136 60 V106" fill="none" stroke="#c9ced9" stroke-width="2.4"/>
      ${[[14, 70], [24, 30], [75, 12], [126, 30], [136, 70]].slice(0, n).map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="13" fill="${['#e8705c', '#f2c14e', '#5b8de0', '#5fae5a', '#9b6fd0'][i]}" ${ST2}/>`).join('')}`,
  { wobble: 's', label: `balloon arch (${n})` });
  const ribbon = (cut = false) => svg('0 0 160 80', `<ellipse cx="80" cy="76" rx="76" ry="4" fill="#000" opacity=".12"/><rect x="8" y="20" width="10" height="56" rx="3" fill="#f2c14e" ${ST}/><rect x="142" y="20" width="10" height="56" rx="3" fill="#f2c14e" ${ST}/>
      ${cut ? `<path d="M18 30 q10 20 4 36 M142 30 q-10 20 -4 36" fill="none" stroke="#e8705c" stroke-width="6" stroke-linecap="round"/>`
        : `<path d="M18 30 Q80 40 142 30" fill="none" stroke="#e8705c" stroke-width="6"/><path d="M80 36 l-12 -8 v16z M80 36 l12 -8 v16z" fill="#e8705c" ${ST2}/>`}`,
  { wobble: 's', label: cut ? 'ribbon (cut)' : 'ribbon' });

  /* ---------------- seaside ---------------- */
  const lighthouse = (lit = false) => svg('0 0 120 210', `<ellipse cx="60" cy="204" rx="50" ry="6" fill="#000" opacity=".15"/>
      ${lit ? `<path d="M60 34 L0 10 V58Z M60 34 L120 10 V58Z" fill="#fff59a" opacity=".55"/>` : ''}
      <path d="M36 200 L44 50 H76 L84 200Z" fill="#fff" ${ST}/><path d="M40 160 L80 160 L82 186 L38 186Z M42 110 L78 110 L79 134 L41 134Z M44 64 H76 L77 86 H43Z" fill="#e8705c"/>
      <path d="M36 200 L44 50 H76 L84 200Z" fill="none" ${ST}/><rect x="40" y="42" width="40" height="10" rx="2" fill="${INK}"/>
      <rect x="46" y="22" width="28" height="22" rx="2" fill="${lit ? '#fff59a' : '#9fb3bd'}" ${ST}/><path d="M42 22 Q60 2 78 22Z" fill="#e8705c" ${ST}/><rect x="54" y="176" width="12" height="24" rx="5" fill="#7d5a3c" ${ST2}/>`,
  { wobble: 'l', label: lit ? 'lighthouse (lit)' : 'lighthouse (dark)' });
  const fishStall = () => svg('0 0 120 96', `<ellipse cx="60" cy="92" rx="56" ry="4" fill="#000" opacity=".14"/><rect x="12" y="24" width="6" height="66" fill="#8a6244" ${ST2}/><rect x="102" y="24" width="6" height="66" fill="#8a6244" ${ST2}/>
      <path d="M4 26 L14 6 H106 L116 26Z" fill="#5b8de0" ${ST}/>${[0, 1, 2, 3, 4].map((i) => `<path d="M${14 + i * 20} 6 l-4 20 h10z" fill="#fff" opacity=".85"/>`).join('')}
      <rect x="6" y="58" width="108" height="32" rx="3" fill="#c48a55" ${ST}/><rect x="12" y="52" width="96" height="10" rx="3" fill="#cfe7ee" ${ST2}/>
      ${[24, 50, 76].map((x) => `<path d="M${x} 56 q10 -7 20 0 q-10 7 -20 0z M${x + 20} 56 l6 -4 v8z" fill="#9fb3bd" ${ST2}/>`).join('')}`,
  { wobble: 'l', label: 'fish stall' });
  const boat = (tangled = false) => svg('0 0 150 84', `<ellipse cx="75" cy="76" rx="70" ry="7" fill="#2f6f9a" opacity=".35"/><path d="M6 40 H144 L128 74 H22Z" fill="#e8705c" ${ST}/><path d="M12 52 H138" stroke="#fff" stroke-width="4"/>
      <rect x="70" y="4" width="6" height="38" fill="#8a6244" ${ST2}/><path d="M76 8 L108 34 H76Z" fill="#fff8e6" ${ST2}/>
      ${tangled ? `<path d="M20 36 q10 -20 30 -6 q16 12 30 -10 q14 -16 30 8 M30 40 q20 -30 46 -2" fill="none" stroke="#9fb3bd" stroke-width="2.4"/><circle cx="34" cy="26" r="5" fill="#f2c14e" ${ST2}/>`
        : `<path d="M100 40 q10 -10 26 -2 v4 h-26z" fill="#9fb3bd" opacity=".6"/>`}`,
  { wobble: 'l', label: tangled ? 'fishing boat (tangled nets)' : 'fishing boat' });
  const ferry = () => svg('0 0 220 110', `<ellipse cx="110" cy="100" rx="104" ry="9" fill="#2f6f9a" opacity=".35"/><path d="M6 60 H214 L194 98 H26Z" fill="#fff" ${ST}/><path d="M10 72 H210" stroke="#5b8de0" stroke-width="6"/>
      <rect x="50" y="30" width="120" height="32" rx="5" fill="#fff8e6" ${ST}/>${[62, 88, 114, 140].map((x) => `<rect x="${x}" y="37" width="18" height="14" rx="3" fill="#cfe7ee" ${ST2}/>`).join('')}
      <rect x="96" y="8" width="20" height="24" rx="3" fill="#e8705c" ${ST}/><path d="M96 14 h20" stroke="${INK}" stroke-width="3"/>`,
  { wobble: 'l', label: 'ferry' });
  const flagpole = (up = false) => svg('0 0 64 150', `<ellipse cx="14" cy="146" rx="12" ry="4" fill="#000" opacity=".15"/><path d="M14 146 V6" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M14 146 V6" stroke="#e9ecf2" stroke-width="3"/><circle cx="14" cy="6" r="5" fill="#f2c14e" ${ST2}/>
      ${up ? [['#e8705c', '#fff'], ['#5b8de0', '#f2c14e'], ['#5fae5a', '#fff']].map(([a, b], i) => `<rect x="16" y="${14 + i * 30}" width="40" height="24" fill="${a}" ${ST2}/><path d="M16 ${14 + i * 30} l40 24" stroke="${b}" stroke-width="5"/>`).join('')
        : `<path d="M14 120 q20 6 30 20" fill="none" stroke="#9fb3bd" stroke-width="2"/>`}`,
  { wobble: 's', label: up ? 'signal flags (up)' : 'flagpole (empty)' });
  const crates = () => svg('0 0 70 64', `<ellipse cx="35" cy="61" rx="32" ry="3" fill="#000" opacity=".14"/><rect x="4" y="30" width="30" height="30" fill="#c48a55" ${ST}/><rect x="36" y="30" width="30" height="30" fill="#b07a4c" ${ST}/><rect x="18" y="4" width="30" height="28" fill="#c48a55" ${ST}/>
      <path d="M4 30 l30 30 M36 30 l30 30 M18 4 l30 28" stroke="#8a6244" stroke-width="2"/>`, { wobble: 'l', label: 'crates' });
  const rockPool = () => svg('0 0 120 72', `<ellipse cx="60" cy="40" rx="56" ry="28" fill="#9aa0a6" ${ST}/><ellipse cx="58" cy="40" rx="42" ry="18" fill="#7cc3f0" ${ST2}/>
      <path d="M40 38 l4 -9 l3 9 l9 1 l-7 5 l3 9 l-8 -5 l-8 5 l3 -9 l-7 -5z" fill="#f0a04b" ${ST2}/><circle cx="76" cy="44" r="6" fill="#e8705c" ${ST2}/><path d="M70 40 l-6 -6 M82 40 l6 -6" stroke="${INK}" stroke-width="2"/><circle cx="20" cy="22" r="8" fill="#9aa0a6" ${ST2}/>`,
  { wobble: 'l', label: 'rock pool' });
  const umbrella = () => svg('0 0 90 100', `<ellipse cx="45" cy="96" rx="30" ry="4" fill="#000" opacity=".14"/><path d="M45 96 V24" stroke="${INK}" stroke-width="4"/>
      <path d="M4 34 Q45 -6 86 34Z" fill="#fff" ${ST}/><path d="M4 34 Q18 4 30 2 L45 34Z M60 2 Q74 6 86 34 L45 34Z" fill="#e8705c"/><path d="M4 34 Q45 -6 86 34Z" fill="none" ${ST}/>`,
  { wobble: 'l', label: 'beach umbrella' });
  const sandcastle = (built = false) => svg('0 0 90 70', `<ellipse cx="45" cy="66" rx="42" ry="4" fill="#000" opacity=".12"/>${built
    ? `<rect x="12" y="34" width="66" height="30" fill="#f3d98f" ${ST}/><rect x="8" y="22" width="20" height="18" fill="#f3d98f" ${ST}/><rect x="62" y="22" width="20" height="18" fill="#f3d98f" ${ST}/><rect x="34" y="12" width="22" height="24" fill="#f3d98f" ${ST}/>
      <path d="M45 12 V2 l10 4 l-10 4" fill="#e8705c" ${ST2}/><circle cx="20" cy="48" r="3" fill="#fff" ${ST2}/><circle cx="70" cy="48" r="3" fill="#f6c3d4" ${ST2}/><rect x="40" y="46" width="10" height="18" rx="5" fill="#d9b65e"/>`
    : `<path d="M8 64 Q45 22 82 64Z" fill="#f3d98f" ${ST}/>`}`, { wobble: 'l', label: built ? 'sandcastle' : 'sand pile' });
  const lantern = (lit = false) => svg('0 0 34 70', `<ellipse cx="17" cy="67" rx="10" ry="3" fill="#000" opacity=".15"/>${lit ? '<circle cx="17" cy="16" r="16" fill="#ffe39a" opacity=".6"/>' : ''}<path d="M17 66 V28" stroke="${INK}" stroke-width="4"/>
      <rect x="7" y="6" width="20" height="22" rx="5" fill="${lit ? '#ffcf5a' : '#e9ecf2'}" ${ST}/><path d="M7 12 h20 M7 22 h20" stroke="${INK}" stroke-width="1.6"/>`,
  { wobble: 's', label: lit ? 'lantern (lit)' : 'lantern' });
  const seal = () => svg('0 0 56 36', `<ellipse cx="28" cy="33" rx="22" ry="3" fill="#000" opacity=".15"/><path d="M6 26 Q8 8 30 10 Q48 10 52 26 Q40 32 6 26Z" fill="#9aa0a6" ${ST}/><path d="M50 24 l6 4 l-6 4" fill="#9aa0a6" ${ST2}/>
      <circle cx="16" cy="16" r="1.8" fill="${INK}"/><circle cx="24" cy="15" r="1.8" fill="${INK}"/><circle cx="12" cy="20" r="1.6" fill="${INK}"/><path d="M8 20 h-6 M8 22 l-5 2" stroke="${INK}" stroke-width="1"/>`, { label: 'seal pup' });
  const nest = (hat = true) => svg('0 0 60 80', `<ellipse cx="30" cy="77" rx="10" ry="3" fill="#000" opacity=".15"/><rect x="26" y="30" width="8" height="46" fill="#8a6244" ${ST2}/>
      <path d="M6 30 Q30 46 54 30 Q50 20 30 22 Q10 20 6 30Z" fill="#c48a55" ${ST}/>${hat ? `<path d="M16 24 Q30 4 44 24Z" fill="#3d4a7a" ${ST2}/><path d="M12 24 h36" stroke="${INK}" stroke-width="3"/>` : ''}
      <path d="M40 14 q6 -6 12 0 q-6 2 -12 0z" fill="#fff" ${ST2}/><circle cx="48" cy="12" r="1.4" fill="${INK}"/>`, { wobble: 's', label: hat ? "gull's nest (with hat)" : "gull's nest" });
  const recycleBins = () => svg('0 0 120 70', `<ellipse cx="60" cy="66" rx="56" ry="4" fill="#000" opacity=".14"/>${[['#5b8de0', 'PAPER', 4], ['#f2c14e', 'PLASTIC', 42], ['#5fae5a', 'GLASS', 80]].map(([c, t, x]) => `<rect x="${x}" y="14" width="36" height="50" rx="3" fill="${c}" ${ST}/><rect x="${x - 2}" y="8" width="40" height="9" rx="3" fill="${c}" ${ST2}/>
      <text x="${x + 18}" y="44" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="900" font-size="7.5" fill="#fff">${t}</text>`).join('')}`, { wobble: 's', label: 'recycling bins' });
  const kiosk = () => svg('0 0 110 100', `<ellipse cx="55" cy="96" rx="52" ry="4" fill="#000" opacity=".14"/><rect x="10" y="30" width="90" height="64" fill="#fff8e6" ${ST}/><rect x="18" y="40" width="74" height="26" fill="#cfe7ee" ${ST2}/>
      <path d="M2 34 L12 10 H98 L108 34Z" fill="#5fae5a" ${ST}/>${[0, 1, 2, 3].map((i) => `<path d="M${16 + i * 22} 10 l-4 24 h12z" fill="#fff" opacity=".8"/>`).join('')}
      <rect x="6" y="66" width="98" height="10" rx="3" fill="#c48a55" ${ST2}/><circle cx="34" cy="56" r="6" fill="#f2c14e" ${ST2}/><rect x="58" y="48" width="10" height="16" rx="2" fill="#7cc3f0" ${ST2}/>`,
  { wobble: 'l', label: 'beach kiosk' });

  /* ---------------- items (bag icons) ---------------- */

  /* ---------------- the museum (level 9) ---------------- */
  const museumDoor = (open = false) => svg('0 0 144 70', `<rect x="4" y="2" width="136" height="64" rx="3" fill="#8a6a48" ${ST}/><path d="M12 2 Q72 -6 132 2" fill="none" ${ST}/>
      ${open ? `<rect x="12" y="10" width="120" height="56" fill="#efe9dc" ${ST2}/><rect x="12" y="10" width="16" height="56" fill="#3d6f7a" ${ST2}/><rect x="116" y="10" width="16" height="56" fill="#3d6f7a" ${ST2}/>`
        : `<rect x="12" y="10" width="58" height="56" fill="#3d6f7a" ${ST2}/><rect x="74" y="10" width="58" height="56" fill="#3d6f7a" ${ST2}/>
        <circle cx="64" cy="40" r="3" fill="#f2c14e" ${ST2}/><circle cx="80" cy="40" r="3" fill="#f2c14e" ${ST2}/>
        <rect x="100" y="22" width="24" height="30" rx="3" fill="#e9ecf2" ${ST2}/>${[0, 1, 2].map((r) => [0, 1, 2].map((c) => `<rect x="${103 + c * 7}" y="${30 + r * 7}" width="5" height="5" rx="1" fill="#3d4a7a"/>`).join('')).join('')}<rect x="103" y="24" width="18" height="4" rx="1" fill="#e8705c"/>`}`,
  { wobble: 's', label: open ? 'museum doors (open)' : 'museum doors (locked with a keypad)' });
  const column = () => svg('0 0 40 130', `<ellipse cx="20" cy="126" rx="18" ry="4" fill="#000" opacity=".14"/><rect x="4" y="112" width="32" height="14" rx="2" fill="#e3ddcf" ${ST}/>
      <rect x="9" y="18" width="22" height="94" fill="#f3efe6" ${ST}/><path d="M15 22 V108 M20 22 V108 M25 22 V108" stroke="#cfc6b4" stroke-width="2"/><rect x="2" y="4" width="36" height="14" rx="2" fill="#e3ddcf" ${ST}/>`,
  { wobble: 's', label: 'stone column' });
  const dinoSkeleton = (done = false) => {
    const bone = (d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#f3ead6" stroke-width="5" stroke-linecap="round"/>`;
    const parts = [
      'M40 70 Q90 40 140 62', // back
      'M140 62 Q170 70 196 92', // tail
      'M46 66 Q30 40 22 36', // neck
      'M60 72 L52 112 M66 74 L74 112', // front legs
      'M118 68 L110 112 M128 66 L138 112', // back legs
    ];
    const ribs = [70, 84, 98, 112].map((x) => bone(`M${x} ${56 - (x - 70) * 0.05} V${84}`)).join('');
    const head = `<path d="M6 30 Q14 16 34 22 Q40 34 28 40 Q14 44 6 38Z" fill="#f3ead6" ${ST}/><circle cx="24" cy="28" r="3" fill="${INK}"/><path d="M10 37 l3 3 l3 -3 l3 3 l3 -3" fill="none" ${ST2}/>`;
    return svg('0 0 200 130', `<rect x="10" y="114" width="180" height="12" rx="3" fill="#9a8a78" ${ST}/>
      ${(done ? parts : parts.slice(0, 2)).map(bone).join('')}${ribs}${done ? head : `<path d="M30 112 l10 -8 M150 112 l12 -6" stroke="#cfc6b4" stroke-width="5" stroke-linecap="round"/>`}`,
    { wobble: 'l', label: done ? 'dinosaur skeleton (complete)' : 'dinosaur skeleton (bones missing)' });
  };
  const solarSystem = (done = false) => {
    const pl = [['#b9a28a', 7], ['#f2c14e', 9], ['#5b8de0', 10], ['#e8705c', 8]];
    return svg('0 0 160 110', `<ellipse cx="80" cy="104" rx="70" ry="5" fill="#000" opacity=".14"/><rect x="20" y="92" width="120" height="12" rx="3" fill="#3d4a7a" ${ST}/>
      <circle cx="26" cy="50" r="20" fill="#ffcf5a" ${ST}/><path d="M26 70 V92" stroke="${INK}" stroke-width="3"/>
      ${pl.map(([c, r], i) => { const x = 62 + i * 24; return `<path d="M${x} ${50 + r} V92" stroke="${INK}" stroke-width="2.4"/>${done ? `<circle cx="${x}" cy="50" r="${r}" fill="${c}" ${ST}/>` : `<circle cx="${x}" cy="50" r="${r}" fill="none" stroke="#9aa3b5" stroke-width="2" stroke-dasharray="3 3"/>`}`; }).join('')}`,
    { wobble: 's', label: done ? 'planet model (complete)' : 'planet model (planets missing)' });
  };
  const tomb = (open = false) => svg('0 0 70 110', `<ellipse cx="35" cy="106" rx="30" ry="4" fill="#000" opacity=".14"/>
      ${open ? `<path d="M12 18 Q35 0 58 18 V100 H12Z" fill="#3d3027" ${ST}/><circle cx="35" cy="70" r="9" fill="#f2c14e" ${ST2}/><path d="M58 18 L68 24 V104 L58 100" fill="#d9a441" ${ST}/>`
        : `<path d="M12 18 Q35 0 58 18 V100 H12Z" fill="#d9a441" ${ST}/><circle cx="35" cy="26" r="9" fill="#f3d79a" ${ST2}/><path d="M18 46 H52 M18 60 H52 M18 74 H52 M18 88 H52" stroke="#5b8de0" stroke-width="3"/>
        <path d="M24 52 h4 M34 52 l3 -3 l3 3 M44 52 a3 3 0 1 0 0.1 0 M24 66 l3 4 l3 -4 M38 66 h6 M26 80 a3 3 0 1 0 0.1 0 M36 80 l4 -3 v6" fill="none" ${ST2}/>`}`,
  { wobble: 's', label: open ? 'mummy tomb (open)' : 'mummy tomb (closed, with picture writing)' });
  const PAINTINGS = [['#cfe7ee', '#5fae5a', '#f2c14e'], ['#f6dcb0', '#e8705c', '#5b8de0'], ['#3d4a7a', '#f2c14e', '#fff'], ['#e3f0d9', '#9b6fd0', '#e8705c']];
  const painting = (hung = false, i = 0) => {
    const [bg, a, b] = PAINTINGS[i % 4];
    return svg('0 0 70 64', hung ? `<rect x="3" y="3" width="64" height="54" rx="2" fill="#c9a24a" ${ST}/><rect x="10" y="10" width="50" height="40" fill="${bg}" ${ST2}/>
      ${[`<path d="M10 50 L28 28 L40 40 L50 30 L60 50Z" fill="${a}" ${ST2}/><circle cx="48" cy="20" r="5" fill="${b}"/>`, `<circle cx="35" cy="30" r="12" fill="${a}" ${ST2}/><rect x="16" y="40" width="38" height="6" fill="${b}"/>`,
        `${[[20, 20], [44, 16], [30, 36], [50, 38]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" fill="${b}"/>`).join('')}<path d="M14 46 Q35 30 56 46" fill="none" stroke="${a}" stroke-width="3"/>`,
        `<rect x="16" y="16" width="16" height="16" fill="${a}" ${ST2}/><rect x="36" y="26" width="16" height="16" fill="${b}" ${ST2}/>`][i % 4]}`
      : `<rect x="8" y="8" width="54" height="44" fill="none" stroke="#cfc6b4" stroke-width="2.5" stroke-dasharray="5 4"/><path d="M35 2 V8" stroke="${INK}" stroke-width="2"/><circle cx="35" cy="3" r="2.5" fill="${INK}"/>`,
    { wobble: 's', label: hung ? 'painting' : 'empty picture hook' });
  };
  const timeline = () => svg('0 0 180 60', `<rect x="4" y="4" width="172" height="44" rx="4" fill="#fff8e6" ${ST}/><path d="M14 30 H166" stroke="${INK}" stroke-width="3"/>
      ${['#9b6fd0', '#d9a441', '#e8705c', '#5fae5a', '#5b8de0'].map((c, i) => `<circle cx="${24 + i * 33}" cy="30" r="6" fill="${c}" ${ST2}/><rect x="${16 + i * 33}" y="10" width="16" height="10" rx="2" fill="#e9ecf2" ${ST2}/>`).join('')}
      <path d="M20 48 V58 M160 48 V58" stroke="${INK}" stroke-width="3"/>`,
  { wobble: 's', label: 'history timeline' });
  const vitrine = () => svg('0 0 70 80', `<ellipse cx="35" cy="77" rx="30" ry="3" fill="#000" opacity=".14"/><rect x="8" y="50" width="54" height="26" rx="2" fill="#8a6a48" ${ST}/>
      <rect x="10" y="10" width="50" height="42" rx="2" fill="#dff1f7" opacity=".7" ${ST}/><path d="M28 50 Q22 38 30 30 Q26 22 35 18 Q44 22 40 30 Q48 38 42 50Z" fill="#e8705c" ${ST2}/><path d="M16 16 L24 26" stroke="#fff" stroke-width="2.5"/>`,
  { wobble: 's', label: 'display case with a vase' });

  /* ---------- the maths road, M1: the number bridge ---------- */
  const numberBridge = (fixed = false) => { // seen from above: 2 tiles wide, across a river 4 tiles high
    const gaps = [2, 5, 6, 9]; // planks the flood took away
    const planks = Array.from({ length: 12 }, (_, i) => (fixed || !gaps.includes(i)) ? `<rect x="14" y="${20 + i * 16}" width="92" height="13" rx="2" fill="${i % 2 ? '#c48a55' : '#b97f4c'}" ${ST2}/>
      <text x="60" y="${30.5 + i * 16}" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="900" font-size="9" fill="#7a5233">${(i + 1) * 10}</text>` : '').join('');
    return svg('0 0 120 230', `<rect x="20" y="14" width="80" height="200" fill="#4f8fb8" opacity=".35"/>${planks}
      <rect x="6" y="6" width="10" height="216" rx="3" fill="#8a6244" ${ST}/><rect x="104" y="6" width="10" height="216" rx="3" fill="#8a6244" ${ST}/>
      ${[6, 112, 212].map((y) => `<rect x="2" y="${y - 2}" width="18" height="14" rx="3" fill="#6f4e36" ${ST2}/><rect x="100" y="${y - 2}" width="18" height="14" rx="3" fill="#6f4e36" ${ST2}/>`).join('')}
      ${fixed ? `<path d="M30 4 h60" stroke="#f2c14e" stroke-width="3"/>` : `<path d="M104 70 l-8 30 M16 150 l10 22" stroke="${INK}" stroke-width="2"/>`}`,
    { wobble: 's', label: fixed ? 'the number bridge (fixed)' : 'the number bridge (planks missing)' });
  };
  const plankStack = () => svg('0 0 110 70', `<ellipse cx="55" cy="66" rx="52" ry="4" fill="#000" opacity=".14"/>
      ${[[8, 30], [40, 30], [72, 30], [24, 10], [56, 10]].map(([x, y]) => `<rect x="${x}" y="${y}" width="30" height="34" rx="3" fill="#c48a55" ${ST}/><path d="M${x + 6} ${y + 2} V${y + 32} M${x + 12} ${y + 2} V${y + 32} M${x + 18} ${y + 2} V${y + 32} M${x + 24} ${y + 2} V${y + 32}" stroke="#9a6a40" stroke-width="1.4"/>
      <path d="M${x} ${y + 17} H${x + 30}" stroke="#d8b37a" stroke-width="4"/><text x="${x + 15}" y="${y + 13}" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="900" font-size="9" fill="#fff8e6">10</text>`).join('')}`,
    { wobble: 's', label: 'planks in bundles of ten' });
  const numberStone = (n = null) => svg('0 0 48 34', `<ellipse cx="24" cy="18" rx="21" ry="14" fill="${n === null ? '#b8b2a8' : '#d9d3c7'}" ${ST}/>
      ${n === null ? `<text x="24" y="24" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="900" font-size="16" fill="#8a847a">?</text>`
        : `<text x="24" y="24" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="900" font-size="${String(n).length > 3 ? 11 : 15}" fill="${INK}">${n}</text>`}`,
    { wobble: '', label: n === null ? 'a stepping stone (number washed off)' : `stepping stone ${n}` });
  const watermill = (turning = false) => svg('0 0 150 140', `<ellipse cx="70" cy="134" rx="66" ry="6" fill="#000" opacity=".14"/>
      <rect x="10" y="50" width="96" height="82" fill="#f1e6cd" ${ST}/><path d="M2 54 L58 10 L114 54Z" fill="#9b5b46" ${ST}/>
      <rect x="44" y="92" width="26" height="40" rx="3" fill="#7d5a3c" ${ST}/><rect x="20" y="66" width="20" height="18" fill="#cfe7ee" ${ST2}/><rect x="76" y="66" width="20" height="18" fill="#cfe7ee" ${ST2}/>
      <g transform="rotate(${turning ? 0 : 12} 122 96)"><circle cx="122" cy="96" r="26" fill="none" stroke="${INK}" stroke-width="6"/><circle cx="122" cy="96" r="26" fill="none" stroke="#8a6244" stroke-width="3"/>
      ${[0, 45, 90, 135].map((a) => `<path d="M${122 - 26 * Math.cos(a * Math.PI / 180)} ${96 - 26 * Math.sin(a * Math.PI / 180)} L${122 + 26 * Math.cos(a * Math.PI / 180)} ${96 + 26 * Math.sin(a * Math.PI / 180)}" stroke="#8a6244" stroke-width="3"/>`).join('')}<circle cx="122" cy="96" r="5" fill="#6f4e36" ${ST2}/></g>
      ${turning ? '<path d="M100 126 q10 6 22 0 q12 -6 24 0" fill="none" stroke="#eef8ff" stroke-width="3"/>' : `<path d="M104 70 l14 -4 l-2 10" fill="#7d7a74" ${ST2}/><path d="M112 104 l20 -6" stroke="#5fae5a" stroke-width="4" stroke-linecap="round"/>`}`,
    { wobble: 's', label: turning ? 'watermill (the wheel turns)' : 'watermill (the wheel is stuck)' });
  const rowBoat = () => svg('0 0 90 46', `<ellipse cx="45" cy="40" rx="42" ry="6" fill="#2f6f9a" opacity=".35"/><path d="M4 18 Q45 4 86 18 L76 38 Q45 44 14 38Z" fill="#5b8de0" ${ST}/>
      <path d="M22 16 V36 M45 12 V40 M68 16 V36" stroke="#3d4a7a" stroke-width="2.4"/><path d="M30 26 L-2 40 M60 26 L92 40" stroke="#c48a55" stroke-width="4" stroke-linecap="round"/>`,
    { wobble: 's', label: 'rowing boat' });
  const ICONS = {
    bone: `<path d="M10 14 a5 5 0 1 1 6 -4 L28 22 a5 5 0 1 1 4 6 a5 5 0 1 1 -6 4 L14 20 a5 5 0 1 1 -4 -6Z" fill="#f3ead6" ${ST}/>`,
    planet: `<circle cx="20" cy="20" r="10" fill="#e8705c" ${ST}/><ellipse cx="20" cy="20" rx="17" ry="5" fill="none" stroke="#f2c14e" stroke-width="3" transform="rotate(-18 20 20)"/>`,
    painting: `<rect x="5" y="8" width="30" height="24" rx="2" fill="#c9a24a" ${ST}/><rect x="10" y="13" width="20" height="14" fill="#cfe7ee" ${ST2}/><path d="M10 27 L17 19 L23 24 L30 18 V27Z" fill="#5fae5a"/>`,
    plank: `<rect x="4" y="16" width="32" height="9" rx="3" fill="#c48a55" ${ST} transform="rotate(-20 20 20)"/><path d="M10 22 l10 -3" ${ST2} opacity=".5"/>`,
    nails: `<path d="M12 8 V30 M20 6 V30 M28 9 V30" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M12 8 V30 M20 6 V30 M28 9 V30" stroke="#c9ced9" stroke-width="2.6" stroke-linecap="round"/><path d="M8 8 h8 M16 6 h8 M24 9 h8" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`,
    paint: `<path d="M8 12 H32 L30 34 H10Z" fill="#c9ced9" ${ST}/><path d="M8 12 H32 V18 Q26 22 22 18 Q16 24 8 18Z" fill="#5b8de0" ${ST}/><path d="M10 12 Q20 0 30 12" fill="none" ${ST}/>`,
    apple: `<circle cx="20" cy="22" r="12" fill="#e8705c" ${ST}/><path d="M20 10 q2 -5 6 -6" fill="none" ${ST}/><path d="M22 9 q8 -4 10 2 q-6 3 -10 -2" fill="#5fae5a" ${ST2}/><circle cx="15" cy="18" r="3" fill="#fff" opacity=".4"/>`,
    toolbox: `<rect x="5" y="14" width="30" height="20" rx="3" fill="#e8705c" ${ST}/><path d="M14 14 V9 H26 V14" fill="none" ${ST}/><rect x="17" y="20" width="6" height="5" rx="1" fill="#f2c14e" ${ST2}/>`,
    hammer: `<rect x="17" y="12" width="6" height="24" rx="2" fill="#c48a55" ${ST} transform="rotate(30 20 24)"/><rect x="8" y="6" width="22" height="9" rx="2" fill="#7d7a74" ${ST} transform="rotate(30 19 10)"/>`,
    rope: `<circle cx="20" cy="21" r="11" fill="none" stroke="${INK}" stroke-width="7"/><circle cx="20" cy="21" r="11" fill="none" stroke="#d8b37a" stroke-width="4.4"/><circle cx="20" cy="21" r="5" fill="none" stroke="#d8b37a" stroke-width="3" opacity=".9"/><path d="M28 30 l6 6" stroke="#d8b37a" stroke-width="4" stroke-linecap="round"/>`,
    battery: `<rect x="8" y="12" width="22" height="16" rx="3" fill="#5fae5a" ${ST}/><rect x="30" y="16" width="4" height="8" rx="1" fill="#7d7a74" ${ST2}/><path d="M14 20 h6 M17 17 v6" stroke="#fff" stroke-width="2.2"/>`,
    key: `<circle cx="13" cy="20" r="7" fill="#f2c14e" ${ST}/><circle cx="13" cy="20" r="2.5" fill="#fff8e6" ${ST2}/><path d="M20 20 H34 M29 20 V25 M33 20 V24" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/><path d="M20 20 H34 M29 20 V25 M33 20 V24" stroke="#f2c14e" stroke-width="2" stroke-linecap="round"/>`,
    flower: `<path d="M20 22 V36" stroke="#5fae5a" stroke-width="3"/>${[0, 72, 144, 216, 288].map((a) => `<circle cx="${20 + 6 * Math.cos(a * Math.PI / 180)}" cy="${16 + 6 * Math.sin(a * Math.PI / 180)}" r="5" fill="#ef8fb5" ${ST2}/>`).join('')}<circle cx="20" cy="16" r="3.4" fill="#f2c14e" ${ST2}/>`,
    sandwich: `<path d="M5 26 L20 10 L35 26Z" fill="#f3d9a0" ${ST}/><path d="M7 24 Q20 20 33 24" fill="none" stroke="#5fae5a" stroke-width="3"/><path d="M8 28 H32 L30 32 H10Z" fill="#e0b070" ${ST}/>`,
    seat: `<path d="M9 6 V26 M31 6 V26" stroke="${INK}" stroke-width="2.2"/><rect x="5" y="24" width="30" height="9" rx="3" fill="#c48a55" ${ST}/>`,
    ball: `<circle cx="20" cy="21" r="13" fill="#fff" ${ST}/><path d="M20 15 L25.5 19 L23.5 25.5 H16.5 L14.5 19Z" fill="${INK}"/><path d="M20 15 V8.5 M25.5 19 L32 16.5 M23.5 25.5 L28 31 M16.5 25.5 L12 31 M14.5 19 L8 16.5" ${ST2}/>`,
    kite: `<path d="M20 3 L33 16 L20 31 L7 16Z" fill="#e8705c" ${ST}/><path d="M20 3 V31 M7 16 H33" ${ST2}/><path d="M20 16 L33 16 L20 3Z" fill="#f2c14e" ${ST2}/><path d="M20 31 q-4 4 0 6 q4 2 -1 4" fill="none" ${ST2}/><path d="M17 34 l4 1 M17 39 l4 1" stroke="#5b8de0" stroke-width="3" stroke-linecap="round"/>`,
    sticks: `<path d="M6 30 L34 12 M10 12 L32 32 M24 18 l4 -8" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M6 30 L34 12 M10 12 L32 32 M24 18 l4 -8" stroke="#a0724c" stroke-width="3" stroke-linecap="round"/><circle cx="29" cy="9" r="3" fill="#8dbb62" ${ST2}/>`,
    ladder: `<path d="M12 4 L10 36 M28 4 L30 36" stroke="${INK}" stroke-width="5.4" stroke-linecap="round"/><path d="M12 4 L10 36 M28 4 L30 36" stroke="#c48a55" stroke-width="2.6" stroke-linecap="round"/><path d="M12 11 H28 M11.5 19 H28.5 M11 27 H29" stroke="${INK}" stroke-width="2.6"/>`,
    pump: `<rect x="13" y="12" width="12" height="22" rx="3" fill="#5b8de0" ${ST}/><path d="M19 12 V4 M12 4 H26" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/><path d="M25 28 q10 0 9 -10 q-1 -6 -5 -6" fill="none" stroke="${INK}" stroke-width="2.6"/><rect x="9" y="32" width="20" height="4" rx="2" fill="#7d7a74" ${ST2}/>`,
    stand: `<path d="M5 16 L10 6 H30 L35 16Z" fill="#f2c14e" ${ST}/><path d="M16 6 L14 16 M24 6 L26 16" stroke="#fff" stroke-width="3"/><rect x="7" y="20" width="26" height="15" rx="2" fill="#c48a55" ${ST}/><path d="M9 16 V20 M31 16 V20" ${ST2}/>`,
    lemonade: `<path d="M11 10 H29 L27 35 H13Z" fill="#fff59a" ${ST}/><path d="M12 17 H28" stroke="#f2c14e" stroke-width="3"/><circle cx="27" cy="10" r="5" fill="#f2c14e" ${ST2}/><path d="M18 4 L22 14" stroke="#e8705c" stroke-width="2.4" stroke-linecap="round"/>`,
    book: `<rect x="9" y="6" width="22" height="28" rx="3" fill="#5b8de0" ${ST}/><rect x="9" y="6" width="6" height="28" rx="2" fill="#3d4a7a" ${ST2}/><path d="M19 14 h8 M19 19 h8" stroke="#fff" stroke-width="2"/>`,
    marker: `<g transform="rotate(-35 20 20)"><rect x="6" y="15" width="22" height="10" rx="2" fill="#fff" ${ST}/><rect x="4" y="15" width="8" height="10" rx="2" fill="#3d6fd0" ${ST}/><path d="M28 16 L35 20 L28 24Z" fill="#3d6fd0" ${ST2}/></g>`,
    paper: `<path d="M9 5 H25 L32 12 V35 H9Z" fill="#fff" ${ST}/><path d="M25 5 V12 H32" fill="none" ${ST2}/><path d="M13 18 h15 M13 23 h15 M13 28 h10" stroke="#9fb3bd" stroke-width="2"/>`,
    banner: `<path d="M3 10 Q20 16 37 10" fill="none" ${ST2}/><rect x="6" y="13" width="28" height="12" rx="2" fill="#fff8e6" ${ST2}/><path d="M10 25 l4 7 l4 -7Z M22 25 l4 7 l4 -7Z" fill="#e8705c" ${ST2}/>`,
    seeds: `<rect x="9" y="5" width="22" height="30" rx="2" fill="#fff8e6" ${ST}/><path d="M20 26 q-7 -8 0 -14 q7 6 0 14" fill="#5fae5a" ${ST2}/><path d="M13 30 h14" stroke="#c48a55" stroke-width="2"/>`,
    can: `<path d="M8 14 H28 V34 H8Z" fill="#4bb3b0" ${ST}/><path d="M28 18 L37 10" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M28 18 L37 10" stroke="#4bb3b0" stroke-width="2.6" stroke-linecap="round"/><path d="M10 14 Q18 2 26 14" fill="none" ${ST2}/>`,
    page: `<path d="M9 5 H31 V35 H9Z" fill="#fffdf6" ${ST}/><path d="M13 12 h14 M13 17 h14 M13 22 h14 M13 27 h9" stroke="#9fb3bd" stroke-width="2"/><path d="M24 31 a4 4 0 1 0 0.1 0" fill="#e8705c"/>`,
    net: `<path d="M6 8 H34 V32 H6Z" fill="none" ${ST}/><path d="M13 8 V32 M20 8 V32 M27 8 V32 M6 16 H34 M6 24 H34" stroke="#9fb3bd" stroke-width="2"/>`,
    water: `<rect x="14" y="4" width="12" height="6" rx="2" fill="#5b8de0" ${ST2}/><path d="M12 12 Q12 9 15 9 H25 Q28 9 28 12 V33 Q28 36 25 36 H15 Q12 36 12 33Z" fill="#cfe9f7" ${ST}/><path d="M12 20 H28 V33 Q28 36 25 36 H15 Q12 36 12 33Z" fill="#7cc3f0"/>`,
    juice: `<path d="M10 10 H30 V35 H10Z" fill="#f0a04b" ${ST}/><path d="M10 10 L14 4 H26 L30 10" fill="#fff" ${ST2}/><circle cx="20" cy="23" r="6" fill="#ffcf5a" ${ST2}/><path d="M24 4 L28 -2" stroke="#e8705c" stroke-width="3"/>`,
    milk: `<path d="M11 14 L15 6 H25 L29 14 V35 H11Z" fill="#fff" ${ST}/><path d="M11 22 H29" stroke="#5b8de0" stroke-width="4"/><path d="M15 6 h10" stroke="#5b8de0" stroke-width="3"/>`,
    bread: `<path d="M5 22 Q5 8 20 8 Q35 8 35 22 V32 H5Z" fill="#e0a865" ${ST}/><path d="M12 14 l4 4 M19 12 l4 4 M26 14 l4 4" stroke="#b07a4c" stroke-width="2"/>`,
    cheese: `<path d="M4 28 L22 10 L36 22 V32 H4Z" fill="#ffcf5a" ${ST}/><circle cx="16" cy="25" r="3" fill="#e8b23c"/><circle cx="27" cy="27" r="2.4" fill="#e8b23c"/>`,
    banana: `<path d="M8 10 Q10 30 32 28 Q22 24 18 10Z" fill="#ffd84a" ${ST}/><path d="M8 10 l-2 -4" stroke="${INK}" stroke-width="3"/>`,
    pizza: `<path d="M6 8 Q20 2 34 8 L20 36Z" fill="#ffcf5a" ${ST}/><path d="M6 8 Q20 2 34 8" fill="none" stroke="#c48a55" stroke-width="5"/><circle cx="18" cy="16" r="3" fill="#e8705c"/><circle cx="24" cy="22" r="2.6" fill="#e8705c"/>`,
    chips: `<path d="M9 16 L13 36 H27 L31 16Z" fill="#e8705c" ${ST}/>${[12, 17, 22, 27].map((x, i) => `<rect x="${x}" y="${5 + (i % 2) * 3}" width="4" height="14" rx="1.5" fill="#ffcf5a" ${ST2}/>`).join('')}`,
    fuse: `<rect x="6" y="14" width="28" height="12" rx="4" fill="#e9ecf2" ${ST}/><rect x="3" y="16" width="6" height="8" rx="2" fill="#c9a24a" ${ST2}/><rect x="31" y="16" width="6" height="8" rx="2" fill="#c9a24a" ${ST2}/><path d="M12 20 q4 -4 8 0 t8 0" fill="none" stroke="#e8705c" stroke-width="2"/>`,
    pipe: `<path d="M6 14 H26 Q34 14 34 22 V34" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M6 14 H26 Q34 14 34 22 V34" fill="none" stroke="#9fb3bd" stroke-width="6" stroke-linecap="round"/>`,
    tape: `<circle cx="20" cy="20" r="14" fill="#c9ced9" ${ST}/><circle cx="20" cy="20" r="6" fill="#fff8e6" ${ST2}/><path d="M32 26 L38 34" stroke="#c9ced9" stroke-width="5"/>`,
    ribbon: `<path d="M20 20 L6 10 V30Z M20 20 L34 10 V30Z" fill="#e8705c" ${ST}/><circle cx="20" cy="20" r="4" fill="#d95f5f" ${ST2}/>`,
    scissors: `<circle cx="11" cy="29" r="6" fill="none" stroke="#e8705c" stroke-width="3.4"/><circle cx="27" cy="29" r="6" fill="none" stroke="#e8705c" stroke-width="3.4"/><path d="M14 24 L28 4 M24 24 L12 4" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>`,
    balloon: `<ellipse cx="20" cy="16" rx="11" ry="13" fill="#e8705c" ${ST}/><path d="M20 29 q-4 5 0 10" fill="none" stroke="${INK}" stroke-width="1.6"/><path d="M15 10 q2 -3 5 -3" stroke="#fff" stroke-width="2" fill="none"/>`,
    lens: `<circle cx="20" cy="20" r="14" fill="#dff2fb" ${ST}/><path d="M12 16 q4 -6 10 -6" stroke="#fff" stroke-width="3" fill="none"/>`,
    float: `<circle cx="20" cy="20" r="13" fill="#fff" ${ST}/><path d="M7 20 A13 13 0 0 1 20 7 V20Z M33 20 A13 13 0 0 1 20 33 V20Z" fill="#e8705c"/><circle cx="20" cy="20" r="13" fill="none" ${ST}/><circle cx="20" cy="20" r="5" fill="#cfe7ee" ${ST2}/>`,
    hat: `<path d="M8 26 Q20 0 32 26Z" fill="#3d4a7a" ${ST}/><path d="M4 26 h32" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M14 18 h12" stroke="#f2c14e" stroke-width="3"/>`,
    shell: `<path d="M20 34 L6 16 Q20 0 34 16Z" fill="#f6c3d4" ${ST}/><path d="M20 34 L12 10 M20 34 V6 M20 34 L28 10" stroke="#d98aa6" stroke-width="2"/>`,
    bucket: `<path d="M8 12 H32 L28 35 H12Z" fill="#5b8de0" ${ST}/><path d="M8 12 Q20 -2 32 12" fill="none" ${ST2}/><path d="M30 6 l6 -4" stroke="#f2c14e" stroke-width="4" stroke-linecap="round"/>`,
    litter: `<rect x="5" y="14" width="12" height="20" rx="3" fill="#cfe9f7" ${ST}/><path d="M22 34 L19 14 H33 L30 34Z" fill="#e9ecf2" ${ST}/><path d="M7 10 l8 -4 l6 6" fill="none" ${ST2}/>`,
    lantern: `<rect x="11" y="9" width="18" height="22" rx="5" fill="#ffcf5a" ${ST}/><path d="M11 15 h18 M11 25 h18" stroke="${INK}" stroke-width="1.6"/><path d="M20 9 V3" stroke="${INK}" stroke-width="3"/>`,
    coin: `<circle cx="20" cy="20" r="14" fill="#f2c14e" ${ST}/><circle cx="20" cy="20" r="9" fill="none" stroke="#c9a24a" stroke-width="2"/>`,
    bulb: `<path d="M13 22 Q6 8 20 6 Q34 8 27 22 L25 27 H15Z" fill="#ffe39a" ${ST}/><rect x="15" y="27" width="10" height="7" rx="2" fill="#7d7a74" ${ST2}/><path d="M17 20 Q20 14 23 20" fill="none" ${ST2}/>`,
  };
  const icon = (name) => svg('0 0 40 40', ICONS[name] || '', { label: name });
  const ICON_NAMES = Object.keys(ICONS);

  return {
    INK, SKINS, HAIR_COLORS, CLOTHES, HAIR_STYLES, TOPS, BOTTOMS, HATS, DEFAULT_LOOK, shade, svg,
    person, personSvg, cat, dog, tiles, house, treeRound, treePine, bush, flowers, fence, bench, swing, lamp, stage,
    mailbox, workbench, shed, bike, lemonadeStand, treehouse,
    waterTap, shopSign, fountain, fuseBox, escalator, lift, toyShelf, freezer, clockWall, fruitStand, pizzaOven, cinemaScreen, cinemaSeats, planter, balloonArch, ribbon,
    museumDoor, column, dinoSkeleton, solarSystem, tomb, painting, timeline, vitrine,
    numberBridge, plankStack, numberStone, watermill, rowBoat,
    lighthouse, fishStall, boat, ferry, flagpole, crates, rockPool, umbrella, sandcastle, lantern, seal, nest, recycleBins, kiosk, climbingFrame, sandpit, vegBed, goal, raceFlag, hamster, cage, desk, teacherDesk, whiteboard, bookshelf, readingTable, easel, paints, canteenTable, counter, ballBasket, wallBars, banner, sconce, lockers, plant, schoolDoors, reception, icon, ICON_NAMES,
  };
})();
if (typeof module !== 'undefined') module.exports = HH;
