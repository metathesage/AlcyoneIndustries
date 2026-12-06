import type { LogoMode, PointerFieldMode } from './brandAssets';

export interface ExportHtmlConfig {
  brandName: string;
  initialMode: LogoMode;
  pointerMode: PointerFieldMode;
  dotScale: number;
  fieldRadius: number;
  orbitalDataUrl: string;
  markDataUrl: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Generates a self-contained, zero-dependency interactive HTML5 splash screen
 * embedding both logo assets so the user can drop it directly onto any website.
 */
export function buildStandaloneSplashHtml(config: ExportHtmlConfig): string {
  const safeBrand = escapeHtml(config.brandName);
  const safeInitial = config.initialMode === 'mark' ? 'mark' : 'orbital';
  const safePointer =
    config.pointerMode === 'attract' || config.pointerMode === 'orbit'
      ? config.pointerMode
      : 'repel';
  const safeDotScale = Number(config.dotScale.toFixed(2));
  const safeRadius = Math.round(config.fieldRadius);

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeBrand} — Interactive Splash</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet" />
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%; height: 100%; overflow: hidden;
      background: #050507; color: #f4f5f8;
      font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    canvas { display: block; width: 100vw; height: 100vh; cursor: crosshair; }
    .topbar {
      position: fixed; top: 0; left: 0; right: 0; z-index: 10;
      display: flex; align-items: center; justify-content: space-between;
      padding: 20px 28px; pointer-events: none;
    }
    .brand {
      font-family: "Cormorant Garamond", Georgia, serif;
      font-size: 26px; font-weight: 500; letter-spacing: 0.08em;
      color: #f4f5f8; pointer-events: auto; cursor: pointer;
      background: none; border: none;
    }
    .enter-btn {
      pointer-events: auto; cursor: pointer;
      padding: 9px 18px; border-radius: 999px;
      border: 1px solid rgba(244, 245, 248, 0.22);
      background: rgba(12, 13, 18, 0.72); color: #f4f5f8;
      font-size: 13px; font-weight: 500; letter-spacing: 0.02em;
      backdrop-filter: blur(12px);
      transition: background 180ms ease, border-color 180ms ease;
    }
    .enter-btn:hover { background: #f4f5f8; color: #050507; border-color: #f4f5f8; }
    .dock {
      position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%);
      z-index: 10; display: flex; align-items: center; gap: 6px;
      padding: 6px; border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.11);
      background: rgba(11, 12, 16, 0.78); backdrop-filter: blur(14px);
    }
    .dock button {
      border: none; background: transparent; color: #9aa0ad;
      padding: 8px 14px; border-radius: 999px; cursor: pointer;
      font-size: 12px; font-weight: 500; white-space: nowrap;
      transition: color 160ms ease, background 160ms ease;
    }
    .dock button:hover { color: #f4f5f8; }
    .dock button.active { background: rgba(244, 245, 248, 0.14); color: #ffffff; }
    .divider { width: 1px; height: 18px; background: rgba(255, 255, 255, 0.12); margin: 0 2px; }
  </style>
</head>
<body>
  <header class="topbar">
    <button class="brand" id="replayBrand" type="button">${safeBrand}</button>
    <button class="enter-btn" id="enterBtn" type="button">Enter</button>
  </header>
  <canvas id="stage"></canvas>
  <nav class="dock" aria-label="Splash controls">
    <button type="button" data-logo="orbital" class="${safeInitial === 'orbital' ? 'active' : ''}">Orbital</button>
    <button type="button" data-logo="mark" class="${safeInitial === 'mark' ? 'active' : ''}">Mark</button>
    <span class="divider"></span>
    <button type="button" data-field="repel" class="${safePointer === 'repel' ? 'active' : ''}">Repel</button>
    <button type="button" data-field="attract" class="${safePointer === 'attract' ? 'active' : ''}">Attract</button>
    <button type="button" data-field="orbit" class="${safePointer === 'orbit' ? 'active' : ''}">Orbit</button>
    <span class="divider"></span>
    <button type="button" id="replayBtn">Replay</button>
  </nav>
  <script>
    (function () {
      const ORBITAL_SRC = ${JSON.stringify(config.orbitalDataUrl)};
      const MARK_SRC = ${JSON.stringify(config.markDataUrl)};
      const canvas = document.getElementById('stage');
      const ctx = canvas.getContext('2d');
      let mode = ${JSON.stringify(safeInitial)};
      let field = ${JSON.stringify(safePointer)};
      const dotScale = ${safeDotScale};
      const fieldRadius = ${safeRadius};
      let particles = [];
      let stars = [];
      let shockwaves = [];
      let width = window.innerWidth;
      let height = window.innerHeight;
      let introStart = performance.now();
      const pointer = { x: width / 2, y: height / 2, active: false, px: 0, py: 0 };

      function hash(i) {
        let x = (i + 1) * 374761393;
        x = (x ^ (x >> 13)) * 1274126177;
        return ((x ^ (x >> 16)) >>> 0) / 4294967296;
      }

      function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        stars = Array.from({ length: 120 }, (_, i) => ({
          x: hash(i * 5 + 1) * width,
          y: hash(i * 5 + 2) * height,
          r: 0.5 + hash(i * 5 + 3) * 1.1,
          a: 0.08 + hash(i * 5 + 4) * 0.28,
          p: hash(i * 5 + 5) * Math.PI * 2,
        }));
      }

      function loadImage(src) {
        return new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = src;
        });
      }

      function sampleImage(img, targetW, step, threshold, fitScale) {
        const off = document.createElement('canvas');
        const scale = targetW / img.width;
        off.width = targetW;
        off.height = Math.round(img.height * scale);
        const octx = off.getContext('2d');
        octx.drawImage(img, 0, 0, off.width, off.height);
        const data = octx.getImageData(0, 0, off.width, off.height).data;
        const raw = [];
        let minX = off.width, maxX = 0, minY = off.height, maxY = 0;
        for (let y = 0; y < off.height; y += step) {
          for (let x = 0; x < off.width; x += step) {
            const idx = (y * off.width + x) * 4;
            const luma = 0.2126 * data[idx] + 0.7152 * data[idx + 1] + 0.0722 * data[idx + 2];
            if (luma < threshold) continue;
            if (x < minX) minX = x; if (x > maxX) maxX = x;
            if (y < minY) minY = y; if (y > maxY) maxY = y;
            raw.push({
              x, y,
              luma: Math.min(1, (luma - threshold) / (255 - threshold)),
              r: Math.min(255, data[idx] + 22),
              g: Math.min(255, data[idx + 1] + 22),
              b: Math.min(255, data[idx + 2] + 24),
              core: luma > 232,
            });
          }
        }
        const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
        const inv = (2 / Math.max(maxX - minX, maxY - minY, 1)) * fitScale;
        return raw.map((d) => ({
          nx: (d.x - cx) * inv, ny: (d.y - cy) * inv,
          luma: d.luma, size: 0.45 + Math.pow(d.luma, 0.72) * 0.9,
          r: d.r, g: d.g, b: d.b, core: d.core,
        })).sort((a, b) => {
          const ka = Math.floor(Math.hypot(a.nx, a.ny) * 7) * 10 + Math.atan2(a.ny, a.nx);
          const kb = Math.floor(Math.hypot(b.nx, b.ny) * 7) * 10 + Math.atan2(b.ny, b.nx);
          return ka - kb;
        });
      }

      function initParticles(aSet, bSet) {
        const count = Math.min(3400, Math.max(aSet.length, bSet.length));
        const scalePx = Math.min(width, height) * 0.42;
        particles = [];
        for (let i = 0; i < count; i++) {
          const a = aSet[i] || null;
          const b = bSet[i] || null;
          const ang = hash(i * 3 + 1) * Math.PI * 2;
          const rad = 1.05 + hash(i * 3 + 2) * 0.5;
          const ax = a ? a.nx : Math.cos(ang) * rad;
          const ay = a ? a.ny : Math.sin(ang) * rad * 0.68;
          const bx = b ? b.nx : Math.cos(ang) * rad;
          const by = b ? b.ny : Math.sin(ang) * rad * 0.68;
          const offDist = (0.55 + hash(i * 3 + 3)) * scalePx * 1.4;
          particles.push({
            x: width / 2 + ax * scalePx + Math.cos(ang) * offDist,
            y: height / 2 + ay * scalePx + Math.sin(ang) * offDist * 0.72,
            vx: 0, vy: 0,
            ax, ay, bx, by,
            aSize: a ? a.size : 0.4, bSize: b ? b.size : 0.4,
            aAlpha: a ? 0.25 + a.luma * 0.75 : 0, bAlpha: b ? 0.28 + b.luma * 0.72 : 0,
            aR: a ? a.r : 230, aG: a ? a.g : 235, aB: a ? a.b : 245,
            bR: b ? b.r : 235, bG: b ? b.g : 240, bB: b ? b.b : 252,
            aCore: a ? a.core : false, bCore: b ? b.core : false,
            size: 1, alpha: 0, r: 240, g: 242, b: 248,
            ox: Math.cos(ang) * offDist, oy: Math.sin(ang) * offDist * 0.72,
            delay: Math.min(1, Math.hypot(ax, ay)) * 0.36,
            phase: ang, speed: 0.8 + hash(i + 7) * 1.8,
          });
        }
      }

      let last = performance.now();
      function frame(now) {
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        const t = now / 1000;
        const intro = 1 - Math.pow(1 - Math.min(1, (now - introStart) / 2100), 3);
        const cx = width / 2;
        const cy = height * 0.48;
        const scalePx = Math.min(width * 0.44, height * 0.42);
        pointer.px += ((pointer.active ? (pointer.x - cx) / width : Math.sin(t * 0.35) * 0.08) - pointer.px) * 0.06;
        pointer.py += ((pointer.active ? (pointer.y - cy) / height : Math.cos(t * 0.27) * 0.06) - pointer.py) * 0.06;

        ctx.fillStyle = '#050507';
        ctx.fillRect(0, 0, width, height);

        for (const s of stars) {
          const tw = 0.65 + 0.35 * Math.sin(t * 1.4 + s.p);
          ctx.fillStyle = 'rgba(232,236,248,' + (s.a * tw).toFixed(3) + ')';
          ctx.fillRect(s.x, s.y, s.r, s.r);
        }

        shockwaves = shockwaves
          .map((w) => ({ ...w, radius: w.radius + dt * 520, strength: 1 - w.radius / w.max }))
          .filter((w) => w.strength > 0.02);

        const isOrb = mode === 'orbital';
        const damp = Math.pow(0.004, dt);
        const radSq = fieldRadius * fieldRadius;

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const tx = isOrb ? p.ax : p.bx;
          const ty = isOrb ? p.ay : p.by;
          const local = Math.min(1, Math.max(0, (intro - p.delay) / (1 - p.delay)));
          const ease = 1 - Math.pow(1 - local, 3);
          const rem = 1 - ease;
          const gx = cx + tx * scalePx + pointer.px * 22 + p.ox * rem;
          const gy = cy + ty * scalePx + pointer.py * 22 + p.oy * rem;

          p.vx = (p.vx + (gx - p.x) * 12.5 * dt) * damp;
          p.vy = (p.vy + (gy - p.y) * 12.5 * dt) * damp;

          if (pointer.active) {
            const dx = p.x - pointer.x, dy = p.y - pointer.y;
            const d2 = dx * dx + dy * dy;
            if (d2 > 1 && d2 < radSq) {
              const d = Math.sqrt(d2);
              const f = Math.pow(1 - d / fieldRadius, 2) * 1400 * dt;
              const nx = dx / d, ny = dy / d;
              if (field === 'repel') { p.vx += nx * f; p.vy += ny * f; }
              else if (field === 'attract') { p.vx -= nx * f * 0.7; p.vy -= ny * f * 0.7; }
              else { p.vx += -ny * f - nx * f * 0.2; p.vy += nx * f - ny * f * 0.2; }
            }
          }
          for (const w of shockwaves) {
            const dx = p.x - w.x, dy = p.y - w.y;
            const d = Math.hypot(dx, dy);
            const band = Math.abs(d - w.radius);
            if (band < 46 && d > 1) {
              const wf = (1 - band / 46) * w.strength * 960 * dt;
              p.vx += (dx / d) * wf; p.vy += (dy / d) * wf;
            }
          }
          p.x += p.vx * dt; p.y += p.vy * dt;
          const lr = Math.min(1, dt * 6.5);
          p.size += ((isOrb ? p.aSize : p.bSize) - p.size) * lr;
          p.alpha += ((isOrb ? p.aAlpha : p.bAlpha) * ease - p.alpha) * lr;
          p.r += ((isOrb ? p.aR : p.bR) - p.r) * lr;
          p.g += ((isOrb ? p.aG : p.bG) - p.g) * lr;
          p.b += ((isOrb ? p.aB : p.bB) - p.b) * lr;

          if (p.alpha < 0.02) continue;
          const tw = 0.84 + 0.16 * Math.sin(t * p.speed + p.phase);
          const rad = Math.max(0.7, p.size * (scalePx / 185) * 1.38 * dotScale);
          ctx.fillStyle = 'rgba(' + Math.round(p.r) + ',' + Math.round(p.g) + ',' + Math.round(p.b) + ',' + Math.min(1, p.alpha * tw).toFixed(3) + ')';
          ctx.beginPath();
          ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
          ctx.fill();
        }

        for (const w of shockwaves) {
          ctx.strokeStyle = 'rgba(239, 229, 207, ' + (w.strength * 0.25).toFixed(3) + ')';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
          ctx.stroke();
        }
        requestAnimationFrame(frame);
      }

      document.querySelectorAll('[data-logo]').forEach((btn) => {
        btn.addEventListener('click', () => {
          mode = btn.getAttribute('data-logo');
          document.querySelectorAll('[data-logo]').forEach((b) => b.classList.toggle('active', b === btn));
        });
      });
      document.querySelectorAll('[data-field]').forEach((btn) => {
        btn.addEventListener('click', () => {
          field = btn.getAttribute('data-field');
          document.querySelectorAll('[data-field]').forEach((b) => b.classList.toggle('active', b === btn));
        });
      });
      function replay() { introStart = performance.now(); }
      document.getElementById('replayBtn').addEventListener('click', replay);
      document.getElementById('replayBrand').addEventListener('click', replay);
      document.getElementById('enterBtn').addEventListener('click', () => {
        shockwaves.push({ x: width / 2, y: height * 0.48, radius: 12, max: Math.max(width, height) * 0.75, strength: 1 });
        mode = mode === 'orbital' ? 'mark' : 'orbital';
        document.querySelectorAll('[data-logo]').forEach((b) => b.classList.toggle('active', b.getAttribute('data-logo') === mode));
      });

      canvas.addEventListener('pointermove', (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true; });
      canvas.addEventListener('pointerleave', () => { pointer.active = false; });
      canvas.addEventListener('pointerdown', (e) => {
        shockwaves.push({ x: e.clientX, y: e.clientY, radius: 8, max: Math.min(width, height) * 0.65, strength: 1 });
      });
      window.addEventListener('resize', resize);
      window.addEventListener('keydown', (e) => {
        if (e.code === 'Space') {
          e.preventDefault();
          mode = mode === 'orbital' ? 'mark' : 'orbital';
          document.querySelectorAll('[data-logo]').forEach((b) => b.classList.toggle('active', b.getAttribute('data-logo') === mode));
        } else if (e.key === 'r' || e.key === 'R') {
          replay();
        }
      });

      resize();
      Promise.all([loadImage(ORBITAL_SRC), loadImage(MARK_SRC)]).then(([orbImg, markImg]) => {
        const aSet = sampleImage(orbImg, 340, 3, 36, 1.0);
        const bSet = sampleImage(markImg, 250, 3, 52, 0.66);
        initParticles(aSet, bSet);
        requestAnimationFrame(frame);
      });
    })();
  </script>
</body>
</html>`;
}
