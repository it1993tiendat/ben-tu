# PRD – Website quán cà phê Bến Tư

> **PRD (Product Requirements Document) là gì?** Là "bản yêu cầu sản phẩm": ghi rõ website làm cho ai, có những trang nào, chức năng nào, dữ liệu lưu ở đâu và thế nào là "làm xong". Mọi bước viết code sau này đều dựa vào file này để không làm thiếu, không làm lạc đề.

| Mục | Nội dung |
|---|---|
| Tên dự án | Website quán cà phê **Bến Tư** |
| Loại thương hiệu | Hư cấu (không có thật) |
| Lĩnh vực | Quán cà phê ven sông: đồ uống cả ngày, điểm tâm sáng, cơm trưa, ăn xế chiều |
| Địa điểm (hư cấu) | Ven Bến Vân Đồn, Quận 4 (cũ), TP.HCM |
| Hạn nộp | 27/12/2026 |
| Phiên bản | 1.2 – 24/12/2026 (gọi món tại bàn bằng mã QR, thanh toán tiền mặt/QR, vai trò Quản trị và Nhân viên, quy trình quầy, hóa đơn, báo cáo ngày, sơ đồ bàn, ảnh món thật) |
| Sinh viên | Trần Lê Tiến Đạt – lớp AVC1_318C7N |

---

## 1. Bối cảnh và mục tiêu

Bến Tư là một quán cà phê nằm sát bờ kênh Bến Nghé, phía Bến Vân Đồn. Tên quán ghép từ "bến" (bến sông) và "Tư" (Quận Tư, cách người Sài Gòn gọi Quận 4). Quán mở từ sáng sớm tới tối: sáng có cà phê và điểm tâm, trưa có cơm phần cho dân văn phòng quanh khu, chiều có món ăn vặt để ngồi nhìn sông.

Website có bốn việc chính:

1. Giới thiệu quán: câu chuyện, không khí, địa chỉ có bản đồ.
2. Cho khách xem thực đơn đầy đủ đồ ăn và đồ uống, chia theo buổi, và xem chi tiết từng món.
3. Cho khách đặt món mang đi: thêm vào giỏ, sửa số lượng, xóa, gửi đơn, rồi theo dõi trạng thái đơn.
4. Cho chủ quán một **trang quản trị**: xem và xử lý đơn, quản lý thực đơn, nhóm món, xem doanh thu.

Đồng thời website phải đáp ứng đủ yêu cầu chấm điểm của đề "Bài kiểm tra cuối khóa" (xem mục 9).

## 2. Người dùng

| Nhóm | Họ cần gì |
|---|---|
| Khách quen trong khu Quận 4 | Xem nhanh thực đơn, đặt trước để ghé lấy |
| Dân văn phòng | Đặt cơm trưa trước, chọn giờ lấy |
| Khách lần đầu, sinh viên | Biết quán ở đâu, có gì đặc biệt, giá bao nhiêu |
| Chủ quán / nhân viên (quản trị) | Nhận đơn mới, đổi trạng thái đơn, thêm/sửa món, báo hết món, xem doanh thu |
| Giảng viên chấm bài | Thấy đủ các trang, chức năng, database, bản đồ, file .md, link GitHub và link web |

## 3. Phạm vi

**Có làm**

- 4 trang cho khách: Trang Chủ (có thực đơn), Về Chúng Tôi, Chi tiết món, Giỏ hàng.
- 1 trang quản trị: `admin.html` (cần đăng nhập).
- Thanh menu giống nhau ở mọi trang khách, mọi liên kết đều đúng.
- Thực đơn đầy đủ (~30 món) chia 6 nhóm, có giờ phục vụ theo buổi; đọc từ Supabase.
- Giỏ hàng lưu trên Supabase: thêm, đổi số lượng, xóa.
- Đặt hàng: tên, số điện thoại, giờ ghé lấy, ghi chú → tạo đơn trong database; khách xem lại trạng thái đơn.
- Quản trị: đơn hàng, thực đơn (kèm tải ảnh món), nhóm món, thống kê.
- Nhúng Google Map khu Bến Vân Đồn.
- Logo riêng, dùng thống nhất trên toàn site (kể cả trang quản trị).
- Deploy lên GitHub Pages.

**Không làm** (ngoài phạm vi đồ án)

