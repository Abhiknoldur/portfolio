import { rocketPaths } from './rocket';

/**
 * The moving sky behind the page: stars at three depths, shooting stars and rockets.
 * It is one canvas with plain 2D drawing. The colours come from the theme in index.css.
 */
type Point = [number, number];
interface Star {
  x: number;
  y: number;
  /** 0.25 is far away, 1 is near. Near stars move more. */
  depth: number;
  size: number;
  light: number;
  phase: number;
  speed: number;
  color: number;
  sparkle: boolean;
}
interface Flight {
  path: [Point, Point, Point, Point];
  start: number;
  seconds: number;
  size: number;
}
/** Left, top, right and bottom of some text, on the page. */
type Area = [number, number, number, number];
interface Meteor {
  x: number;
  y: number;
  angle: number;
  start: number;
}

const margin = 24;
const warpSeconds = 1.2;
const between = (from: number, to: number) => from + Math.random() * (to - from);
/** The same colour, invisible. Fading to "transparent" would mean fading to black. */
const faded = (hex: string) => `${hex}00`;
const wrap = (value: number, length: number) => ((value % length) + length) % length;

/** The same stars on every visit. */
function seeded(seed: number) {
  let n = seed;
  return () => (n = (n * 16807) % 2147483647) / 2147483647;
}

function makeStars(count: number): Star[] {
  const random = seeded(20271);
  return Array.from({ length: count }, (_, i) => {
    const sparkle = i % 16 === 0;
    const depth = sparkle ? 0.6 + random() * 0.4 : [0.25, 0.25, 0.5, 1][Math.floor(random() * 4)];
    return {
      x: random(),
      y: random(),
      depth,
      size: sparkle ? 4 + random() * 6 : 0.7 + depth * 0.9 + random() * 0.6,
      light: sparkle ? 0.9 : 0.5 + random() * 0.5,
      phase: random() * 7,
      speed: 0.5 + random() * 1.4,
      color: sparkle ? 1 + Math.floor(random() * 2) : 0,
      sparkle,
    };
  });
}

/** Routes across a wide screen, as shares of its width and height. Every second flight is mirrored. */
const routes: Flight['path'][] = [
  [[0.62, 1.1], [0.64, 0.7], [0.76, 0.3], [1.1, 0.06]],
  [[-0.08, 0.86], [0.3, 0.84], [0.72, 0.5], [1.08, -0.08]],
  [[-0.1, 0.34], [0.3, 0.1], [0.68, 0.08], [1.1, 0.3]],
  [[0.2, 1.1], [0.24, 0.62], [0.42, 0.24], [0.86, -0.12]],
];

/** On phones they keep to the edges, where there is less to read. */
const narrowRoutes: Flight['path'][] = [
  [[0.96, 1.1], [0.98, 0.7], [0.94, 0.4], [0.7, -0.12]],
  [[-0.16, 0.24], [0.2, 0.12], [0.7, 0.1], [1.16, 0.2]],
];

function along([a, b, c, d]: Flight['path'], t: number): Point {
  const s = 1 - t;
  return [0, 1].map((i) => s ** 3 * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t ** 3 * d[i]) as Point;
}

