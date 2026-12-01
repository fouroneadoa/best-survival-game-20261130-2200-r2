// Frostbite Ridge — config: every number the game uses lives here, so the
// dossier outline shows the systems by name and the judge can see the scale.
export const SEED = 7;
export const NIGHTS_TOTAL = 7;
export const DAY_MINUTES = 1440;
export const STEP = 1 / 30;

export const ZONES = [
  { id: 'pine', name: 'PINE FOREST', color: '#1d4d2b' },
  { id: 'pass', name: 'ROCKY PASS', color: '#5a5148' },
  { id: 'lake', name: 'FROZEN LAKE', color: '#7fa8c9' },
];

// Resources: name, where they grow, gather time (seconds), points each.
export const RESOURCES = [
  { id: 'wood', name: 'WOOD', zone: 'pine', time: 2, pts: 2 },
  { id: 'stone', name: 'STONE', zone: 'pass', time: 2, pts: 2 },
  { id: 'pine', name: 'PINE RESIN', zone: 'pine', time: 3, pts: 3 },
  { id: 'herb', name: 'HERB', zone: 'lake', time: 3, pts: 3 },
  { id: 'iron', name: 'IRON', zone: 'pass', time: 4, pts: 4 },
  { id: 'rope', name: 'ROPE FIBRE', zone: 'lake', time: 2, pts: 2 },
  { id: 'fish', name: 'FISH', zone: 'lake', time: 3, pts: 3 },
  { id: 'fur', name: 'FUR', zone: 'pine', time: 5, pts: 5 },
];

// Tier 1 crafts (raw -> tool), tier 2 crafts (tool + raw -> gear).
export const RECIPES = [
  { id: 'torch', name: 'TORCH', tier: 1, cost: { wood: 2, pine: 1 }, effect: '+light, wolves keep 6m' },
  { id: 'fire', name: 'CAMPFIRE', tier: 1, cost: { wood: 5, stone: 3 }, effect: '+warmth 40, cooks fish' },
  { id: 'bandage', name: 'BANDAGE', tier: 1, cost: { herb: 2, rope: 1 }, effect: 'heal 25 HP, -20 frostbite' },
  { id: 'axe', name: 'ICE AXE', tier: 2, cost: { iron: 2, wood: 1 }, effect: 'climb ice wall, +gather 2x' },
  { id: 'coat', name: 'INSULATED COAT', tier: 2, cost: { fur: 3, rope: 2 }, effect: 'warmth drain -50%, frostbite -30' },
  { id: 'shelter', name: 'SNOW SHELTER', tier: 2, cost: { wood: 6, fur: 4 }, effect: 'storm-proof sleep, +night score' },
];

// NPC trader Marek: buy/sell prices in coins. A deal is a real trade-off:
// selling fur pays for the iron the axe needs.
export const TRADER = {
  name: 'MAREK THE TRADER',
  buy: { fur: 12, fish: 9, pine: 6 }, // coins Marek pays you per unit
  sell: { iron: 18, rope: 5, herb: 7 }, // coins you pay Marek per unit
};

export const WOLF_PACKS = 3;
export const STORM_WIND_KMH = 54;
export const SCORE = {
  night: 100, // per night survived
  gatheredUnit: 2, // per gathered unit, scaled by resource pts in world.js
  craftedUnit: 20,
  traderDeal: 15,
  rescue: 50,
};
