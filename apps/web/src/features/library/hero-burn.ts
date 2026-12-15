export const BURN_MS = 1000;
const sweep = 530;
const feather = 18;

export function createHeroBurn(hero: HTMLElement, canvas: HTMLCanvasElement) {
  const bounds = canvas.getBoundingClientRect();
  const scale = Math.min(window.devicePixelRatio || 1, 1.5);
  canvas.width = Math.round(bounds.width * scale);
  canvas.height = Math.round(bounds.height * scale);
  const ctx = canvas.getContext('2d');
  ctx?.scale(scale, scale);

  // Measure the ink runs once, excluding the empty ends of block-level rows.
  const range = document.createRange();
  const rows = Array.from(hero.querySelectorAll<HTMLElement>('h1, p, small, button, a'), el => {
    range.selectNodeContents(el);
    const box = el.getBoundingClientRect();
    const lines = Array.from(range.getClientRects());
    const width = range.getBoundingClientRect().right - box.left;
    const delay = el.matches('h1') ? 0 : el.matches('p') ? 55 : el.matches('small') ? 110 : 165;
    return { el, lines, left: box.left, width, delay };
  });

  // Invert the mask's travel to time each particle to the passing edge.
  const particles = Array.from({ length: 210 }, (_, i) => {
    const row = rows[i < 106 ? 0 : 1 + i % (rows.length - 1)];
    const line = row.lines[Math.floor(Math.random() * row.lines.length)];
    const x = line.left + Math.random() * line.width;
    const y = line.top + (.2 + Math.random() * .6) * line.height;
    const birth = row.delay + sweep * (row.width + feather - (x - row.left)) / (row.width + 2 * feather);
    return {
      x: x - bounds.left, y: y - bounds.top, birth,
      life: Math.min(BURN_MS - birth, 290 + Math.random() * 300),
      ash: i % 3 === 0, size: .7 + Math.random() * 1.65,
      phase: Math.random() * Math.PI * 2, drift: Math.random() * 62 - 22,
      rise: 38 + Math.random() * 105,
    };
  });

  return (elapsed: number) => {
    for (const { el, width, delay } of rows) {
      const t = Math.max(0, Math.min(1, (elapsed - delay) / sweep));
      el.style.setProperty('--front', (width + feather - t * (width + 2 * feather)) + 'px');
    }
    if (!ctx) return;
    ctx.clearRect(0, 0, bounds.width, bounds.height);
    for (const p of particles) {
      const t = (elapsed - p.birth) / p.life;
      if (t < 0 || t >= 1) continue;
      const angle = p.phase + t * 8;
      const x = p.x + t * p.drift + (Math.sin(angle) - Math.sin(p.phase)) * (p.ash ? 10 : 4);
      const y = p.y - p.rise * t * (.65 + .35 * t);
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = 1 - t * t;
      if (p.ash) {
        ctx.rotate(angle);
        ctx.scale(p.size, p.size * (.4 + Math.abs(Math.cos(angle))));
        ctx.fillStyle = '#554e49';
        ctx.beginPath();
        ctx.moveTo(-1.4, -.6);
        ctx.lineTo(.4, -1.6);
        ctx.lineTo(1.2, .5);
        ctx.lineTo(-.6, 1);
        ctx.fill();
      } else {
        ctx.shadowColor = t < .5 ? '#ff8c22' : '#e13708';
        ctx.shadowBlur = 7 * scale;
        ctx.fillStyle = t < .2 ? '#fff5bf' : t < .6 ? '#ffa331' : '#ad3216';
        ctx.beginPath();
        ctx.arc(0, 0, p.size * (1 - .65 * t), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  };
}
