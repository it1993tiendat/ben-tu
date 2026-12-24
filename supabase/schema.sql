-- =====================================================================
--  BẾN TƯ – cà phê ven sông Quận 4
--  Tạo toàn bộ database: bảng, hàm, bảo mật (RLS), kho ảnh, realtime,
--  dữ liệu mẫu.
--
--  Cách chạy: Supabase Dashboard → SQL Editor → New query → dán toàn bộ
--  file này → bấm Run. Chạy lại nhiều lần cũng không sao (dữ liệu mẫu
--  chỉ thêm nếu chưa có). Lỡ xóa hết dữ liệu: Quản trị bấm "Khôi phục dữ liệu
--  mẫu" ở trang quầy, hoặc chạy: select public.seed_default_data(true);
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. BẢNG
-- ---------------------------------------------------------------------

-- Nhóm món (có giờ phục vụ)
create table if not exists public.categories (
  id          text primary key check (id ~ '^[a-z0-9-]{2,40}$'),
  name        text not null check (char_length(name) between 2 and 60),
  serve_from  time not null default '06:00',
  serve_to    time not null default '22:00',
  sort_order  integer not null default 0,
  check (serve_from < serve_to)
);

-- Món
create table if not exists public.menu_items (
  id           text primary key check (id ~ '^[a-z0-9-]{2,60}$'),
  category_id  text not null references public.categories(id) on update cascade on delete restrict,
  name         text not null check (char_length(name) between 2 and 80),
  price        integer not null check (price > 0 and price <= 10000000),
  short_desc   text not null default '',
  description  text not null default '',
  ingredients  text not null default '',
  image        text not null default '',
  is_available boolean not null default true,
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- Giỏ hàng: mỗi dòng là 1 món của 1 khách
create table if not exists public.cart_items (
  id          bigint generated always as identity primary key,
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  item_id     text not null references public.menu_items(id) on update cascade on delete cascade,
  quantity    integer not null check (quantity between 1 and 20),
  created_at  timestamptz not null default now(),
  unique (user_id, item_id)
);

-- Đơn hàng
create table if not exists public.orders (
  id             bigint generated always as identity primary key,
  user_id        uuid default auth.uid() references auth.users(id) on delete set null,
  customer_name  text not null,
  phone          text not null default '',          -- bắt buộc khi mang đi
  order_type     text not null default 'mang_di'
                 check (order_type in ('tai_ban', 'mang_di')),
  table_no       smallint check (table_no between 1 and 50),
  pickup_time    time not null,                     -- tại bàn: giờ gọi món
  payment_method text not null default 'tien_mat'
                 check (payment_method in ('tien_mat', 'qr')),
  payment_status text not null default 'chua_tra'
                 check (payment_status in ('chua_tra', 'cho_xac_nhan', 'da_tra')),
  note           text not null default '',
  items          jsonb not null,
  total          integer not null check (total >= 0),
  status         text not null default 'moi'
                 check (status in ('moi', 'dang_pha', 'san_sang', 'da_lay', 'da_huy')),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  constraint orders_ban_hop_le check ((order_type = 'tai_ban') = (table_no is not null))
);

-- Sơ đồ bàn: khách thấy bàn nào trống; quầy quản lý bàn và số khách đang ngồi.
create table if not exists public.cafe_tables (
  id         smallint primary key check (id between 1 and 50),   -- số bàn
  zone       text not null default 'Trong nhà',                   -- khu vực
  seats      smallint not null default 4 check (seats between 1 and 20),
  status     text not null default 'trong' check (status in ('trong', 'co_khach')),
  guests     smallint not null default 0 check (guests between 0 and 50),
  since      timestamptz,                                         -- khách ngồi từ lúc
  updated_at timestamptz not null default now(),
  constraint ban_trong_khong_khach check (status = 'co_khach' or (guests = 0 and since is null))
);

create index if not exists menu_items_category_idx on public.menu_items (category_id, sort_order);
create index if not exists cart_items_user_idx     on public.cart_items (user_id);
create index if not exists orders_user_idx         on public.orders (user_id, created_at desc);
create index if not exists orders_created_idx      on public.orders (created_at desc);

-- Tự cập nhật cột updated_at khi sửa
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists menu_items_touch on public.menu_items;
create trigger menu_items_touch before update on public.menu_items
  for each row execute function public.touch_updated_at();

drop trigger if exists orders_touch on public.orders;
create trigger orders_touch before update on public.orders
  for each row execute function public.touch_updated_at();

drop trigger if exists cafe_tables_touch on public.cafe_tables;
create trigger cafe_tables_touch before update on public.cafe_tables
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------
-- 2. HÀM
-- ---------------------------------------------------------------------

-- Người đang đăng nhập có quyền quản trị không?
-- Quyền nằm trong app_metadata, chỉ chủ project gắn được (make-admin.sql).
create or replace function public.is_admin()
returns boolean
language sql stable
set search_path = ''
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

-- Người đang đăng nhập là nhân viên quầy hoặc quản trị?
-- Nhân viên: xem đơn, đổi trạng thái đơn, xác nhận đã nhận tiền.
-- Quản trị: làm được mọi việc của nhân viên + sửa thực đơn, giá, ảnh, xem doanh thu.
create or replace function public.is_staff()
returns boolean
language sql stable
set search_path = ''
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff'), false);
$$;

-- Gọi món: đọc giỏ, kiểm tra, tính tiền, tạo đơn, xóa giỏ. Trả về mã đơn.
--   p_order_type = 'tai_ban' (ngồi tại quán, cần số bàn) hoặc 'mang_di' (cần SĐT và giờ ghé lấy)
--   p_payment    = 'tien_mat' hoặc 'qr'
drop function if exists public.place_order(text, text, time, text);
drop function if exists public.place_order(text, text, text, integer, time, text, text, integer);
create or replace function public.place_order(
  p_customer_name text,
  p_phone         text,
  p_order_type    text,
  p_table_no      integer,
  p_pickup_time   time,
  p_payment       text,
  p_note          text default '',
  p_guests        integer default 1
)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid      uuid := auth.uid();
  v_name     text := btrim(coalesce(p_customer_name, ''));
  v_phone    text := regexp_replace(coalesce(p_phone, ''), '[\s.\-]', '', 'g');
  v_note     text := btrim(coalesce(p_note, ''));
  v_now      time := (now() at time zone 'Asia/Ho_Chi_Minh')::time;
  v_time     time;
  v_table    smallint;
  v_items    jsonb;
  v_total    integer;
  v_bad      text;
  v_order_id bigint;
  v_guests   smallint := least(greatest(coalesce(p_guests, 1), 1), 20);
begin
  if v_uid is null then
    raise exception 'Chưa nhận diện được khách. Hãy tải lại trang rồi thử lại.';
  end if;
  if char_length(v_name) < 2 or char_length(v_name) > 60 then
    raise exception 'Tên cần từ 2 đến 60 ký tự.';
  end if;
  if p_order_type not in ('tai_ban', 'mang_di') then
    raise exception 'Hãy chọn ngồi tại quán hoặc mang đi.';
  end if;
  if p_payment not in ('tien_mat', 'qr') then
    raise exception 'Hãy chọn cách thanh toán.';
  end if;
  if char_length(v_note) > 200 then
    raise exception 'Ghi chú tối đa 200 ký tự.';
  end if;
  if v_phone !~ '^0[0-9]{9}$' then
    raise exception 'Số điện thoại cần đủ 10 số và bắt đầu bằng 0.';
  end if;

  if p_order_type = 'tai_ban' then
    if p_table_no is null then
      raise exception 'Hãy chọn số bàn.';
    end if;
    perform 1 from public.cafe_tables where id = p_table_no for update;
    if not found then
      raise exception 'Quán không có bàn %.', p_table_no;
    end if;
    v_table := p_table_no;
    v_time := v_now;
    if v_time < '06:00' or v_time > '22:00' then
      raise exception 'Quán đang nghỉ (mở 6:00 – 22:00). Bạn có thể đặt mang đi cho ngày mai.';
    end if;
  else
    if p_pickup_time is null or p_pickup_time < '06:00' or p_pickup_time > '22:00' then
      raise exception 'Giờ ghé lấy phải trong giờ mở cửa 6:00 – 22:00.';
    end if;
    v_time := p_pickup_time;
  end if;

  -- Khóa các dòng giỏ để tránh đặt trùng khi bấm hai lần
  perform 1 from public.cart_items where user_id = v_uid for update;
  if not found then
    raise exception 'Bạn chưa chọn món nào.';
  end if;

  -- Món đã hết hàng
  select string_agg(m.name, ', ') into v_bad
  from public.cart_items c join public.menu_items m on m.id = c.item_id
  where c.user_id = v_uid and not m.is_available;
  if v_bad is not null then
    raise exception 'Món vừa hết hàng: %. Hãy bỏ món đó rồi gửi lại.', v_bad;
  end if;

  -- Món không phục vụ vào giờ đó
  select string_agg(format('%s (phục vụ %s – %s)', m.name,
                           to_char(k.serve_from, 'HH24:MI'), to_char(k.serve_to, 'HH24:MI')), ', ')
    into v_bad
  from public.cart_items c
  join public.menu_items m on m.id = c.item_id
  join public.categories k on k.id = m.category_id
  where c.user_id = v_uid
    and (v_time < k.serve_from or v_time > k.serve_to);
  if v_bad is not null then
    raise exception 'Lúc % quán chưa phục vụ: %.', to_char(v_time, 'HH24:MI'), v_bad;
  end if;

  -- Tính tiền bằng giá trong database
  select jsonb_agg(jsonb_build_object(
           'id', m.id, 'name', m.name, 'price', m.price, 'quantity', c.quantity)
           order by c.created_at),
         sum(m.price * c.quantity)
    into v_items, v_total
  from public.cart_items c join public.menu_items m on m.id = c.item_id
  where c.user_id = v_uid;

  insert into public.orders (user_id, customer_name, phone, order_type, table_no, pickup_time,
                             payment_method, note, items, total)
  values (v_uid, v_name, v_phone, p_order_type, v_table, v_time, p_payment, v_note, v_items, v_total)
  returning id into v_order_id;

  delete from public.cart_items where user_id = v_uid;

  -- Ngồi tại quán: bàn tự chuyển sang "có khách" (bàn đã có khách thì giữ số khách lớn hơn)
  if v_table is not null then
    update public.cafe_tables
       set status = 'co_khach',
           guests = case when status = 'co_khach' then greatest(guests, v_guests) else v_guests end,
           since = coalesce(since, now()),
           updated_at = now()
     where id = v_table;
  end if;

  return v_order_id;
end $$;

-- Khách báo "Tôi đã thanh toán" sau khi quét QR: đơn chuyển sang chờ quầy xác nhận.
-- Chỉ đổi được đơn của chính mình, chỉ đơn QR chưa trả.
create or replace function public.customer_mark_paid(p_order_id bigint)
returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.orders
     set payment_status = 'cho_xac_nhan'
   where id = p_order_id
     and user_id = auth.uid()
     and payment_method = 'qr'
     and payment_status = 'chua_tra'
     and status <> 'da_huy';
  if not found then
    raise exception 'Không cập nhật được: đơn không phải của bạn hoặc đã thanh toán.';
  end if;
  return 'cho_xac_nhan';
end $$;

-- Số liệu cho trang quản trị (chỉ quản trị gọi được)
create or replace function public.admin_stats(p_days integer default 7)
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_today date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  v_from  date;
  v_res   jsonb;
begin
  if not public.is_admin() then
    raise exception 'Tài khoản này không có quyền quản trị.';
  end if;
  v_from := v_today - (greatest(1, least(coalesce(p_days, 7), 31)) - 1);

  with o as (
    select *, (created_at at time zone 'Asia/Ho_Chi_Minh')::date as d
    from public.orders
    where created_at >= (v_from::timestamp at time zone 'Asia/Ho_Chi_Minh')
  ),
  days as (
    select g::date as d from generate_series(v_from, v_today, interval '1 day') g
  )
  select jsonb_build_object(
    'today_orders',  (select count(*) from o where d = v_today and status <> 'da_huy'),
    'today_revenue', (select coalesce(sum(total), 0) from o where d = v_today and status <> 'da_huy'),
    'pending',       (select count(*) from public.orders where status in ('moi', 'dang_pha', 'san_sang')),
    'daily', (
      select jsonb_agg(jsonb_build_object(
               'day', to_char(days.d, 'YYYY-MM-DD'),
               'revenue', coalesce((select sum(total) from o where o.d = days.d and status <> 'da_huy'), 0),
               'orders',  (select count(*) from o where o.d = days.d and status <> 'da_huy'))
             order by days.d)
      from days),
    'top_items', coalesce((
      select jsonb_agg(t order by t.quantity desc, t.name)
      from (
        select it->>'name' as name, sum((it->>'quantity')::int) as quantity
        from o, jsonb_array_elements(o.items) it
        where o.status <> 'da_huy'
        group by it->>'name'
        order by 2 desc, 1
        limit 5
      ) t), '[]'::jsonb)
  ) into v_res;

  return v_res;
end $$;

-- ---------------------------------------------------------------------
-- 3. QUYỀN TRUY CẬP CƠ BẢN (GRANT) – RLS bên dưới sẽ giới hạn tiếp
-- ---------------------------------------------------------------------
revoke all on public.categories, public.menu_items, public.cart_items, public.orders, public.cafe_tables from anon, authenticated;

grant select on public.categories, public.menu_items to anon, authenticated;
grant insert, update, delete on public.categories, public.menu_items to authenticated;
grant select, insert, update, delete on public.cart_items to authenticated;
grant select on public.orders to authenticated;
grant update (status, payment_status) on public.orders to authenticated;
grant select on public.cafe_tables to anon, authenticated;
grant insert, delete on public.cafe_tables to authenticated;
grant update (zone, seats, status, guests, since, updated_at) on public.cafe_tables to authenticated;

revoke all on function public.place_order(text, text, text, integer, time, text, text, integer) from public, anon;
grant execute on function public.place_order(text, text, text, integer, time, text, text, integer) to authenticated;
revoke all on function public.customer_mark_paid(bigint) from public, anon;
grant execute on function public.customer_mark_paid(bigint) to authenticated;
revoke all on function public.admin_stats(integer) from public, anon;
grant execute on function public.admin_stats(integer) to authenticated;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.is_staff() to anon, authenticated;

-- ---------------------------------------------------------------------
-- 4. ROW LEVEL SECURITY
-- ---------------------------------------------------------------------
alter table public.categories enable row level security;
alter table public.menu_items enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders     enable row level security;
alter table public.cafe_tables enable row level security;

-- categories: ai cũng xem; chỉ quản trị thêm/sửa/xóa
drop policy if exists "categories: ai cũng xem" on public.categories;
create policy "categories: ai cũng xem" on public.categories
  for select to anon, authenticated using (true);
drop policy if exists "categories: quản trị thêm" on public.categories;
create policy "categories: quản trị thêm" on public.categories
  for insert to authenticated with check (public.is_admin());
drop policy if exists "categories: quản trị sửa" on public.categories;
create policy "categories: quản trị sửa" on public.categories
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "categories: quản trị xóa" on public.categories;
create policy "categories: quản trị xóa" on public.categories
  for delete to authenticated using (public.is_admin());

-- menu_items: ai cũng xem; chỉ quản trị thêm/sửa/xóa
drop policy if exists "menu_items: ai cũng xem" on public.menu_items;
create policy "menu_items: ai cũng xem" on public.menu_items
  for select to anon, authenticated using (true);
drop policy if exists "menu_items: quản trị thêm" on public.menu_items;
create policy "menu_items: quản trị thêm" on public.menu_items
  for insert to authenticated with check (public.is_admin());
drop policy if exists "menu_items: quản trị sửa" on public.menu_items;
create policy "menu_items: quản trị sửa" on public.menu_items
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "menu_items: quản trị xóa" on public.menu_items;
create policy "menu_items: quản trị xóa" on public.menu_items
  for delete to authenticated using (public.is_admin());

-- cart_items: mỗi khách chỉ đụng được giỏ của mình
drop policy if exists "cart_items: xem giỏ của mình" on public.cart_items;
create policy "cart_items: xem giỏ của mình" on public.cart_items
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "cart_items: thêm vào giỏ của mình" on public.cart_items;
create policy "cart_items: thêm vào giỏ của mình" on public.cart_items
  for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "cart_items: sửa giỏ của mình" on public.cart_items;
create policy "cart_items: sửa giỏ của mình" on public.cart_items
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "cart_items: xóa khỏi giỏ của mình" on public.cart_items;
create policy "cart_items: xóa khỏi giỏ của mình" on public.cart_items
  for delete to authenticated using (user_id = (select auth.uid()));

-- orders: khách xem đơn của mình, quản trị xem tất cả và đổi trạng thái.
-- Tạo đơn chỉ qua hàm place_order (không có policy insert).
drop policy if exists "orders: xem đơn của mình hoặc quản trị" on public.orders;
drop policy if exists "orders: xem đơn của mình hoặc quầy" on public.orders;
create policy "orders: xem đơn của mình hoặc quầy" on public.orders
  for select to authenticated using (user_id = (select auth.uid()) or public.is_staff());
drop policy if exists "orders: quản trị đổi trạng thái" on public.orders;
drop policy if exists "orders: quầy đổi trạng thái và thanh toán" on public.orders;
create policy "orders: quầy đổi trạng thái và thanh toán" on public.orders
  for update to authenticated using (public.is_staff()) with check (public.is_staff());

-- cafe_tables: ai cũng xem (để khách thấy bàn trống); quầy cập nhật bàn
-- (có khách, số khách, trả bàn); chỉ quản trị thêm/xóa bàn.
drop policy if exists "cafe_tables: ai cũng xem" on public.cafe_tables;
create policy "cafe_tables: ai cũng xem" on public.cafe_tables
  for select to anon, authenticated using (true);
drop policy if exists "cafe_tables: quầy cập nhật" on public.cafe_tables;
create policy "cafe_tables: quầy cập nhật" on public.cafe_tables
  for update to authenticated using (public.is_staff()) with check (public.is_staff());
drop policy if exists "cafe_tables: quản trị thêm" on public.cafe_tables;
create policy "cafe_tables: quản trị thêm" on public.cafe_tables
  for insert to authenticated with check (public.is_admin());
drop policy if exists "cafe_tables: quản trị xóa" on public.cafe_tables;
create policy "cafe_tables: quản trị xóa" on public.cafe_tables
  for delete to authenticated using (public.is_admin() and status = 'trong');

-- ---------------------------------------------------------------------
-- 5. KHO ẢNH MÓN (Storage) – ai cũng xem, chỉ quản trị tải lên/xóa
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('menu-images', 'menu-images', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = true,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "menu-images: quản trị tải lên" on storage.objects;
create policy "menu-images: quản trị tải lên" on storage.objects
  for insert to authenticated with check (bucket_id = 'menu-images' and public.is_admin());
-- Xem danh sách file (cần để quản trị xóa hoặc thay ảnh cũ; ảnh vẫn công khai qua đường dẫn)
drop policy if exists "menu-images: quản trị xem" on storage.objects;
create policy "menu-images: quản trị xem" on storage.objects
  for select to authenticated using (bucket_id = 'menu-images' and public.is_admin());
drop policy if exists "menu-images: quản trị sửa" on storage.objects;
create policy "menu-images: quản trị sửa" on storage.objects
  for update to authenticated using (bucket_id = 'menu-images' and public.is_admin());
drop policy if exists "menu-images: quản trị xóa" on storage.objects;
create policy "menu-images: quản trị xóa" on storage.objects
  for delete to authenticated using (bucket_id = 'menu-images' and public.is_admin());

-- ---------------------------------------------------------------------
-- 6. REALTIME – đơn mới hiện ngay ở trang quản trị, trạng thái đơn cập
--    nhật ngay ở trang khách (vẫn tuân theo RLS)
-- ---------------------------------------------------------------------
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'orders'
  ) then
    alter publication supabase_realtime add table public.orders;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'cafe_tables'
  ) then
    alter publication supabase_realtime add table public.cafe_tables;
  end if;