- Thanh toán online, khách đăng ký tài khoản bằng email, giao hàng tận nơi, in hóa đơn, quản lý kho nguyên liệu, nhiều chi nhánh.

## 4. Các trang

Thanh menu (ở đầu mọi trang khách): **Logo Bến Tư** (bấm về Trang Chủ), Trang Chủ, Thực đơn, Về Chúng Tôi, **Món đã chọn** (trang Giỏ hàng, kèm số món), nút **Quản trị**. Quán gọi món nên giao diện không dùng chữ "giỏ hàng". Trang Quản trị mở bằng 3 nút to: Quản trị, Nhân viên, Khách.

| Trang | File | Nội dung chính |
|---|---|---|
| Trang Chủ | `index.html` | Phần mở đầu với logo và hình mặt sông; dải "Đang phục vụ" cho biết buổi hiện tại (sáng/trưa/chiều/tối); thực đơn chia 6 nhóm, có nút lọc theo nhóm; mỗi món có tên, giá, mô tả ngắn, nút chọn món và link "Xem chi tiết"; giờ mở cửa |
| Về Chúng Tôi | `about.html` | Câu chuyện quán, một ngày ở Bến Tư (sáng, trưa, chiều, tối), ba điều quán giữ, giờ mở cửa, địa chỉ, **Google Map nhúng** khu Bến Vân Đồn |
| Chi tiết món | `detail.html?id=<mã món>` | Ảnh/hình minh họa, tên, giá, giờ phục vụ, mô tả, thành phần, chọn số lượng, nút "Chọn món", gợi ý món cùng nhóm. Mã món sai: báo không tìm thấy, có nút quay lại thực đơn |
| Giỏ hàng | `cart.html` | Danh sách món đã chọn, tăng/giảm số lượng, xóa, tổng tiền, form đặt hàng; sau khi đặt: hiện mã đơn. Mục "Đơn của bạn": các đơn đã đặt từ trình duyệt này và trạng thái hiện tại |
| Quản trị | `admin.html` | Màn hình đăng nhập; sau khi đăng nhập có 4 mục: Tổng quan, Đơn hàng, Thực đơn, Nhóm món (chi tiết ở mục 5.2) |

Mọi trang khách có chân trang với địa chỉ, giờ mở cửa và link tới các trang.

## 5. Chức năng

### 5.1. Phía khách

| # | Chức năng | Thao tác database | Ở trang |
|---|---|---|---|
| F1 | Xem thực đơn theo nhóm, lọc nhóm | SELECT `categories`, `menu_items` | Trang Chủ |
| F2 | Xem chi tiết món | SELECT 1 dòng `menu_items` | Chi tiết |
| F3 | Thêm món vào giỏ (đã có thì cộng số lượng) | **INSERT** (hoặc UPDATE) `cart_items` | Trang Chủ, Chi tiết |
| F4 | Đổi số lượng trong giỏ | **UPDATE** `cart_items` | Giỏ hàng |
| F5 | Xóa món khỏi giỏ | **DELETE** `cart_items` | Giỏ hàng |
| F6 | Gọi món tối giản: nhập **tên**, **số điện thoại**, chọn **bàn** trên sơ đồ (thấy bàn nào trống, bàn nào có khách) hoặc ô **Mang đi**, chọn **tiền mặt** hoặc **QR**. Ghi chú để trong mục gập "Thêm ghi chú" | Hàm `place_order`: INSERT `orders` + xóa giỏ + bàn chuyển "có khách" | Giỏ hàng |
| F6b | Quét mã QR dán trên bàn → **mở thẳng thực đơn** (bỏ qua phần giới thiệu), website tự nhớ số bàn (`index.html?ban=5#thuc-don`). Trang Chủ trên máy tính/máy tính bảng có khối **"Gọi món bằng điện thoại"** với mã QR mở thực đơn | Không cần database | Trang Chủ, Giỏ hàng |
| F6d | Trên điện thoại, khi giỏ có món: **thanh giỏ hàng nổi** ở đáy màn hình (số món, tổng tiền, nút "Xem giỏ, gửi đơn") | SELECT `cart_items` | Trang Chủ, Chi tiết, Về Chúng Tôi |
| F6c | Thanh toán QR: xem tóm tắt đơn (món, số lượng, ghi chú, tổng tiền) và mã QR, bấm "Tôi đã thanh toán" | Hàm `customer_mark_paid` | Giỏ hàng |
| F7 | Xem đơn của mình, trạng thái món và trạng thái tiền, tự cập nhật khi quầy đổi | SELECT `orders` (chỉ đơn của mình) + Realtime | Giỏ hàng |
| F8 | Số món trong giỏ trên menu | SELECT `cart_items` | Mọi trang khách |
| F9 | Xem bản đồ | Google Map nhúng (iframe) | Về Chúng Tôi |

