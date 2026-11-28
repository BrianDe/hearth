// Flakes share the photograph's coordinates with the fire and embers.
function createSnowfall() {
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 24;
  const brush = sprite.getContext('2d');
  const edge = brush.createRadialGradient(12, 12, 0, 12, 12, 12);
  edge.addColorStop(0, '#f2f6ff');
  edge.addColorStop(.48, 'rgba(224,234,255,.9)');
  edge.addColorStop(1, 'rgba(213,227,251,0)');
  brush.fillStyle = edge;
  brush.fillRect(0, 0, 24, 24);

  const flakes = Array.from({length: 174}, () => {
    const depth = Math.random() ** 1.7;
    const floor = .46 + .61 * depth;
    return {
      x: Math.random(), y: Math.random() * floor, floor, depth,
      speed: (.039 + .119 * depth) * (.8 + .4 * Math.random()),
      size: .0017 + .0055 * depth,
      phase: Math.random() * 2 * Math.PI,
      sway: .8 + Math.random() * .7
    };
  });

  return function drawSnow(ctx, dt, time) {
    const {width, height} = ctx.canvas;
    const breeze = .012 + .013 * Math.sin(time * .32) + .007 * Math.sin(time * .77);
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    for (const flake of flakes) {
      const flutter = Math.sin(time * flake.sway + flake.phase);
      flake.x += dt * (.32 + flake.depth) * (breeze + .012 * flutter);
      flake.y += dt * flake.speed;
      if (flake.y > flake.floor) {
        flake.y = -.012;
        flake.x = Math.random();
      }
      if (flake.x > 1.01) flake.x = -.01;
      if (flake.x < -.01) flake.x = 1.01;
      const fade = Math.min(1, Math.max(0, flake.floor - flake.y) * 26);
      ctx.globalAlpha = fade * (.48 + .29 * flake.depth);
      const size = Math.max(1.7 + 1.4 * flake.depth, width * flake.size);
      const span = size * (.77 + .14 * flutter);
      ctx.drawImage(sprite, flake.x * width - span / 2, flake.y * height - size / 2, span, size);
    }
    ctx.restore();
  };
}
