// =====================================================================
//  Kết nối Supabase + các hàm dùng chung cho mọi trang (đối tượng BT)
// =====================================================================
(function () {
  'use strict';

  const cfg = window.BT_CONFIG || {};
  const BT = (window.BT = {});

  const urlOk = /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(cfg.SUPABASE_URL || '');
  const keyOk = typeof cfg.SUPABASE_KEY === 'string' && cfg.SUPABASE_KEY.length > 20 && !/DAN-KHOA|DAN-PROJECT/.test(cfg.SUPABASE_KEY);
  if (/sb_secret_|service_role/i.test(cfg.SUPABASE_KEY || '')) {
    console.error('js/config.js đang chứa khóa BÍ MẬT. Hãy xóa ngay và dùng Publishable key.');
  }
  BT.configured = urlOk && keyOk && !/sb_secret_|service_role/i.test(cfg.SUPABASE_KEY);

  // Tạo client. storageKey khác nhau giúp phiên khách và phiên quản trị không đè nhau.
  BT.createClient = function (storageKey) {
    if (!BT.configured || !window.supabase) return null;
    return window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_KEY, {
      auth: { storageKey: storageKey, persistSession: true, autoRefreshToken: true },
    });
  };
  BT.db = BT.createClient('ben-tu-khach');

  // ---------------- Lỗi dễ hiểu ----------------
  BT.friendlyError = function (err) {
    const msg = (err && (err.message || err.error_description)) || String(err || '');
    if (!BT.configured) return 'Website chưa được nối với Supabase. Mở file js/config.js và dán Project URL + Publishable key.';
    if (/anonymous sign-ins are disabled/i.test(msg)) return 'Supabase chưa bật "Anonymous Sign-ins". Vào Authentication → Sign In / Providers và bật mục này.';
    if (/failed to fetch|networkerror|load failed/i.test(msg)) return 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.';
    if (/relation .* does not exist|could not find the table/i.test(msg)) return 'Database chưa có bảng. Hãy chạy file supabase/schema.sql trong SQL Editor.';
    if (/Giỏ hàng đang trống/i.test(msg)) return 'Bạn chưa chọn món nào.';
    if (/khỏi giỏ rồi đặt lại/i.test(msg)) return msg.replace('Hãy xóa khỏi giỏ rồi đặt lại.', 'Hãy bỏ món đó rồi gửi lại.');
    if (/invalid login credentials/i.test(msg)) return 'Tên đăng nhập hoặc mật khẩu không đúng. Tài khoản mẫu: quantri / BenTu2026 hoặc nhanvien / BenTu2026.';
    if (/email not confirmed/i.test(msg)) return 'Email chưa được xác nhận. Khi tạo tài khoản trong Supabase, nhớ tích "Auto Confirm User".';
    if (/row-level security|permission denied/i.test(msg)) return 'Bạn không có quyền làm thao tác này.';
    if (/rate limit/i.test(msg)) return 'Thao tác quá nhanh. Đợi một chút rồi thử lại.';
    return msg || 'Có lỗi xảy ra. Thử lại sau.';
  };

  // ---------------- Khách ẩn danh ----------------
  let readyPromise = null;
  BT.ready = function () {
    if (!readyPromise) {
      readyPromise = (async () => {
        if (!BT.db) throw new Error('not-configured');
        const { data: s } = await BT.db.auth.getSession();
        if (s && s.session) return s.session.user;
        const { data, error } = await BT.db.auth.signInAnonymously();
        if (error) throw error;
        return data.user;
      })().catch((e) => { readyPromise = null; throw e; });
    }
    return readyPromise;
  };

  // ---------------- Định dạng ----------------
  BT.price = (n) => Number(n || 0).toLocaleString('vi-VN') + ' ₫';
  BT.orderCode = (id) => 'BT-' + String(id).padStart(4, '0');
  BT.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  BT.hm = (t) => (t ? String(t).slice(0, 5) : '');
  BT.hmShort = (t) => BT.hm(t).replace(/^0(\d)/, '$1');
  BT.toMin = (t) => { const [h, m] = String(t).split(':').map(Number); return h * 60 + (m || 0); };
  BT.fromMin = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  BT.imageSrc = (item) => (item && item.image) || 'assets/logo-mark.svg';
  BT.slug = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);

  BT.STATUS = { moi: 'Mới', dang_pha: 'Đang pha chế', san_sang: 'Sẵn sàng', da_lay: 'Đã giao món', da_huy: 'Đã hủy' };
  BT.statusChip = (s) => `<span class="chip chip--${BT.esc(s)}">${BT.esc(BT.STATUS[s] || s)}</span>`;

  // ---------- Gọi món tại bàn & thanh toán ----------
  BT.TABLES = 12; // số bàn của quán (mỗi bàn dán một mã QR mở thực đơn)
  BT.PAY = { tien_mat: 'Tiền mặt', qr: 'Quét mã QR' };
  BT.PAY_STATUS = { chua_tra: 'Chưa trả', cho_xac_nhan: 'Chờ quầy xác nhận', da_tra: 'Đã thanh toán' };
  BT.payChip = (o) => {
    const st = o.payment_status || 'chua_tra';
    const label = st === 'chua_tra' ? `${BT.PAY[o.payment_method] || 'Tiền mặt'}, chưa trả` : BT.PAY_STATUS[st];
    return `<span class="chip pay--${BT.esc(st)}">${BT.esc(label)}</span>`;
  };
  BT.where = (o) => (o.order_type === 'tai_ban' ? `Bàn ${o.table_no}` : `Mang đi, lấy lúc ${BT.hmShort(o.pickup_time)}`);

  // Bàn đang ngồi: đọc từ mã QR trên bàn (đường dẫn có ?ban=5), nhớ trong phiên này
  BT.table = function (set) {
    try {
      if (set !== undefined) {
        if (set) sessionStorage.setItem('bt-ban', String(set)); else sessionStorage.removeItem('bt-ban');
      }
      const n = Number(sessionStorage.getItem('bt-ban'));
      return n >= 1 && n <= 50 ? n : null;
    } catch (e) { return null; }
  };
  (function readTableFromUrl() {
    const n = Number(new URLSearchParams(location.search).get('ban'));
    if (n >= 1 && n <= 50) BT.table(n);
  })();

  // Nội dung mã QR thanh toán (mô phỏng: không nối với ví hay ngân hàng thật, quét không trừ tiền)
  BT.payPayload = (o) => `BENTU|DON=${BT.orderCode(o.id)}|SOTIEN=${o.total}|${o.order_type === 'tai_ban' ? 'BAN=' + o.table_no : 'MANG-DI'}`;
  BT.qrSvg = function (text) {
    if (typeof window.qrcode !== 'function') return '<p class="small">Không tải được thư viện mã QR. Kiểm tra mạng rồi tải lại trang.</p>';
    const qr = window.qrcode(0, 'M');
    qr.addData(text, 'Byte');
    qr.make();
    return qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
  };

  // ---------------- Giờ ở Sài Gòn ----------------
  BT.nowMin = function () {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    const h = Number(parts.find((p) => p.type === 'hour').value) % 24;
    const m = Number(parts.find((p) => p.type === 'minute').value);
    return h * 60 + m;
  };
  // Buổi trong ngày: quyết định vị trí mặt trời, dải "Đang phục vụ", nhóm đưa lên đầu
  BT.PERIODS = [
    { key: 'sang', from: 360, to: 630, label: 'Điểm tâm sáng', until: '10:30', category: 'diem-tam' },
    { key: 'trua', from: 630, to: 840, label: 'Cơm trưa', until: '14:00', category: 'com-trua' },
    { key: 'chieu', from: 840, to: 1080, label: 'Ăn xế chiều', until: '18:00', category: 'an-xe' },
    { key: 'toi', from: 1080, to: 1320, label: 'Cà phê, đồ uống và tráng miệng', until: '22:00', category: 'ca-phe' },
  ];
  BT.period = function (min) {
    const m = min == null ? BT.nowMin() : min;
    return BT.PERIODS.find((p) => m >= p.from && m < p.to) || { key: 'nghi', label: '', until: '', category: 'diem-tam' };
  };

  // ---------------- Thực đơn ----------------
  let menuCache = null;
  BT.fetchMenu = async function (force) {
    if (menuCache && !force) return menuCache;
    if (!BT.db) throw new Error('not-configured');
    const [cats, items] = await Promise.all([
      BT.db.from('categories').select('*').order('sort_order'),
      BT.db.from('menu_items').select('*').order('sort_order'),
    ]);
    if (cats.error) throw cats.error;
    if (items.error) throw items.error;
    const byId = {};
    cats.data.forEach((c) => { byId[c.id] = c; });
    menuCache = { categories: cats.data, items: items.data, categoryById: byId };
    return menuCache;
  };

  // ---------------- Giỏ hàng ----------------
  BT.MAX_QTY = 20;
  // Thêm món: nếu đã có trong giỏ thì UPDATE cộng thêm, chưa có thì INSERT
  BT.addToCart = async function (itemId, qty) {
    const user = await BT.ready();
    const add = Math.max(1, Math.min(BT.MAX_QTY, Number(qty) || 1));
    const { data: existing, error: e1 } = await BT.db.from('cart_items')
      .select('id, quantity').eq('item_id', itemId).maybeSingle();
    if (e1) throw e1;
    let quantity;
    if (existing) {
      quantity = Math.min(BT.MAX_QTY, existing.quantity + add);
      const { error } = await BT.db.from('cart_items').update({ quantity }).eq('id', existing.id);
      if (error) throw error;
    } else {
      quantity = add;
      const { error } = await BT.db.from('cart_items').insert({ item_id: itemId, quantity, user_id: user.id });
      if (error) throw error;
    }
    BT.refreshCartBadge();
    return { quantity, capped: existing ? existing.quantity + add > BT.MAX_QTY : false };
  };

  BT.refreshCartBadge = async function () {
    const els = document.querySelectorAll('[data-cart-count]');
    if (!els.length || !BT.db) return;
    try {
      await BT.ready();
      const { data, error } = await BT.db.from('cart_items').select('quantity, menu_items(price)');
      if (error) throw error;
      const n = data.reduce((s, r) => s + r.quantity, 0);
      const total = data.reduce((s, r) => s + r.quantity * ((r.menu_items && r.menu_items.price) || 0), 0);
      const bar = document.querySelector('.cart-bar');
      if (bar) {
        const grew = !bar.hidden && Number(bar.dataset.n || 0) < n;
        bar.dataset.n = n;
        bar.hidden = n === 0;
        if (grew) { bar.classList.remove('is-bump'); void bar.offsetWidth; bar.classList.add('is-bump'); }
        document.body.classList.toggle('has-cart-bar', n > 0);
        bar.querySelector('[data-cart-bar-n]').textContent = `${n} món`;
        bar.querySelector('[data-cart-bar-total]').textContent = BT.price(total);
      }
      els.forEach((el) => {
        const old = el.textContent;
        el.textContent = n;
        el.hidden = n === 0;
        if (old !== String(n) && n > 0) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
      });
      const link = document.querySelector('.nav-cart');
      if (link) link.setAttribute('aria-label', n ? `Món đã chọn, ${n} món` : 'Món đã chọn, chưa có món');
    } catch (e) { /* lỗi đã được trang hiển thị ở chỗ khác */ }
  };

  // ---------------- Giao diện nhỏ ----------------
  BT.toast = function (msg, kind) {
    let box = document.getElementById('toast-box');
    if (!box) {
      box = document.createElement('div');
      box.id = 'toast-box';
      box.className = 'toast-box';
      box.setAttribute('role', 'status');
      box.setAttribute('aria-live', 'polite');
      document.body.appendChild(box);
    }
    const t = document.createElement('div');
    t.className = 'toast' + (kind ? ' toast--' + kind : '');
    t.textContent = msg;
    box.appendChild(t);
    setTimeout(() => { t.classList.add('toast--out'); setTimeout(() => t.remove(), 300); }, kind === 'error' ? 6000 : 3000);
  };

  BT.loadingHTML = (text) => `<div class="loading" role="status"><span class="ripple" aria-hidden="true"><i></i><i></i><i></i></span>${BT.esc(text)}</div>`;

  BT.errorBox = function (container, err, retry) {
    container.innerHTML = `<div class="notice notice--error" role="alert"><p>${BT.esc(BT.friendlyError(err))}</p>${retry ? '<button type="button" class="btn btn--ghost btn--sm">Thử lại</button>' : ''}</div>`;
    if (retry) container.querySelector('button').addEventListener('click', retry);
  };
})();
