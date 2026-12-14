export const GRAVITY = 1500;

export const CAP_RADIUS = 22;

export const MAX_PULL = 170;

export const MOBILE_QUERY = '(max-width: 700px)';

export const RESPONSIVE_QUERY =
  '(max-width: 860px), (max-width: 940px) and (max-height: 500px) and (orientation: landscape)';

export const REFERENCE_WIDTH = 960;

export const PHYSICS_STEP = 1 / 120;

const POT_COLORS = ['#b5652f', '#c9773b', '#a85a28', '#d08a4c'];

function closestPointInBox(point, box) {
  return {
    x: Math.max(box.x, Math.min(box.x + box.w, point.x)),
    y: Math.max(box.y, Math.min(box.y + box.h, point.y)),
  };
}

export function stepCapPhysics(cap, level, contacts) {
  ((cap.x += cap.vx * PHYSICS_STEP),
    (cap.y += (cap.vy + (GRAVITY * PHYSICS_STEP) / 2) * PHYSICS_STEP),
    (cap.vy += GRAVITY * PHYSICS_STEP),
    (cap.a -= (cap.vx / CAP_RADIUS) * PHYSICS_STEP * 0.6),
    (cap.t += PHYSICS_STEP));
  for (const a of level.boxes) {
    const r = closestPointInBox(cap, a);
    if (Math.hypot(cap.x - r.x, cap.y - r.y) < CAP_RADIUS)
      return {
        kind: 'barrier',
        box: a,
      };
  }
  for (const a of level.pots) {
    if (
      !a.alive ||
      Math.hypot(cap.x - a.x, cap.y - a.y) >= a.r + CAP_RADIUS * 0.8
    ) {
      contacts == null || contacts.delete(a);
      continue;
    }
    if (!(contacts != null && contacts.has(a)))
      return {
        kind: 'pot',
        pot: a,
      };
  }
  return cap.y > level.ground - CAP_RADIUS * 0.4 && cap.vy > 0
    ? {
        kind: 'ground',
      }
    : cap.x < -80 || cap.x > level.W + 80 || cap.t > 3.5
      ? {
          kind: 'out',
        }
      : null;
}

export function bounceOffBox(cap, box) {
  const closest = closestPointInBox(cap, box),
    dx = cap.x - closest.x,
    dy = cap.y - closest.y,
    dist = Math.hypot(dx, dy),
    nx = dist ? dx / dist : cap.vx > 0 ? -1 : 1,
    ny = dist ? dy / dist : 0,
    edgeX = dist ? closest.x : nx > 0 ? box.x + box.w : box.x;
  ((cap.x = edgeX + nx * (CAP_RADIUS + 0.01)),
    (cap.y = closest.y + ny * (CAP_RADIUS + 0.01)));
  const normalVel = Math.min(0, cap.vx * nx + cap.vy * ny),
    landing = ny < -0.8 && normalVel < 0,
    restitution = landing ? 0.3 : box.stone ? 0.25 : 0.45;
  return (
    (cap.vx -= (1 + restitution) * normalVel * nx),
    (cap.vy -= (1 + restitution) * normalVel * ny),
    landing && (cap.vx *= 0.6),
    landing && Math.abs(cap.vx) < 60 && Math.abs(cap.vy) < 48
  );
}

export function drawTrajectory(ctx, cap, level) {
  for (let a = 1; a <= 60; a++) {
    const r = stepCapPhysics(cap, level);
    if (r) {
      if (r.kind === 'out') break;
      ((ctx.fillStyle = '#6b6762'),
        ctx.beginPath(),
        ctx.arc(cap.x, cap.y, 5.5, 0, Math.PI * 2),
        ctx.fill());
      break;
    }
    a % 5 === 0 &&
      ((ctx.fillStyle = 'rgba(27,21,17,0.46)'),
      ctx.beginPath(),
      ctx.arc(cap.x, cap.y, 4.5, 0, Math.PI * 2),
      ctx.fill());
  }
}

function seededRandom(seed) {
  return () => {
    ((seed |= 0), (seed = (seed + 1831565813) | 0));
    let l = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    return (
      (l = (l + Math.imul(l ^ (l >>> 7), 61 | l)) ^ l),
      ((l ^ (l >>> 14)) >>> 0) / 4294967296
    );
  };
}

