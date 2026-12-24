// =====================================================================
//  Trang Chủ: cảnh sông theo giờ + thực đơn
// =====================================================================
(function () {
  'use strict';
  const reduce = !!window.BT_CALM;
  const hero = document.getElementById('hero');

  // ---------------- Mặt trời / trăng theo giờ ----------------
  function placeSun() {
    const min = BT.nowMin();
    const p = BT.period(min);
    hero.dataset.period = p.key;
    let t, lift;
    if (min >= 360 && min < 1080) { t = (min - 360) / 720; lift = 78; }           // 6h → 18h: mặt trời
    else { t = ((min - 1080 + 1440) % 1440) / 720; lift = 62; }                  // 18h → 6h: trăng
    const x = 8 + 84 * t;
    const y = 100 - Math.sin(Math.PI * t) * lift;
    hero.style.setProperty('--sun-x', x.toFixed(1) + '%');
    hero.style.setProperty('--sun-y', Math.max(14, y).toFixed(1) + '%');
    return p;
  }

  // Sao đêm
  (function stars() {
    const box = hero.querySelector('.stars');
    let html = '';
    for (let i = 0; i < 40; i++) {
      html += `<i style="left:${(Math.random() * 100).toFixed(1)}%;top:${(Math.random() * 70).toFixed(1)}%;animation-delay:${(Math.random() * 4).toFixed(1)}s;opacity:${(0.4 + Math.random() * 0.6).toFixed(2)}"></i>`;
    }
    box.innerHTML = html;
  })();

  const period = placeSun();
  // Lúc trang mở: mặt trời trượt từ chân trời lên vị trí hiện tại
  requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.remove('is-intro')));
  setInterval(() => { placeSun(); updateServing(); }, 60000);

  // ---------------- Chiều sâu: con trỏ và cuộn trang ----------------
  if (!reduce) {
    let raf = 0, px = 0, py = 0, sy = 0, visible = true;
    const apply = () => {
      raf = 0;
      hero.style.setProperty('--px', px.toFixed(3));
      hero.style.setProperty('--py', py.toFixed(3));
      hero.style.setProperty('--sy', sy.toFixed(0));
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(apply); };
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      hero.addEventListener('pointermove', (e) => {
        const r = hero.getBoundingClientRect();
        px = ((e.clientX - r.left) / r.width - 0.5) * 2;
        py = ((e.clientY - r.top) / r.height - 0.5) * 2;
        queue();
      });
      hero.addEventListener('pointerleave', () => { px = 0; py = 0; queue(); });
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((en) => { visible = en[0].isIntersecting; }).observe(hero);
    }
    window.addEventListener('scroll', () => { if (visible) { sy = Math.min(window.scrollY, 900); queue(); } }, { passive: true });
  }

  // ---------------- Dải "Đang phục vụ" ----------------
  function updateServing() {
    const p = BT.period();
    const text = document.getElementById('serving-text');
    const link = document.getElementById('serving-link');
    if (p.key === 'nghi') {
      text.textContent = 'Quán đã nghỉ, mở lại lúc 6:00. Bạn vẫn đặt trước được cho sáng mai.';
      link.textContent = 'Xem món sáng';
    } else {
      text.innerHTML = `Đang phục vụ: <strong>${BT.esc(p.label)}</strong>, tới ${p.until}.`;
      link.textContent = p.key === 'toi' ? 'Xem đồ uống' : `Xem món ${({ sang: 'sáng', trua: 'trưa', chieu: 'chiều' })[p.key]}`;
    }
    link.dataset.cat = p.category;
  }
  updateServing();

  // ---------------- Thực đơn ----------------
  const menuEl = document.getElementById('menu');
  const filtersEl = document.getElementById('filters');

  function inWindow(cat, min) { return min >= BT.toMin(cat.serve_from) && min <= BT.toMin(cat.serve_to); }

  function rowHTML(item, i) {
    const out = !item.is_available;
    return `<li class="menu-row reveal${out ? ' is-out' : ''}" style="--i:${i % 8}" data-tilt>
      <a class="row-img" href="detail.html?id=${encodeURIComponent(item.id)}" tabindex="-1" aria-hidden="true">
        <span class="arch tilt"><img src="${BT.esc(BT.imageSrc(item))}" alt="" width="112" height="140" loading="lazy"></span>
      </a>
      <div class="row-head">
        <a class="row-name" href="detail.html?id=${encodeURIComponent(item.id)}">${BT.esc(item.name)}</a>
        <span class="leader" aria-hidden="true"></span>
        <span class="row-price">${BT.price(item.price)}</span>
      </div>
      <div class="row-foot">
        <p class="row-desc">${BT.esc(item.short_desc)}</p>
        ${out ? '<span class="badge-out">Tạm hết</span>'
              : `<button type="button" class="btn btn--sm" data-add="${BT.esc(item.id)}" aria-label="Thêm ${BT.esc(item.name)} vào giỏ">Thêm vào giỏ</button>`}
      </div>
    </li>`;
  }

  function render(menu) {
    const now = BT.nowMin();
    const featured = BT.period(now).category;
    // Nhóm của buổi hiện tại đứng đầu, các nhóm khác giữ thứ tự
    const cats = menu.categories.slice().sort((a, b) => (b.id === featured) - (a.id === featured) || a.sort_order - b.sort_order);
    const byCat = {};
    menu.items.forEach((it) => { (byCat[it.category_id] = byCat[it.category_id] || []).push(it); });

    filtersEl.innerHTML = `<button type="button" class="filter-btn" aria-pressed="true" data-filter="all">Tất cả</button>` +
      cats.map((c) => `<button type="button" class="filter-btn" aria-pressed="false" data-filter="${BT.esc(c.id)}">${BT.esc(c.name)}</button>`).join('');

    menuEl.innerHTML = cats.map((c) => {
      const items = byCat[c.id] || [];
      if (!items.length) return '';
      const now_ = inWindow(c, now);
      return `<section class="menu-group" data-cat="${BT.esc(c.id)}" aria-labelledby="cat-${BT.esc(c.id)}">
        <div class="group-head">
          <h3 id="cat-${BT.esc(c.id)}">${BT.esc(c.name)}</h3>
          <span class="serve-time${now_ ? ' is-now' : ''}">${now_ ? 'đang phục vụ, ' : 'phục vụ '}${BT.hmShort(c.serve_from)} – ${BT.hmShort(c.serve_to)}</span>
        </div>
        <ul class="menu-list">${items.map(rowHTML).join('')}</ul>
      </section>`;
    }).join('') || '<p>Thực đơn đang được cập nhật.</p>';

    BT_FX.observe(menuEl);
    BT_FX.tilt(menuEl, 16);
  }

  function setFilter(id) {
    filtersEl.querySelectorAll('.filter-btn').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === id)));
    menuEl.querySelectorAll('.menu-group').forEach((g) => { g.hidden = id !== 'all' && g.dataset.cat !== id; });
    BT_FX.observe(menuEl);
  }

  filtersEl.addEventListener('click', (e) => {
    const b = e.target.closest('.filter-btn');
    if (b) setFilter(b.dataset.filter);
  });

  document.getElementById('serving-link').addEventListener('click', (e) => {
    const cat = e.currentTarget.dataset.cat;
    if (cat && filtersEl.querySelector(`[data-filter="${cat}"]`)) setFilter(cat);
  });

  menuEl.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-add]');
    if (!btn) return;
    const row = btn.closest('.menu-row');
    const name = row.querySelector('.row-name').textContent;
    btn.classList.add('is-loading');
    try {
      const r = await BT.addToCart(btn.dataset.add, 1);
      BT_FX.flyToCart(row.querySelector('.arch'));
      BT.toast(r.capped ? `${name}: tối đa ${BT.MAX_QTY} phần mỗi món.` : `Đã thêm ${name} vào giỏ (đang có ${r.quantity}).`, r.capped ? '' : 'ok');
    } catch (err) {
      BT.toast(BT.friendlyError(err), 'error');
    } finally {
      btn.classList.remove('is-loading');
    }
  });

  // ---------------- Quét mã: vào thẳng thực đơn ----------------
  // Mã dán trên bàn dẫn tới index.html?ban=N#thuc-don. Web nhớ số bàn rồi
  // cuộn thẳng tới thực đơn, khách không phải xem phần giới thiệu.
  const params = new URLSearchParams(location.search);
  const scannedTable = Number(params.get('ban')) || null;
  const goMenu = !!scannedTable || params.get('goi') === '1' || location.hash === '#thuc-don';
  if (scannedTable) history.replaceState(null, '', location.pathname + '#thuc-don');
  const myTable = BT.table();
  if (myTable) {
    document.getElementById('menu-sub').innerHTML = `<span class="table-badge table-badge--sm">Bàn ${myTable}</span> Chọn món, bấm giỏ hàng để gửi đơn.`;
  }

  // Mã QR trên trang chủ: điện thoại quét là mở thực đơn
  (function scanQR() {
    const box = document.getElementById('scan-qr');
    if (!box || typeof qrcode !== 'function') return;
    const url = location.href.replace(/[?#].*$/, '').replace(/[^/]*$/, '') + 'index.html?goi=1#thuc-don';
    box.innerHTML = BT.qrSvg(url);
  })();

  async function load() {
    menuEl.innerHTML = BT.loadingHTML('Đang tải thực đơn…');
    try {
      render(await BT.fetchMenu(true));
      if (goMenu) document.getElementById('thuc-don').scrollIntoView({ block: 'start' });
    } catch (err) {
      BT.errorBox(menuEl, err, load);
    }
  }
  if (goMenu) document.getElementById('thuc-don').scrollIntoView({ block: 'start' });
  load();
})();