end $$;

-- ---------------------------------------------------------------------
-- 7. DỮ LIỆU MẶC ĐỊNH VÀ KHÔI PHỤC
--    seed_default_data(false): thêm dữ liệu mặc định còn thiếu (chạy file này nhiều lần không sao)
--    seed_default_data(true) : XÓA HẾT rồi đưa về mặc định (chỉ gọi từ SQL Editor hoặc qua reset_demo_data)
--    reset_demo_data()       : nút "Khôi phục dữ liệu mẫu" ở trang quầy, chỉ Quản trị gọi được
-- ---------------------------------------------------------------------

-- Hóa đơn giả lập: mỗi ngày 14–33 đơn (cuối tuần đông hơn), giờ ngẫu nhiên 6:30–21:30,
-- 1–3 món đang phục vụ vào giờ đó; 70% ngồi tại quán; 60% tiền mặt; khoảng 4% đơn hủy.
create or replace function public.generate_sample_orders(p_days integer default 30)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_names text[] := array['Anh Minh', 'Chị Lan', 'Anh Khoa', 'Chị Hoa', 'Bạn Vy', 'Anh Tuấn', 'Chị Thảo', 'Bạn Nam',
                          'Cô Hạnh', 'Chú Bảy', 'Bạn Linh', 'Anh Phúc', 'Chị Ngọc', 'Bạn Duy', 'Chị Mai', 'Anh Hùng'];
  v_notes text[] := array['', '', '', '', '', 'Ít đá', 'Ít ngọt', 'Không hành', 'Thêm ớt', 'Mang ra sau 10 phút'];
  v_today  date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  v_day    date;
  v_n      integer;
  v_t      time;
  v_at     timestamptz;
  v_items  jsonb;
  v_total  integer;
  v_type   text;
  v_table  smallint;
  v_status text;
  v_count  integer := 0;