### 5.2. Phía quản trị (`admin.html`)

| # | Chức năng | Thao tác database |
|---|---|---|
| A1 | Đăng nhập bằng email + mật khẩu, đăng xuất. Hai vai trò: **Quản trị** và **Nhân viên** (xem mục 5.5). Tài khoản khác thì báo không có quyền | Supabase Auth |
| A2 | **Tổng quan**: số đơn hôm nay, doanh thu hôm nay (không tính đơn hủy), số đơn đang chờ xử lý, doanh thu 7 ngày gần nhất (biểu đồ cột), 5 món bán chạy nhất 7 ngày | SELECT `orders` |
| A3 | **Đơn hàng**: danh sách mới nhất trước; lọc theo trạng thái và ngày; tìm theo mã đơn, tên, số điện thoại; xem chi tiết món trong đơn | SELECT `orders` |
| A4 | Đổi trạng thái đơn theo quy trình chuẩn bằng **một nút bước kế tiếp**: Mới → Đang pha chế → Sẵn sàng → Đã giao món, hoặc Đã hủy | **UPDATE** `orders.status` |
| A4b | Xác nhận **đã nhận tiền** (tiền mặt hoặc QR) | **UPDATE** `orders.payment_status` |
| A4c | Xem và **in hóa đơn** từng đơn (khổ giấy 80mm) | SELECT `orders` |
| A5 | Đơn mới tự hiện ngay không cần tải lại trang, kèm tiếng báo và số đếm trên tab | Supabase Realtime |
| A6 | **Thực đơn**: bảng tất cả món; thêm món mới; sửa tên, giá, nhóm, mô tả, thành phần, thứ tự; xóa món (hỏi lại trước khi xóa) | **INSERT / UPDATE / DELETE** `menu_items` |
| A7 | Bật/tắt "Còn hàng" của từng món bằng một công tắc | **UPDATE** `menu_items.is_available` |
| A8 | Tải ảnh món lên (JPG/PNG/WebP, tối đa 2 MB) để thay ảnh có sẵn | Supabase Storage, bucket `menu-images` |
| A9 | **Nhóm món**: thêm, sửa tên, giờ phục vụ, thứ tự; xóa nhóm (chỉ khi nhóm không còn món) | **INSERT / UPDATE / DELETE** `categories` |
| A10 | **Báo cáo doanh thu theo ngày bất kỳ**: doanh thu, đã thu, chưa thu, tiền mặt, QR, tại bàn/mang đi, từng món bán được bao nhiêu phần; in báo cáo | SELECT `orders` |
| A11 | **Mã QR bàn**: tạo và in mã QR cho mọi bàn trong sơ đồ | SELECT `cafe_tables` |
| A12 | **Sơ đồ quán**: xem bàn theo khu (Hiên sông, Trong nhà, Sân thượng), số bàn trống, số khách đang ngồi; mỗi bàn có khách hiện số khách, ngồi bao lâu, số đơn, tiền chưa thu; nút **Có khách** (khách vào chưa gọi món), **+/− khách**, **Trả bàn** (khách về). Quản trị thêm hoặc xóa bàn | SELECT / **UPDATE** / INSERT / DELETE `cafe_tables` |
| A13 | **Khôi phục dữ liệu mẫu** (Tổng quan, chỉ Quản trị): xóa món, bàn, đơn rồi tạo lại dữ liệu mặc định gồm hóa đơn giả lập 30 ngày | RPC `reset_demo_data` |
| A14 | **Tài khoản mẫu**: tên đăng nhập `quantri` (Quản trị) và `nhanvien` (Nhân viên), mật khẩu `BenTu2026` (email đầy đủ `…@example.com` cũng được); trang đăng nhập có bảng tài khoản và nút vào ngay; nút **Quản trị** trên thanh đầu mọi trang | `auth.users` |

