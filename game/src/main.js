// Frostbite Ridge — boot. Loads the canvas, stages a screenshot scene when
// the URL carries ?shot=cover|craft|night|debrief, otherwise runs the live
// playable game: move with WASD/arrows, E gather, C craft, T trade, F feed
// the fire. The simulation is deterministic; only the live player's key
// presses steer it.
import { World, STEP } from './world.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import { bindInput } from './input.js';
import { RECIPES } from './config.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot') || '';
const world = new World(7);
const errors = [];
window.addEventListener('error', (e) => errors.push(String(e.message)));
window.__game = { world, errors };

function nearestNode() {
  let best = null;
  let bestD = 60;
  for (const n of world.nodes) {
    const d = Math.hypot(n.x - world.player.x, n.y - world.player.y);
    if (d < bestD) {
      bestD = d;
      best = n;
    }
  }
  return best;
}

const hooks = {
  gatherNearest() {
    const n = nearestNode();
    if (n && n.amount > 0) {
      world.gather(n.id, 1);
      n.amount -= 1;
    }
  },
  craftCheapest() {
    for (const r of RECIPES) {
      if (world.craft(r.id)) break;
    }
  },
  trade() {
    if (!world.traderCut) world.trade('sell', 'pine', 1);
  },
  feedFire() {
    if (world.inv.wood > 0 && world.crafted.fire > 0) {
      world.inv.wood -= 1;
      world.fireFuel += 8;
    }
  },
};

if (shot) {
  // Screenshot mode: stage once, draw once, stop. Deterministic.
  const staged = stageShot(shot, world);
  render(ctx, world, staged.screen);
  document.title = `Frostbite Ridge - ${shot}`;
  window.__ready = true;
} else {
  const input = bindInput(world, hooks);
  let last = performance.now();
  let acc = 0;
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    acc += dt;
    while (acc >= STEP) {
      world.step(STEP, input);
      acc -= STEP;
    }
    render(ctx, world, 'play');
    if (!world.over) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  window.__ready = true;
}
