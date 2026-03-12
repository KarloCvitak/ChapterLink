/** Lightweight confetti burst — no external dependencies */
export function burstConfetti(): void {
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:9999';
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d')!;
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;

  const colours = ['#C8813A', '#D4924A', '#5B8A62', '#C0616A', '#F0C080', '#EDE0D0'];
  const pieces: { x: number; y: number; vx: number; vy: number; rot: number; vrot: number; colour: string; w: number; h: number }[] = [];

  for (let i = 0; i < 120; i++) {
    pieces.push({
      x:      Math.random() * canvas.width,
      y:      -10,
      vx:     (Math.random() - 0.5) * 6,
      vy:     Math.random() * 4 + 2,
      rot:    Math.random() * Math.PI * 2,
      vrot:   (Math.random() - 0.5) * 0.2,
      colour: colours[Math.floor(Math.random() * colours.length)],
      w:      Math.random() * 10 + 6,
      h:      Math.random() * 5 + 3,
    });
  }

  let frame = 0;
  const MAX = 120;

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.08;
      p.rot += p.vrot;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.colour;
      ctx.globalAlpha = Math.max(0, 1 - frame / MAX);
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    frame++;
    if (frame < MAX) requestAnimationFrame(draw);
    else canvas.remove();
  }

  requestAnimationFrame(draw);
}
