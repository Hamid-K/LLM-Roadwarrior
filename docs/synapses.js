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
  let ink, signal;
  const core = document.querySelector('.neural-core');
  // Camera projections of exposed pins around the CPU, in image coordinates.
  const contacts = [
    [.13584, .59815, true], [.21398, .50563, true],
    [.21850, .80667], [.37211, .91174], [.41399, .90652, true],
    [.70477, .87206], [.77044, .84360], [.84187, .71477, true],
    [.79788, .50645]
  ].map(([u, v, warm]) => ({ u, v, warm, angle: Math.atan2(v - .66, u - .5) }));
  const branches = [], bridge = [];
  const started = performance.now();

  function palette() {
    const style = getComputedStyle(canvas);
    ink = style.getPropertyValue('--synapse').trim();
    signal = style.getPropertyValue('--signal').trim();
    for (const pin of contacts) pin.color = pin.warm ? signal : ink;
  }

  function connect() {
    const rect = core.getBoundingClientRect();
    branches.length = bridge.length = 0;
    for (const pin of contacts) {
      pin.x = rect.left + rect.width * pin.u;
      pin.y = rect.top + rect.height * pin.v;
      if (pin.y < -radius || pin.y > height + radius) continue;
      // Reach into two different parts of the existing lattice. Choose by
      // resting position so moving the pointer never breaks a connection.
      const reach = Math.min(rect.width * .155, radius * .36);
      let previous;
      for (const side of [-1, 1]) {
        const angle = pin.angle + side * .46;
        const x = pin.x + reach * Math.cos(angle);
        const y = pin.y + reach * Math.sin(angle);
        let nearest, best = reach * reach;
        for (const node of nodes) {
          const dist = (node.homeX - x) ** 2 + (node.homeY - y) ** 2;
          if (dist >= best || node === previous) continue;
          nearest = node;
          best = dist;
        }
        if (nearest) branches.push({ pin, node: nearest, side });
        previous = nearest;
      }
    }
  }

  // Find one chain per dwell, not per frame. Choose a real neuron in each
  // successive strip; its live position keeps the ends moving with the field.
  function trace() {
    const distance = pin => Math.hypot(pin.x - pointer.x, pin.y - pointer.y);
    const pin = contacts.reduce((a, b) => distance(a) < distance(b) ? a : b);
    // When the chip has scrolled out of view, only draw the visible leg.
    const from = { x: pin.x, y: Math.max(-18, Math.min(height + 18, pin.y)) };
    const dx = pointer.x - from.x, dy = pointer.y - from.y;
    const length = Math.hypot(dx, dy);
    const count = Math.ceil(length / (radius * .285));
    const bend = Math.min(length * .14, radius * .35) * (pin.u < .5 ? -1 : 1);
    bridge.push(from);
    for (let i = 1; i < count; i++) {
      const t = i / count, arc = Math.sin(Math.PI * t) * bend / length;
      const x = from.x + t * dx - arc * dy, y = from.y + t * dy + arc * dx;
      let next, best = (radius * .32) ** 2;
      for (const n of nodes) {
        if (n.homeX < 0 || n.homeX > width || n.homeY < 0 || n.homeY > height) continue;
        const along = ((n.homeX - from.x) * dx + (n.homeY - from.y) * dy) / (length * length);
        if (Math.round(along * count) !== i) continue;
        const d = (x - n.homeX) ** 2 + (y - n.homeY) ** 2;
        if (d < best) { next = n; best = d; }
      }
      if (next) bridge.push(next);
    }
    bridge.push(pointer);
  }

  function transmit(now) {
    const age = now - pointer.last - 530;
    if (!enabled || !pointer.active || age <= 0) return;
    if (!bridge.length) trace();
    const hops = bridge.length - 1;
    const duration = Math.min(2050, 620 + hops * 105);
    const growth = Math.min(1, age / duration);
    const wave = ((age - duration) / 1400 % 1) * hops;
    for (let i = 0; i < hops; i++) {
      // Both tips grow toward the middle and meet at the same instant.
      const flip = i >= hops / 2;
      const reach = growth * Math.ceil(hops / 2) - Math.min(i, hops - 1 - i);
      if (reach <= 0) continue;
      const a = bridge[flip ? i + 1 : i], b = bridge[flip ? i : i + 1];
      const dx = b.x - a.x, dy = b.y - a.y;
      const turn = (i % 2 ? .11 : -.11) * (flip ? -1 : 1);
      const t = Math.min(1, reach), curve = 2 * t * (1 - t) * turn;
      const x = a.x + dx * t - dy * curve, y = a.y + dy * t + dx * curve;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(a.x + t * (dx / 2 - dy * turn), a.y + t * (dy / 2 + dx * turn), x, y);
      ctx.strokeStyle = signal;
      ctx.globalAlpha = .78;
      ctx.lineWidth = 1.65;
      ctx.stroke();
      dot(x, y, t < 1 ? 4 : 3.1, signal, .95);
      dot(x, y, t < 1 ? 9 : 6, signal, .14);
      if (age >= duration && wave >= i && wave < i + 1) {
        const p = flip ? 1 - (wave - i) : wave - i, q = 2 * p * (1 - p) * turn;
        dot(a.x + dx * p - dy * q, a.y + dy * p + dx * q, 4, '#fa8526', 1);
      }
    }
  }

  function fire(now, rest) {
    const grow = enabled ? Math.min(1, (now - started) / 850) : 1;
    for (const { pin, node, side } of branches) {
      const dx = node.x - pin.x, dy = node.y - pin.y;
      const bend = side * (.14 + .12 * rest);
      const cx = dx * .5 - dy * bend, cy = dy * .5 + dx * bend;
      const power = rest * node.strength;
      ctx.beginPath();
      ctx.moveTo(pin.x, pin.y);
      ctx.quadraticCurveTo(pin.x + cx * grow, pin.y + cy * grow,
        pin.x + grow * (2 * (1 - grow) * cx + grow * dx),
        pin.y + grow * (2 * (1 - grow) * cy + grow * dy));
      ctx.lineWidth = 1.15 + power;
      ctx.globalAlpha = .39 + .55 * power;
      ctx.strokeStyle = pin.color;
      ctx.stroke();
      if (!enabled) continue;
      const t = grow * ((now * .00053 + node.phase / tau) % 1);
      dot(pin.x + t * (2 * (1 - t) * cx + t * dx),
          pin.y + t * (2 * (1 - t) * cy + t * dy), 2.45 + power, pin.color, .85);
    }
    for (const pin of contacts) {
      if (pin.y < -40 || pin.y > height + 40) continue;
      dot(pin.x, pin.y, 3.3, pin.color, .8);
      if (!enabled) continue;
      ctx.strokeStyle = pin.color;
      const ripple = (now * .0006 + pin.u) % 1;
      ctx.beginPath();
      ctx.arc(pin.x, pin.y, 4 + ripple * (14 + 21 * rest), 0, tau);
      ctx.lineWidth = .85;
      ctx.globalAlpha = (.26 + rest * .23) * (1 - ripple);
      ctx.stroke();
    }
  }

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
    connect();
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
    fire(now, rest);
    transmit(now);
    if (rest) {
      dot(pointer.x, pointer.y, rest * (11 + Math.sin(now * .005) * 3), signal, .14);
      dot(pointer.x, pointer.y, 3.25, signal, rest);
    }
    // Keep the formed cluster but let the GPU sleep after a few pulses.
    if (now - started < 2200 || (hover ? now - pointer.last < 7000 : settling)) schedule();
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
    bridge.length = 0;
    clearTimeout(release);
    if (event.pointerType === 'touch') release = setTimeout(leave, 3800);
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
  document.addEventListener('themechange', () => {
    palette();
    paint(performance.now());
  });
  window.addEventListener('resize', layout);
  window.addEventListener('scroll', () => {
    const visible = branches.length;
    connect();
    if (visible || branches.length || pointer.active) paint(performance.now());
  }, { passive: true });
  window.addEventListener('pointermove', move, { passive: true });
  window.addEventListener('pointerdown', move, { passive: true });
  document.documentElement.addEventListener('pointerleave', leave);
  window.addEventListener('blur', leave);
  document.addEventListener('visibilitychange', leave);
  reduced.addEventListener('change', () => motion(!reduced.matches));
  toggle.addEventListener('click', () => motion(!enabled));
  palette();
  layout();
  motion(enabled);
})();
