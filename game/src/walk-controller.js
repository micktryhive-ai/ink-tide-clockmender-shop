// walk-controller.js — Pip's pathing and depth scale.
// One job: turn a click into a walk. Instant start, straight line, clamped
// to the walkable floor, facing flips with direction, depth scale by y.
export const WALK_FLOOR = { x0: 70, x1: 1210, y0: 312, y1: 382 };
export const WALK_SPEED = 0.34; // pixels per millisecond

export function clampWalkTarget(x, y) {
  return {
    x: Math.max(WALK_FLOOR.x0, Math.min(WALK_FLOOR.x1, x)),
    y: Math.max(WALK_FLOOR.y0, Math.min(WALK_FLOOR.y1, y)),
  };
}

export function startWalk(state, x, y) {
  const target = clampWalkTarget(x, y);
  state.pip.tx = target.x;
  state.pip.ty = target.y;
  state.pip.walking = true;
  if (target.x !== state.pip.x) state.pip.face = target.x < state.pip.x ? -1 : 1;
}

export function updateWalk(state, dt) {
  const pip = state.pip;
  if (!pip.walking) return true;
  const dx = pip.tx - pip.x;
  const dy = pip.ty - pip.y;
  const dist = Math.hypot(dx, dy);
  const step = WALK_SPEED * dt;
  if (dist <= step || dist < 1) {
    pip.x = pip.tx;
    pip.y = pip.ty;
    pip.walking = false;
    return true;
  }
  pip.x += (dx / dist) * step;
  pip.y += (dy / dist) * step;
  pip.bob += dt;
  return false;
}

export function isWalking(state) {
  return state.pip.walking;
}