export function buildLevel(width, height, level, ground) {
  const random = seededRandom(level * 977 + 13),
    pots = [],
    boxes = [],
    towerCount = Math.min(5, 1 + Math.floor(level / 3)),
    glazedChance = Math.max(0, Math.min(0.6, (level - 5) * 0.05));
  for (let v = 0; v < towerCount; v++) {
    const g = width * 0.6,
      p = width * 0.06 + (g / towerCount) * (v + 0.5) + (random() - 0.5) * 30,
      b = ground - 50 - random() * Math.min(height * 0.45, 50 + level * 10);
    boxes.push(
      {
        x: p - 52,
        y: b,
        w: 104,
        h: 12,
        stone: false,
      },
      {
        x: p - 6,
        y: b + 12,
        w: 12,
        h: ground - b - 12,
        stone: false,
      },
    );
    const S = 1 + Math.floor(random() * Math.min(3, 1 + level / 5));
    for (let O = 0; O < S; O++) {
      const T = p + (O - (S - 1) / 2) * 40,
        M = random() < glazedChance,
        j =
          pots.push({
            x: T,
            y: b - 21,
            r: 20,
            hp: M ? 2 : 1,
            glazed: M,
            alive: true,
            vy: 0,
            fall: false,
            sup: -1,
          }) - 1;
      level >= 6 &&
        random() < Math.min(0.5, (level - 5) * 0.06) &&
        pots.push({
          x: T,
          y: b - 61,
          r: 18,
          hp: 1,
          glazed: false,
          alive: true,
          vy: 0,
          fall: false,
          sup: j,
        });
    }
    level >= 8 &&
      random() < Math.min(0.85, (level - 7) * 0.08) &&
      boxes.push({
        x: p + 60,
        y: b - 70,
        w: 18,
        h: 70,
        stone: true,
      });
  }
  return {
    pots: pots,
    boxes: boxes,
    shots: 10,
  };
}

export function drawCap(ctx, x, y, angle) {
  (ctx.save(),
    ctx.translate(x, y),
    ctx.rotate(angle),
    (ctx.fillStyle = '#3e8a3c'),
    ctx.beginPath(),
    ctx.ellipse(0, 6, 24, 22, 0, Math.PI, 0),
    ctx.fill(),
    (ctx.strokeStyle = '#f2c230'),
    (ctx.lineWidth = 4),
    (ctx.lineJoin = 'round'),
    ctx.beginPath());
  for (let r = 0; r <= 6; r++) {
    const c = -20 + r * 6.666666666666667,
      h = r % 2 ? -8 : 2;
    r ? ctx.lineTo(c, h) : ctx.moveTo(c, h);
  }
  (ctx.stroke(),
    (ctx.fillStyle = '#2f6a2c'),
    ctx.fillRect(-25, 4, 50, 6),
    (ctx.fillStyle = '#c0392b'),
    ctx.beginPath(),
    ctx.arc(0, -16, 3.5, 0, Math.PI * 2),
    ctx.fill(),
    ctx.restore());
}

export function drawPot(ctx, pot, index) {
  const radius = pot.r;
  (ctx.save(),
    ctx.translate(pot.x, pot.y),
    (ctx.fillStyle = pot.glazed
      ? pot.hp > 1
        ? '#2f5fa7'
        : '#5f86c4'
      : POT_COLORS[index % POT_COLORS.length]),
    ctx.beginPath(),
    ctx.ellipse(0, 2, radius, radius * 0.95, 0, 0, Math.PI * 2),
    ctx.fill(),
    ctx.fillRect(-radius * 0.42, -radius * 1.15, radius * 0.84, radius * 0.4),
    (ctx.fillStyle = 'rgba(255,255,255,.22)'),
    ctx.beginPath(),
    ctx.ellipse(
      -radius * 0.4,
      -radius * 0.1,
      radius * 0.18,
      radius * 0.45,
      -0.3,
      0,
      Math.PI * 2,
    ),
    ctx.fill());
  for (let r = -2; r <= 1; r++)
    ((ctx.fillStyle = r % 2 ? '#feab00' : pot.glazed ? '#fff' : '#2f5fa7'),
      ctx.beginPath(),
      ctx.moveTo(r * radius * 0.34, radius * 0.28),
      ctx.lineTo(r * radius * 0.34 + radius * 0.17, radius * 0.02),
      ctx.lineTo(r * radius * 0.34 + radius * 0.34, radius * 0.28),
      ctx.fill());
  (pot.glazed &&
    pot.hp === 1 &&
    ((ctx.strokeStyle = 'rgba(27,21,17,.6)'),
    (ctx.lineWidth = 1.5),
    ctx.beginPath(),
    ctx.moveTo(-4, -radius * 0.6),
    ctx.lineTo(2, -radius * 0.1),
    ctx.lineTo(-3, radius * 0.3),
    ctx.stroke()),
    (ctx.fillStyle = '#7a3a17'),
    ctx.beginPath(),
    ctx.ellipse(
      0,
      -radius * 1.15,
      radius * 0.48,
      radius * 0.14,
      0,
      0,
      Math.PI * 2,
    ),
    ctx.fill(),
    ctx.restore());
}