### 5.3. Quy tắc nghiệp vụ

- Giờ mở cửa: **6:00 – 22:00** mỗi ngày.
- Mỗi nhóm món có giờ phục vụ riêng (xem bảng nhóm ở mục 6). Khi đặt hàng, **giờ ghé lấy phải nằm trong giờ phục vụ của mọi món trong giỏ**. Ví dụ giỏ có cơm trưa thì giờ lấy phải trong 10:30–14:00. Nếu không hợp lệ, báo rõ món nào và khung giờ nào.
- Trang Chủ tự đưa nhóm của buổi hiện tại lên đầu (sáng: Điểm tâm; trưa: Cơm trưa; chiều: Ăn xế). Món ngoài giờ vẫn đặt trước được, có ghi "Phục vụ 10:30–14:00".
- Số lượng mỗi món: 1 đến 20. Giảm xuống dưới 1 thì hỏi "Xóa món này khỏi giỏ?".
- Món hết hàng (`is_available = false`): vẫn hiện, nút thêm bị khóa, ghi "Tạm hết". Khi đặt hàng mà trong giỏ có món vừa hết, database từ chối và báo tên món.
- Giá hiển thị dạng `35.000 ₫`.
- Tổng tiền do **database tự tính** từ giá trong bảng món, không tin số tiền gửi lên từ trình duyệt.
- Thông tin gọi món: tên (bắt buộc, 2–60 ký tự), ghi chú (không bắt buộc, tối đa 200 ký tự).
  - Số điện thoại Việt Nam 10 số bắt đầu bằng 0: **bắt buộc**.
  - **Ngồi tại quán**: bắt buộc chọn bàn có trong sơ đồ; chọn số người (mặc định 2); giờ phục vụ tính theo giờ hiện tại. Bàn đang có khách vẫn chọn được (gọi thêm món cho cùng bàn).
  - **Mang đi**: bắt buộc giờ ghé lấy.
- Bàn: `trong` (trống) hoặc `co_khach`. Khách gọi món tại bàn thì bàn **tự** chuyển `co_khach`. Chỉ quầy chuyển bàn về `trong` (nút "Trả bàn"); nếu bàn còn tiền chưa thu, hệ thống hỏi lại trước khi trả.
- Giỏ trống thì không cho đặt, hiện lời mời quay lại thực đơn.
- Trạng thái đơn: `moi` (Mới), `dang_pha` (Đang pha chế), `san_sang` (Sẵn sàng), `da_lay` (Đã giao món), `da_huy` (Đã hủy). Quản trị và nhân viên được đổi.
- Trạng thái tiền: `chua_tra` (Chưa trả), `cho_xac_nhan` (khách báo đã chuyển QR, chờ quầy xác nhận), `da_tra` (Đã thanh toán). Chỉ quầy được chuyển sang `da_tra`.
- **Mã QR thanh toán là mã mô phỏng** (nội dung dạng `BENTU|DON=BT-0012|SOTIEN=67000|BAN=5`), không phải mã ngân hàng hay ví thật, không trừ tiền thật. Quầy luôn là bên xác nhận đã nhận tiền.

### 5.4. Nhận biết khách, quản trị và nhân viên

- **Khách** không cần đăng nhập: mỗi trình duyệt được Supabase tự cấp một tài khoản ẩn danh (Anonymous Sign-in). Mỗi khách có giỏ và đơn riêng.
- **Quản trị** và **Nhân viên** đăng nhập bằng email + mật khẩu. Tài khoản do bạn tự tạo trong Supabase, rồi chạy `supabase/make-admin.sql` để gắn vai trò `admin` hoặc `staff` (lưu trong `app_metadata`, chỉ chủ project mới gắn được, người dùng không tự sửa được).
- Mật khẩu quản trị **không** nằm trong code, không ghi vào file .md nào.

### 5.5. Vai trò và quy trình chuẩn ở quầy

| Việc | Quản trị (`admin`) | Nhân viên (`staff`) |
|---|---|---|
| Xem đơn, nhận đơn mới tức thì | Có | Có |
| Chuyển bước đơn (pha chế, sẵn sàng, đã giao), hủy đơn | Có | Có |
| Xác nhận đã nhận tiền | Có | Có |
| Xem, in hóa đơn | Có | Có |
| In mã QR bàn | Có | Có |
| Sơ đồ quán: có khách, số khách, trả bàn | Có | Có |
| Thêm, xóa bàn | Có | **Không** |
| Thêm/sửa/xóa món, giá, ảnh, nhóm món | Có | **Không** |
| Tổng quan, báo cáo doanh thu theo ngày | Có | **Không** |

