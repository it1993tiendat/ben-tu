-- =====================================================================
--  Gắn VAI TRÒ cho tài khoản quầy: QUẢN TRỊ (admin) và NHÂN VIÊN (staff)
--
--  Quản trị : mọi quyền (thực đơn, giá, ảnh, nhóm món, doanh thu, đơn hàng)
--  Nhân viên: chỉ đơn hàng (xem, đổi trạng thái, xác nhận đã nhận tiền), in mã QR bàn
--  Quyền được database kiểm tra (Row Level Security), không chỉ ẩn nút.
--
--  Trước khi chạy:
--  1. Supabase Dashboard → Authentication → Users → Add user → Create new user
--     Tạo 2 tài khoản (email + mật khẩu do bạn tự đặt), tích "Auto Confirm User".
--  2. Thay hai email mẫu bên dưới bằng email vừa tạo.
--  3. SQL Editor → New query → dán file này → Run.
--
--  Sau khi chạy: nếu đang mở trang quản trị thì Đăng xuất rồi Đăng nhập lại.
--  Không ghi mật khẩu vào file này.
-- =====================================================================

-- Tài khoản QUẢN TRỊ
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role": "admin"}'::jsonb
where email = lower('quan-tri@example.com');

-- Tài khoản NHÂN VIÊN
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role": "staff"}'::jsonb
where email = lower('nhan-vien@example.com');

-- Kiểm tra: phải ra 2 dòng, cột vai_tro = admin và staff
select email, raw_app_meta_data ->> 'role' as vai_tro
from auth.users
where raw_app_meta_data ->> 'role' in ('admin', 'staff')
order by 2;
