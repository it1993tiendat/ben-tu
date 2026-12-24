// =====================================================================
//  Thanh menu + chân trang dùng chung cho mọi trang khách, và các hiệu
//  ứng chung (hiện dần khi cuộn, nghiêng 3D, bay vào giỏ).
//  Mỗi trang đặt <body data-page="home|about|detail|cart">.
// =====================================================================
(function () {
  'use strict';

  const PAGES = [
    { key: 'home', href: 'index.html', label: 'Trang Chủ' },
    { key: 'menu', href: 'index.html#thuc-don', label: 'Thực đơn' },
    { key: 'about', href: 'about.html', label: 'Về Chúng Tôi' },
    { key: 'cart', href: 'cart.html', label: 'Món đã chọn' },
  ];

  // Logo đầy đủ: giống hệt assets/logo.svg, viết nội tuyến để chữ dùng font của trang
  // và đổi màu được trên nền tối. uid giúp id của clipPath không trùng nhau.
  window.BT_LOGO = function (uid, cls) {
    return `<svg class="${cls || 'logo-full'}" viewBox="0 0 600 200" role="img" aria-label="Bến Tư – cà phê ven sông Quận 4">
      <defs><clipPath id="arch-${uid}"><path d="M16 236V100a84 84 0 0 1 168 0v136z"/></clipPath></defs>
      <g transform="translate(10 10) scale(.75)">
        <path d="M16 236V100a84 84 0 0 1 168 0v136z" fill="#1E5B54"/>
        <g clip-path="url(#arch-${uid})">
          <circle cx="94" cy="162" r="48" fill="#F0A830"/>
          <rect x="0" y="162" width="200" height="80" fill="#164842"/>
          <g stroke="#F0A830" stroke-width="7" stroke-linecap="round">
            <line x1="66" y1="178" x2="122" y2="178"/><line x1="77" y1="193" x2="111" y2="193" opacity=".7"/><line x1="86" y1="208" x2="102" y2="208" opacity=".45"/>
          </g>
          <path d="M16 226q14-9 28 0t28 0 28 0 28 0 28 0 28 0" fill="none" stroke="#E3E9E1" stroke-width="4" stroke-linecap="round" opacity=".55"/>
        </g>
        <path d="M122 54 60 138h90M122 54v150" fill="none" stroke="#F3F6F1" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <text class="logo-ten" x="182" y="118" font-size="104">Bến Tư</text>
      <text class="logo-phu" x="186" y="164" font-size="27">cà phê ven sông Quận 4</text>
    </svg>`;
  };

  const page = document.body.dataset.page || '';
  const isCurrent = (p) => (p.key === page ? ' aria-current="page"' : '');
  const cartIcon = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/></svg>';

  function renderHeader() {
    const el = document.getElementById('site-header');
    if (!el) return;
    el.className = 'site-header';
    el.innerHTML = `
      <a class="skip-link" href="#noi-dung">Bỏ qua tới nội dung</a>
      <nav class="nav wrap" aria-label="Chính">
        <a class="brand" href="index.html" aria-label="Bến Tư, về Trang Chủ">
          ${window.BT_LOGO('h')}
          <img class="logo-mark" src="assets/logo-mark.svg" alt="" width="40" height="48">
          <span class="brand-name" aria-hidden="true">Bến Tư</span>
        </a>
        <a class="nav-mobile-cart" href="cart.html" aria-label="Món đã chọn">${cartIcon}<span class="cart-count" data-cart-count hidden>0</span></a>
        <button class="fx-toggle" type="button" aria-pressed="${!window.BT_CALM}" title="Bật/tắt hiệu ứng chuyển động">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.2 6.3L20.5 10l-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-1.7z" fill="currentColor"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z" fill="currentColor"/></svg>
          <span>Hiệu ứng</span>
        </button>
        <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="nav-links" aria-label="Mở menu">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18"/></svg>
        </button>
        <ul class="nav-links" id="nav-links">
          ${PAGES.map((p) => p.key === 'cart'
            ? `<li><a class="nav-cart" href="${p.href}"${isCurrent(p)}>${p.label} <span class="cart-count" data-cart-count hidden>0</span></a></li>`
            : `<li><a href="${p.href}"${isCurrent(p)}>${p.label}</a></li>`).join('')}
          <li><a class="nav-admin" href="admin.html">Quản trị</a></li>
        </ul>
      </nav>`;

    el.querySelector('.fx-toggle').addEventListener('click', () => {
      try { localStorage.setItem('bt-motion', window.BT_CALM ? 'on' : 'off'); } catch (e) { /* chế độ riêng tư */ }
      location.reload();
    });
    const toggle = el.querySelector('.nav-toggle');
    const links = el.querySelector('.nav-links');
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
      links.classList.toggle('is-open', open);
    });
    links.addEventListener('click', (e) => {
      if (e.target.closest('a')) { links.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && links.classList.contains('is-open')) { links.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); toggle.focus(); }
    });
    const onScroll = () => el.classList.toggle('is-scrolled', window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function renderFooter() {
    const el = document.getElementById('site-footer');
    if (!el) return;
    el.className = 'site-footer';
    el.innerHTML = `
      <div class="wrap">
        <div class="footer-grid">
          <div>
            <a href="index.html" aria-label="Bến Tư, về Trang Chủ">${window.BT_LOGO('f')}</a>
            <p class="small">Cà phê, điểm tâm, cơm trưa và ăn xế bên kênh Bến Nghé.</p>
          </div>
          <div>
            <h2>Trang</h2>
            <ul>${PAGES.map((p) => `<li><a href="${p.href}">${p.label}</a></li>`).join('')}</ul>
          </div>
          <div>
            <h2>Giờ mở cửa</h2>
            <ul class="small"><li>Mỗi ngày 6:00 – 22:00</li><li>Điểm tâm 6:00 – 10:30</li><li>Cơm trưa 10:30 – 14:00</li><li>Ăn xế 14:00 – 18:00</li></ul>
          </div>
          <div>
            <h2>Địa chỉ</h2>
            <p class="small">Ven Bến Vân Đồn, Quận 4 (cũ), TP. Hồ Chí Minh</p>
            <p class="small"><a href="about.html#ban-do">Xem bản đồ</a></p>
          </div>
        </div>
        <div class="footer-note">
          <span>© 2026 Bến Tư · Thiết kế và phát triển: Trần Lê Tiến Đạt (AVC1_318C7N)</span>
          <span>Nộp đồ án tốt nghiệp môn – Ngày 24/12/2026 · <a href="bao-cao.html">Báo cáo đồ án</a></span>
        </div>
      </div>`;
  }

  // Thanh giỏ hàng nổi ở đáy màn hình điện thoại (mọi trang trừ Giỏ hàng)
  function renderCartBar() {
    if (document.body.dataset.page === 'cart' || document.querySelector('.cart-bar')) return;
    const a = document.createElement('a');
    a.className = 'cart-bar';
    a.href = 'cart.html';
    a.hidden = true;
    a.innerHTML = '<span class="cart-bar-n" data-cart-bar-n></span><span class="cart-bar-total" data-cart-bar-total></span><b>Xem món, gửi đơn</b>';
    document.body.appendChild(a);
  }

  function configBanner() {
    if (window.BT && !window.BT.configured) {
      const b = document.createElement('div');
      b.className = 'config-banner';
      b.setAttribute('role', 'alert');
      b.innerHTML = 'Website chưa được nối với Supabase. Mở <code>js/config.js</code> và dán Project URL + Publishable key (xem README.md).';
      document.body.prepend(b);
    }
  }

  // ---------------- Hiệu ứng chung ----------------
  const reduceMotion = { matches: !!window.BT_CALM };
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const BT_FX = (window.BT_FX = {});

  // Hiện dần khi cuộn tới; đường gợn sóng tự vẽ
  let io = null;
  BT_FX.observe = function (root) {
    const els = (root || document).querySelectorAll('.reveal:not(.is-in), .wave-rule:not(.is-in)');
    if (!('IntersectionObserver' in window) || reduceMotion.matches) { els.forEach((e) => e.classList.add('is-in')); return; }
    if (!io) {
      io = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    }
    els.forEach((e) => io.observe(e));
  };

  // Nghiêng 3D theo con trỏ (món "nổi khối")
  BT_FX.tilt = function (root, max) {
    if (!finePointer.matches || reduceMotion.matches) return;
    const m = max || 12;
    (root || document).querySelectorAll('[data-tilt]').forEach((host) => {
      if (host.dataset.tiltReady) return;
      host.dataset.tiltReady = '1';
      const target = host.querySelector('.tilt') || host;
      host.addEventListener('pointermove', (e) => {
        const r = target.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        target.style.transform = `rotateX(${(-y * m).toFixed(2)}deg) rotateY(${(x * m).toFixed(2)}deg) translateZ(10px) scale(1.04)`;
        target.style.setProperty('--gx', ((x + 0.5) * 100).toFixed(1) + '%');
        target.style.setProperty('--gy', ((y + 0.5) * 100).toFixed(1) + '%');
      });
      host.addEventListener('pointerleave', () => { target.style.transform = ''; });
    });
  };

  // Hình món bay theo đường cong tới biểu tượng giỏ hàng
  BT_FX.flyToCart = function (fromEl) {
    if (!fromEl || reduceMotion.matches || !fromEl.animate) return;
    const targets = [...document.querySelectorAll('.nav-cart, .nav-mobile-cart')].filter((t) => t.offsetParent !== null);
    const to = targets[0];
    if (!to) return;
    const a = fromEl.getBoundingClientRect();
    const b = to.getBoundingClientRect();
    const fly = document.createElement('div');
    fly.className = 'fly';
    const img = fromEl.querySelector('img');
    fly.innerHTML = img ? `<img src="${img.getAttribute('src')}" alt="">` : '';
    fly.style.left = a.left + a.width / 2 - 28 + 'px';
    fly.style.top = a.top + a.height / 2 - 35 + 'px';
    document.body.appendChild(fly);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2);
    const dy = b.top + b.height / 2 - (a.top + a.height / 2);
    fly.animate([
      { transform: 'translate(0,0) scale(1) rotate(0deg)', opacity: 1 },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 120}px) scale(.8) rotate(-12deg)`, opacity: 1, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(.2) rotate(8deg)`, opacity: 0.2 },
    ], { duration: 800, easing: 'cubic-bezier(0.5, 0, 0.3, 1)' }).onfinish = () => fly.remove();
  };

  renderHeader();
  renderFooter();
  renderCartBar();
  configBanner();
  document.addEventListener('DOMContentLoaded', () => {
    BT_FX.observe();
    if (window.BT) window.BT.refreshCartBadge();
    // Máy đang tắt hiệu ứng mà khách chưa chọn: nhắc một lần
    let pref = null, hinted = true;
    try { pref = localStorage.getItem('bt-motion'); hinted = sessionStorage.getItem('bt-motion-hint'); sessionStorage.setItem('bt-motion-hint', '1'); } catch (e) { /* bỏ qua */ }
    if (window.BT_CALM && !pref && !hinted && window.BT) {
      setTimeout(() => window.BT.toast('Máy bạn đang tắt hiệu ứng chuyển động. Bấm nút "Hiệu ứng" ở đầu trang để bật sóng nước, chữ nổi và chuyển trang 3D.'), 1200);
    }
  });
})();