begin
  for d in reverse greatest(p_days, 1) - 1 .. 0 loop
    v_day := v_today - d;
    v_n := 14 + floor(random() * 12)::int + case when extract(isodow from v_day) >= 6 then 8 else 0 end;
    for v_t in
      select time '06:30' + random() * interval '15 hours' from generate_series(1, v_n) order by 1
    loop
      v_at := (v_day + v_t) at time zone 'Asia/Ho_Chi_Minh';
      continue when v_at > now() - interval '30 minutes';

      select jsonb_agg(jsonb_build_object('id', x.id, 'name', x.name, 'price', x.price, 'quantity', x.q)),
             sum(x.price * x.q)
        into v_items, v_total
      from (
        select m.id, m.name, m.price, 1 + floor(random() * 2)::int as q
        from public.menu_items m join public.categories k on k.id = m.category_id
        where v_t between k.serve_from and k.serve_to
        order by random()
        limit 1 + floor(random() * 3)::int
      ) x;
      continue when v_items is null;

      v_type := case when random() < 0.7 then 'tai_ban' else 'mang_di' end;
      v_table := null;
      if v_type = 'tai_ban' then
        select id into v_table from public.cafe_tables order by random() limit 1;
        if v_table is null then v_type := 'mang_di'; end if;
      end if;
      v_status := case when random() < 0.04 then 'da_huy' else 'da_lay' end;

      insert into public.orders (user_id, customer_name, phone, order_type, table_no, pickup_time,
                                 payment_method, payment_status, note, items, total, status, created_at, updated_at)
      values (null,
              v_names[1 + floor(random() * array_length(v_names, 1))::int],
              '09' || lpad(floor(random() * 100000000)::text, 8, '0'),
              v_type, v_table, v_t,
              case when random() < 0.6 then 'tien_mat' else 'qr' end,
              case when v_status = 'da_huy' then 'chua_tra' else 'da_tra' end,
              v_notes[1 + floor(random() * array_length(v_notes, 1))::int],
              v_items, v_total, v_status, v_at, v_at + interval '25 minutes');
      v_count := v_count + 1;
    end loop;
  end loop;
  return v_count;
