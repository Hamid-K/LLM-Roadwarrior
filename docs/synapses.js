// A loose lattice at rest. Nearby neurons bend with a moving pointer;
// when it settles, the shortest dendrites connect and relay a pulse.
(() => {
  const canvas = document.getElementById('synapses');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const toggle = document.getElementById('motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = { x: 0, y: 0, active: false, last: 0 };
  const nodes = [], edges = [];
  const tau = Math.PI * 2;
  let width, height, radius, frame, lastFrame = 0, release;
  let enabled = !reduced.matches;
  const ink = '#236d5c', signal = '#da4b23';

  function layout() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const scale = Math.min(1.5, devicePixelRatio || 1);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    nodes.length = edges.length = 0;
    const step = Math.max(55, Math.sqrt(width * height / 205));
    radius = Math.max(172, Math.min(340, step * 3.65));
    const cols = Math.ceil(width / step) + 2;
    const rows = Math.ceil(height / step) + 2;
    let seed = 127;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const x = step * (i - 1 + random()), y = step * (j - 1 + random());
        const node = { x, y, homeX: x, homeY: y, size: .95 + 1.7 * random(), phase: random() * tau, strength: 0 };
        // Scan only the preceding neighbors, once, not every pair per frame.
        for (let k = Math.max(0, nodes.length - cols - 1); k < nodes.length; k++) {
          const other = nodes[k];
          const dist = Math.hypot(x - other.x, y - other.y) / step;
          if (dist > 1.57 || dist < .23) continue;
          edges.push({ a: node, b: other, alpha: .19 * (1 - dist / 1.65), bend: .23 * (random() - .5) });
        }
        nodes.push(node);
      }
    }
    paint(performance.now());
  }

  function dot(x, y, r, color, alpha) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
    ctx.fillStyle = color;
    ctx.globalAlpha = alpha;
    ctx.fill();
  }

  function paint(now) {
    const dt = Math.min(60, now - lastFrame);
    lastFrame = now;
    const ease = 1 - Math.exp(-dt / 145);
    const hover = enabled && pointer.active;
    const rest = hover ? Math.min(1, Math.max(0, (now - pointer.last - 90) / 450)) : 0;
    let settling = false;
    ctx.clearRect(0, 0, width, height);
    for (const n of nodes) {
      const dx = pointer.x - n.homeX, dy = pointer.y - n.homeY;
      const near = hover ? Math.max(0, 1 - Math.hypot(dx, dy) / radius) : 0;
      const attraction = near * (.23 + .66 * rest);
      const sway = rest * near * 6;
      const x = n.homeX + dx * attraction + sway * Math.cos(now * .001 + n.phase);
      const y = n.homeY + dy * attraction + sway * Math.sin(now * .001 + n.phase);
      if (enabled) {
        n.x += (x - n.x) * ease;
        n.y += (y - n.y) * ease;
        n.strength += (near - n.strength) * ease;
        if (n.strength > .001) settling = true;
      } else {
        n.x = x; n.y = y; n.strength = 0;
      }
    }
    for (const e of edges) {
      const { a, b, bend } = e;
      const power = Math.min(a.strength, b.strength);
      const midX = (a.x + b.x) / 2 - (b.y - a.y) * bend;
      const midY = (a.y + b.y) / 2 + (b.x - a.x) * bend;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(midX, midY, b.x, b.y);
      ctx.strokeStyle = rest * power > .5 ? signal : ink;
      ctx.lineWidth = .85 + power;
      ctx.globalAlpha = e.alpha + power * .46;
      ctx.stroke();
    }
    for (const n of nodes) {
      const s = n.strength, v = rest * s;
      if (v > .43) {
        ctx.beginPath();
        ctx.moveTo(n.x, n.y);
        ctx.lineTo(pointer.x, pointer.y);
        ctx.lineWidth = 1.25;
        ctx.strokeStyle = signal;
        ctx.globalAlpha = Math.min(.55, (v - .43) * 1.6);
        ctx.stroke();
        const t = (now * .00062 + n.phase / tau) % 1;
        dot(n.x + (pointer.x - n.x) * t, n.y + (pointer.y - n.y) * t, 2.2, signal, v);
      }
      if (s > .22) dot(n.x, n.y, n.size + s * 10, signal, .1 * s);
      dot(n.x, n.y, n.size + s * 1.85, v > .34 ? signal : ink, .17 + s * .72);
    }
    if (rest) {
      dot(pointer.x, pointer.y, rest * (11 + Math.sin(now * .005) * 3), signal, .14);
      dot(pointer.x, pointer.y, 3.25, signal, rest);
    }
    // Keep the formed cluster but let the GPU sleep after a few pulses.
    if (hover ? now - pointer.last < 7000 : settling) schedule();
  }

  function schedule() {
    if (frame || document.hidden || !enabled) return;
    frame = requestAnimationFrame(now => {
      frame = 0;
      if (now - lastFrame < 1000 / 36) schedule();
      else paint(now);
    });
  }
  function leave() {
    pointer.active = false;
    schedule();
  }
  function move(event) {
    if (!enabled) return;
    pointer.x = event.clientX; pointer.y = event.clientY;
    pointer.last = performance.now(); pointer.active = true;
    clearTimeout(release);
    if (event.pointerType === 'touch') release = setTimeout(leave, 1800);
    schedule();
  }
  function motion(on) {
    enabled = on;
    toggle.hidden = false;
    toggle.setAttribute('aria-pressed', String(enabled));
    toggle.title = enabled ? 'Pause neural background' : 'Enable neural background';
    pointer.active = false;
    cancelAnimationFrame(frame);
    frame = 0;
    paint(performance.now());
  }
  window.addEventListener('resize', layout);
  window.addEventListener('pointermove', move, { passive: true });
  window.addEventListener('pointerdown', move, { passive: true });
  document.documentElement.addEventListener('pointerleave', leave);
  window.addEventListener('blur', leave);
  document.addEventListener('visibilitychange', leave);
  reduced.addEventListener('change', () => motion(!reduced.matches));
  toggle.addEventListener('click', () => motion(!enabled));
  layout();
  motion(enabled);
})();
