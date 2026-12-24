# Bến Tư – ứng dụng gọi món cho quán cà phê ven sông Quận 4

Website và ứng dụng gọi món cho **Bến Tư**, một quán cà phê hư cấu ở Bến Vân Đồn, Quận 4, TP.HCM. Khách quét mã QR trên bàn để xem thực đơn, gọi món, trả tiền mặt hoặc quét QR. Quầy nhận đơn ngay lập tức và xử lý theo một quy trình chuẩn.

- **Sinh viên:** Trần Lê Tiến Đạt – lớp **AVC1_318C7N**
- **Công nghệ:** HTML, CSS, JavaScript thuần · Supabase (database, đăng nhập, kho ảnh, realtime) · GitHub Pages
- **Website:** <https://it1993tiendat.github.io/ben-tu/> · **Quầy:** <https://it1993tiendat.github.io/ben-tu/admin.html>
- **Báo cáo có ảnh chụp:** <https://it1993tiendat.github.io/ben-tu/bao-cao.html> (bản văn bản: [BAO_CAO.md](BAO_CAO.md))
- **Mã nguồn:** <https://github.com/it1993tiendat/ben-tu>

![Logo Bến Tư](assets/logo.svg)

---

## Các trang

| Trang | File | Dùng để |
|---|---|---|
| Trang Chủ | `index.html` | Giới thiệu, thực đơn 29 món theo 6 nhóm, tự đưa bữa đang phục vụ lên đầu |
| Về Chúng Tôi | `about.html` | Câu chuyện quán, "Một ngày ở Bến Tư", bản đồ Google Map |
| Chi tiết món | `detail.html?id=<mã món>` | Ảnh, giá, giờ phục vụ, mô tả, thành phần, thêm vào giỏ |
| Giỏ hàng (ghi là "Món đã chọn") | `cart.html` | Đổi số lượng, xóa món, gọi món (tại bàn hoặc mang đi), thanh toán, theo dõi đơn |
| Quầy | `admin.html` | Dành cho Quản trị và Nhân viên (đăng nhập) |

Thanh menu ở mọi trang khách đều dẫn tới Trang Chủ, Thực đơn, Về Chúng Tôi, Món đã chọn, và nút **Quản trị**. Trang Quản trị mở ra là 3 nút to: vào Quản trị, vào Nhân viên, vào trang Khách.

## Chức năng chính

**Khách**
- Quét mã QR trên bàn → **mở thẳng thực đơn**, website nhớ số bàn. Trên máy tính, Trang Chủ có mã QR "Gọi món bằng điện thoại" để khách chuyển sang điện thoại.
- Trên điện thoại có thanh giỏ hàng nổi ở đáy màn hình (số món, tổng tiền, nút gửi đơn).
- Thêm món vào giỏ (**thêm** dữ liệu), đổi số lượng (**sửa**), xóa món (**xóa**).
- Gọi món thật gọn: nhập **tên**, **số điện thoại**, chạm chọn **bàn** trên sơ đồ (thấy ngay bàn nào trống, bàn nào có khách; quét mã trên bàn thì bàn đã được chọn sẵn) hoặc chọn **Mang đi**; trả **tiền mặt** hoặc **QR**.
- Thanh toán QR: xem tóm tắt đơn và mã QR, bấm "Tôi đã thanh toán".
- Theo dõi đơn: trạng thái món và tiền tự cập nhật khi quầy xử lý.

**Quầy – quy trình chuẩn**
1. Đơn mới hiện ngay, có tiếng báo, ghi rõ bàn, món, ghi chú, cách trả tiền.
2. Nhân viên bấm nút bước kế tiếp: **Nhận đơn, bắt đầu pha chế → Món đã xong → Đã mang ra bàn N**.
3. Thu tiền: bấm **"Xác nhận đã nhận X ₫"** (tiền mặt, hoặc sau khi khách báo đã chuyển QR).
4. Mở **Hóa đơn** để xem hoặc in (khổ 80mm).
5. Khách gọi món tại bàn thì bàn tự chuyển sang **Có khách** trong **Sơ đồ quán**. Khách về, nhân viên bấm **Trả bàn**.
6. Cuối ngày, quản trị mở **Báo cáo doanh thu theo ngày** để xem và in.

| Việc | Quản trị | Nhân viên |
|---|---|---|
| Đơn hàng, chuyển bước, xác nhận tiền, hóa đơn, mã QR bàn | Có | Có |
| Sơ đồ quán: có khách, số khách, trả bàn | Có | Có |
| Thêm, xóa bàn | Có | Không |
| Thêm/sửa/xóa món, giá, ảnh, nhóm món | Có | Không |
| Tổng quan, báo cáo doanh thu theo ngày | Có | Không |

Quyền do **database** kiểm tra (Row Level Security), không chỉ ẩn nút trên giao diện.

