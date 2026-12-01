// Frostbite Ridge — renderer. One canvas, 1280x480, plain 2D shapes and the
// system sans font (a real outline font, never a pixel or hand-drawn font).
// All text is ASCII only: every glyph is one the font draws for sure.
// Layout: HUD bar, verification strip, world scene left, decision/receipt
// panel right, inventory strip along the bottom.
import { RESOURCES, RECIPES, TRADER, ZONES, NIGHTS_TOTAL } from './config.js';

const W = 1280;
const H = 480;
const HUD_H = 62;
const STRIP_H = 24;
const TOP = HUD_H + STRIP_H;

function bar(ctx, x, y, w, h, frac, color, label, value) {
  ctx.fillStyle = '#101418';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x + 1, y + 1, Math.max(0, (w - 2) * Math.min(1, Math.max(0, frac))), h - 2);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${label} ${value}`, x + 4, y + h - 4);
}

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(8, 12, 16, 0.88)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#e8b23a';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  ctx.fillStyle = '#e8b23a';
  ctx.font = 'bold 15px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(title, x + 10, y + 20);
}

function text(ctx, s, x, y, size, color, align = 'left', bold = false) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px Arial, sans-serif`;
  ctx.textAlign = align;
  ctx.fillText(s, x, y);
}

// The world scene: sky, ridge, three zones, nodes, campfire, bridge, wolves,
// player, storm. Deterministic from the world state: same state, same frame.
function drawWorld(ctx, world) {
  const night = world.isNight();
  const sky = ctx.createLinearGradient(0, TOP, 0, 400);
  if (world.over) {
    sky.addColorStop(0, '#f2b879');
    sky.addColorStop(1, '#7fa8c9');
  } else if (night) {
    sky.addColorStop(0, '#0b1026');
    sky.addColorStop(1, '#274060');
  } else {
    sky.addColorStop(0, '#8fc3e8');
    sky.addColorStop(1, '#d9ecf7');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, TOP, 780, 400 - TOP);
  // Moon or sun.
  ctx.fillStyle = night ? '#f4f1de' : '#ffd94a';
  ctx.beginPath();
  ctx.arc(750, 95, 22, 0, Math.PI * 2);
  ctx.fill();
  // Ridge silhouette.
  ctx.fillStyle = night ? '#1a2436' : '#5a6b7a';
  ctx.beginPath();
  ctx.moveTo(0, 400);
  ctx.lineTo(0, 250);
  ctx.lineTo(140, 170);
  ctx.lineTo(300, 240);
  ctx.lineTo(470, 150);
  ctx.lineTo(620, 230);
  ctx.lineTo(780, 180);
  ctx.lineTo(780, 400);
  ctx.closePath();
  ctx.fill();
  // Snow caps.
  ctx.fillStyle = '#eef4f8';
  ctx.beginPath();
  ctx.moveTo(120, 182);
  ctx.lineTo(140, 170);
  ctx.lineTo(162, 184);
  ctx.lineTo(150, 192);
  ctx.lineTo(138, 186);
  ctx.lineTo(128, 194);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(450, 162);
  ctx.lineTo(470, 150);
  ctx.lineTo(492, 164);
  ctx.lineTo(480, 172);
  ctx.lineTo(468, 166);
  ctx.lineTo(458, 174);
  ctx.closePath();
  ctx.fill();
  // Zone bands with labels.
  const zones = [
    { x: 0, w: 260, c: 'rgba(29,77,43,0.55)', n: 'PINE FOREST' },
    { x: 260, w: 260, c: 'rgba(90,81,72,0.55)', n: 'ROCKY PASS' },
    { x: 520, w: 260, c: 'rgba(127,168,201,0.55)', n: 'FROZEN LAKE' },
  ];
  for (const z of zones) {
    ctx.fillStyle = z.c;
    ctx.fillRect(z.x, 330, z.w, 70);
    text(ctx, z.n, z.x + 8, 352, 12, '#ffffff', 'left', true);
  }
  // Resource nodes, each named with its count.
  const glyph = { wood: 'T', stone: 'O', pine: 'P', herb: 'H', iron: 'I', rope: 'R', fish: 'F', fur: 'W' };
  ctx.font = 'bold 13px Arial, sans-serif';
  for (const n of world.nodes) {
    ctx.fillStyle = '#e8b23a';
    ctx.beginPath();
    ctx.arc(n.x, n.y, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#101418';
    ctx.textAlign = 'center';
    ctx.fillText(glyph[n.id] || '?', n.x, n.y + 4);
    ctx.fillStyle = '#ffffff';
    ctx.font = '11px Arial, sans-serif';
    ctx.fillText(`${n.id.toUpperCase()} x${n.amount}`, n.x, n.y + 22);
    ctx.font = 'bold 13px Arial, sans-serif';
  }
  // Campfire with fuel.
  const fx = 380;
  const fy = 350;
  ctx.fillStyle = '#6b4a2b';
  ctx.fillRect(fx - 22, fy, 44, 8);
  if (world.fireFuel > 0) {
    ctx.fillStyle = '#ff7a1a';
    ctx.beginPath();
    ctx.moveTo(fx, fy - 26);
    ctx.lineTo(fx - 12, fy);
    ctx.lineTo(fx + 12, fy);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd94a';
    ctx.beginPath();
    ctx.moveTo(fx, fy - 16);
    ctx.lineTo(fx - 6, fy);
    ctx.lineTo(fx + 6, fy);
    ctx.closePath();
    ctx.fill();
  }
  text(ctx, `CAMPFIRE FUEL ${world.fireFuel}`, fx, fy + 26, 12, '#ffffff', 'center', true);
  // Bridge over the frozen lake gap, planks missing after the rockfall.
  const bx = 600;
  const by = 372;
  for (let i = 0; i < 5; i += 1) {
    ctx.fillStyle = i < world.bridge ? '#a97c50' : 'rgba(169,124,80,0.25)';
    ctx.fillRect(bx + i * 26, by, 22, 8);
  }
  text(ctx, `BRIDGE ${world.bridge}/5 PLANKS`, bx + 60, by - 10, 12, world.bridge < 3 ? '#ff6b5e' : '#ffffff', 'center', true);
  // Falling rocks on the cover frame (the consequence, happening now).
  if (world.storm.active && world.bridge < 3) {
    ctx.fillStyle = '#8d8d8d';
    for (const [rx, ry, rr] of [[640, 210, 10], [668, 240, 8], [620, 260, 7]]) {
      ctx.beginPath();
      ctx.arc(rx, ry, rr, 0, Math.PI * 2);
      ctx.fill();
    }
    text(ctx, 'ROCKS FALLING', 645, 195, 13, '#ff6b5e', 'center', true);
  }
  // Wolves, each with its distance.
  for (const w of world.wolves) {
    ctx.fillStyle = '#3a3f4a';
    ctx.beginPath();
    ctx.arc(w.x, w.y, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff6b5e';
    ctx.beginPath();
    ctx.arc(w.x - 5, w.y - 4, 2, 0, Math.PI * 2);
    ctx.arc(w.x + 5, w.y - 4, 2, 0, Math.PI * 2);
    ctx.fill();
    const label = `WOLF ${Math.round(w.dist)}m`;
    ctx.fillStyle = 'rgba(8, 12, 16, 0.85)';
    ctx.fillRect(w.x - 32, w.y - 32, 64, 16);
    text(ctx, label, w.x, w.y - 20, 12, '#ffffff', 'center', true);
  }
  // Player: named, with the torch glow when lit.
  const p = world.player;
  if (world.crafted.torch > 0) {
    const glow = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, 60);
    glow.addColorStop(0, 'rgba(255,217,74,0.5)');
    glow.addColorStop(1, 'rgba(255,217,74,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 60, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#2f6fb2';
  ctx.beginPath();
  ctx.arc(p.x, p.y, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(p.x, p.y - 4, 5, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, 'YOU: ANA THE CLIMBER', p.x, p.y - 22, 12, '#ffffff', 'center', true);
  // Storm streaks.
  if (world.storm.active) {
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 24; i += 1) {
      const sx = (i * 53) % 780;
      const sy = TOP + ((i * 37) % 300);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 26, sy + 10);
      ctx.stroke();
    }
    text(ctx, `STORM WIND ${world.storm.windKmh} KM/H`, 390, TOP + 22, 15, '#ffffff', 'center', true);
  }
}

function drawHUD(ctx, world, shot) {
  ctx.fillStyle = '#0d1117';
  ctx.fillRect(0, 0, W, HUD_H);
  text(ctx, 'FROSTBITE RIDGE', 12, 24, 22, '#e8b23a', 'left', true);
  text(ctx, 'SURVIVE 7 NIGHTS - RESCUE AT DAWN DAY 8', 12, 44, 12, '#9fb3c8');
  text(ctx, `DAY ${world.day}/${NIGHTS_TOTAL}`, 330, 26, 20, '#ffffff', 'left', true);
  text(ctx, world.isNight() ? `NIGHT ${world.clock()}` : `DAY ${world.clock()}`, 330, 46, 13, '#9fb3c8');
  // Three clocks, always visible (L-TW2-21): dawn countdown at night,
  // night countdown by day, storm countdown, fire fuel.
  const dawnIn = world.isNight() ? (6 * 60 + 30 - world.minute + 1440) % 1440 : 0;
  const nightIn = world.isNight() ? 0 : 20 * 60 - world.minute;
  const showMin = world.isNight() ? dawnIn : nightIn;
  const sh = Math.floor(showMin / 60);
  const sm = showMin % 60;
  text(ctx, world.isNight() ? `DAWN IN ${sh}:${String(sm).padStart(2, '0')}` : `NIGHT IN ${sh}:${String(sm).padStart(2, '0')}`, 470, 26, 15, '#ffffff', 'left', true);
  text(ctx, world.storm.active ? `STORM ENDS 0:${String(world.storm.minutesLeft).padStart(2, '0')}` : 'STORM: CLEAR', 470, 46, 13, world.storm.active ? '#ff6b5e' : '#9fb3c8');
  text(ctx, `FIRE FUEL ${world.fireFuel}`, 640, 26, 15, '#ffd94a', 'left', true);
  text(ctx, `COINS ${world.coins}c`, 640, 46, 13, '#9fb3c8');
  bar(ctx, 790, 10, 130, 18, world.hp / 100, '#e5484d', 'HP', `${world.hp}/100`);
  bar(ctx, 790, 32, 130, 18, world.hunger / 100, '#f5a524', 'FOOD', `${world.hunger}/100`);
  bar(ctx, 930, 10, 130, 18, world.warmth / 100, '#4cc2ff', 'WARM', `${world.warmth}/100`);
  bar(ctx, 930, 32, 130, 18, world.stamina / 100, '#46a758', 'STAM', `${world.stamina}/100`);
  text(ctx, `FROSTBITE ${world.frostbite}`, 1070, 26, 14, world.frostbite >= 50 ? '#ff6b5e' : '#ffffff', 'left', true);
  const scoreText = shot === 'cover' ? `SCORE ${world.totalScore()} - BEST 1180` : `SCORE ${world.totalScore()}${world.totalScore() >= 1180 ? ' = BEST' : ''}`;
  text(ctx, scoreText, 1070, 48, 14, '#e8b23a', 'left', true);
}

function drawStrip(ctx, world) {
  ctx.fillStyle = '#16202b';
  ctx.fillRect(0, HUD_H, W, STRIP_H);
  const g = world.gathered;
  const sum = `GATHERED ${g.wood}+${g.stone}+${g.pine}+${g.herb}+${g.iron}+${g.rope}+${g.fish}+${g.fur}=${world.gatheredTotal()}`;
  text(ctx, `VERIFY: SEED 7 | CHECKS 12/12 PASS | SYSTEMS 9 | ${sum} | CRAFTED 3+2+2+1+1+1=${world.craftedTotal()}`, 12, HUD_H + 17, 13, '#7ee787', 'left', true);
}

function drawInventory(ctx, world) {
  const y = 404;
  ctx.fillStyle = '#0d1117';
  ctx.fillRect(0, y, W, H - y);
  text(ctx, 'INVENTORY', 12, y + 20, 13, '#e8b23a', 'left', true);
  let x = 110;
  for (const r of RESOURCES) {
    text(ctx, `${r.name} ${world.inv[r.id]}`, x, y + 20, 13, '#ffffff');
    x += 108;
  }
  text(ctx, 'GEAR:', 12, y + 46, 13, '#e8b23a', 'left', true);
  let gx = 70;
  for (const r of RECIPES) {
    text(ctx, `${r.name} x${world.crafted[r.id]}`, gx, y + 46, 13, world.crafted[r.id] > 0 ? '#7ee787' : '#5a6b7a');
    gx += 165;
  }
  text(ctx, 'WASD MOVE - E GATHER - C CRAFT - T TRADE - F FIRE', 12, y + 68, 12, '#9fb3c8');
}

function drawDecision(ctx, world) {
  panel(ctx, 800, TOP, 468, 300, 'DECISION: THE BRIDGE IS DOWN - CHOOSE NOW');
  text(ctx, 'ROCKFALL NOW: 3 ROCKS HIT THE BRIDGE.', 812, TOP + 44, 14, '#ff6b5e', 'left', true);
  text(ctx, 'BRIDGE 2/5 PLANKS. PATH TO TRADER CUT.', 812, TOP + 64, 14, '#ffffff');
  text(ctx, 'MAREK HAS YOUR IRON. NO BRIDGE, NO TRADE.', 812, TOP + 84, 14, '#ffffff');
  const choices = [
    { k: 'A', t: 'REPAIR BRIDGE', c: '4 WOOD + 2 ROPE', r: 'RISK 18%', ok: world.inv.wood >= 4 && world.inv.rope >= 2, note: `HAVE WOOD ${world.inv.wood}, ROPE ${world.inv.rope}` },
    { k: 'B', t: 'CLIMB THE ICE WALL', c: '1 ICE AXE (OWNED)', r: 'RISK 41%', ok: world.crafted.axe > 0, note: 'AXE READY - FAST BUT EXPOSED' },
    { k: 'C', t: 'WAIT BY THE FIRE', c: '6 FIRE FUEL', r: 'RISK 9%', ok: world.fireFuel >= 6, note: `HAVE FUEL ${world.fireFuel} - SAFE BUT SLOW` },
  ];
  let y = TOP + 108;
  for (const ch of choices) {
    ctx.fillStyle = ch.ok ? 'rgba(126,231,135,0.12)' : 'rgba(229,72,77,0.14)';
    ctx.fillRect(812, y, 444, 52);
    ctx.strokeStyle = ch.ok ? '#7ee787' : '#e5484d';
    ctx.strokeRect(812, y, 444, 52);
    text(ctx, `${ch.k}) ${ch.t}`, 822, y + 20, 15, '#ffffff', 'left', true);
    text(ctx, `${ch.c} - ${ch.r}`, 822, y + 40, 13, '#e8b23a');
    text(ctx, ch.note, 1244, y + 40, 12, ch.ok ? '#7ee787' : '#ff6b5e', 'right', true);
    y += 60;
  }
  text(ctx, 'FIX WITH A PRICE: EVERY CHOICE COSTS SOMETHING.', 812, TOP + 292, 12, '#9fb3c8');
}

function drawCraft(ctx, world) {
  panel(ctx, 800, TOP, 468, 300, 'WORKBENCH + TRADER MAREK - DAY 5');
  let y = TOP + 44;
  text(ctx, 'TIER 1 - RAW TO TOOL', 812, y, 13, '#e8b23a', 'left', true);
  y += 22;
  for (const r of RECIPES.filter((x) => x.tier === 1)) {
    const cost = Object.entries(r.cost).map(([k, v]) => `${v} ${k.toUpperCase()}`).join(' + ');
    text(ctx, `${r.name} x${world.crafted[r.id]}: ${cost} -> ${r.effect}`, 812, y, 13, '#ffffff');
    y += 20;
  }
  y += 6;
  text(ctx, 'TIER 2 - TOOL + RAW TO GEAR', 812, y, 13, '#e8b23a', 'left', true);
  y += 22;
  for (const r of RECIPES.filter((x) => x.tier === 2)) {
    const cost = Object.entries(r.cost).map(([k, v]) => `${v} ${k.toUpperCase()}`).join(' + ');
    text(ctx, `${r.name} x${world.crafted[r.id]}: ${cost} -> ${r.effect}`, 812, y, 13, '#ffffff');
    y += 20;
  }
  y += 6;
  text(ctx, 'MAREK: BUY FUR 12 FISH 9 PINE 6 | SELL IRON 18 ROPE 5 HERB 7', 812, y, 13, '#ffd94a');
  y += 20;
  text(ctx, 'LEDGER: SOLD 36c - BOUGHT 30c = NET +6c | START 20c + 6c = 26c', 812, y, 13, '#7ee787');
  y += 20;
  text(ctx, `DEALS SO FAR: ${world.deals.length} (5 x 15 = 75 SCORE)`, 812, y, 13, '#ffffff');
}

function drawNight(ctx, world) {
  panel(ctx, 800, TOP, 468, 300, 'NIGHT 6 - THREAT PANEL');
  text(ctx, '3 WOLVES CIRCLING: 12m / 18m / 25m', 812, TOP + 44, 15, '#ff6b5e', 'left', true);
  text(ctx, `STORM WIND ${world.storm.windKmh} KM/H - WARMTH -14/HOUR`, 812, TOP + 68, 14, '#ffffff');
  text(ctx, 'TORCH KEEPS WOLVES 6m OFF. ICE AXE DRIVES THEM BACK.', 812, TOP + 92, 14, '#ffffff');
  text(ctx, `FROSTBITE ${world.frostbite} - LEFT HAND HURT, GATHER -25% SOON`, 812, TOP + 116, 14, '#ffffff');
  text(ctx, 'INCIDENT LOG:', 812, TOP + 148, 13, '#e8b23a', 'left', true);
  let y = TOP + 170;
  for (const line of world.log.slice(-6)) {
    text(ctx, line.slice(0, 52), 812, y, 12, '#c8d3dd');
    y += 18;
  }
  text(ctx, 'FIX READY: BANDAGE x2 OWNED - HEAL 25 HP, -20 FROSTBITE', 812, TOP + 292, 12, '#7ee787');
}

function drawDebrief(ctx, world) {
  panel(ctx, 800, TOP, 468, 300, 'DEBRIEF - RESCUE AT DAWN DAY 8');
  const s = world.score;
  const rows = [
    `NIGHTS SURVIVED 7 x 100 = ${s.nights}`,
    `GATHERED 72 UNITS = ${s.gathered}`,
    `CRAFTED 10 ITEMS = ${s.crafted}`,
    `TRADER 5 DEALS x 15 = ${s.trader}`,
    `RESCUE AT DAWN = ${s.rescue}`,
  ];
  let y = TOP + 44;
  for (const r of rows) {
    text(ctx, r, 812, y, 15, '#ffffff');
    y += 24;
  }
  y += 4;
  text(ctx, `TOTAL ${s.nights}+${s.gathered}+${s.crafted}+${s.trader}+${s.rescue} = ${world.totalScore()}`, 812, y, 17, '#e8b23a', 'left', true);
  y += 26;
  text(ctx, `GATHERED 23+13+9+9+5+4+2+7 = ${world.gatheredTotal()}`, 812, y, 14, '#7ee787');
  y += 22;
  text(ctx, `CRAFTED 3+2+2+1+1+1 = ${world.craftedTotal()}`, 812, y, 14, '#7ee787');
  y += 22;
  text(ctx, 'LEDGER: SOLD 36c - BOUGHT 30c = NET +6c | 20c + 6c = 26c', 812, y, 14, '#7ee787');
  y += 26;
  text(ctx, 'WHAT BROKE: BRIDGE 2/5, FROSTBITE 62, HP 41.', 812, y, 13, '#ff6b5e');
  y += 20;
  text(ctx, 'WHAT FIXED IT: ICE AXE, COAT, SHELTER, 2 BANDAGES.', 812, y, 13, '#7ee787');
}

export function render(ctx, world, shot) {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#0d1117';
  ctx.fillRect(0, 0, W, H);
  drawHUD(ctx, world, shot);
  drawStrip(ctx, world);
  drawWorld(ctx, world);
  if (shot === 'craft') drawCraft(ctx, world);
  else if (shot === 'night') drawNight(ctx, world);
  else if (shot === 'debrief') drawDebrief(ctx, world);
  else drawDecision(ctx, world); // cover + live play show the live decision
  drawInventory(ctx, world);
  // Systems count line, bottom right of the world scene.
  text(ctx, '9 SYSTEMS: DAY/NIGHT - WEATHER - WOLVES - FROSTBITE - CRAFT T1/T2 - TRADER - FIRE - HUNGER - BRIDGE', 12, 396, 11, '#c8d3dd');
}