end $$;

-- Tài khoản mẫu cho quầy (để giáo viên chấm bài đăng nhập thử):
--   Quản trị : quantri@example.com  / BenTu2026
--   Nhân viên: nhanvien@example.com / BenTu2026
-- Chưa có thì tạo, có rồi thì chỉ đặt lại vai trò. Khôi phục dữ liệu không xóa 2 tài khoản này.
create or replace function public.ensure_demo_accounts()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  r   record;
  uid uuid;
begin
  for r in select * from (values ('quantri@example.com', 'admin'), ('nhanvien@example.com', 'staff')) as t(email, role) loop
    select id into uid from auth.users where email = r.email;
    if uid is null then
      uid := gen_random_uuid();
      insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
                              raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
                              confirmation_token, recovery_token, email_change_token_new, email_change)
      values ('00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', r.email,
              extensions.crypt('BenTu2026', extensions.gen_salt('bf')), now(),
              jsonb_build_object('provider', 'email', 'providers', jsonb_build_array('email'), 'role', r.role),
              '{}'::jsonb, now(), now(), '', '', '', '');
      insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
      values (gen_random_uuid(), uid, uid::text,
              jsonb_build_object('sub', uid::text, 'email', r.email, 'email_verified', true),
              'email', now(), now(), now());
    else
      update auth.users
         set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || jsonb_build_object('role', r.role)
       where id = uid;
    end if;
  end loop;