Quyền được kiểm tra ở **database** (RLS + hàm `is_admin()`, `is_staff()`), không chỉ ẩn nút trên giao diện.

**Quy trình một đơn:**

1. Khách quét mã QR trên bàn → thực đơn mở ra, đã nhớ số bàn.
2. Khách chọn món → giỏ hàng → nhập tên, số điện thoại → bàn đã được chọn sẵn trên sơ đồ (đổi được) → chọn tiền mặt hoặc QR → "Gửi đơn tới quầy". Bàn tự chuyển sang "có khách".
3. Quầy nghe tiếng "ting", đơn mới hiện ngay với số bàn, món, ghi chú, cách trả tiền.
4. Nhân viên bấm **"Nhận đơn, bắt đầu pha chế"** → **"Món đã xong"** → **"Đã mang ra bàn N"** (mang đi: "Khách đã lấy món"). Khách thấy trạng thái đổi theo ngay trên điện thoại.
5. Thu tiền: tiền mặt thì nhân viên bấm "Xác nhận đã nhận X ₫"; QR thì khách bấm "Tôi đã thanh toán", quầy kiểm tra rồi xác nhận.
6. Nhân viên mở **Hóa đơn** để in hoặc đưa khách xem.
7. Khách về: nhân viên mở **Sơ đồ quán**, bấm **Trả bàn**. Bàn trở lại "trống" và khách sau quét mã sẽ thấy ngay.
8. Cuối ngày, quản trị mở **Báo cáo doanh thu theo ngày** để xem và in.

## 6. Dữ liệu (Supabase)

### Bảng `categories` – nhóm món

| Cột | Kiểu | Ghi chú |
|---|---|---|
| `id` | text, khóa chính | ví dụ `diem-tam` |
| `name` | text | tên nhóm |
| `serve_from` | time | giờ bắt đầu phục vụ |
| `serve_to` | time | giờ kết thúc phục vụ |
| `sort_order` | integer | thứ tự hiển thị |

Dữ liệu mẫu:

| `id` | Tên | Giờ phục vụ |
|---|---|---|
| `ca-phe` | Cà phê | 6:00 – 22:00 |
| `tra-nuoc` | Trà, nước ép & sinh tố | 6:00 – 22:00 |
| `diem-tam` | Điểm tâm sáng | 6:00 – 10:30 |
| `com-trua` | Cơm trưa | 10:30 – 14:00 |
| `an-xe` | Ăn xế chiều | 14:00 – 18:00 |
| `trang-mieng` | Bánh & tráng miệng | 6:00 – 22:00 |

### Bảng `menu_items` – món

| Cột | Kiểu | Ghi chú |
|---|---|---|
| `id` | text, khóa chính | mã món, ví dụ `com-tam-suon` |
| `category_id` | text | tham chiếu `categories.id` |
| `name` | text | tên món |
| `price` | integer | giá (đồng), > 0 |
| `short_desc` | text | mô tả ngắn trên thực đơn |
| `description` | text | mô tả dài ở trang chi tiết |
| `ingredients` | text | thành phần |
| `image` | text | đường dẫn ảnh món có sẵn (`assets/menu/...jpg`) hoặc link ảnh đã tải lên Storage |
| `is_available` | boolean | còn bán hay không |
| `sort_order` | integer | thứ tự trong nhóm |
| `created_at`, `updated_at` | timestamptz | |

### Bảng `cart_items` – giỏ hàng

| Cột | Kiểu | Ghi chú |
|---|---|---|
| `id` | bigint, tự tăng | |
| `user_id` | uuid | mặc định `auth.uid()` (khách ẩn danh) |
| `item_id` | text | tham chiếu `menu_items.id`, xóa món thì dòng giỏ tự xóa theo |
| `quantity` | integer | 1–20 |
| `created_at` | timestamptz | |
| | | duy nhất theo cặp (`user_id`, `item_id`) |

### Bảng `orders` – đơn hàng

