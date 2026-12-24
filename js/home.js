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

  function addBtn(item, cls = 'btn btn--sm add-btn') {
    return `<button type="button" class="${cls}" data-add="${BT.esc(item.id)}" data-name="${BT.esc(item.name)}" aria-label="Thêm ${BT.esc(item.name)} vào giỏ"><svg class="add-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg><span class="add-label">Thêm vào giỏ</span></button>`;
  }

  // Thẻ ảnh lớn trong dải "Gợi ý lúc này"
  function cardHTML(item) {
    const href = `detail.html?id=${encodeURIComponent(item.id)}`;
    return `<article class="now-card" role="listitem">
      <a class="now-img" href="${href}" tabindex="-1" aria-hidden="true"><img src="${BT.esc(BT.imageSrc(item))}" alt="" width="480" height="600" loading="lazy"></a>
      <div class="now-body">
        <h3><a href="${href}">${BT.esc(item.name)}</a></h3>
        <p>${BT.esc(item.short_desc)}</p>
        <div class="now-foot">
          <span class="now-price">${BT.price(item.price)}</span>
          ${addBtn(item, 'add-round')}
        </div>
      </div>
    </article>`;
  }

  // Dải ảnh vuốt ngang: món của buổi đang phục vụ (quán nghỉ thì gợi ý món sáng mai)
  const nowEl = document.getElementById('now');
  const nowTrack = document.getElementById('now-track');
  const nowDots = document.getElementById('now-dots');
  function renderNow(menu) {
    const p = BT.period();
    const catId = p.key === 'nghi' ? 'diem-tam' : p.category;
    const cat = menu.categories.find((c) => c.id === catId);
    let items = menu.items.filter((it) => it.category_id === catId && it.is_available);
    // Buổi nào cũng kèm vài món cà phê bán chạy
    if (catId !== 'ca-phe') items = items.concat(menu.items.filter((it) => it.category_id === 'ca-phe' && it.is_available).slice(0, 3));
    items = items.slice(0, 8);
    if (!items.length || !cat) { nowEl.hidden = true; return; }
    document.getElementById('now-sub').textContent = p.key === 'nghi'
      ? 'Quán đang nghỉ, đặt trước món sáng mai'
      : `${cat.name}, phục vụ tới ${BT.hmShort(cat.serve_to)}`;
    nowTrack.innerHTML = items.map(cardHTML).join('');
    nowDots.innerHTML = items.map(() => '<i></i>').join('');
    nowEl.hidden = false;
    trackMotion();
  }

  // Thẻ ở giữa phóng to, ảnh trôi nhẹ theo ngón tay (tắt khi khách tắt hiệu ứng)
  let trackRaf = 0;
  function trackMotion() {
    const cards = [...nowTrack.children];
    const dots = [...nowDots.children];
    const update = () => {
      trackRaf = 0;
      const box = nowTrack.getBoundingClientRect();
      const mid = box.left + box.width / 2;
      let best = 0, bestD = Infinity;
      cards.forEach((c, i) => {
        const r = c.getBoundingClientRect();
        const off = (r.left + r.width / 2 - mid) / r.width;          // -1 … 1 quanh tâm
        const d = Math.abs(off);
        if (d < bestD) { bestD = d; best = i; }
        if (!window.BT_CALM) {
          c.style.setProperty('--k', Math.max(0, 1 - d).toFixed(3));
          c.style.setProperty('--off', Math.max(-1.5, Math.min(1.5, off)).toFixed(3));
        }
      });
      dots.forEach((d, i) => d.classList.toggle('is-on', i === best));
    };
    nowTrack.addEventListener('scroll', () => { if (!trackRaf) trackRaf = requestAnimationFrame(update); }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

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
              : addBtn(item)}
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

    filtersEl.innerHTML = cats.map((c, i) => `<button type="button" class="filter-btn" aria-pressed="${i === 0}" data-filter="${BT.esc(c.id)}">${BT.esc(c.name)}</button>`).join('');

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
    renderNow(menu);
    spy();
  }

  // Nút nhóm món: bấm để cuộn tới nhóm; khi khách cuộn, nút của nhóm đang xem tự sáng
  function markChip(id) {
    let on = null;
    filtersEl.querySelectorAll('.filter-btn').forEach((b) => { const yes = b.dataset.filter === id; b.setAttribute('aria-pressed', String(yes)); if (yes) on = b; });
    if (on) filtersEl.scrollTo({ left: on.offsetLeft - 16, behavior: window.BT_CALM ? 'auto' : 'smooth' });
  }
  let spyLock = 0;
  function setFilter(id) {
    const g = menuEl.querySelector(`.menu-group[data-cat="${id}"]`);
    if (!g) return;
    markChip(id);
    spyLock = Date.now() + 900;
    const top = g.getBoundingClientRect().top + window.scrollY - filtersEl.getBoundingClientRect().height - 76;
    window.scrollTo({ top, behavior: window.BT_CALM ? 'auto' : 'smooth' });
  }
  let spyObs = null;
  function spy() {
    if (spyObs) spyObs.disconnect();
    spyObs = new IntersectionObserver((entries) => {
      if (Date.now() < spyLock) return;
      const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (vis) markChip(vis.target.dataset.cat);
    }, { rootMargin: '-140px 0px -55% 0px' });
    menuEl.querySelectorAll('.menu-group').forEach((g) => spyObs.observe(g));
  }

  filtersEl.addEventListener('click', (e) => {
    const b = e.target.closest('.filter-btn');
    if (b) setFilter(b.dataset.filter);
  });

  document.getElementById('serving-link').addEventListener('click', (e) => {
    const cat = e.currentTarget.dataset.cat;
    if (cat && filtersEl.querySelector(`[data-filter="${cat}"]`)) { e.preventDefault(); setFilter(cat); }
  });

  document.getElementById('noi-dung').addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-add]');
    if (!btn || btn.classList.contains('is-loading')) return;
    const box = btn.closest('.menu-row, .now-card');
    const name = btn.dataset.name;
    btn.classList.add('is-loading');
    try {
      const r = await BT.addToCart(btn.dataset.add, 1);
      BT_FX.flyToCart(box.querySelector('.arch, .now-img'));
      btn.classList.remove('is-added'); void btn.offsetWidth; btn.classList.add('is-added');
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
