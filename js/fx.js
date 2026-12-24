// =====================================================================
//  BẾN TƯ – hiệu ứng nâng cao
//  1. Mặt sông gợn sóng theo con trỏ (canvas)
//  2. Chữ "Bến Tư" nổi lên từ mặt nước, từng chữ nhấp nhô theo con trỏ
//  3. Nút "nam châm" hút theo con trỏ
//  4. Gợn nước lan ra mỗi lần bấm nút
//  5. Chiếc ghe nhỏ chạy dọc mép đầu trang theo tiến độ cuộn
//  6. Vòng sáng đi theo con trỏ, nở to khi trỏ vào thứ bấm được
//  Tất cả tắt khi máy bật "giảm chuyển động"; màn hình cảm ứng chỉ giữ hiệu ứng nhẹ.
// =====================================================================
(function () {
  'use strict';
  const reduce = !!window.BT_CALM;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  document.documentElement.classList.add('fx');
  if (reduce) return;

  // ---------- 4. Gợn nước khi bấm ----------
  document.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.btn, .filter-btn, .seg button');
    if (!b || b.disabled) return;
    const r = b.getBoundingClientRect();
    const size = Math.max(r.width, r.height) * 2.2;
    const s = document.createElement('span');
    s.className = 'fx-ripple';
    s.setAttribute('aria-hidden', 'true');
    s.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    b.appendChild(s);
    s.addEventListener('animationend', () => s.remove());
  });

  // ---------- 5. Ghe chạy theo thanh cuộn ----------
  function river() {
    const header = document.getElementById('site-header');
    if (!header || header.querySelector('.fx-river')) return;
    const bar = document.createElement('div');
    bar.className = 'fx-river';
    bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = '<i class="fx-river-fill"></i><svg class="fx-boat" viewBox="0 0 40 18"><path d="M2 9h36l-6 7H8z" fill="#B23A2B"/><path d="M2 9h36l-1 2H3z" fill="#1F4E8C"/><circle cx="9" cy="12" r="1.6" fill="#F3F6F1"/><path d="M14 9V3h11l4 6z" fill="#E9D9B4"/></svg>';
    header.appendChild(bar);
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      bar.style.setProperty('--p', p.toFixed(4));
      bar.classList.toggle('is-on', max > 200);
      bar.classList.toggle('is-top', window.scrollY < window.innerHeight * 0.5); // chưa cuộn: giấu ghe nhỏ cho đầu trang gọn
    };
    window.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
    window.addEventListener('resize', update);
    new ResizeObserver(update).observe(document.body);
    update();
  }

  // ---------- 2. Chữ nổi lên từ mặt nước ----------
  function heroTitle() {
    const h = document.getElementById('hero-title');
    if (!h || h.dataset.split) return;
    const text = h.textContent.trim();
    h.dataset.split = '1';
    h.setAttribute('aria-label', text);
    h.innerHTML = [...text].map((ch, i) =>
      `<span class="ch" aria-hidden="true" style="--i:${i}">${ch === ' ' ? '&nbsp;' : ch}</span>`).join('');
    h.classList.add('is-rising');
    const chars = [...h.querySelectorAll('.ch')];
    // Từng chữ nhô lên khi con trỏ đi ngang, như sóng đẩy
    if (fine) {
      const hero = document.getElementById('hero');
      let raf = 0, mx = -1e4;
      const apply = () => {
        raf = 0;
        chars.forEach((c) => {
          const r = c.getBoundingClientRect();
          const d = Math.abs(mx - (r.left + r.width / 2));
          const k = Math.max(0, 1 - d / 220);
          c.style.setProperty('--lift', (k * k).toFixed(3));
        });
      };
      hero.addEventListener('pointermove', (e) => { mx = e.clientX; if (!raf) raf = requestAnimationFrame(apply); });
      hero.addEventListener('pointerleave', () => { mx = -1e4; if (!raf) raf = requestAnimationFrame(apply); });
    }
  }

  // ---------- 1. Mặt sông gợn sóng ----------
  function water() {
    const box = document.querySelector('.hero-water');
    if (!box || box.querySelector('.fx-water')) return;
    const cv = document.createElement('canvas');
    cv.className = 'fx-water';
    cv.setAttribute('aria-hidden', 'true');
    box.prepend(cv);
    const ctx = cv.getContext('2d');
    const hero = document.getElementById('hero');
    const rings = [];
    let w = 0, h = 0, dpr = 1, running = false, visible = true, last = 0, lastSpawn = 0, nextDrop = 0;

    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = box.clientWidth; h = box.clientHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const spawn = (x, y, power) => {
      if (rings.length > 60) rings.shift();
      rings.push({ x, y, r: 2, max: 40 + power * 70, life: 1, speed: 38 + power * 40 });
    };

    const frame = (t) => {
      if (!running) return;
      const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
      last = t;
      // Giọt nước rơi ngẫu nhiên cho mặt sông luôn "sống"
      if (t > nextDrop) { spawn(Math.random() * w, 20 + Math.random() * (h - 40), Math.random() * 0.5); nextDrop = t + 700 + Math.random() * 1400; }
      ctx.clearRect(0, 0, w, h);
      const c = hero && /toi|nghi/.test(hero.dataset.period) ? '255,214,140' : '243,246,241'; // đêm: gợn ánh đèn vàng
      for (let i = rings.length - 1; i >= 0; i--) {
        const g = rings[i];
        g.r += g.speed * dt;
        g.life = 1 - g.r / g.max;
        if (g.life <= 0) { rings.splice(i, 1); continue; }
        // Càng xa (gần chân trời) gợn càng dẹt và nhỏ: phối cảnh
        const depth = 0.45 + 0.55 * (g.y / h);
        const rx = g.r * depth, ry = g.r * 0.26 * depth;
        ctx.lineWidth = 1.6 * depth;
        ctx.strokeStyle = `rgba(${c},${(g.life * 0.55).toFixed(3)})`;
        ctx.beginPath(); ctx.ellipse(g.x, g.y, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
        if (g.r > 14) {
          ctx.strokeStyle = `rgba(${c},${(g.life * 0.28).toFixed(3)})`;
          ctx.beginPath(); ctx.ellipse(g.x, g.y, rx * 0.6, ry * 0.6, 0, 0, Math.PI * 2); ctx.stroke();
        }
      }
      requestAnimationFrame(frame);
    };
    const start = () => { if (!running && visible && !document.hidden) { running = true; last = performance.now(); requestAnimationFrame(frame); } };
    const stop = () => { running = false; };

    box.addEventListener('pointermove', (e) => {
      const now = performance.now();
      if (now - lastSpawn < 55) return;
      lastSpawn = now;
      const r = box.getBoundingClientRect();
      spawn(e.clientX - r.left, e.clientY - r.top, 0.35);
    });
    box.addEventListener('pointerdown', (e) => {
      if (e.target.closest('a, button')) return;
      const r = box.getBoundingClientRect();
      spawn(e.clientX - r.left, e.clientY - r.top, 1);
      setTimeout(() => spawn(e.clientX - r.left, e.clientY - r.top, 0.7), 140);
    });
    new ResizeObserver(size).observe(box);
    new IntersectionObserver((en) => { visible = en[0].isIntersecting; visible ? start() : stop(); }).observe(box);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    size();
    start();
  }

  // ---------- 3. Nút nam châm ----------
  function magnetic(root) {
    if (!fine) return;
    (root || document).querySelectorAll('[data-magnetic]').forEach((el) => {
      if (el.dataset.magReady) return;
      el.dataset.magReady = '1';
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        el.style.translate = `${(x * 0.28).toFixed(1)}px ${(y * 0.4).toFixed(1)}px`;
      });
      el.addEventListener('pointerleave', () => { el.style.translate = ''; });
    });
  }

  // ---------- 6. Vòng sáng theo con trỏ ----------
  function cursor() {
    if (!fine || document.querySelector('.fx-cursor')) return;
    const dot = document.createElement('div');
    dot.className = 'fx-cursor';
    dot.setAttribute('aria-hidden', 'true');
    document.body.appendChild(dot);
    let x = -100, y = -100, cx = -100, cy = -100, raf = 0;
    const loop = () => {
      cx += (x - cx) * 0.22; cy += (y - cy) * 0.22;
      dot.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
      raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.3 ? requestAnimationFrame(loop) : 0;
    };
    document.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX; y = e.clientY;
      dot.classList.add('is-on');
      dot.classList.toggle('is-link', !!e.target.closest('a, button, [role="button"], label, select, summary'));
      dot.classList.toggle('is-text', !!e.target.closest('input, textarea'));
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    document.addEventListener('pointerleave', () => dot.classList.remove('is-on'));
    document.addEventListener('pointerdown', () => dot.classList.add('is-down'));
    document.addEventListener('pointerup', () => dot.classList.remove('is-down'));
  }

  window.BT_FX = window.BT_FX || {};
  window.BT_FX.magnetic = magnetic;

  const init = () => { river(); heroTitle(); water(); magnetic(); cursor(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