| Cột | Kiểu | Ghi chú |
|---|---|---|
| `id` | bigint, tự tăng | mã đơn hiển thị dạng `BT-0012` |
| `user_id` | uuid | mặc định `auth.uid()` |
| `customer_name` | text | |
| `order_type` | text | `tai_ban` (ngồi tại quán) hoặc `mang_di` |
| `table_no` | smallint | số bàn (chỉ có khi ngồi tại quán) |
| `phone` | text | bắt buộc khi mang đi |
| `pickup_time` | time | giờ ghé lấy (mang đi) hoặc giờ gọi (tại bàn) |
| `payment_method` | text | `tien_mat` hoặc `qr` |
| `payment_status` | text | `chua_tra`, `cho_xac_nhan`, `da_tra` |
| `note` | text | |
| `items` | jsonb | danh sách món: mã, tên, giá, số lượng (chụp lại lúc đặt, nên sửa/xóa món sau này không làm sai đơn cũ) |
| `total` | integer | do database tính |
| `status` | text | mặc định `moi` |
| `created_at`, `updated_at` | timestamptz | |

### Bảng `cafe_tables` – sơ đồ bàn

| Cột | Kiểu | Ghi chú |
|---|---|---|
| `id` | smallint (1–50) | số bàn, in trên mã QR |
| `zone` | text | khu vực: Hiên sông, Trong nhà, Sân thượng… |
| `seats` | smallint | số ghế |
| `status` | text | `trong` hoặc `co_khach` |
| `guests` | smallint | số khách đang ngồi (0 khi trống) |
| `since` | timestamptz | khách ngồi từ lúc nào |
| `updated_at` | timestamptz | |

Dữ liệu mẫu: 12 bàn (6 hiên sông, 4 trong nhà, 2 sân thượng).

### Hàm trong database

- `is_admin()`: người đang đăng nhập có vai trò `admin` không.
- `is_staff()`: người đang đăng nhập là `admin` hoặc `staff` (người làm ở quầy).
- `place_order(customer_name, phone, order_type, table_no, pickup_time, payment, note, guests)`: đọc giỏ của khách, kiểm tra món còn hàng và giờ phục vụ, lấy giá từ `menu_items`, tính tổng, tạo đơn, xóa giỏ, chuyển bàn sang "có khách", trả về mã đơn. Làm hết trong một lần nên không bị lệch giữa giỏ và đơn.
- `customer_mark_paid(order_id)`: khách báo đã chuyển QR cho **đơn của chính mình**; chỉ chuyển sang "chờ quầy xác nhận", không tự thành "đã thanh toán".
- `admin_stats(days)`: trả về số liệu cho mục Tổng quan (chỉ quản trị gọi được).

### Kho ảnh (Storage)

- Bucket `menu-images`: ai cũng **xem** được ảnh; chỉ quản trị được tải lên, thay, xóa.

### Bảo mật (Row Level Security – RLS)

RLS là "người gác cổng" của từng bảng: dù ai cũng thấy được khóa public trong code website, database vẫn chỉ cho làm đúng những việc được phép.

| Bảng | Khách (ẩn danh) | Quản trị |
|---|---|---|
| `categories` | Xem | Xem, thêm, sửa, xóa |
| `menu_items` | Xem | Xem, thêm, sửa, xóa |
| `cart_items` | Xem/thêm/sửa/xóa **dòng của chính mình** | Không cần |
| `cafe_tables` | Xem (để thấy bàn trống); đổi trạng thái bàn chỉ qua `place_order` | Quản trị và nhân viên: sửa trạng thái bàn, số khách; chỉ quản trị thêm/xóa bàn (chỉ xóa bàn trống) |
| `orders` | Xem **đơn của mình**; tạo đơn chỉ qua `place_order`; báo đã chuyển QR qua `customer_mark_paid`; không sửa/xóa | Quản trị và nhân viên: xem tất cả, sửa trạng thái đơn và trạng thái tiền |
| Storage `menu-images` | Xem ảnh | Tải lên, thay, xóa |

**Khóa (key)**

- Frontend chỉ dùng **Project URL** và **khóa public** (Publishable key `sb_publishable_...`, hoặc khóa `anon` kiểu cũ). Khóa này được phép công khai vì đã có RLS bảo vệ. Trang quản trị cũng chỉ dùng khóa public; quyền quản trị đến từ việc đăng nhập.
- **Khóa bí mật** (Secret key `sb_secret_...` / `service_role`) và **mật khẩu database** **không bao giờ** xuất hiện trong code, file .md hay trên GitHub. Website này không cần đến chúng.
- File `.gitignore` chặn các file như `.env`, `*.txt` chứa thông tin đăng nhập.

