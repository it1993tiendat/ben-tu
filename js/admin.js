// =====================================================================
//  Quầy quản trị Bến Tư
//  Hai vai (gắn bằng supabase/make-admin.sql):
//   - admin (Quản trị): mọi mục
//   - staff (Nhân viên): Đơn hàng + Mã QR bàn
//  Mọi thao tác vẫn đi qua Row Level Security: sai vai thì database từ chối,
//  dù có mở được trang này hay sửa code trên trình duyệt.
// =====================================================================
(function () {
  'use strict';
  const db = BT.createClient('ben-tu-quan-tri');
  const $ = (id) => document.getElementById(id);
  const TABS = { 'tong-quan': 'Tổng quan', 'don-hang': 'Đơn hàng', 'so-do': 'Sơ đồ quán', 'thuc-don': 'Thực đơn', 'nhom-mon': 'Nhóm món', 'ma-ban': 'Mã QR bàn' };
  const ROLE_TABS = { admin: Object.keys(TABS), staff: ['don-hang', 'so-do', 'ma-ban'] };
  const ROLE_NAME = { admin: 'Quản trị', staff: 'Nhân viên' };
  const STATUS_ORDER = ['moi', 'dang_pha', 'san_sang', 'da_lay', 'da_huy'];
  // Quy trình chuẩn ở quầy: Mới → Đang pha chế → Sẵn sàng → Đã giao món (+ thu tiền bất kỳ lúc nào)
  const FLOW = ['moi', 'dang_pha', 'san_sang', 'da_lay'];
  const FLOW_LABEL = { moi: 'Nhận đơn', dang_pha: 'Pha chế', san_sang: 'Sẵn sàng', da_lay: 'Đã giao' };
  const nextStep = (o) => ({
    moi: { to: 'dang_pha', label: 'Nhận đơn, bắt đầu pha chế' },
    dang_pha: { to: 'san_sang', label: 'Món đã xong' },
    san_sang: { to: 'da_lay', label: o.order_type === 'tai_ban' ? `Đã mang ra bàn ${o.table_no}` : 'Khách đã lấy món' },
  })[o.status];
  const BASE_TITLE = 'Quầy quản trị – Bến Tư';

  const state = {
    user: null,
    orders: [], orderDate: '', orderStatus: 'moi', orderQ: '',
    cats: [], items: [], itemCat: 'all', itemQ: '',
    newCount: 0, sound: false, channel: null,
    editingItem: null, editingCat: null,
  };

  $('login-logo').innerHTML = window.BT_LOGO('l');

  // ---------------- Tiện ích ----------------
  const todayVN = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date());
  const timeVN = (iso) => new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
  const dateVN = (iso) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date(iso));
  const roleOf = (user) => { const r = user && user.app_metadata && user.app_metadata.role; return ROLE_TABS[r] ? r : null; };

  function msg(el, text, kind) {
    el.innerHTML = text ? `<div class="notice${kind === 'error' ? ' notice--error' : ''}" role="${kind === 'error' ? 'alert' : 'status'}"><p>${BT.esc(text)}</p></div>` : '';
  }

  function confirmDelete(title, text) {
    const d = $('confirm');
    $('confirm-title').textContent = title;
    $('confirm-text').textContent = text;
    return new Promise((resolve) => {
      if (typeof d.showModal !== 'function') return resolve(window.confirm(title));
      const done = (ok) => { d.close(); d.removeEventListener('click', onClick); d.removeEventListener('cancel', onCancel); resolve(ok); };
      const onClick = (e) => { const b = e.target.closest('button'); if (b) done(b.value === 'ok'); else if (e.target === d) done(false); };
      const onCancel = (e) => { e.preventDefault(); done(false); };
      d.addEventListener('click', onClick);
      d.addEventListener('cancel', onCancel);
      d.showModal();
    });
  }

  // Âm "ting" ngắn bằng Web Audio (không cần file âm thanh)
  let audioCtx = null;
  function ting() {
    if (!state.sound) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const t = audioCtx.currentTime;
      [880, 1320].forEach((f, i) => {
        const o = audioCtx.createOscillator(); const g = audioCtx.createGain();
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t + i * 0.12);
        g.gain.exponentialRampToValueAtTime(0.25, t + i * 0.12 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.12 + 0.5);
        o.connect(g).connect(audioCtx.destination); o.start(t + i * 0.12); o.stop(t + i * 0.12 + 0.55);
      });
    } catch (e) { /* trình duyệt không hỗ trợ âm thanh */ }
  }
  $('sound-btn').addEventListener('click', (e) => {
    state.sound = !state.sound;
    e.currentTarget.setAttribute('aria-pressed', String(state.sound));
    $('sound-label').textContent = state.sound ? 'Tắt tiếng báo đơn mới' : 'Bật tiếng báo đơn mới';
    localStorage.setItem('bt-admin-sound', state.sound ? '1' : '0');
    if (state.sound) ting();
  });

  // ---------------- Đăng nhập ----------------
  function showLogin(text, kind) {
    $('app').hidden = true;
    $('login').hidden = false;
    msg($('login-msg'), text, kind);
    document.title = BASE_TITLE;
  }

  async function showApp(user) {
    state.user = user;
    state.role = roleOf(user);
    document.body.dataset.role = state.role;
    $('login').hidden = true;
    $('app').hidden = false;
    $('who').innerHTML = `<span class="role-badge role--${state.role}">${ROLE_NAME[state.role]}</span> ${BT.esc(user.email || '')}`;
    $('side-role').textContent = state.role === 'admin' ? 'Quầy quản trị' : 'Quầy nhân viên';
    document.querySelectorAll('.side-nav a').forEach((a) => { a.hidden = !ROLE_TABS[state.role].includes(a.dataset.tab); });
    state.sound = localStorage.getItem('bt-admin-sound') === '1';
    $('sound-btn').setAttribute('aria-pressed', String(state.sound));
    state.orderDate = todayVN();
    $('order-date').value = state.orderDate;
    route();
    subscribeOrders();
    refreshNewCount();
    refreshBusyCount();
  }

  // Nút tài khoản mẫu: điền sẵn email + mật khẩu rồi đăng nhập
  document.querySelectorAll('[data-demo]').forEach((b) => b.addEventListener('click', () => {
    $('l-email').value = b.dataset.demo;
    $('l-pass').value = 'BenTu2026';
    b.classList.add('is-loading');
    $('login-form').requestSubmit();
    setTimeout(() => b.classList.remove('is-loading'), 6000);
  }));

  $('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    // Gõ tên ngắn (quantri, nhanvien) thì tự thêm phần @example.com
    let email = $('l-email').value.trim().toLowerCase();
    if (email && !email.includes('@')) email += '@example.com';
    const password = $('l-pass').value;
    if (!email || !password) return msg($('login-msg'), 'Nhập tên đăng nhập và mật khẩu.', 'error');
    const btn = $('login-btn');
    btn.classList.add('is-loading');
    try {
      const { data, error } = await db.auth.signInWithPassword({ email, password });
      if (error) throw error;
      if (!roleOf(data.user)) {
        await db.auth.signOut();
        return msg($('login-msg'), 'Tài khoản này chưa được gắn vai Quản trị hoặc Nhân viên. Chạy file supabase/make-admin.sql với email này rồi đăng nhập lại.', 'error');
      }
      $('l-pass').value = '';
      showApp(data.user);
    } catch (err) {
      msg($('login-msg'), BT.friendlyError(err), 'error');
    } finally {
      btn.classList.remove('is-loading');
    }
  });

  $('logout').addEventListener('click', async () => {
    if (state.channel) { db.removeChannel(state.channel); state.channel = null; }
    await db.auth.signOut();
    showLogin('Đã đăng xuất.');
  });

  // ---------------- Chuyển mục ----------------
  function route() {
    const allowed = ROLE_TABS[state.role] || [];
    const want = location.hash.slice(1);
    const tab = allowed.includes(want) ? want : allowed[0];
    Object.keys(TABS).forEach((k) => { $(k).hidden = k !== tab; });
    document.querySelectorAll('.side-nav a').forEach((a) => {
      if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    $('panel-title').textContent = TABS[tab];
    if (tab === 'tong-quan') { loadStats(); if (!$('report-date').value) $('report-date').value = todayVN(); loadReport(); }
    if (tab === 'don-hang') loadOrders();
    if (tab === 'thuc-don') loadMenu();
    if (tab === 'nhom-mon') loadMenu();
    if (tab === 'ma-ban') renderTableQR();
    if (tab === 'so-do') loadMap();
  }
  window.addEventListener('hashchange', () => { if (state.user) route(); });

  // ---------------- Tổng quan ----------------
  async function loadStats() {
    const box = $('stats');
    box.innerHTML = BT.loadingHTML('Đang tính số liệu…');
    const { data, error } = await db.rpc('admin_stats', { p_days: 7 });
    if (error) { BT.errorBox(box, error, loadStats); $('bars').innerHTML = ''; $('top-items').innerHTML = ''; return; }
    box.innerHTML = `
      <div class="stat"><b>${data.today_orders}</b><span>đơn hôm nay</span></div>
      <div class="stat"><b>${BT.price(data.today_revenue)}</b><span>doanh thu hôm nay</span></div>
      <div class="stat${data.pending ? ' is-hot' : ''}"><b>${data.pending}</b><span>đơn đang chờ xử lý</span></div>`;
    const daily = data.daily || [];
    const max = Math.max(1, ...daily.map((d) => d.revenue));
    const today = todayVN();
    $('bars').innerHTML = daily.map((d, i) => {
      const h = Math.round((d.revenue / max) * 160);
      const label = d.day.slice(8, 10) + '/' + d.day.slice(5, 7);
      return `<div class="bar${d.day === today ? ' is-today' : ''}" style="--i:${i};--h:${h}px" title="${label}: ${BT.price(d.revenue)}, ${d.orders} đơn">
        <em>${d.revenue ? Math.round(d.revenue / 1000) + 'k' : ''}</em><i style="height:${h}px"></i><small>${d.day === today ? 'Hôm nay' : label}</small></div>`;
    }).join('');
    $('bars').setAttribute('aria-label', 'Doanh thu 7 ngày: ' + daily.map((d) => `${d.day.slice(8, 10)}/${d.day.slice(5, 7)} ${BT.price(d.revenue)}`).join('; '));
    const top = data.top_items || [];
    $('top-items').innerHTML = top.length
      ? top.map((t) => `<li><b>${BT.esc(t.name)}</b><span>${t.quantity} phần</span></li>`).join('')
      : '<li style="grid-template-columns:1fr">Chưa có đơn nào trong 7 ngày.</li>';
  }

  // ---------------- Báo cáo doanh thu theo ngày ----------------
  async function loadReport() {
    const box = $('report-box');
    const day = $('report-date').value || todayVN();
    box.innerHTML = BT.loadingHTML('Đang tính báo cáo…');
    const start = new Date(day + 'T00:00:00+07:00');
    const end = new Date(start.getTime() + 86400000);
    const { data, error } = await db.from('orders').select('*')
      .gte('created_at', start.toISOString()).lt('created_at', end.toISOString()).order('created_at');
    if (error) return BT.errorBox(box, error, loadReport);
    const live = data.filter((o) => o.status !== 'da_huy');
    const sum = (list) => list.reduce((t, o) => t + o.total, 0);
    const cash = live.filter((o) => o.payment_method === 'tien_mat');
    const qr = live.filter((o) => o.payment_method === 'qr');
    const paid = live.filter((o) => o.payment_status === 'da_tra');
    const tableN = live.filter((o) => o.order_type === 'tai_ban').length;
    const agg = {};
    live.forEach((o) => (o.items || []).forEach((i) => {
      agg[i.name] = agg[i.name] || { q: 0, m: 0 };
      agg[i.name].q += i.quantity; agg[i.name].m += i.quantity * i.price;
    }));
    const top = Object.entries(agg).sort((a, b) => b[1].m - a[1].m);
    const label = day.split('-').reverse().join('/');
    box.innerHTML = `<p class="report-day">Ngày ${label}</p>
      <div class="report-grid">
        <div><b>${BT.price(sum(live))}</b><span>doanh thu (${live.length} đơn)</span></div>
        <div><b>${BT.price(sum(paid))}</b><span>đã thu tiền</span></div>
        <div><b>${BT.price(sum(live) - sum(paid))}</b><span>chưa thu</span></div>
        <div><b>${BT.price(sum(cash))}</b><span>tiền mặt (${cash.length} đơn)</span></div>
        <div><b>${BT.price(sum(qr))}</b><span>QR (${qr.length} đơn)</span></div>
        <div><b>${tableN} / ${live.length - tableN}</b><span>tại bàn / mang đi</span></div>
      </div>
      ${data.length - live.length ? `<p class="small muted">Có ${data.length - live.length} đơn đã hủy, không tính vào doanh thu.</p>` : ''}
      ${top.length ? `<table class="table report-table"><thead><tr><th scope="col">Món</th><th scope="col" class="num">Số phần</th><th scope="col" class="num">Thành tiền</th></tr></thead>
        <tbody>${top.map(([n, v]) => `<tr><td>${BT.esc(n)}</td><td class="num">${v.q}</td><td class="num">${BT.price(v.m)}</td></tr>`).join('')}</tbody></table>`
        : '<div class="empty-admin"><p>Ngày này chưa có đơn nào.</p></div>'}`;
  }
  $('report-date').addEventListener('change', loadReport);

  // Khôi phục dữ liệu mặc định (hàm reset_demo_data, database chỉ cho Quản trị gọi)
  $('reset-data').addEventListener('click', async (e) => {
    if (!window.confirm('Khôi phục dữ liệu mẫu?\n\nToàn bộ món, nhóm món, bàn và ĐƠN HÀNG hiện có sẽ bị xóa, thay bằng dữ liệu mặc định và hóa đơn giả lập 30 ngày. Không hoàn tác được.')) return;
    const btn = e.currentTarget;
    btn.classList.add('is-loading');
    state.muteUntil = Date.now() + 20000;
    const { data, error } = await db.rpc('reset_demo_data');
    btn.classList.remove('is-loading');
    if (error) return BT.toast(BT.friendlyError(error), 'error');
    BT.toast(`Đã khôi phục: ${data.so_nhom} nhóm, ${data.so_mon} món, ${data.so_ban} bàn, ${data.so_don} đơn mẫu.`, 'ok');
    loadStats(); loadReport(); refreshNewCount(); refreshBusyCount();
  });
  $('report-print').addEventListener('click', () => printMode('report'));

  // ---------------- Đơn hàng ----------------
  async function refreshNewCount() {
    const { count } = await db.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'moi');
    state.newCount = count || 0;
    const el = $('new-count');
    el.textContent = state.newCount;
    el.hidden = !state.newCount;
    document.title = state.newCount ? `(${state.newCount}) ${BASE_TITLE}` : BASE_TITLE;
  }

  async function loadOrders() {
    const box = $('orders-box');
    box.innerHTML = BT.loadingHTML('Đang tải đơn…');
    const start = new Date(state.orderDate + 'T00:00:00+07:00');
    const end = new Date(start.getTime() + 86400000);
    const { data, error } = await db.from('orders').select('*')
      .gte('created_at', start.toISOString()).lt('created_at', end.toISOString())
      .order('created_at', { ascending: false });
    if (error) return BT.errorBox(box, error, loadOrders);
    state.orders = data;
    renderOrders();
  }

  function renderOrders(freshId) {
    const counts = { all: state.orders.length };
    STATUS_ORDER.forEach((s) => { counts[s] = state.orders.filter((o) => o.status === s).length; });
    $('status-filter').innerHTML = [['moi', 'Mới'], ['dang_pha', 'Đang pha'], ['san_sang', 'Sẵn sàng'], ['da_lay', 'Đã giao'], ['da_huy', 'Đã hủy'], ['all', 'Tất cả']]
      .map(([k, l]) => `<button type="button" data-status="${k}" aria-pressed="${state.orderStatus === k}">${l} <b>${counts[k]}</b></button>`).join('');

    const q = state.orderQ.toLowerCase().replace(/^bt-0*/, '');
    const list = state.orders.filter((o) => (state.orderStatus === 'all' || o.status === state.orderStatus) &&
      (!q || String(o.id).includes(q) || o.customer_name.toLowerCase().includes(q) || (o.phone || '').includes(q) ||
        BT.where(o).toLowerCase().includes(q)));
    const box = $('orders-box');
    if (!list.length) {
      box.innerHTML = `<div class="empty-admin"><p>${state.orders.length ? 'Không có đơn khớp bộ lọc.' : 'Chưa có đơn nào trong ngày này.'}</p></div>`;
      return;
    }
    box.innerHTML = `<div class="order-list">${list.map((o) => `
      <article class="order st-${o.status} pay-${o.payment_status || 'chua_tra'}${o.id === freshId ? ' is-fresh' : ''}" data-id="${o.id}">
        <span class="code">${BT.orderCode(o.id)}</span>
        <span class="pick">${o.order_type === 'tai_ban' ? `<b class="table-no">Bàn ${o.table_no}</b>` : `Mang đi ${BT.esc(BT.hmShort(o.pickup_time))}`}<small>gọi lúc ${timeVN(o.created_at)}</small></span>
        <span class="cust">${BT.esc(o.customer_name)}<small>${o.phone ? `<a href="tel:${BT.esc(o.phone)}">${BT.esc(o.phone)}</a>` : 'không để số'}</small></span>
        <span class="money">${BT.price(o.total)}</span>
        <label><span class="visually-hidden">Trạng thái đơn ${BT.orderCode(o.id)}</span>
          <select class="status-select" data-status-of="${o.id}">
            ${STATUS_ORDER.map((s) => `<option value="${s}"${s === o.status ? ' selected' : ''}>${BT.STATUS[s]}</option>`).join('')}
          </select></label>
        ${o.status === 'da_huy' ? '' : `<ol class="flow" aria-label="Tiến độ đơn">${FLOW.map((f, i) => `<li class="${FLOW.indexOf(o.status) >= i ? 'is-done' : ''}${o.status === f ? ' is-now' : ''}">${FLOW_LABEL[f]}</li>`).join('')}</ol>`}
        <div class="order-actions">
          ${nextStep(o) ? `<button type="button" class="btn btn--sm" data-next="${o.id}" data-to="${nextStep(o).to}">${BT.esc(nextStep(o).label)}</button>` : ''}
          <button type="button" class="btn btn--ghost btn--sm" data-bill="${o.id}">Hóa đơn</button>
        </div>
        <div class="pay-row">${BT.payChip(o)}${o.payment_status !== 'da_tra' && o.status !== 'da_huy'
          ? `<button type="button" class="btn btn--sm${o.payment_status === 'cho_xac_nhan' ? ' btn--sun' : ' btn--ghost'}" data-paid="${o.id}">Xác nhận đã nhận ${BT.price(o.total)}</button>` : ''}</div>
        <details${o.status === 'moi' ? ' open' : ''}>
          <summary>${(o.items || []).reduce((s, i) => s + i.quantity, 0)} món</summary>
          <ul>${(o.items || []).map((i) => `<li><span>${i.quantity}× ${BT.esc(i.name)}</span><span>${BT.price(i.price * i.quantity)}</span></li>`).join('')}</ul>
          ${o.note ? `<p class="note"><strong>Ghi chú:</strong> ${BT.esc(o.note)}</p>` : ''}
        </details>
      </article>`).join('')}</div>`;
  }

  $('status-filter').addEventListener('click', (e) => {
    const b = e.target.closest('[data-status]');
    if (!b) return;
    state.orderStatus = b.dataset.status;
    renderOrders();
  });
  $('order-date').addEventListener('change', (e) => { state.orderDate = e.target.value || todayVN(); loadOrders(); });
  $('order-q').addEventListener('input', (e) => { state.orderQ = e.target.value.trim(); renderOrders(); });

  // UPDATE trạng thái đơn
  async function setStatus(id, value, ctrl) {
    const o = state.orders.find((x) => x.id === id);
    if (ctrl) ctrl.disabled = true;
    const { data, error } = await db.from('orders').update({ status: value }).eq('id', id).select('id, status');
    if (ctrl) ctrl.disabled = false;
    if (error || !data || !data.length) {
      BT.toast(error ? BT.friendlyError(error) : 'Không đổi được trạng thái: tài khoản không có quyền.', 'error');
      renderOrders();
      return;
    }
    o.status = data[0].status;
    BT.toast(`${BT.orderCode(id)} (${BT.where(o)}): ${BT.STATUS[o.status]}.`, 'ok');
    renderOrders();
    refreshNewCount();
  }
  $('orders-box').addEventListener('change', (e) => {
    const sel = e.target.closest('[data-status-of]');
    if (sel) setStatus(Number(sel.dataset.statusOf), sel.value, sel);
  });
  $('orders-box').addEventListener('click', (e) => {
    const nx = e.target.closest('[data-next]');
    if (nx) return setStatus(Number(nx.dataset.next), nx.dataset.to, nx);
    const bl = e.target.closest('[data-bill]');
    if (bl) openBill(state.orders.find((x) => x.id === Number(bl.dataset.bill)));
  });

  // ---------------- Hóa đơn ----------------
  const fullTimeVN = (iso) => new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(iso));
  function billHTML(o) {
    const items = o.items || [];
    return `<header class="bill-top">
        <img src="assets/logo-mark.svg" alt="" width="40" height="48">
        <div><h2 id="bill-title">Bến Tư</h2><p>Cà phê ven sông Quận 4 · Bến Vân Đồn</p></div>
      </header>
      <p class="bill-title">HÓA ĐƠN ${BT.orderCode(o.id)}</p>
      <dl class="bill-meta">
        <dt>Thời gian</dt><dd>${fullTimeVN(o.created_at)}</dd>
        <dt>Phục vụ</dt><dd>${BT.esc(BT.where(o))}</dd>
        <dt>Khách</dt><dd>${BT.esc(o.customer_name)}${o.phone ? ' · ' + BT.esc(o.phone) : ''}</dd>
        <dt>Thu ngân</dt><dd>${BT.esc((state.user && state.user.email) || '')}</dd>
      </dl>
      <table class="bill-items">
        <thead><tr><th scope="col">Món</th><th scope="col" class="num">SL</th><th scope="col" class="num">Đơn giá</th><th scope="col" class="num">Thành tiền</th></tr></thead>
        <tbody>${items.map((i) => `<tr><td>${BT.esc(i.name)}</td><td class="num">${i.quantity}</td><td class="num">${BT.price(i.price)}</td><td class="num">${BT.price(i.price * i.quantity)}</td></tr>`).join('')}</tbody>
      </table>
      ${o.note ? `<p class="bill-note">Ghi chú: ${BT.esc(o.note)}</p>` : ''}
      <p class="bill-total"><span>Tổng cộng</span><strong>${BT.price(o.total)}</strong></p>
      <p class="bill-pay">Thanh toán: ${BT.esc(BT.PAY[o.payment_method] || '')} · <b>${BT.esc(BT.PAY_STATUS[o.payment_status || 'chua_tra'])}</b></p>
      <p class="bill-thanks">Cảm ơn bạn đã ghé Bến Tư. Hẹn gặp lại bên sông!</p>`;
  }
  function openBill(o) {
    if (!o) return;
    $('bill-body').innerHTML = billHTML(o);
    $('bill').showModal();
  }
  $('bill').addEventListener('click', (e) => { if (e.target === $('bill') || e.target.closest('[value="close"]')) $('bill').close(); });
  function printMode(mode) {
    document.body.dataset.print = mode;
    window.print();
  }
  window.addEventListener('afterprint', () => { delete document.body.dataset.print; });
  $('bill-print').addEventListener('click', () => printMode('bill'));

  // UPDATE thanh toán: quầy xác nhận đã nhận tiền (tiền mặt hoặc QR)
  $('orders-box').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-paid]');
    if (!b) return;
    const id = Number(b.dataset.paid);
    const o = state.orders.find((x) => x.id === id);
    b.classList.add('is-loading');
    const { data, error } = await db.from('orders').update({ payment_status: 'da_tra' }).eq('id', id).select('id, payment_status');
    b.classList.remove('is-loading');
    if (error || !data || !data.length) {
      BT.toast(error ? BT.friendlyError(error) : 'Không cập nhật được: tài khoản không có quyền.', 'error');
      return;
    }
    o.payment_status = 'da_tra';
    BT.toast(`${BT.orderCode(id)} (${BT.where(o)}): đã nhận ${BT.price(o.total)}.`, 'ok');
    renderOrders();
  });

  // Realtime: đơn mới hiện ngay
  function subscribeOrders() {
    if (state.channel) return;
    state.channel = db.channel('quan-tri-don')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, (p) => {
        const o = p.new;
        // Đơn giả lập (ghi lùi ngày) hoặc đang khôi phục dữ liệu: không báo
        if (Date.now() < (state.muteUntil || 0) || Date.now() - new Date(o.created_at).getTime() > 10 * 60000) return;
        ting();
        BT.toast(`Đơn mới ${BT.orderCode(o.id)}: ${BT.where(o)}, ${o.customer_name}, ${BT.PAY[o.payment_method] || ''}.`, 'ok');
        refreshNewCount();
        if (!$('don-hang').hidden && dateVN(o.created_at) === state.orderDate) {
          state.orders.unshift(o);
          renderOrders(o.id);
        }
        if (state.role === 'admin' && !$('tong-quan').hidden) loadStats();
        if (!$('so-do').hidden) loadMap(true);
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders' }, (p) => {
        const o = p.new;
        const i = state.orders.findIndex((x) => x.id === o.id);
        if (i >= 0) {
          const old = state.orders[i];
          if (old.payment_status !== 'cho_xac_nhan' && o.payment_status === 'cho_xac_nhan') {
            ting();
            BT.toast(`${BT.where(o)} báo đã chuyển khoản ${BT.price(o.total)} (${BT.orderCode(o.id)}). Kiểm tra rồi bấm xác nhận.`, 'ok');
          }
          if (old.status !== o.status || old.payment_status !== o.payment_status) {
            state.orders[i] = Object.assign(old, o);
            if (!$('don-hang').hidden) renderOrders(o.payment_status === 'cho_xac_nhan' ? o.id : undefined);
          }
        }
        refreshNewCount();
        if (!$('so-do').hidden) loadMap(true);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'cafe_tables' }, () => {
        if (!$('so-do').hidden) loadMap(true); else refreshBusyCount();
      })
      .subscribe();
  }

  // ---------------- Mã QR cho từng bàn ----------------
  // Khách quét mã dán trên bàn → mở thực đơn, web tự biết bàn số mấy
  function tableUrl(n) {
    const base = location.href.replace(/[#?].*$/, '').replace(/admin\.html$/, '');
    return `${base}index.html?ban=${n}#thuc-don`;
  }
  async function renderTableQR() {
    const box = $('qr-box');
    const { data } = await db.from('cafe_tables').select('id').order('id');
    const ids = data && data.length ? data.map((t) => t.id) : Array.from({ length: BT.TABLES }, (_, i) => i + 1);
    box.innerHTML = ids.map((n) => {
      const url = tableUrl(n);
      return `<figure class="qr-card">
        <div class="qr-card-top"><img src="assets/logo-mark.svg" alt="" width="26" height="31"><span>Bến Tư</span></div>
        <div class="qr-img">${BT.qrSvg(url)}</div>
        <figcaption><b>Bàn ${n}</b><span>Quét để xem thực đơn và gọi món</span></figcaption>
        <a class="qr-link small" href="${BT.esc(url)}" target="_blank" rel="noopener">Mở thử</a>
      </figure>`;
    }).join('');
    $('qr-base').textContent = tableUrl('N');
  }
  $('print-qr').addEventListener('click', () => printMode('qr'));

  // ---------------- Sơ đồ quán ----------------
  const minutesSince = (iso) => Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  const durText = (m) => (m < 60 ? `${m} phút` : `${Math.floor(m / 60)} giờ ${m % 60} phút`);
  async function refreshBusyCount() {
    const { data } = await db.from('cafe_tables').select('id, status');
    const n = (data || []).filter((t) => t.status === 'co_khach').length;
    $('busy-count').textContent = n;
    $('busy-count').hidden = !n;
  }
  async function loadMap(quiet) {
    const box = $('map-box');
    if (!quiet) box.innerHTML = BT.loadingHTML('Đang tải sơ đồ quán…');
    const start = new Date(todayVN() + 'T00:00:00+07:00');
    const [t, o] = await Promise.all([
      db.from('cafe_tables').select('*').order('id'),
      db.from('orders').select('id, table_no, total, status, payment_status, created_at').eq('order_type', 'tai_ban').gte('created_at', start.toISOString()),
    ]);
    if (t.error || o.error) return BT.errorBox(box, t.error || o.error, loadMap);
    state.tables = t.data;
    state.tableOrders = o.data;
    renderMap();
  }
  function tableBill(tb) {
    if (tb.status !== 'co_khach' || !tb.since) return { count: 0, due: 0, total: 0 };
    const list = state.tableOrders.filter((x) => x.table_no === tb.id && x.status !== 'da_huy' && x.created_at >= tb.since);
    return { count: list.length, total: list.reduce((a, x) => a + x.total, 0), due: list.filter((x) => x.payment_status !== 'da_tra').reduce((a, x) => a + x.total, 0) };
  }
  function renderMap() {
    const tables = state.tables || [];
    const busy = tables.filter((x) => x.status === 'co_khach');
    const guests = busy.reduce((a, x) => a + x.guests, 0);
    const seats = tables.reduce((a, x) => a + x.seats, 0);
    $('busy-count').textContent = busy.length;
    $('busy-count').hidden = !busy.length;
    $('map-stats').innerHTML = `
      <div class="stat"><b>${tables.length - busy.length}</b><span>bàn trống / ${tables.length} bàn</span></div>
      <div class="stat${busy.length ? ' is-hot' : ''}"><b>${busy.length}</b><span>bàn có khách</span></div>
      <div class="stat"><b>${guests}</b><span>khách đang ngồi / ${seats} ghế</span></div>`;
    const zones = [];
    tables.forEach((x) => { let z = zones.find((y) => y.name === x.zone); if (!z) zones.push(z = { name: x.zone, list: [] }); z.list.push(x); });
    $('zone-list').innerHTML = zones.map((z) => `<option value="${BT.esc(z.name)}">`).join('');
    if (!tables.length) { $('map-box').innerHTML = '<div class="empty-admin"><p>Quán chưa có bàn nào. Quản trị thêm bàn ở ô phía trên.</p></div>'; return; }
    const isAdmin = state.role === 'admin';
    $('map-box').innerHTML = zones.map((z) => `<h2 class="map-zone">${BT.esc(z.name)} <span>${z.list.filter((x) => x.status !== 'co_khach').length}/${z.list.length} trống</span></h2>
      <div class="map-grid">${z.list.map((tb) => {
        const on = tb.status === 'co_khach';
        const bill = tableBill(tb);
        return `<article class="tcard${on ? ' is-on' : ''}" data-table="${tb.id}">
          <header><b>Bàn ${tb.id}</b><span class="tcard-state">${on ? 'Có khách' : 'Trống'}</span></header>
          ${on ? `<div class="tcard-guests">
              <button type="button" class="mini" data-gdelta="-1" aria-label="Bớt 1 khách bàn ${tb.id}">–</button>
              <span><strong>${tb.guests}</strong> / ${tb.seats} khách</span>
              <button type="button" class="mini" data-gdelta="1" aria-label="Thêm 1 khách bàn ${tb.id}">+</button>
            </div>
            <p class="tcard-meta">Ngồi ${durText(minutesSince(tb.since))} · ${bill.count} đơn</p>
            <p class="tcard-due${bill.due ? ' is-due' : ''}">${bill.due ? 'Chưa thu ' + BT.price(bill.due) : bill.count ? 'Đã thu đủ ' + BT.price(bill.total) : 'Chưa gọi món'}</p>
            <div class="tcard-actions">
              ${bill.count ? `<a class="btn btn--ghost btn--sm" href="#don-hang" data-see="${tb.id}">Xem đơn</a>` : ''}
              <button type="button" class="btn btn--sun btn--sm" data-free="${tb.id}">Trả bàn</button>
            </div>`
          : `<p class="tcard-meta">${tb.seats} ghế</p>
            <div class="tcard-actions">
              <button type="button" class="btn btn--sm" data-seat="${tb.id}">Có khách</button>
              ${isAdmin ? `<button type="button" class="link-danger small" data-del-table="${tb.id}">Xóa bàn</button>` : ''}
            </div>`}
        </article>`;
      }).join('')}</div>`).join('');
  }
  async function updateTable(id, patch, okMsg) {
    const { data, error } = await db.from('cafe_tables').update(patch).eq('id', id).select('*');
    if (error || !data || !data.length) { BT.toast(error ? BT.friendlyError(error) : 'Không cập nhật được bàn: tài khoản không có quyền.', 'error'); return; }
    Object.assign(state.tables.find((x) => x.id === id), data[0]);
    if (okMsg) BT.toast(okMsg, 'ok');
    renderMap();
  }
  $('map-box').addEventListener('click', async (e) => {
    const card = e.target.closest('[data-table]');
    if (!card) return;
    const id = Number(card.dataset.table);
    const tb = state.tables.find((x) => x.id === id);
    const g = e.target.closest('[data-gdelta]');
    if (g) return updateTable(id, { guests: Math.min(50, Math.max(1, tb.guests + Number(g.dataset.gdelta))) });
    if (e.target.closest('[data-seat]')) return updateTable(id, { status: 'co_khach', guests: Math.min(2, tb.seats), since: new Date().toISOString() }, `Bàn ${id}: có khách.`);
    if (e.target.closest('[data-free]')) {
      const bill = tableBill(tb);
      if (bill.due && !window.confirm(`Bàn ${id} còn ${BT.price(bill.due)} chưa thu. Vẫn trả bàn?`)) return;
      return updateTable(id, { status: 'trong', guests: 0, since: null }, `Đã trả bàn ${id}. Bàn đang trống.`);
    }
    const see = e.target.closest('[data-see]');
    if (see) { state.orderStatus = 'all'; state.orderQ = ''; state.orderDate = todayVN(); return; }
    if (e.target.closest('[data-del-table]')) {
      if (!window.confirm(`Xóa bàn ${id} khỏi sơ đồ quán?`)) return;
      const { data, error } = await db.from('cafe_tables').delete().eq('id', id).select('id');
      if (error || !data || !data.length) return BT.toast(error ? BT.friendlyError(error) : 'Không xóa được: chỉ xóa được bàn đang trống.', 'error');
      state.tables = state.tables.filter((x) => x.id !== id);
      BT.toast(`Đã xóa bàn ${id}.`, 'ok');
      renderMap();
    }
  });
  $('add-table').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    const id = Math.max(0, ...(state.tables || []).map((x) => x.id)) + 1;
    if (id > 50) return BT.toast('Tối đa 50 bàn.', 'error');
    const row = { id, zone: f.zone.value.trim() || 'Trong nhà', seats: Math.min(20, Math.max(1, Number(f.seats.value) || 4)) };
    const { error } = await db.from('cafe_tables').insert(row);
    if (error) return BT.toast(BT.friendlyError(error), 'error');
    BT.toast(`Đã thêm bàn ${id} (${row.zone}). Nhớ in mã QR cho bàn mới.`, 'ok');
    loadMap(true);
  });
  setInterval(() => { if (state.user && !$('so-do').hidden) renderMap(); }, 60000);

  // ---------------- Thực đơn ----------------
  async function loadMenu() {
    const box = $('thuc-don').hidden ? $('cats-box') : $('items-box');
    box.innerHTML = BT.loadingHTML('Đang tải thực đơn…');
    const [c, i] = await Promise.all([
      db.from('categories').select('*').order('sort_order'),
      db.from('menu_items').select('*').order('sort_order'),
    ]);
    if (c.error || i.error) return BT.errorBox(box, c.error || i.error, loadMenu);
    state.cats = c.data;
    state.items = i.data;
    const catSel = $('item-cat');
    const keep = state.itemCat;
    catSel.innerHTML = '<option value="all">Tất cả</option>' + state.cats.map((x) => `<option value="${BT.esc(x.id)}">${BT.esc(x.name)}</option>`).join('');
    catSel.value = state.cats.some((x) => x.id === keep) ? keep : 'all';
    $('i-cat').innerHTML = state.cats.map((x) => `<option value="${BT.esc(x.id)}">${BT.esc(x.name)}</option>`).join('');
    renderItems();
    renderCats();
  }

  const catName = (id) => (state.cats.find((c) => c.id === id) || {}).name || id;

  function renderItems() {
    const q = state.itemQ.toLowerCase();
    const list = state.items
      .filter((x) => (state.itemCat === 'all' || x.category_id === state.itemCat) && (!q || x.name.toLowerCase().includes(q)))
      .sort((a, b) => {
        const ca = state.cats.findIndex((c) => c.id === a.category_id), cb = state.cats.findIndex((c) => c.id === b.category_id);
        return ca - cb || a.sort_order - b.sort_order;
      });
    const box = $('items-box');
    if (!list.length) { box.innerHTML = '<div class="empty-admin"><p>Không có món nào khớp. Bấm "Thêm món" để tạo món mới.</p></div>'; return; }
    box.innerHTML = `<table class="table">
      <thead><tr><th scope="col"><span class="visually-hidden">Ảnh</span></th><th scope="col">Món</th><th scope="col">Nhóm</th><th scope="col" class="num">Giá</th><th scope="col">Còn hàng</th><th scope="col"><span class="visually-hidden">Thao tác</span></th></tr></thead>
      <tbody>${list.map((x) => `<tr data-id="${BT.esc(x.id)}">
        <td class="c-img"><span class="arch"><img src="${BT.esc(BT.imageSrc(x))}" alt="" width="40" height="50" loading="lazy"></span></td>
        <td class="cell-name"><strong>${BT.esc(x.name)}</strong><small>${BT.esc(x.id)}</small></td>
        <td>${BT.esc(catName(x.category_id))}</td>
        <td class="num">${BT.price(x.price)}</td>
        <td><button type="button" class="switch" role="switch" aria-checked="${x.is_available}" data-toggle="${BT.esc(x.id)}" aria-label="Còn hàng: ${BT.esc(x.name)}"></button></td>
        <td class="actions"><button type="button" class="btn btn--ghost btn--sm" data-edit="${BT.esc(x.id)}">Sửa</button><button type="button" class="btn btn--ghost btn--sm" data-del="${BT.esc(x.id)}">Xóa</button></td>
      </tr>`).join('')}</tbody></table>`;
  }

  $('item-cat').addEventListener('change', (e) => { state.itemCat = e.target.value; renderItems(); });
  $('item-q').addEventListener('input', (e) => { state.itemQ = e.target.value.trim(); renderItems(); });

  $('items-box').addEventListener('click', async (e) => {
    const t = e.target.closest('[data-toggle]');
    const ed = e.target.closest('[data-edit]');
    const del = e.target.closest('[data-del]');
    if (t) {
      // UPDATE còn hàng
      const item = state.items.find((x) => x.id === t.dataset.toggle);
      const next = !item.is_available;
      t.disabled = true;
      t.setAttribute('aria-checked', String(next));
      const { data, error } = await db.from('menu_items').update({ is_available: next }).eq('id', item.id).select('id');
      t.disabled = false;
      if (error || !data.length) { t.setAttribute('aria-checked', String(item.is_available)); return BT.toast(error ? BT.friendlyError(error) : 'Không có quyền sửa món.', 'error'); }
      item.is_available = next;
      BT.toast(`${item.name}: ${next ? 'đang bán' : 'tạm hết'}.`, 'ok');
    } else if (ed) {
      openItem(state.items.find((x) => x.id === ed.dataset.edit));
    } else if (del) {
      // DELETE món
      const item = state.items.find((x) => x.id === del.dataset.del);
      if (!(await confirmDelete(`Xóa ${item.name}?`, 'Món sẽ biến mất khỏi thực đơn và khỏi giỏ hàng của khách. Đơn cũ vẫn giữ nguyên.'))) return;
      const { data, error } = await db.from('menu_items').delete().eq('id', item.id).select('id');
      if (error || !data.length) return BT.toast(error ? BT.friendlyError(error) : 'Không có quyền xóa món.', 'error');
      state.items = state.items.filter((x) => x !== item);
      renderItems(); renderCats();
      BT.toast(`Đã xóa ${item.name}.`, 'ok');
    }
  });

  // ---------------- Khung trượt (drawer) ----------------
  let lastFocus = null;
  function openDrawer(el) {
    lastFocus = document.activeElement;
    $('scrim').hidden = false;
    el.hidden = false;
    setTimeout(() => el.querySelector('input:not([type=file]):not([readonly]), select').focus(), 50);
  }
  function closeDrawers() {
    ['item-drawer', 'cat-drawer'].forEach((id) => { $(id).hidden = true; });
    $('scrim').hidden = true;
    if (lastFocus) lastFocus.focus();
  }
  document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closeDrawers));
  $('scrim').addEventListener('click', closeDrawers);
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!$('item-drawer').hidden || !$('cat-drawer').hidden) closeDrawers();
  });
  // Giữ phím Tab trong khung đang mở
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const open = [$('item-drawer'), $('cat-drawer')].find((d) => !d.hidden);
    if (!open) return;
    const f = [...open.querySelectorAll('button, input:not(.visually-hidden), select, textarea, label[for="i-file"]')].filter((x) => !x.disabled && x.offsetParent !== null);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });

  function fieldErr(id, text) {
    const el = $(id);
    el.textContent = text || '';
    const f = el.closest('.field');
    if (f) f.classList.toggle('has-error', !!text);
  }

  // ---------------- Thêm / sửa món ----------------
  let pickedFile = null;
  function openItem(item) {
    state.editingItem = item || null;
    pickedFile = null;
    $('item-form').reset();
    ['ie-name', 'ie-id', 'ie-price', 'ie-file'].forEach((x) => fieldErr(x, ''));
    $('item-drawer-title').textContent = item ? `Sửa ${item.name}` : 'Thêm món';
    $('i-name').value = item ? item.name : '';
    $('i-id').value = item ? item.id : '';
    $('i-id').readOnly = !!item;
    $('i-cat').value = item ? item.category_id : (state.itemCat !== 'all' ? state.itemCat : (state.cats[0] || {}).id || '');
    $('i-price').value = item ? item.price : '';
    $('i-short').value = item ? item.short_desc : '';
    $('i-desc').value = item ? item.description : '';
    $('i-ing').value = item ? item.ingredients : '';
    $('i-sort').value = item ? item.sort_order : (state.items.filter((x) => x.category_id === $('i-cat').value).length + 1);
    $('i-avail').checked = item ? item.is_available : true;
    $('i-preview').src = BT.imageSrc(item);
    openDrawer($('item-drawer'));
  }
  $('add-item').addEventListener('click', () => {
    if (!state.cats.length) return BT.toast('Hãy tạo ít nhất một nhóm món trước.', 'error');
    openItem(null);
  });
  $('i-name').addEventListener('input', () => { if (!state.editingItem) $('i-id').value = BT.slug($('i-name').value); });
  $('i-file').addEventListener('change', (e) => {
    const f = e.target.files[0];
    fieldErr('ie-file', '');
    pickedFile = null;
    if (!f) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type)) return fieldErr('ie-file', 'Chỉ nhận ảnh JPG, PNG hoặc WebP.');
    if (f.size > 2 * 1024 * 1024) return fieldErr('ie-file', 'Ảnh lớn hơn 2 MB. Hãy chọn ảnh nhỏ hơn.');
    pickedFile = f;
    $('i-preview').src = URL.createObjectURL(f);
  });

  $('item-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const editing = state.editingItem;
    const rec = {
      name: $('i-name').value.trim(),
      category_id: $('i-cat').value,
      price: Math.round(Number($('i-price').value)),
      short_desc: $('i-short').value.trim(),
      description: $('i-desc').value.trim(),
      ingredients: $('i-ing').value.trim(),
      sort_order: Math.max(0, Math.round(Number($('i-sort').value) || 0)),
      is_available: $('i-avail').checked,
    };
    const id = editing ? editing.id : $('i-id').value.trim();
    let bad = false;
    fieldErr('ie-name', rec.name.length < 2 ? 'Tên món cần từ 2 ký tự.' : ''); bad = bad || rec.name.length < 2;
    const idBad = !/^[a-z0-9-]{2,60}$/.test(id);
    fieldErr('ie-id', idBad ? 'Mã chỉ gồm chữ thường không dấu, số và dấu gạch ngang (2–60 ký tự).' : ''); bad = bad || idBad;
    if (!editing && !idBad && state.items.some((x) => x.id === id)) { fieldErr('ie-id', 'Mã này đã có món khác dùng. Đổi tên mã.'); bad = true; }
    const priceBad = !(rec.price > 0 && rec.price <= 10000000);
    fieldErr('ie-price', priceBad ? 'Nhập giá lớn hơn 0.' : ''); bad = bad || priceBad;
    if (bad) return;

    const btn = $('item-save');
    btn.classList.add('is-loading');
    try {
      if (pickedFile) {
        const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[pickedFile.type];
        const path = `${id}-${Date.now()}.${ext}`;
        const up = await db.storage.from('menu-images').upload(path, pickedFile, { contentType: pickedFile.type, upsert: false });
        if (up.error) throw up.error;
        rec.image = db.storage.from('menu-images').getPublicUrl(path).data.publicUrl;
      } else if (!editing) {
        rec.image = '';
      }
      let res;
      if (editing) res = await db.from('menu_items').update(rec).eq('id', id).select();
      else res = await db.from('menu_items').insert(Object.assign({ id }, rec)).select();
      if (res.error) {
        if (res.error.code === '23505') { fieldErr('ie-id', 'Mã này đã có món khác dùng.'); return; }
        throw res.error;
      }
      if (!res.data || !res.data.length) throw new Error('permission denied');
      const saved = res.data[0];
      if (editing) Object.assign(editing, saved); else state.items.push(saved);
      closeDrawers();
      renderItems(); renderCats();
      BT.toast(`Đã lưu ${saved.name}.`, 'ok');
    } catch (err) {
      BT.toast(BT.friendlyError(err), 'error');
    } finally {
      btn.classList.remove('is-loading');
    }
  });

  // ---------------- Nhóm món ----------------
  function renderCats() {
    const box = $('cats-box');
    if (!state.cats.length) { box.innerHTML = '<div class="empty-admin"><p>Chưa có nhóm nào. Bấm "Thêm nhóm" để tạo.</p></div>'; return; }
    box.innerHTML = `<table class="table">
      <thead><tr><th scope="col">Nhóm</th><th scope="col">Giờ phục vụ</th><th scope="col" class="num">Số món</th><th scope="col" class="num">Thứ tự</th><th scope="col"><span class="visually-hidden">Thao tác</span></th></tr></thead>
      <tbody>${state.cats.map((c) => {
        const n = state.items.filter((x) => x.category_id === c.id).length;
        return `<tr>
          <td class="cell-name"><strong>${BT.esc(c.name)}</strong><small>${BT.esc(c.id)}</small></td>
          <td>${BT.hmShort(c.serve_from)} – ${BT.hmShort(c.serve_to)}</td>
          <td class="num">${n}</td>
          <td class="num">${c.sort_order}</td>
          <td class="actions"><button type="button" class="btn btn--ghost btn--sm" data-cedit="${BT.esc(c.id)}">Sửa</button><button type="button" class="btn btn--ghost btn--sm" data-cdel="${BT.esc(c.id)}" ${n ? `disabled title="Còn ${n} món trong nhóm, chuyển hoặc xóa món trước"` : ''}>Xóa</button></td>
        </tr>`;
      }).join('')}</tbody></table>
      <p class="small muted" style="margin-top:12px">Chỉ xóa được nhóm không còn món.</p>`;
  }

  function openCat(cat) {
    state.editingCat = cat || null;
    $('cat-form').reset();
    ['ce-name', 'ce-id', 'ce-time'].forEach((x) => fieldErr(x, ''));
    $('cat-drawer-title').textContent = cat ? `Sửa ${cat.name}` : 'Thêm nhóm';
    $('c-name').value = cat ? cat.name : '';
    $('c-id').value = cat ? cat.id : '';
    $('c-id').readOnly = !!cat;
    $('c-from').value = cat ? BT.hm(cat.serve_from) : '06:00';
    $('c-to').value = cat ? BT.hm(cat.serve_to) : '22:00';
    $('c-sort').value = cat ? cat.sort_order : state.cats.length + 1;
    openDrawer($('cat-drawer'));
  }
  $('add-cat').addEventListener('click', () => openCat(null));
  $('c-name').addEventListener('input', () => { if (!state.editingCat) $('c-id').value = BT.slug($('c-name').value).slice(0, 40); });

  $('cats-box').addEventListener('click', async (e) => {
    const ed = e.target.closest('[data-cedit]');
    const del = e.target.closest('[data-cdel]');
    if (ed) openCat(state.cats.find((c) => c.id === ed.dataset.cedit));
    if (del && !del.disabled) {
      // DELETE nhóm
      const cat = state.cats.find((c) => c.id === del.dataset.cdel);
      if (!(await confirmDelete(`Xóa nhóm ${cat.name}?`, 'Nhóm sẽ biến mất khỏi thực đơn.'))) return;
      const { data, error } = await db.from('categories').delete().eq('id', cat.id).select('id');
      if (error) return BT.toast(error.code === '23503' ? 'Nhóm vẫn còn món, không xóa được.' : BT.friendlyError(error), 'error');
      if (!data.length) return BT.toast('Không có quyền xóa nhóm.', 'error');
      state.cats = state.cats.filter((c) => c !== cat);
      renderCats();
      BT.toast(`Đã xóa nhóm ${cat.name}.`, 'ok');
    }
  });

  $('cat-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const editing = state.editingCat;
    const rec = {
      name: $('c-name').value.trim(),
      serve_from: $('c-from').value,
      serve_to: $('c-to').value,
      sort_order: Math.max(0, Math.round(Number($('c-sort').value) || 0)),
    };
    const id = editing ? editing.id : $('c-id').value.trim();
    let bad = false;
    fieldErr('ce-name', rec.name.length < 2 ? 'Tên nhóm cần từ 2 ký tự.' : ''); bad = bad || rec.name.length < 2;
    const idBad = !/^[a-z0-9-]{2,40}$/.test(id);
    fieldErr('ce-id', idBad ? 'Mã chỉ gồm chữ thường không dấu, số và dấu gạch ngang.' : ''); bad = bad || idBad;
    if (!editing && !idBad && state.cats.some((c) => c.id === id)) { fieldErr('ce-id', 'Mã này đã có nhóm khác dùng.'); bad = true; }
    const timeBad = !rec.serve_from || !rec.serve_to || BT.toMin(rec.serve_from) >= BT.toMin(rec.serve_to);
    $('ce-time').textContent = timeBad ? 'Giờ bắt đầu phải sớm hơn giờ kết thúc.' : '';
    bad = bad || timeBad;
    if (bad) return;
    const btn = $('cat-save');
    btn.classList.add('is-loading');
    try {
      const res = editing
        ? await db.from('categories').update(rec).eq('id', id).select()
        : await db.from('categories').insert(Object.assign({ id }, rec)).select();
      if (res.error) throw res.error;
      if (!res.data || !res.data.length) throw new Error('permission denied');
      const saved = res.data[0];
      if (editing) Object.assign(editing, saved); else state.cats.push(saved);
      state.cats.sort((a, b) => a.sort_order - b.sort_order);
      closeDrawers();
      renderCats();
      $('i-cat').innerHTML = state.cats.map((x) => `<option value="${BT.esc(x.id)}">${BT.esc(x.name)}</option>`).join('');
      BT.toast(`Đã lưu nhóm ${saved.name}.`, 'ok');
    } catch (err) {
      BT.toast(BT.friendlyError(err), 'error');
    } finally {
      btn.classList.remove('is-loading');
    }
  });

  // ---------------- Khởi động ----------------
  (async function init() {
    if (!db) return showLogin('Website chưa được nối với Supabase. Mở js/config.js và dán Project URL + Publishable key.', 'error');
    const { data } = await db.auth.getSession();
    const user = data && data.session && data.session.user;
    if (user && roleOf(user)) showApp(user);
    else {
      if (user) await db.auth.signOut();
      showLogin();
    }
    db.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT' && !$('app').hidden) showLogin('Phiên đăng nhập đã hết. Đăng nhập lại nhé.');
    });
  })();
})();