> **Lưu ý về thanh toán QR:** mã QR là **mã mô phỏng** (chứa mã đơn, số tiền, số bàn), không phải mã của ngân hàng hay ví điện tử nào và **không trừ tiền thật**. Quầy luôn là bên xác nhận đã nhận tiền.

---

## Tài khoản mẫu và dữ liệu mẫu (để chấm bài)

Database đã có sẵn dữ liệu, mở web là dùng được ngay:

| Vai trò | Cách vào | Tên đăng nhập | Mật khẩu |
|---|---|---|---|
| **Khách** | Mở Trang Chủ hoặc quét mã QR bàn, không cần đăng nhập | – | – |
| **Quản trị** | `admin.html` → nút **Quản trị** | `quantri` | `BenTu2026` |
| **Nhân viên** | `admin.html` → nút **Nhân viên** | `nhanvien` | `BenTu2026` |

- Nút **Quản trị** nằm trên thanh đầu mọi trang. Tên đăng nhập gõ ngắn (`quantri`) hoặc đầy đủ (`quantri@example.com`) đều được.
- Dữ liệu mặc định: 6 nhóm món, 29 món có ảnh, 12 bàn, và **hóa đơn giả lập 30 ngày gần nhất** (khoảng 600 đơn) để trang báo cáo có số liệu.
- **Lỡ xóa hết dữ liệu?** Đăng nhập Quản trị → **Tổng quan** → **Khôi phục dữ liệu mẫu**. Database xóa món, bàn, đơn hiện có rồi tạo lại toàn bộ dữ liệu mặc định. Hai tài khoản mẫu không bị xóa (mất thì tự tạo lại).
- Hai tài khoản mẫu được công khai có chủ đích để giáo viên đăng nhập thử. Ai đăng nhập cũng chỉ làm được trong phạm vi vai trò; dữ liệu hỏng thì bấm khôi phục.

## Cấu trúc thư mục

```text
├── index.html, about.html, detail.html, cart.html, admin.html
├── css/
│   ├── style.css        giao diện chung
│   ├── fx.css           hiệu ứng (gợn nước, chuyển trang…)
│   └── admin.css        giao diện quầy
├── js/
│   ├── config.js        Project URL + khóa PUBLIC của Supabase
│   ├── supabase.js      kết nối Supabase, hàm dùng chung
│   ├── layout.js        thanh menu, chân trang, số món trong giỏ
│   ├── fx.js            hiệu ứng
│   ├── home.js, detail.js, cart.js, admin.js
├── assets/
│   ├── logo.svg, logo-mark.svg
│   └── menu/            29 ảnh món (đã cắt gọn quanh món) + NGUON-ANH.md
├── supabase/
│   ├── schema.sql       tạo toàn bộ database + dữ liệu mẫu
│   └── make-admin.sql   gắn vai trò Quản trị / Nhân viên
├── bao-cao.html         Báo cáo có ảnh chụp (tạo bằng tools/tao-bao-cao.js)
├── nop-bai/             Báo cáo bản PDF và bản HTML một file
└── PRD.md, DESIGN.md, README.md, BAO_CAO.md, PROMPTS.md
```

---

## Hướng dẫn từng bước đưa lên mạng

Bạn chỉ cần trình duyệt. Làm lần lượt từ Bước 1 tới Bước 5.

> **Về bảo mật:** website chỉ dùng **Project URL** và **khóa public** (Publishable key). Không bao giờ dán **Secret key**, **service_role** hay **mật khẩu database** vào code, vào file .md, vào GitHub hay gửi cho ai.

### Bước 1 – Tạo database trên Supabase

1. Vào <https://supabase.com> → **Start your project** → đăng nhập bằng GitHub (hoặc email).
2. Bấm **New project**:
   - *Name*: `ben-tu`
   - *Database Password*: bấm **Generate a password**, lưu vào chỗ an toàn của riêng bạn (website không cần mật khẩu này).
   - *Region*: **Southeast Asia (Singapore)**.
   - Bấm **Create new project**, đợi khoảng 1–2 phút.
3. Bật đăng nhập ẩn danh cho khách: menu trái **Authentication** → **Sign In / Providers** (có bản ghi là *Providers*) → tìm **Allow anonymous sign-ins** → bật → **Save**.
4. Tạo bảng và dữ liệu: menu trái **SQL Editor** → **New query** → mở file `supabase/schema.sql` trong máy, chép **toàn bộ** nội dung, dán vào → bấm **Run**. Thấy *Success* là xong.
5. Kiểm tra: dòng kết quả cuối phải ra `{"so_ban":12, "so_don":6xx, "so_mon":29, "so_nhom":6}`. File cũng tự tạo hóa đơn giả lập 30 ngày và 2 tài khoản mẫu.

> Dự án này đã làm xong Bước 1–3 trên project Supabase `ben-tu`.

### Bước 2 – Tài khoản Quản trị và Nhân viên

