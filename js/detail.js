// =====================================================================
//  Chi tiết món: detail.html?id=<mã món>
// =====================================================================
(function () {
  'use strict';
  const box = document.getElementById('detail');
  const crumbs = document.getElementById('crumbs');
  const id = new URLSearchParams(location.search).get('id') || '';

  function notFound() {
    document.title = 'Không tìm thấy món – Bến Tư';
    box.innerHTML = `<div class="empty">
      <img src="assets/logo-mark.svg" alt="" width="88" height="106">
      <h1>Không tìm thấy món này</h1>
      <p style="margin-inline:auto">Có thể món đã đổi tên hoặc không còn bán. Xem các món đang có trong thực đơn nhé.</p>
      <a class="btn" href="index.html#thuc-don">Xem thực đơn</a>
    </div>`;
  }

  function render(item, cat, menu) {
    document.title = `${item.name} – Bến Tư`;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', `${item.name}: ${item.short_desc}. ${BT.price(item.price)} tại Bến Tư, Quận 4.`);
    crumbs.innerHTML = `<li><a href="index.html#thuc-don">Thực đơn</a></li>${cat ? `<li>${BT.esc(cat.name)}</li>` : ''}<li aria-current="page">${BT.esc(item.name)}</li>`;
    const out = !item.is_available;
    const now = BT.nowMin();
    const serving = cat && now >= BT.toMin(cat.serve_from) && now <= BT.toMin(cat.serve_to);

    box.innerHTML = `<article class="detail">
      <div class="detail-img" data-tilt>
        <span class="arch tilt"><img src="${BT.esc(BT.imageSrc(item))}" alt="Hình minh họa ${BT.esc(item.name)}" width="420" height="525"></span>
      </div>
      <div>
        <h1>${BT.esc(item.name)}</h1>
        <p class="detail-price">${BT.price(item.price)}</p>
        <div class="detail-meta">
          ${cat ? `<span class="serve-time${serving ? ' is-now' : ''}">${serving ? 'Đang phục vụ, ' : 'Phục vụ '}${BT.hmShort(cat.serve_from)} – ${BT.hmShort(cat.serve_to)}</span>` : ''}
          ${out ? '<span class="badge-out">Tạm hết</span>' : ''}
        </div>
        <p class="lede">${BT.esc(item.description || item.short_desc)}</p>
        <dl>
          <dt>Thành phần</dt><dd>${BT.esc(item.ingredients || 'Đang cập nhật')}</dd>
          ${cat && !serving ? `<dt>Đặt trước</dt><dd>Món này phục vụ ${BT.hmShort(cat.serve_from)} – ${BT.hmShort(cat.serve_to)}. Bạn vẫn đặt trước được, chỉ cần chọn giờ ghé lấy trong khung đó.</dd>` : ''}
        </dl>
        ${out ? '<p class="notice">Món đang tạm hết. Quay lại sau hoặc chọn món khác nhé.</p>' : `
        <div class="buy-row">
          <div class="qty" role="group" aria-label="Số lượng">
            <button type="button" data-step="-1" aria-label="Bớt một">–</button>
            <output id="qty" aria-live="polite">1</output>
            <button type="button" data-step="1" aria-label="Thêm một">+</button>
          </div>
          <button type="button" class="btn" id="add">Thêm vào giỏ</button>
          <a class="btn btn--ghost" href="cart.html">Xem giỏ hàng</a>
        </div>`}
      </div>
    </article>`;

    BT_FX.tilt(box, 10);

    if (!out) {
      let qty = 1;
      const qtyEl = document.getElementById('qty');
      const minus = box.querySelector('[data-step="-1"]');
      const plus = box.querySelector('[data-step="1"]');
      const sync = () => { qtyEl.textContent = qty; minus.disabled = qty <= 1; plus.disabled = qty >= BT.MAX_QTY; };
      sync();
      box.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => {
        qty = Math.max(1, Math.min(BT.MAX_QTY, qty + Number(b.dataset.step)));
        sync();
      }));
      const add = document.getElementById('add');
      add.addEventListener('click', async () => {
        add.classList.add('is-loading');
        try {
          const r = await BT.addToCart(item.id, qty);
          BT_FX.flyToCart(box.querySelector('.arch'));
          BT.toast(r.capped ? `${item.name}: tối đa ${BT.MAX_QTY} phần mỗi món.` : `Đã thêm ${qty} ${item.name} vào giỏ (đang có ${r.quantity}).`, r.capped ? '' : 'ok');
          qty = 1; sync();
        } catch (err) {
          BT.toast(BT.friendlyError(err), 'error');
        } finally {
          add.classList.remove('is-loading');
        }
      });
    }

    // Gợi ý: món cùng nhóm, thêm đồ uống nếu đang xem đồ ăn
    const drinkCats = ['ca-phe', 'tra-nuoc'];
    const same = menu.items.filter((x) => x.category_id === item.category_id && x.id !== item.id && x.is_available);
    const drinks = drinkCats.includes(item.category_id) ? [] : menu.items.filter((x) => drinkCats.includes(x.category_id) && x.is_available);
    const picks = [...same.slice(0, 2), ...drinks.slice(0, 1), ...same.slice(2)].slice(0, 3);
    if (picks.length) {
      document.getElementById('related').innerHTML = picks.map((x) => `<li><a href="detail.html?id=${encodeURIComponent(x.id)}">
        <span class="arch"><img src="${BT.esc(BT.imageSrc(x))}" alt="" width="64" height="80" loading="lazy"></span>
        <span><strong>${BT.esc(x.name)}</strong><span>${BT.price(x.price)}</span></span></a></li>`).join('');
      document.getElementById('related-wrap').hidden = false;
      BT_FX.observe();
    }
  }

  async function load() {
    if (!/^[a-z0-9-]{2,60}$/.test(id)) return notFound();
    try {
      const menu = await BT.fetchMenu();
      const item = menu.items.find((x) => x.id === id);
      if (!item) return notFound();
      render(item, menu.categoryById[item.category_id], menu);
    } catch (err) {
      BT.errorBox(box, err, load);
    }
  }
  load();
})();
