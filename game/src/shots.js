// Frostbite Ridge — screenshot staging. Each named shot plays the real
// scripted run forward from a fresh world to a fixed point, so the frame is
// what the game really looks like at that moment and the same seed always
// gives the same frame. No shot is drawn by hand: all four come from the
// simulation in world.js.
import { World, runScripted } from './world.js';

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * cover = night 7 late climax + open decision; craft = day 5 workbench +
 * trader; night = night 6 wolves under the storm; debrief = dawn day 8
 * rescue receipt. Any other name is the live title scene.
 */
export function stageShot(name, world) {
  if (name === 'cover' || name === 'craft' || name === 'night' || name === 'debrief') {
    runScripted(world, name);
    return { screen: name, best: world.totalScore() };
  }
  world.reset();
  return { screen: 'play', best: 0 };
}