`schema.sql` đã tự tạo 2 tài khoản mẫu (xem bảng ở trên). Chỉ làm các bước dưới nếu muốn thêm tài khoản riêng:

1. **Authentication** → **Users** → **Add user** → **Create new user**.
   - Nhập email và mật khẩu cho tài khoản **quản trị** (ví dụ email của bạn), tích **Auto Confirm User** → **Create user**.
   - Làm lại lần nữa cho tài khoản **nhân viên** (một email khác).
2. Mở file `supabase/make-admin.sql`, thay `quan-tri@example.com` và `nhan-vien@example.com` bằng 2 email vừa tạo.
3. **SQL Editor** → **New query** → dán nội dung file → **Run**. Kết quả phải ra 2 dòng: `admin` và `staff`.

> Không ghi mật khẩu của 2 tài khoản này vào file nào trong dự án.

### Bước 3 – Gắn Supabase vào website

1. Trong Supabase: **Project Settings** (bánh răng) → **API Keys**. Chép **Publishable key** (bắt đầu bằng `sb_publishable_...`).
   - Nếu chỉ thấy tab *Legacy*, dùng khóa **anon public**. **Không** dùng khóa *secret* hay *service_role*.
2. Chép **Project URL**: nút **Connect** ở đầu trang, hoặc **Project Settings** → **Data API** (dạng `https://abcxyz.supabase.co`).
3. Mở file `js/config.js`, thay 2 dòng:

   ```js
   SUPABASE_URL: 'https://abcxyz.supabase.co',
   SUPABASE_KEY: 'sb_publishable_xxxxxxxxxxxx',
   ```

4. Lưu file.

### Bước 4 – Đưa code lên GitHub và bật GitHub Pages

1. Vào <https://github.com> → đăng nhập → nút **+** góc phải → **New repository**.
   - *Repository name*: `ben-tu`
   - Chọn **Public** (đề bài yêu cầu repo công khai).
   - Không tích thêm gì → **Create repository**.
2. Trong trang repo vừa tạo, bấm link **uploading an existing file**.
3. Mở thư mục dự án trong máy, chọn **tất cả** file và thư mục **trừ**: thư mục `AgentKit...`, file `.zip`, file đề bài `.pdf`, thư mục `.claude`. Kéo thả vào trang GitHub.
4. Kéo xuống, bấm **Commit changes**.
5. Vào **Settings** → **Pages** → mục *Branch* chọn **main** và **/ (root)** → **Save**.
6. Đợi 1–2 phút, tải lại trang: GitHub hiện link dạng `https://<tên-tài-khoản>.github.io/ben-tu/`. Đó là website của bạn. Dán link này vào đầu README.md và BAO_CAO.md.

> Nếu máy đã cài Git và GitHub CLI, có thể dùng lệnh thay cho bước 2–4. Hỏi trợ lý AI để được hướng dẫn.

### Bước 5 – Kiểm tra và in mã QR bàn

1. Mở website → chọn vài món → "Xem món, gửi đơn" → gửi đơn thử.
2. Mở `.../admin.html` → đăng nhập tài khoản **nhân viên** → thấy đơn vừa gọi → bấm các bước, xác nhận tiền, mở hóa đơn → vào **Sơ đồ** thấy bàn vừa gọi đang "Có khách" → bấm **Trả bàn**.
3. Đăng nhập tài khoản **quản trị** → xem Tổng quan, Báo cáo doanh thu theo ngày, thử sửa giá một món.
4. Vào mục **Mã QR bàn** → **In mã QR** → in ra và dán lên từng bàn. Mã QR trỏ đúng về link GitHub Pages của bạn nên phải in **sau** khi đã bật GitHub Pages.

---

## Chạy thử trên máy (không bắt buộc)

Website là file tĩnh nên có thể mở bằng tiện ích **Live Server** của VS Code, hoặc bất kỳ máy chủ tĩnh nào. Cần điền `js/config.js` (Bước 3) thì thực đơn mới tải được dữ liệu.

## Ảnh món

29 ảnh món là ảnh chụp thật, lấy từ Wikimedia Commons với giấy phép cho dùng lại miễn phí. Nguồn và giấy phép từng ảnh ghi trong [`assets/menu/NGUON-ANH.md`](assets/menu/NGUON-ANH.md).

## Tài liệu đi kèm

| File | Nội dung |
|---|---|
| [PRD.md](PRD.md) | Yêu cầu sản phẩm: trang, chức năng, dữ liệu, bảo mật, tiêu chí nghiệm thu |
| [DESIGN.md](DESIGN.md) | Thiết kế: logo, màu, chữ, bố cục, thành phần giao diện, hiệu ứng |
| [BAO_CAO.md](BAO_CAO.md) | Báo cáo đồ án theo đúng các mục của đề |
| [PROMPTS.md](PROMPTS.md) | Nguyên văn các prompt đã dùng và kết quả, theo thứ tự |
