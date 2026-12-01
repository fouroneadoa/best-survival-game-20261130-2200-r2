// Frostbite Ridge — input. Keyboard moves the climber, E gathers the nearest
// node, C crafts the cheapest affordable recipe, T trades with Marek when
// the bridge stands, F feeds the fire. Mouse clicks the decision choices.
export function bindInput(world, hooks) {
  const input = { left: false, right: false, up: false, down: false };
  const keys = {};
  window.addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;
    if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') input.left = true;
    if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') input.right = true;
    if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') input.up = true;
    if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') input.down = true;
    if (e.key.toLowerCase() === 'e') hooks.gatherNearest();
    if (e.key.toLowerCase() === 'c') hooks.craftCheapest();
    if (e.key.toLowerCase() === 't') hooks.trade();
    if (e.key.toLowerCase() === 'f') hooks.feedFire();
  });
  window.addEventListener('keyup', (e) => {
    keys[e.key.toLowerCase()] = false;
    if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') input.left = false;
    if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') input.right = false;
    if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') input.up = false;
    if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') input.down = false;
  });
  return input;
}