## 7. Kỹ thuật

- HTML, CSS, JavaScript thuần (không framework, không bước build) → đưa thẳng lên GitHub Pages.
- Thư viện `@supabase/supabase-js` v2 nạp từ CDN.
- Thanh menu và chân trang của trang khách sinh từ một file JS dùng chung (`js/layout.js`) để mọi trang giống hệt nhau, tránh link sai.
- Đường dẫn tương đối (`about.html`, không phải `/about.html`) để chạy đúng cả trên máy và trên GitHub Pages (`https://<tên>.github.io/<repo>/`).
- Trang quản trị có thẻ `noindex` để Google không đưa vào kết quả tìm kiếm.
- Script SQL tạo bảng, hàm, RLS, Storage, Realtime và dữ liệu mẫu nằm trong `supabase/schema.sql`, chạy một lần trong Supabase SQL Editor. Lệnh gắn quyền quản trị nằm riêng ở `supabase/make-admin.sql`.

Cấu trúc thư mục dự kiến:

```
/
├── index.html          Trang Chủ + thực đơn
├── about.html          Về Chúng Tôi + Google Map
├── detail.html         Chi tiết món
├── cart.html           Giỏ hàng + đặt hàng + đơn của bạn
├── admin.html          Trang quản trị
├── css/
│   ├── style.css       giao diện chung
│   └── admin.css       giao diện riêng trang quản trị
├── js/
│   ├── config.js       URL + khóa public Supabase
│   ├── supabase.js     kết nối, đăng nhập ẩn danh, hàm dùng chung
│   ├── layout.js       thanh menu + chân trang
│   ├── home.js, detail.js, cart.js
│   └── admin.js
├── assets/
│   ├── logo.svg, logo-mark.svg
│   └── menu/           ảnh món thật (JPG) + NGUON-ANH.md
├── supabase/
│   ├── schema.sql      tạo toàn bộ database
│   └── make-admin.sql  gắn quyền quản trị cho 1 email
├── PRD.md, DESIGN.md, README.md, BAO_CAO.md, PROMPTS.md
└── .gitignore
```

## 8. Thế nào là "xong" (tiêu chí nghiệm thu)

*Đã kiểm tra trên database và website thật ngày 24/12/2026.*

**Trang khách**

- [x] Cả 4 trang khách mở được trên GitHub Pages, không lỗi trong Console.
- [x] Từ bất kỳ trang nào, bấm từng mục menu đều tới đúng trang; bấm logo về Trang Chủ.
- [x] Thực đơn hiện đủ 6 nhóm từ Supabase; nhóm của buổi hiện tại đứng đầu.
- [x] Thêm món → thấy dòng mới trong bảng `cart_items` trên Supabase.
- [x] Đổi số lượng → cột `quantity` đổi theo. Xóa món → dòng biến mất.
- [x] Đặt cơm trưa với giờ lấy 8:00 → bị từ chối kèm lời giải thích; đổi sang 12:00 → đặt được.
- [x] Đặt hàng → có dòng mới trong `orders`, giỏ trống, hiện mã đơn, đơn xuất hiện ở "Đơn của bạn".
- [x] Mở trình duyệt ẩn danh khác → giỏ và đơn riêng, không thấy của trình duyệt kia.

**Trang quản trị**

- [x] Chưa đăng nhập thì chỉ thấy màn hình đăng nhập. Đăng nhập sai báo lỗi rõ ràng.
- [x] Đặt một đơn ở trang khách → đơn hiện ngay ở trang quản trị, không cần tải lại.
- [x] Đổi trạng thái đơn → trang "Đơn của bạn" phía khách thấy trạng thái mới.
- [x] Thêm món mới (kèm ảnh) → món hiện ở Trang Chủ. Sửa giá → giá mới hiện. Xóa món → món biến mất.
- [x] Tắt "Còn hàng" → Trang Chủ hiện "Tạm hết", không thêm vào giỏ được.
- [x] Thêm/sửa nhóm món hoạt động; không xóa được nhóm còn món.
- [x] Tổng quan hiện đúng số đơn và doanh thu hôm nay.
- [x] Khách (ẩn danh) gọi thẳng API sửa món hoặc xem đơn người khác → bị RLS chặn.

