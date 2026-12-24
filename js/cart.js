// =====================================================================
//  Giỏ hàng: đổi số lượng (UPDATE), xóa (DELETE), gọi món tại bàn hoặc
//  mang đi (RPC place_order), trả tiền mặt hoặc quét mã QR (mô phỏng)
//  (RPC customer_mark_paid), xem trạng thái đơn của mình (realtime).
// =====================================================================
(function () {
  'use strict';
  const cartEl = document.getElementById('cart');
  const checkout = document.getElementById('checkout');
  const form = document.getElementById('order-form');
  const timeInput = document.getElementById('f-time');
  const hint = document.getElementById('window-hint');
  const ordersWrap = document.getElementById('my-orders');
  const ordersEl = document.getElementById('orders');
  const dialog = document.getElementById('confirm');
  const payDialog = document.getElementById('pay-dialog');
  const payBody = document.getElementById('pay-body');
  const tableGrid = document.getElementById('table-grid');
  const guestsOut = document.getElementById('f-guests');
  const OPEN = 360, CLOSE = 1320;
  let rows = [];
  let win = null;
  let tables = [];

  // ---------------- Chọn bàn (sơ đồ bàn trống / có khách) ----------------
  const myTable = BT.table();
  if (myTable) {
    const badge = document.getElementById('table-badge');
    badge.hidden = false;
    badge.textContent = `Bạn đang ngồi bàn ${myTable}`;
  }
  const picked = () => (form.querySelector('input[name="table"]:checked') || {}).value || '';
  const orderType = () => (picked() === 'mang_di' ? 'mang_di' : 'tai_ban');

  function renderTables() {
    const cur = picked() || (myTable ? String(myTable) : '');
    const zones = [];
    tables.forEach((t) => { let z = zones.find((x) => x.name === t.zone); if (!z) zones.push(z = { name: t.zone, list: [] }); z.list.push(t); });
    tableGrid.innerHTML = zones.map((z) => `<p class="table-zone">${BT.esc(z.name)}</p>
      <div class="zone-row">${z.list.map((t) => {
        const busy = t.status === 'co_khach';
        return `<label class="tbl${busy ? ' is-busy' : ''}">
          <input type="radio" name="table" value="${t.id}"${String(t.id) === cur ? ' checked' : ''}>
          <b>${t.id}</b><small>${busy ? 'Có khách' : t.seats + ' ghế'}</small>
          <span class="visually-hidden">, ${busy ? 'đang có khách' : 'trống'}</span>
        </label>`;
      }).join('')}</div>`).join('') + `<p class="table-zone">Không ngồi lại</p>
      <div class="zone-row"><label class="tbl tbl--go">
        <input type="radio" name="table" value="mang_di"${cur === 'mang_di' ? ' checked' : ''}>
        <b style="font-size:1rem">Mang đi</b><small>Hẹn giờ ghé lấy</small>
      </label></div>`;
    applyType();
  }
  async function loadTables() {
    const { data, error } = await BT.db.from('cafe_tables').select('id, zone, seats, status').order('id');
    if (error) { BT.errorBox(tableGrid, error, loadTables); return; }
    tables = data || [];
    renderTables();
  }
  function watchTables() {
    BT.db.channel('ban-khach').on('postgres_changes', { event: '*', schema: 'public', table: 'cafe_tables' }, (p) => {
      const row = p.new && p.new.id ? p.new : null;
      if (row) {
        const i = tables.findIndex((t) => t.id === row.id);
        if (i >= 0) Object.assign(tables[i], row); else tables.push(row);
      } else if (p.old && p.old.id) tables = tables.filter((t) => t.id !== p.old.id);
      tables.sort((x, y) => x.id - y.id);
      renderTables();
    }).subscribe();
  }

  function applyType() {
    const p = picked();
    document.getElementById('row-guests').hidden = !(p && p !== 'mang_di');
    document.getElementById('row-time').hidden = p !== 'mang_di';
    updateWindow();
  }
  form.addEventListener('change', (e) => {
    if (e.target.name !== 'table') return;
    if (e.target.value !== 'mang_di') BT.table(Number(e.target.value));
    setErr('table', '');
    applyType();
  });
  form.addEventListener('click', (e) => {
    const g = e.target.closest('[data-guests]');
    if (!g) return;
    guestsOut.value = String(Math.min(20, Math.max(1, Number(guestsOut.value) + Number(g.dataset.guests))));
  });

  // ---------------- Hộp xác nhận ----------------
  function confirmRemove(name) {
    document.getElementById('confirm-text').textContent = `${name} sẽ được bỏ khỏi giỏ hàng.`;
    return new Promise((resolve) => {
      if (typeof dialog.showModal !== 'function') return resolve(window.confirm(`Xóa ${name} khỏi giỏ?`));
      const done = (ok) => { dialog.close(); dialog.removeEventListener('click', onClick); dialog.removeEventListener('cancel', onCancel); resolve(ok); };
      const onClick = (e) => { const b = e.target.closest('button'); if (b) done(b.value === 'ok'); else if (e.target === dialog) done(false); };
      const onCancel = (e) => { e.preventDefault(); done(false); };
      dialog.addEventListener('click', onClick);
      dialog.addEventListener('cancel', onCancel);
      dialog.showModal();
    });
  }

  // ---------------- Khung giờ ghé lấy hợp lệ ----------------
  function computeWindow() {
    let from = OPEN, to = CLOSE;
    const groups = {};
    rows.forEach((r) => {
      const c = r.menu_items.categories;
      if (!c) return;
      groups[c.name] = [c.serve_from, c.serve_to];
      from = Math.max(from, BT.toMin(c.serve_from));
      to = Math.min(to, BT.toMin(c.serve_to));
    });
    return { from, to, ok: from <= to, groups };
  }

  function suggestTime(w) {
    const now = BT.nowMin();
    let t = Math.ceil((now + 15) / 5) * 5;
    if (t < w.from || t > w.to) t = w.from;
    return BT.fromMin(t);
  }

  function updateWindow() {
    win = computeWindow();
    if (!rows.length) return;
    if (orderType() === 'tai_ban') {
      // Gọi tại bàn: món phải đang được phục vụ ngay lúc này
      const now = BT.nowMin();
      const off = rows.filter((r) => { const c = r.menu_items.categories; return c && (now < BT.toMin(c.serve_from) || now > BT.toMin(c.serve_to)); });
      if (off.length) {
        hint.textContent = `Lúc này quán chưa phục vụ: ${off.map((r) => `${r.menu_items.name} (${BT.hmShort(r.menu_items.categories.serve_from)} – ${BT.hmShort(r.menu_items.categories.serve_to)})`).join(', ')}. Hãy bỏ món đó hoặc chọn mang đi và hẹn giờ.`;
        hint.classList.add('is-bad');
      } else { hint.textContent = ''; hint.classList.remove('is-bad'); }
      return;
    }
    if (!win.ok) {
      const list = Object.entries(win.groups).map(([n, [a, b]]) => `${n} (${BT.hmShort(a)} – ${BT.hmShort(b)})`).join(', ');
      hint.textContent = `Các món trong giỏ không có chung khung giờ: ${list}. Hãy tách thành hai đơn.`;
      hint.classList.add('is-bad');
      timeInput.disabled = true;
    } else {
      hint.textContent = `Chọn giờ từ ${BT.hmShort(BT.fromMin(win.from))} đến ${BT.hmShort(BT.fromMin(win.to))}, theo giờ phục vụ của các món trong giỏ.`;
      hint.classList.remove('is-bad');
      timeInput.disabled = false;
      timeInput.min = BT.fromMin(win.from);
      timeInput.max = BT.fromMin(win.to);
      const v = timeInput.value && BT.toMin(timeInput.value);
      if (!timeInput.value || v < win.from || v > win.to) timeInput.value = suggestTime(win);
    }
  }

  // ---------------- Hiển thị giỏ ----------------
  function renderCart() {
    if (!rows.length) {
      cartEl.innerHTML = `<div class="empty">
        <img src="assets/logo-mark.svg" alt="" width="88" height="106">
        <p style="margin-inline:auto">Giỏ đang trống. Chọn vài món trong thực đơn nhé.</p>
        <a class="btn" href="index.html#thuc-don">Xem thực đơn</a>
      </div>`;
      checkout.hidden = true;
      return;
    }
    const total = rows.reduce((s, r) => s + r.quantity * r.menu_items.price, 0);
    cartEl.innerHTML = `<ul class="cart-list">${rows.map((r) => {
      const m = r.menu_items;
      const c = m.categories;
      const out = !m.is_available;
      return `<li class="cart-item" data-id="${r.id}">
        <span class="arch"><img src="${BT.esc(BT.imageSrc(m))}" alt="" width="56" height="70"></span>
        <div>
          <h3><a href="detail.html?id=${encodeURIComponent(m.id)}">${BT.esc(m.name)}</a></h3>
          <p class="unit">${BT.price(m.price)} một phần${c && (c.serve_from.slice(0, 5) !== '06:00' || c.serve_to.slice(0, 5) !== '22:00') ? ` · phục vụ ${BT.hmShort(c.serve_from)} – ${BT.hmShort(c.serve_to)}` : ''}</p>
          ${out ? '<span class="badge-out">Vừa hết hàng, hãy xóa món này</span>' : ''}
        </div>
        <span class="line-total">${BT.price(r.quantity * m.price)}</span>
        <div class="controls">
          <div class="qty" role="group" aria-label="Số lượng ${BT.esc(m.name)}">
            <button type="button" data-act="dec" aria-label="Bớt một ${BT.esc(m.name)}">–</button>
            <output aria-live="polite">${r.quantity}</output>
            <button type="button" data-act="inc" aria-label="Thêm một ${BT.esc(m.name)}" ${r.quantity >= BT.MAX_QTY ? 'disabled' : ''}>+</button>
          </div>
          <button type="button" class="link-btn" data-act="del">Xóa</button>
        </div>
      </li>`;
    }).join('')}</ul>
    <div class="cart-total"><span>Tổng cộng</span><strong>${BT.price(total)}</strong></div>`;
    checkout.hidden = false;
    updateWindow();
  }

  async function loadCart() {
    try {
      await BT.ready();
      const { data, error } = await BT.db.from('cart_items')
        .select('id, quantity, item_id, created_at, menu_items(id, name, price, image, is_available, category_id, categories(name, serve_from, serve_to))')
        .order('created_at');
      if (error) throw error;
      rows = data.filter((r) => r.menu_items);
      renderCart();
    } catch (err) {
      BT.errorBox(cartEl, err, loadCart);
    }
  }

  // UPDATE số lượng
  async function setQty(row, qty) {
    const prev = row.quantity;
    row.quantity = qty;
    renderCart();
    const { error } = await BT.db.from('cart_items').update({ quantity: qty }).eq('id', row.id);
    if (error) { row.quantity = prev; renderCart(); BT.toast(BT.friendlyError(error), 'error'); }
    BT.refreshCartBadge();
  }

  // DELETE món
  async function removeRow(row, li) {
    li.classList.add('is-leaving');
    const { error } = await BT.db.from('cart_items').delete().eq('id', row.id);
    if (error) { li.classList.remove('is-leaving'); BT.toast(BT.friendlyError(error), 'error'); return; }
    await new Promise((r) => setTimeout(r, 250));
    rows = rows.filter((r) => r !== row);
    renderCart();
    BT.refreshCartBadge();
    BT.toast(`Đã xóa ${row.menu_items.name} khỏi giỏ.`);
  }

  cartEl.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const li = b.closest('.cart-item');
    const row = rows.find((r) => String(r.id) === li.dataset.id);
    if (!row) return;
    const act = b.dataset.act;
    if (act === 'inc' && row.quantity < BT.MAX_QTY) setQty(row, row.quantity + 1);
    else if (act === 'dec' && row.quantity > 1) setQty(row, row.quantity - 1);
    else if (act === 'dec' || act === 'del') {
      if (await confirmRemove(row.menu_items.name)) removeRow(row, li);
    }
  });

  // ---------------- Đặt hàng ----------------
  function setErr(id, msg) {
    const el = document.getElementById('e-' + id);
    el.textContent = msg || '';
    el.closest('.field, .table-pick').classList.toggle('has-error', !!msg);
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const type = orderType();
    const atTable = type === 'tai_ban';
    const choice = picked();
    const table = atTable ? Number(choice) || null : null;
    const guests = Number(guestsOut.value) || 1;
    const name = form.elements.name.value.trim();
    const phone = form.elements.phone.value.replace(/[\s.\-]/g, '');
    const pickup = form.elements.pickup.value;
    const pay = form.elements.pay.value;
    const note = form.elements.note.value.trim();
    let bad = false;
    setErr('table', !choice ? 'Chọn bàn bạn đang ngồi, hoặc chọn Mang đi.' : ''); bad = bad || !choice;
    setErr('name', name.length < 2 ? 'Nhập tên từ 2 ký tự.' : ''); bad = bad || name.length < 2;
    const phoneBad = !/^0\d{9}$/.test(phone);
    setErr('phone', phoneBad ? 'Số điện thoại cần đủ 10 số và bắt đầu bằng 0.' : ''); bad = bad || phoneBad;
    let timeMsg = '';
    if (choice === 'mang_di') {
      if (!win || !win.ok) timeMsg = 'Giỏ có món không cùng khung giờ phục vụ.';
      else if (!pickup) timeMsg = 'Chọn giờ ghé lấy.';
      else if (BT.toMin(pickup) < win.from || BT.toMin(pickup) > win.to) timeMsg = `Chọn giờ từ ${BT.hmShort(BT.fromMin(win.from))} đến ${BT.hmShort(BT.fromMin(win.to))}.`;
    }
    setErr('time', timeMsg); bad = bad || !!timeMsg;
    if (bad) { (form.querySelector('.has-error input') || form.querySelector('.has-error'))?.focus?.(); form.querySelector('.has-error')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }

    const btn = document.getElementById('submit');
    btn.classList.add('is-loading');
    try {
      const { data: orderId, error } = await BT.db.rpc('place_order', {
        p_customer_name: name, p_phone: phone, p_order_type: type, p_table_no: atTable ? table : null,
        p_pickup_time: atTable ? null : pickup, p_payment: pay, p_note: note, p_guests: atTable ? guests : null,
      });
      if (error) throw error;
      localStorage.setItem('bt-last-name', name);
      if (phone) localStorage.setItem('bt-last-phone', phone);
      const total = rows.reduce((t, r) => t + r.quantity * r.menu_items.price, 0);
      const order = { id: orderId, total, order_type: type, table_no: atTable ? table : null, pickup_time: pickup, payment_method: pay, payment_status: 'chua_tra', status: 'moi' };
      rows = [];
      const where = atTable ? `Món sẽ được mang ra <strong>bàn ${table}</strong>.` : `Quán chuẩn bị xong lúc <strong>${BT.esc(BT.hmShort(pickup))}</strong>.`;
      cartEl.innerHTML = `<div class="success" role="status">
        <p>Quầy đã nhận đơn</p>
        <p class="code">${BT.orderCode(orderId)}</p>
        <p style="margin-inline:auto">${where} ${pay === 'qr' ? 'Quét mã QR để thanh toán.' : 'Thanh toán tiền mặt khi nhận món.'}</p>
        <div class="success-actions">
          ${pay === 'qr' ? `<button type="button" class="btn btn--sun" data-pay="${orderId}">Mở mã QR thanh toán</button>` : ''}
          <a class="btn btn--ghost" href="index.html#thuc-don">Gọi thêm món</a>
        </div>
      </div>`;
      checkout.hidden = true;
      form.elements.note.value = '';
      BT.refreshCartBadge();
      BT.toast(`Đã gửi đơn ${BT.orderCode(orderId)} tới quầy.`, 'ok');
      await loadOrders();
      if (pay === 'qr') openPay(orders.find((o) => o.id === orderId) || order);
      else cartEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (err) {
      BT.toast(BT.friendlyError(err), 'error');
      // Giỏ có thể đã thay đổi (món hết hàng): tải lại để thấy trạng thái mới
      loadCart();
    } finally {
      btn.classList.remove('is-loading');
    }
  });

  // ---------------- Thanh toán bằng mã QR (mô phỏng) ----------------
  let payingId = null;
  // Tóm tắt đơn cho khách xem lại trước khi trả tiền
  function summaryHTML(o) {
    const items = o.items || [];
    return `<div class="pay-summary">
      <ul>${items.map((i) => `<li><span><b>${i.quantity}×</b> ${BT.esc(i.name)}</span><span>${BT.price(i.price * i.quantity)}</span></li>`).join('')}</ul>
      ${o.note ? `<p class="pay-sum-note"><b>Ghi chú:</b> ${BT.esc(o.note)}</p>` : ''}
      <p class="pay-total"><span>Tổng cộng</span><strong>${BT.price(o.total)}</strong></p>
    </div>`;
  }
  function payHTML(o) {
    const st = o.payment_status || 'chua_tra';
    if (st === 'da_tra') {
      return `<div class="pay-done">
        <svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24" fill="none" stroke="currentColor" stroke-width="3"/><path d="M15 27l7 7 15-16" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <h2 id="pay-title">Quầy đã nhận tiền</h2>
        <p>Đơn ${BT.orderCode(o.id)} · ${BT.esc(BT.where(o))}. Cảm ơn bạn!</p>
        ${summaryHTML(o)}
        <button type="button" class="btn" value="close">Xong</button></div>`;
    }
    return `<h2 id="pay-title">Thanh toán</h2>
      <p class="pay-sub">Đơn <strong>${BT.orderCode(o.id)}</strong> · ${BT.esc(BT.where(o))}${o.customer_name ? ` · ${BT.esc(o.customer_name)}` : ''}</p>
      ${summaryHTML(o)}
      <div class="pay-qr">${BT.qrSvg(BT.payPayload(o))}<span class="pay-scan" aria-hidden="true"></span></div>
      <p class="pay-note">Mở app ngân hàng hoặc ví điện tử, quét mã và chuyển đúng <strong>${BT.price(o.total)}</strong>, nội dung <strong>${BT.orderCode(o.id)}</strong>.</p>
      ${st === 'cho_xac_nhan'
        ? '<p class="pay-wait" role="status"><span class="ripple" aria-hidden="true"><i></i><i></i><i></i></span>Đang chờ quầy xác nhận đã nhận tiền…</p>'
        : `<button type="button" class="btn btn--sun" style="width:100%" data-paid="${o.id}">Tôi đã thanh toán</button>`}
      <button type="button" class="btn btn--ghost" style="width:100%;margin-top:8px" value="close">Để sau</button>`;
  }
  function openPay(o) {
    payingId = o.id;
    payBody.innerHTML = payHTML(o);
    if (!payDialog.open) { if (payDialog.showModal) payDialog.showModal(); else payDialog.setAttribute('open', ''); }
  }
  function refreshPay(o) { if (payDialog.open && payingId === o.id) payBody.innerHTML = payHTML(o); }
  payDialog.addEventListener('click', async (e) => {
    if (e.target === payDialog || e.target.closest('[value="close"]')) { payDialog.close(); return; }
    const b = e.target.closest('[data-paid]');
    if (!b) return;
    b.classList.add('is-loading');
    const id = Number(b.dataset.paid);
    const { error } = await BT.db.rpc('customer_mark_paid', { p_order_id: id });
    b.classList.remove('is-loading');
    if (error) { BT.toast(BT.friendlyError(error), 'error'); return; }
    const o = orders.find((x) => x.id === id);
    if (o) { o.payment_status = 'cho_xac_nhan'; refreshPay(o); renderOrders(orders); }
    BT.toast('Đã báo quầy. Nhân viên sẽ xác nhận trong giây lát.', 'ok');
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-pay]');
    if (!b) return;
    const o = orders.find((x) => x.id === Number(b.dataset.pay));
    if (o) openPay(o);
  });

  // ---------------- Đơn của bạn ----------------
  function renderOrders(list) {
    if (!list.length) { ordersWrap.hidden = true; return; }
    ordersWrap.hidden = false;
    ordersEl.innerHTML = list.map((o) => `<li class="order-row" data-order="${o.id}">
      <span class="code">${BT.orderCode(o.id)}</span>
      <span class="time">${BT.esc(BT.where(o))}</span>
      <span class="money">${BT.price(o.total)}</span>
      ${BT.statusChip(o.status)}
      <p class="items">${(o.items || []).map((i) => `${i.quantity}× ${BT.esc(i.name)}`).join(', ')}</p>
      <p class="pay-line">${BT.payChip(o)}${o.payment_method === 'qr' && o.payment_status === 'chua_tra' && o.status !== 'da_huy' ? ` <button type="button" class="link-btn" data-pay="${o.id}">Mở mã QR</button>` : ''}</p>
    </li>`).join('');
    BT_FX.observe(ordersWrap);
  }

  let orders = [];
  async function loadOrders() {
    try {
      const user = await BT.ready();
      const { data, error } = await BT.db.from('orders')
        .select('id, customer_name, note, pickup_time, order_type, table_no, payment_method, payment_status, total, status, items, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false }).limit(10);
      if (error) throw error;
      orders = data;
      renderOrders(orders);
    } catch (err) { /* phần giỏ đã báo lỗi kết nối */ }
  }

  async function subscribe() {
    try {
      const user = await BT.ready();
      BT.db.channel('don-cua-toi')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'orders', filter: `user_id=eq.${user.id}` }, (payload) => {
          const o = payload.new;
          if (!o || !o.id) return;
          const i = orders.findIndex((x) => x.id === o.id);
          if (i >= 0) {
            const changed = orders[i].status !== o.status;
            const paid = orders[i].payment_status !== 'da_tra' && o.payment_status === 'da_tra';
            orders[i] = Object.assign(orders[i], o);
            if (changed) BT.toast(`Đơn ${BT.orderCode(o.id)}: ${BT.STATUS[o.status]}.`, 'ok');
            if (paid) BT.toast(`Đơn ${BT.orderCode(o.id)}: quầy đã nhận tiền.`, 'ok');
            refreshPay(orders[i]);
          } else { orders.unshift(o); }
          renderOrders(orders.slice(0, 10));
        })
        .subscribe();
    } catch (err) { /* không có realtime thì vẫn xem được khi tải lại trang */ }
  }

  // Điền sẵn tên và số điện thoại lần trước (chỉ lưu trên máy này)
  form.elements.name.value = localStorage.getItem('bt-last-name') || '';
  form.elements.phone.value = localStorage.getItem('bt-last-phone') || '';

  loadCart();
  loadOrders();
  subscribe();
  BT.ready().then(() => { loadTables(); watchTables(); }).catch(() => loadTables());
})();