export function startSky(canvas: HTMLCanvasElement, still: boolean) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { stop: () => undefined, warp: () => undefined };

  const style = getComputedStyle(canvas);
  // The canvas gives a colour back in its long form, #rrggbb, which `faded` needs.
  const color = (name: string) => {
    ctx.fillStyle = style.getPropertyValue(name).trim();
    return ctx.fillStyle;
  };
  const starColors = ['--star-1', '--star-2', '--star-3'].map(color);
  const [hull, hullShade, accent, dark, trail, flame] = ['--hull', '--hull-shade', '--b', '--hull-dark', '--trail', '--flame'].map(color);
  const shapes = Object.fromEntries(Object.entries(rocketPaths).map(([name, d]) => [name, new Path2D(d)])) as Record<keyof typeof rocketPaths, Path2D>;

  let width = 0;
  let height = 0;
  let stars: Star[] = [];
  let texts: Area[] = [];
  let readAt = -9;
  let rocketLight = 1;
  let flight: Flight | null = null;
  let meteor: Meteor | null = null;
  let nextFlight = 1.4;
  let nextMeteor = 3;
  let warpFrom = -9;
  let frame = 0;
  let last = 0;
  let route = 0;

  const resize = () => {
    const box = canvas.getBoundingClientRect();
    const scale = Math.min(devicePixelRatio, 1.5);
    width = box.width;
    height = box.height;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    stars = makeStars(Math.round(Math.min((width * height) / 3400, 480)));
  };

  /** Text that stands directly on the sky is marked with data-sky. */
  const readTexts = () => {
    const range = document.createRange();
    texts = [...(document.querySelector('dialog[open]') ?? document).querySelectorAll('[data-sky]')].map((element) => {
      range.selectNodeContents(element);
      const box = range.getBoundingClientRect();
      return [box.left - 6, box.top + scrollY - 2, box.right + 6, box.bottom + scrollY + 2];
    });
  };

  /** 0 on top of text, 1 away from it. Stars fade there, so they never look like punctuation. */
  const clear = (x: number, y: number, reach: number) => {
    let nearest = reach;
    for (const [left, top, right, bottom] of texts) {
      const dx = Math.max(left - x, 0, x - right);
      const dy = Math.max(top - scrollY - y, 0, y - bottom + scrollY);
      if (dx < nearest && dy < nearest) nearest = Math.min(nearest, Math.hypot(dx, dy));
    }
    return nearest / reach;
  };

  const drawStars = (time: number) => {
    const w = width + margin * 2;
    const h = height + margin * 2;
    const progress = (time - warpFrom) / warpSeconds;
    const pull = progress > 0 && progress < 1 ? Math.sin(progress ** 1.6 * Math.PI) : 0;
    for (const star of stars) {
      const x = wrap(star.x * w + time * star.depth * 3, w) - margin;
      const y = wrap(star.y * h - scrollY * star.depth * 0.14 - time * star.depth * 2, h) - margin;
      const light = star.light * (still ? 0.9 : 0.68 + 0.32 * Math.sin(time * star.speed + star.phase));
      ctx.globalAlpha = pull ? Math.min(light + pull * 0.4, 1) : light * clear(x, y, 22);
      if (ctx.globalAlpha < 0.02) continue;
      ctx.fillStyle = ctx.strokeStyle = starColors[star.color];
      if (pull) {
        // Light speed: every star becomes a line away from the middle.
        const dx = x - width / 2;
        const dy = y - height / 2;
        const far = 1 + pull * star.depth * 1.5;
        ctx.lineWidth = Math.min(star.size, 2) * (1 + pull * 0.6);
        ctx.beginPath();
        ctx.moveTo(width / 2 + dx * (1 + (far - 1) * 0.35), height / 2 + dy * (1 + (far - 1) * 0.35));
        ctx.lineTo(width / 2 + dx * far, height / 2 + dy * far);
        ctx.stroke();
      } else if (star.sparkle) {
        const r = star.size * (still ? 1 : 0.8 + 0.2 * Math.sin(time * star.speed + star.phase));
        ctx.beginPath();
        ctx.moveTo(x, y - r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.quadraticCurveTo(x, y, x, y + r);
        ctx.quadraticCurveTo(x, y, x - r, y);
        ctx.quadraticCurveTo(x, y, x, y - r);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(x, y, star.size, 0, 7);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  };

  const drawMeteor = (time: number) => {
    if (!meteor) {
      if (time > nextMeteor) meteor = { x: between(0.25, 1), y: between(0, 0.45), angle: between(2.5, 2.8), start: time };
      return;
    }
    const t = (time - meteor.start) / 0.9;
    if (t >= 1) {
      meteor = null;
      nextMeteor = time + between(4, 9);
      return;
    }
    const cos = Math.cos(meteor.angle);
    const sin = Math.sin(meteor.angle);
    const x = meteor.x * width + cos * t * 520;
    const y = meteor.y * height + sin * t * 520;
    const length = 190 * Math.sin(t * Math.PI);
    const fade = ctx.createLinearGradient(x, y, x - cos * length, y - sin * length);
    fade.addColorStop(0, starColors[2]);
    fade.addColorStop(0.15, trail);
    fade.addColorStop(1, faded(trail));
    ctx.strokeStyle = fade;
    ctx.lineWidth = 2;
    ctx.globalAlpha = Math.sin(t * Math.PI);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - cos * length, y - sin * length);
    ctx.stroke();
    ctx.globalAlpha = 1;
  };

  const drawTrail = (path: Flight['path'], t: number, size: number) => {
    const steps = 30;
    const left: Point[] = [];
    const right: Point[] = [];
    for (let i = 0; i <= steps; i++) {
      const at = t - (i / steps) * 0.2;
      const [x, y] = along(path, at);
      const [nx, ny] = along(path, at + 0.004);
      const long = Math.hypot(nx - x, ny - y) || 1;
      const half = size * (0.035 + (i / steps) * 0.09);
      left.push([x - ((ny - y) / long) * half, y + ((nx - x) / long) * half]);
      right.unshift([x + ((ny - y) / long) * half, y - ((nx - x) / long) * half]);
    }
    const [hx, hy] = along(path, t);
    const [tx, ty] = along(path, t - 0.2);
    const fade = ctx.createLinearGradient(hx, hy, tx, ty);
    fade.addColorStop(0, flame);
    fade.addColorStop(0.1, trail);
    fade.addColorStop(1, faded(trail));
    ctx.fillStyle = fade;
    ctx.globalAlpha = 0.6 * rocketLight;
    ctx.beginPath();
    [...left, ...right].forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.fill();
    ctx.globalAlpha = 1;
  };

  const drawFlight = (time: number) => {
    if (!flight) {
      if (time > nextFlight) {
        const mirrored = route % 2 === 1;
        const choice = width < 700 ? narrowRoutes : routes;
        const path = choice[route++ % choice.length].map(([x, y]) => [(mirrored ? 1 - x : x) * width, y * height]) as Flight['path'];
        flight = { path, start: time, seconds: between(9, 13), size: width < 700 ? 42 : between(56, 84) };
      }
      return;
    }
    const t = (time - flight.start) / flight.seconds;
    if (t >= 1.2) {
      flight = null;
      nextFlight = time + between(3, 7);
      return;
    }
    const [x, y] = along(flight.path, t);
    // Behind text, a rocket turns faint.
    rocketLight += (0.22 + 0.78 * clear(x, y, 50) - rocketLight) * 0.12;
    drawTrail(flight.path, t, flight.size);
    const [nx, ny] = along(flight.path, t + 0.004);
    const scale = flight.size / 100;
    ctx.save();
    ctx.globalAlpha = rocketLight;
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(ny - y, nx - x) + Math.PI / 2);
    ctx.scale(scale, scale);
    ctx.translate(0, -40);
    const fire = ctx.createLinearGradient(0, 41, 0, 78);
    fire.addColorStop(0, '#fff7d6');
    fire.addColorStop(0.3, flame);
    fire.addColorStop(1, faded(flame));
    ctx.save();
    ctx.translate(0, 41);
    ctx.scale(1, 0.85 + 0.25 * Math.sin(time * 31) * Math.sin(time * 17));
    ctx.translate(0, -41);
    ctx.fillStyle = fire;
    ctx.fill(shapes.flame);
    ctx.restore();
    ctx.fillStyle = accent;
    ctx.fill(shapes.fins);
    ctx.fillStyle = dark;
    ctx.fill(shapes.engine);
    const metal = ctx.createLinearGradient(-7.5, 0, 7.5, 0);
    metal.addColorStop(0, hullShade);
    metal.addColorStop(0.35, hull);
    metal.addColorStop(0.6, hull);
    metal.addColorStop(1, hullShade);
    ctx.fillStyle = metal;
    ctx.fill(shapes.hull);
    ctx.fillStyle = accent;
    ctx.fill(shapes.nose);
    ctx.fillStyle = dark;
    ctx.fill(shapes.bands);
    ctx.restore();
  };

  const draw = (now: number) => {
    const time = now / 1000;
    const warping = time - warpFrom < warpSeconds;
    // Stars alone need fewer frames than something that crosses the screen.
    if (still || warping || flight || meteor || now - last > 30) {
      last = now;
      if (time - readAt > 0.4) {
        readAt = time;
        readTexts();
      }
      ctx.clearRect(0, 0, width, height);
      drawStars(time);
      if (!still && !warping) {
        drawMeteor(time);
        drawFlight(time);
      }
    }
    if (!still) frame = requestAnimationFrame(draw);
  };

  const onResize = () => {
    // Phones change the height a little when the address bar moves.
    const box = canvas.getBoundingClientRect();
    if (box.width === width && Math.abs(box.height - height) < 120) return;
    resize();
    if (still) draw(0);
  };

  resize();
  const begin = performance.now() / 1000;
  nextFlight += begin;
  nextMeteor += begin;
  if (still) draw(0);
  else frame = requestAnimationFrame(draw);
  window.addEventListener('resize', onResize);
  return {
    stop: () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', onResize);
    },
    warp: () => {
      warpFrom = performance.now() / 1000;
    },
  };
}