**Chung**

- [x] RLS bật trên cả 5 bảng; trong repo không có khóa bí mật hay mật khẩu.
- [x] Google Map hiện đúng khu Bến Vân Đồn.
- [x] Logo `assets/logo.svg` / `logo-mark.svg` xuất hiện ở menu, footer, favicon của mọi trang và ở trang quản trị.
- [x] Giao diện dùng được trên điện thoại (rộng 360px), kể cả trang quản trị.
- [x] Đủ file PRD.md, DESIGN.md, README.md, BAO_CAO.md, PROMPTS.md.
- [x] Repo GitHub để chế độ Public.

## 9. Đối chiếu với đề bài

| Yêu cầu đề | Điểm | Đáp ứng bằng |
|---|---|---|
| Ít nhất 3 trang: Trang Chủ, Về Chúng Tôi, Chi tiết | 3 | `index.html`, `about.html`, `detail.html` (+ `cart.html`, `admin.html`) |
| Dùng database (CSV/SQLite/Supabase) | 3 | Supabase: `categories`, `menu_items`, `cart_items`, `orders` + Storage |
| Ít nhất 2 chức năng sửa database | 2 | Khách: insert/update/delete giỏ, đặt hàng. Quản trị: thêm/sửa/xóa món và nhóm, đổi trạng thái đơn |
| Nhúng Google Map hoặc YouTube | 0,5 | Google Map Bến Vân Đồn ở trang Về Chúng Tôi |
| Dùng file .md | 0,5 | PRD, DESIGN, README, BAO_CAO, PROMPTS |
| Push lên GitHub, để Public | 0,5 | Hướng dẫn trong README |
| Deploy | 0,5 | GitHub Pages |
| Trừ điểm: các trang không liên kết | −0,5 | Menu chung sinh từ `layout.js`, có checklist kiểm tra |
| Trừ điểm: thương hiệu hư cấu không có logo | −0,5 | Logo tạo trước (`assets/logo.svg`), dùng ở mọi trang |

## 10. Việc bạn (chủ dự án) phải tự làm

Những bước này cần tài khoản của bạn nên mình không làm thay được. Hướng dẫn chi tiết từng cú bấm sẽ nằm trong README.md.

1. Tạo tài khoản GitHub (nếu chưa có).
2. Đăng nhập Supabase, tạo **project mới** cho Bến Tư (không dùng chung project cũ).
3. Bật **Anonymous Sign-ins** trong Supabase.
4. Dán file `supabase/schema.sql` vào SQL Editor và bấm Run.
5. Tạo tài khoản quản trị: Authentication → Users → Add user (email + mật khẩu do bạn tự đặt), rồi chạy `supabase/make-admin.sql` với email đó.
6. Copy **Project URL** và **Publishable key** gửi lại cho mình (hoặc dán vào `js/config.js`). Không gửi mật khẩu.
7. Tạo repo Public trên GitHub, đưa code lên, bật GitHub Pages (hoặc cài GitHub CLI để mình làm giúp).

## 11. Rủi ro

| Rủi ro | Cách xử lý |
|---|---|
| Lỡ đưa khóa bí mật / mật khẩu lên GitHub | Chỉ dùng khóa public; `.gitignore`; kiểm tra lại trước khi push |
| Lộ link trang quản trị | Không sao: không đăng nhập đúng tài khoản có quyền `admin` thì RLS chặn mọi thao tác |
| Project Supabase gói miễn phí tạm dừng nếu bỏ không 7 ngày | Mở web/Supabase vài ngày một lần trước và trong thời gian chấm |
| Quên bật Anonymous Sign-ins → giỏ hàng lỗi | Web hiện thông báo rõ ràng; README có bước kiểm tra |
| Quên chạy `make-admin.sql` → đăng nhập được nhưng không quản trị được | Trang quản trị báo "không có quyền" và nhắc bước này |
| Giảng viên thử đặt món lúc tối, ngoài giờ cơm trưa | Vẫn đặt trước được, chỉ cần chọn giờ lấy trong khung phục vụ |
| GitHub Pages chưa cập nhật ngay | Chờ 1–2 phút rồi tải lại |
