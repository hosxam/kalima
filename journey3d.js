/* Kalima — the dhikr journeys in real 3D (three.js). A different world each time, picked at random.
   Hopping worlds keep their own engine (j3/hop.js); every other world runs on the shared engine (j3/engine.js). */
import { create as createHop } from './j3/hop.js';
import { createWorld } from './j3/engine.js';
import { LAND } from './j3/land.js';
import { CLIMB } from './j3/climb.js';
import { WATER } from './j3/water.js';
import { PLACE } from './j3/place.js';

const BUILT = Object.assign({}, LAND, CLIMB, WATER, PLACE);
const HOP = ['sky', 'lava', 'ice'];
export const WORLDS = HOP.concat(Object.keys(BUILT));

function pick(forced) {
  if (forced && WORLDS.includes(forced)) return forced;
  let recent = [];
  try { recent = JSON.parse(localStorage.getItem('kalima.j3recent') || '[]'); } catch (e) {}
  const pool = WORLDS.filter((k) => !recent.includes(k));
  const key = pool[Math.floor(Math.random() * pool.length)] || WORLDS[0];
  try { localStorage.setItem('kalima.j3recent', JSON.stringify([key].concat(recent).slice(0, 8))); } catch (e) {}
  return key;
}

export function create(root, opts) {
  const m = /[?&]world=([a-z]+)/.exec(location.search);
  const key = pick(m && m[1]);
  root.dataset.world = key;
  if (HOP.includes(key)) return createHop(root, Object.assign({}, opts, { world: key })).then((j) => Object.assign(j, { key }));
  return createWorld(root, opts, { key, build: BUILT[key] });
}