end $$;

create or replace function public.seed_default_data(p_reset boolean default false)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_reset then
    delete from public.cart_items where true;
    delete from public.orders where true;
    delete from public.menu_items where true;
    delete from public.categories where true;
    delete from public.cafe_tables where true;
    perform setval(pg_get_serial_sequence('public.orders', 'id'), 1, false);
  end if;

  insert into public.categories (id, name, serve_from, serve_to, sort_order) values
    ('ca-phe',      'Cà phê',                  '06:00', '22:00', 1),
    ('tra-nuoc',    'Trà, nước ép & sinh tố',  '06:00', '22:00', 2),
    ('diem-tam',    'Điểm tâm sáng',           '06:00', '10:30', 3),
    ('com-trua',    'Cơm trưa',                '10:30', '14:00', 4),
    ('an-xe',       'Ăn xế chiều',             '14:00', '18:00', 5),
    ('trang-mieng', 'Bánh & tráng miệng',      '06:00', '22:00', 6)
  on conflict (id) do nothing;

  insert into public.menu_items (id, category_id, name, price, short_desc, description, ingredients, image, sort_order) values
    -- Cà phê
    ('ca-phe-den-da', 'ca-phe', 'Cà phê đen đá', 29000,
     'Phin Robusta đậm, đắng gọn',
     'Robusta Đắk Lắk rang mộc, pha phin từng ly rồi đổ lên đá. Đắng trước, ngọt hậu sau, hợp uống buổi sáng nhìn ghe qua lại.',
     'Cà phê Robusta, đá, đường (tùy chọn)', 'assets/menu/ca-phe-den-da.jpg', 1),
    ('ca-phe-sua-da', 'ca-phe', 'Cà phê sữa đá', 35000,
     'Phin Robusta, sữa đặc, đá',
     'Ly cà phê sữa kiểu Sài Gòn: phin đậm, sữa đặc vừa tay, khuấy đều rồi mới đổ đá để giữ vị.',
     'Cà phê Robusta, sữa đặc, đá', 'assets/menu/ca-phe-sua-da.jpg', 2),
    ('bac-xiu', 'ca-phe', 'Bạc xỉu', 39000,
     'Nhiều sữa, ít cà phê',
     'Sữa tươi và sữa đặc là chính, thêm một chút cà phê phin cho thơm. Dịu, béo, hợp người mới tập uống cà phê.',
     'Sữa tươi, sữa đặc, cà phê phin, đá', 'assets/menu/bac-xiu.jpg', 3),
    ('ca-phe-muoi', 'ca-phe', 'Cà phê muối', 45000,
     'Kem muối béo mặn trên nền cà phê',
     'Lớp kem sữa đánh với chút muối biển phủ lên cà phê phin. Uống không khuấy để vị mặn, béo, đắng đến lần lượt.',
     'Cà phê phin, kem sữa, muối biển, sữa đặc', 'assets/menu/ca-phe-muoi.jpg', 4),
    ('ca-phe-trung', 'ca-phe', 'Cà phê trứng', 49000,
     'Kem trứng đánh bông, uống nóng',
     'Lòng đỏ trứng đánh với sữa đặc tới khi bông mịn, rót lên cà phê nóng. Ly được ngâm trong chén nước nóng để giữ ấm.',
     'Cà phê phin, lòng đỏ trứng gà, sữa đặc', 'assets/menu/ca-phe-trung.jpg', 5),
    ('ca-phe-cot-dua', 'ca-phe', 'Cà phê cốt dừa', 49000,
     'Cốt dừa đá xay, rưới cà phê',
     'Cốt dừa xay cùng đá thành lớp sệt mát lạnh, rưới cà phê phin lên trên. Ngọt béo, thơm dừa Bến Tre.',
     'Cốt dừa, sữa đặc, đá xay, cà phê phin', 'assets/menu/ca-phe-cot-dua.jpg', 6),
    -- Trà, nước ép & sinh tố
    ('tra-dao-cam-sa', 'tra-nuoc', 'Trà đào cam sả', 45000,
     'Trà đen, đào miếng, cam, sả',
     'Trà đen ủ lạnh, thêm siro đào, cam vắt và sả đập dập. Có miếng đào giòn ở đáy ly.',
     'Trà đen, đào ngâm, cam, sả, đá', 'assets/menu/tra-dao-cam-sa.jpg', 1),
    ('tra-tac-xi-muoi', 'tra-nuoc', 'Trà tắc xí muội', 32000,
     'Chua ngọt mặn, giải khát buổi trưa',
     'Trà xanh lài, tắc vắt và xí muội dằm. Vị chua mặn ngọt rất "Sài Gòn", uống giữa trưa nắng là tỉnh.',
     'Trà xanh lài, tắc, xí muội, đường, đá', 'assets/menu/tra-tac-xi-muoi.jpg', 2),
    ('nuoc-mia-tac', 'tra-nuoc', 'Nước mía tắc', 25000,
     'Mía ép tươi, thêm tắc',
     'Mía ép tại quán, thêm tắc cho đỡ ngọt gắt. Ép tới đâu rót tới đó.',
     'Mía, tắc, đá', 'assets/menu/nuoc-mia-tac.jpg', 3),
    ('nuoc-ep-cam', 'tra-nuoc', 'Nước ép cam', 39000,
     'Cam sành vắt nguyên chất',
     'Cam sành miền Tây vắt nguyên chất, không pha nước. Ít đá hoặc không đá tùy bạn ghi chú.',
     'Cam sành, đá (tùy chọn)', 'assets/menu/nuoc-ep-cam.jpg', 4),
    ('chanh-day-da-xay', 'tra-nuoc', 'Chanh dây đá xay', 42000,
     'Chanh dây chua thơm, đá xay mịn',
     'Chanh dây tươi xay cùng đá và chút mật ong, để lại hạt cho giòn. Màu vàng như nắng chiều trên sông.',
     'Chanh dây, mật ong, đá xay', 'assets/menu/chanh-day-da-xay.jpg', 5),
    ('sinh-to-bo', 'tra-nuoc', 'Sinh tố bơ', 45000,
     'Bơ sáp xay sữa đặc',
     'Bơ sáp Đắk Lắk xay sệt với sữa đặc và sữa tươi. Đặc, béo, ăn bằng muỗng cũng được.',
     'Bơ sáp, sữa đặc, sữa tươi, đá', 'assets/menu/sinh-to-bo.jpg', 6),
    -- Điểm tâm sáng
    ('banh-mi-op-la', 'diem-tam', 'Bánh mì ốp la', 35000,
     'Hai trứng, pa-tê, đồ chua',
     'Hai trứng ốp la lòng đào trên chảo gang nhỏ, kèm ổ bánh mì nóng giòn, pa-tê gan, đồ chua và nước tương.',
     'Trứng gà, bánh mì, pa-tê, dưa leo, đồ chua, ngò', 'assets/menu/banh-mi-op-la.jpg', 1),
    ('xoi-ga-xe', 'diem-tam', 'Xôi gà xé', 35000,
     'Xôi nếp dẻo, gà xé, mỡ hành',
     'Xôi nếp dẻo nấu với nước luộc gà, phủ gà xé phay, mỡ hành và hành phi giòn.',
     'Nếp, gà ta, mỡ hành, hành phi, nước tương', 'assets/menu/xoi-ga-xe.jpg', 2),
    ('banh-cuon-cha-lua', 'diem-tam', 'Bánh cuốn chả lụa', 40000,
     'Bánh cuốn nhân thịt, chả lụa, nước mắm',
     'Bánh cuốn tráng mỏng nhân thịt và mộc nhĩ, ăn với chả lụa, giá trụng, rau thơm và nước mắm chua ngọt.',
     'Bột gạo, thịt heo, mộc nhĩ, chả lụa, giá, rau thơm, nước mắm', 'assets/menu/banh-cuon-cha-lua.jpg', 3),
    ('hu-tieu-nam-vang', 'diem-tam', 'Hủ tiếu Nam Vang', 55000,
     'Nước lèo xương, tôm, thịt, gan',
     'Nước lèo hầm xương ngọt thanh, hủ tiếu dai, tôm, thịt bằm, gan heo và trứng cút. Có thể gọi khô.',
     'Hủ tiếu, xương heo, tôm, thịt bằm, gan, trứng cút, hẹ, tỏi phi', 'assets/menu/hu-tieu-nam-vang.jpg', 4),
    ('chao-suon', 'diem-tam', 'Cháo sườn quẩy', 35000,
     'Cháo nhừ, sườn non, quẩy giòn',
     'Cháo gạo tấm nấu nhuyễn với sườn non, ăn kèm quẩy giòn, ruốc và tiêu xay.',
     'Gạo, sườn non, quẩy, ruốc, hành lá, tiêu', 'assets/menu/chao-suon.jpg', 5),
    -- Cơm trưa
    ('com-tam-suon', 'com-trua', 'Cơm tấm sườn bì chả', 55000,
     'Sườn nướng than, bì, chả trứng',
     'Sườn cốt lết ướp mật ong nướng than, bì thính, chả trứng hấp, mỡ hành, đồ chua và chén nước mắm kẹo.',
     'Gạo tấm, sườn heo, bì, chả trứng, mỡ hành, đồ chua, nước mắm', 'assets/menu/com-tam-suon.jpg', 1),
    ('com-ga-xoi-mo', 'com-trua', 'Cơm gà xối mỡ', 55000,
     'Đùi gà giòn da, cơm chiên nghệ',
     'Đùi gà luộc sơ rồi xối mỡ tới khi da giòn rụm, ăn với cơm chiên nghệ, dưa leo và nước mắm gừng.',
     'Đùi gà, gạo, nghệ, dưa leo, cà chua, nước mắm gừng', 'assets/menu/com-ga-xoi-mo.jpg', 2),
    ('bun-thit-nuong', 'com-trua', 'Bún thịt nướng chả giò', 50000,
     'Thịt nướng sả, chả giò, rau sống',
     'Bún tươi, thịt heo nướng sả, hai cuốn chả giò, rau sống, đậu phộng rang và nước mắm pha.',
     'Bún, thịt heo, sả, chả giò, rau sống, đậu phộng, nước mắm', 'assets/menu/bun-thit-nuong.jpg', 3),
    ('mi-quang', 'com-trua', 'Mì Quảng tôm thịt', 55000,
     'Sợi mì vàng, tôm, thịt, bánh tráng mè',
     'Sợi mì Quảng vàng nghệ, chan ít nước nhân tôm thịt đậm đà, ăn với bánh tráng mè nướng và rau sống.',
     'Mì Quảng, tôm, thịt heo, trứng cút, đậu phộng, bánh tráng mè, rau sống', 'assets/menu/mi-quang.jpg', 4),
    -- Ăn xế chiều
    ('banh-trang-tron', 'an-xe', 'Bánh tráng trộn', 30000,
     'Bánh tráng, xoài, khô bò, trứng cút',
     'Bánh tráng cắt sợi trộn xoài xanh, khô bò, trứng cút, rau răm, sa tế và bơ đậu phộng. Món ăn xế quen thuộc của dân Quận 4.',
     'Bánh tráng, xoài xanh, khô bò, trứng cút, rau răm, sa tế, đậu phộng', 'assets/menu/banh-trang-tron.jpg', 1),
    ('bot-chien', 'an-xe', 'Bột chiên trứng', 35000,
     'Bột gạo chiên giòn, trứng, đu đủ ngâm',
     'Bột gạo cắt miếng chiên vàng trên chảo lớn, đập trứng lên, rắc hành, ăn với đu đủ ngâm và nước tương chua ngọt.',
     'Bột gạo, trứng gà, hành lá, đu đủ ngâm, nước tương', 'assets/menu/bot-chien.jpg', 2),
    ('goi-cuon', 'an-xe', 'Gỏi cuốn tôm thịt (2 cuốn)', 30000,
     'Tôm, thịt, bún, rau, chấm tương đen',
     'Bánh tráng cuốn tôm luộc, thịt ba chỉ, bún và rau thơm, chấm tương đen đậu phộng.',
     'Bánh tráng, tôm, thịt ba chỉ, bún, rau thơm, hẹ, tương đen', 'assets/menu/goi-cuon.jpg', 3),
    ('bap-xao-bo', 'an-xe', 'Bắp xào bơ tép', 30000,
     'Bắp Mỹ xào bơ, tép khô, hành',
     'Bắp Mỹ tách hạt xào bơ cùng tép khô và hành lá, thơm lừng cả góc quán lúc chiều.',
     'Bắp Mỹ, bơ, tép khô, hành lá', 'assets/menu/bap-xao-bo.jpg', 4),
    ('banh-mi-que', 'an-xe', 'Bánh mì que pa-tê', 25000,
     'Hai que giòn, pa-tê, tương ớt',
     'Hai ổ bánh mì que nướng giòn, quết pa-tê và tương ớt. Nhỏ gọn, ăn với ly cà phê buổi chiều là vừa.',
     'Bánh mì que, pa-tê, bơ, tương ớt', 'assets/menu/banh-mi-que.jpg', 5),
    -- Bánh & tráng miệng
    ('banh-flan', 'trang-mieng', 'Bánh flan cà phê', 22000,
     'Flan mềm, rưới cà phê và đá bào',
     'Flan trứng sữa hấp cách thủy, mềm mịn, rưới cà phê phin và đá bào lên trên.',
     'Trứng gà, sữa, đường, cà phê phin, đá bào', 'assets/menu/banh-flan.jpg', 1),
    ('che-khuc-bach', 'trang-mieng', 'Chè khúc bạch', 35000,
     'Khúc bạch, nhãn, hạnh nhân',
     'Khúc bạch sữa mềm như thạch, nhãn tươi, hạnh nhân lát rang, nước đường phèn mát lạnh.',
     'Sữa, gelatin, nhãn, hạnh nhân, đường phèn', 'assets/menu/che-khuc-bach.jpg', 2),
    ('bong-lan-trung-muoi', 'trang-mieng', 'Bông lan trứng muối', 39000,
     'Bông lan xốp, sốt bơ, trứng muối, chà bông',
     'Bánh bông lan nướng xốp, phết sốt bơ, phủ chà bông gà và trứng muối. Mặn ngọt, ăn với trà đá rất hợp.',
     'Bột mì, trứng gà, sốt bơ, chà bông gà, trứng muối', 'assets/menu/bong-lan-trung-muoi.jpg', 3)
  on conflict (id) do nothing;

  -- 12 bàn: 6 bàn hiên sông, 4 bàn trong nhà, 2 bàn sân thượng
  insert into public.cafe_tables (id, zone, seats) values
    (1, 'Hiên sông', 2), (2, 'Hiên sông', 2), (3, 'Hiên sông', 4),
    (4, 'Hiên sông', 4), (5, 'Hiên sông', 4), (6, 'Hiên sông', 6),
    (7, 'Trong nhà', 2), (8, 'Trong nhà', 4), (9, 'Trong nhà', 4), (10, 'Trong nhà', 6),
    (11, 'Sân thượng', 4), (12, 'Sân thượng', 8)
  on conflict (id) do nothing;

  perform public.ensure_demo_accounts();

  -- Chưa có đơn nào thì tạo hóa đơn giả lập 30 ngày để báo cáo có số liệu
  if not exists (select 1 from public.orders) then
    perform public.generate_sample_orders(30);
  end if;

  return jsonb_build_object(
    'so_nhom', (select count(*) from public.categories),
    'so_mon',  (select count(*) from public.menu_items),
    'so_ban',  (select count(*) from public.cafe_tables),
    'so_don',  (select count(*) from public.orders));
end $$;

-- Nút "Khôi phục dữ liệu mẫu" ở trang quầy: chỉ Quản trị
create or replace function public.reset_demo_data()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Chỉ tài khoản Quản trị mới khôi phục được dữ liệu mẫu.';
  end if;
  return public.seed_default_data(true);
end $$;

revoke all on function public.ensure_demo_accounts() from public, anon, authenticated;
revoke all on function public.generate_sample_orders(integer) from public, anon, authenticated;
revoke all on function public.seed_default_data(boolean) from public, anon, authenticated;
revoke all on function public.reset_demo_data() from public, anon;
grant execute on function public.reset_demo_data() to authenticated;

-- Thêm dữ liệu mặc định (nếu thiếu), tạo 2 tài khoản mẫu và xem kết quả: 6 nhóm, 29 món, 12 bàn, vài trăm đơn mẫu.
select public.seed_default_data(false) as ket_qua;
