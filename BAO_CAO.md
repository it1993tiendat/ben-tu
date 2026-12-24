# BÁO CÁO ĐỒ ÁN CUỐI KHÓA

## Website và ứng dụng gọi món quán cà phê **Bến Tư**

| | |
|---|---|
| **Sinh viên** | Trần Lê Tiến Đạt |
| **Lớp** | AVC1_318C7N |
| **Đề tài** | Website quán cà phê hư cấu "Bến Tư", ven sông Quận 4, TP.HCM, có ứng dụng gọi món tại bàn |
| **Ngày nộp** | 24/12/2026 (hạn chót 27/12/2026) |
| **Website** | <https://it1993tiendat.github.io/ben-tu/> |
| **Báo cáo có ảnh chụp (xem tốt trên điện thoại)** | <https://it1993tiendat.github.io/ben-tu/bao-cao.html> |
| **Mã nguồn (GitHub, công khai)** | <https://github.com/it1993tiendat/ben-tu> |
| **Đăng nhập thử** | Bấm **Quản trị** trên thanh đầu trang. Quản trị: `quantri` / `BenTu2026` · Nhân viên: `nhanvien` / `BenTu2026` · Khách: không cần đăng nhập |
| **Công cụ hỗ trợ** | Trợ lý AI Claude (Claude Code), xem [PROMPTS.md](PROMPTS.md) |

---

## 1. Mô tả dự án và logo

### 1.1. Ý tưởng

**Bến Tư** là một quán cà phê **hư cấu** nằm ven kênh Bến Nghé, phía Bến Vân Đồn, Quận 4. Tên quán ghép từ "bến" (chỗ ghe xuống ghé vào) và "Tư" (cách người Sài Gòn gọi Quận 4). Quán mở 6:00–22:00, bán cà phê, trà, nước ép, điểm tâm sáng, cơm trưa, ăn xế chiều và bánh ngọt.

Dự án không chỉ là một trang giới thiệu có database, mà là một **ứng dụng gọi món thông minh**:

- Mỗi bàn dán một **mã QR**. Khách quét bằng camera điện thoại (iPhone, Android) hoặc iPad là mở thẳng thực đơn, website tự nhớ khách ngồi bàn nào.
- Khách chọn món, nhập tên và số điện thoại, chạm chọn bàn trên **sơ đồ bàn** (thấy bàn nào trống, bàn nào có khách), rồi trả **tiền mặt** hoặc **quét mã QR**.
- **Quầy** (quản trị và nhân viên) thấy đơn hiện ngay kèm tiếng báo: bàn số mấy, gọi món gì, trả tiền thế nào. Nhân viên xử lý đơn theo **quy trình chuẩn**, in hóa đơn, quản lý **sơ đồ quán** và trả bàn khi khách về. Quản trị quản lý thực đơn, giá, ảnh và xem **doanh thu theo ngày**.

> Mã QR thanh toán là **mã mô phỏng** (chứa mã đơn, số tiền, số bàn), không phải mã của ngân hàng hay ví điện tử nào và không trừ tiền thật. Quầy là bên xác nhận đã nhận tiền.

### 1.2. Logo

Logo được **tạo đầu tiên**, trước khi viết bất kỳ trang nào (Prompt 1), rồi dùng đúng file đó trên toàn website.

| File | Dùng ở đâu |
|---|---|
| `assets/logo-mark.svg` | Biểu tượng: favicon của mọi trang, thanh menu trên điện thoại, trang quầy, hóa đơn, thẻ mã QR bàn |
| `assets/logo.svg` | Logo đầy đủ (biểu tượng + chữ "Bến Tư" + "cà phê ven sông Quận 4"): thanh menu trên máy tính, chân trang, màn hình đăng nhập quầy |

![Logo Bến Tư](assets/logo.svg)

**Ý nghĩa:** khung vòm như mái kho cảng Quận 4; số **4** dựng từ những cây cọc bến; **mặt trời lặn** màu vàng ghe trên mặt sông; bên dưới là **bóng nước** gợn sóng. Màu chính: xanh rêu nước kênh `#1E5B54` và vàng mặt trời `#F0A830`. Hình mặt trời và mặt nước trong logo được dùng lại khắp website: mặt trời ở phần mở đầu chạy theo giờ thật, ảnh món cắt theo khung vòm, đường phân cách gợn sóng, hiệu ứng gợn nước.

---

![Trang Chủ trên máy tính](assets/bao-cao/may-tinh.jpg)

> Ảnh chụp đầy đủ các trang: <https://it1993tiendat.github.io/ben-tu/bao-cao.html>

## 2. Các trang của website

| # | Trang | File | Nội dung chính |
|---|---|---|---|
| 1 | **Trang Chủ** | `index.html` | Phần mở đầu có mặt trời chạy theo giờ và mặt sông gợn sóng; dải "Đang phục vụ" cho biết bữa hiện tại; khối mã QR "Gọi món bằng điện thoại" (trên máy tính); quét mã bàn thì mở thẳng thực đơn; **thực đơn** 29 món chia 6 nhóm, lọc theo nhóm, nhóm của buổi hiện tại tự lên đầu; nút **+** để chọn món, dải ảnh "Gợi ý lúc này" vuốt ngang |
| 2 | **Về Chúng Tôi** | `about.html` | Câu chuyện quán, trục "Một ngày ở Bến Tư", ba điều quán giữ, **Google Map** nhúng khu Bến Vân Đồn |
| 3 | **Chi tiết món** | `detail.html?id=<mã món>` | Ảnh lớn, tên, giá, giờ phục vụ, mô tả, thành phần, chọn số lượng, nút "Chọn món", món cùng nhóm |
| 4 | **Giỏ hàng** (trên web ghi là **"Món đã chọn"**, hợp với quán gọi món) | `cart.html` | Đổi số lượng, xóa món, form gọi món tối giản (tên, số điện thoại, sơ đồ chọn bàn, tiền mặt/QR), hộp thanh toán QR có tóm tắt đơn, danh sách "Đơn của bạn" tự cập nhật |
| 5 | **Quầy** | `admin.html` | Đăng nhập Quản trị / Nhân viên: Tổng quan, Đơn hàng, Sơ đồ quán, Thực đơn, Nhóm món, Mã QR bàn |

**Liên kết giữa các trang:** thanh menu ở mọi trang khách có cùng các mục **Trang Chủ – Thực đơn – Về Chúng Tôi – Món đã chọn (trang Giỏ hàng)** kèm số món đã chọn, và nút **Quản trị**; mục đang xem được gạch chân gợn sóng. Trên điện thoại có thêm thanh "Xem món, gửi đơn" nổi ở đáy màn hình. Từ thực đơn bấm tên món sang Chi tiết món; Chi tiết món có đường dẫn ngược "Thực đơn › Nhóm › Món". Trang quầy có link "Xem trang khách". Tất cả dùng đường dẫn tương đối nên chạy đúng trên GitHub Pages.

Giao diện dùng tốt trên điện thoại (375px), máy tính bảng (768px) và máy tính (1280px); trên điện thoại, trang quầy có thanh điều hướng ở đáy màn hình.

---

## 3. Chức năng

### 3.1. Database Supabase

Database dùng **Supabase** (PostgreSQL trên mạng). Toàn bộ được tạo bằng một file `supabase/schema.sql`:

| Bảng | Lưu gì |
|---|---|
| `categories` | 6 nhóm món và giờ phục vụ của từng nhóm |
| `menu_items` | 29 món: tên, giá, mô tả, thành phần, ảnh, còn hàng hay không |
| `cart_items` | Giỏ hàng của từng khách |
| `orders` | Đơn hàng: tại bàn/mang đi, số bàn, món, tổng tiền, trạng thái đơn, cách trả và trạng thái tiền |
| `cafe_tables` | Sơ đồ bàn: số bàn, khu, số ghế, trống/có khách, số khách, ngồi từ lúc nào |
| Storage `menu-images` | Ảnh món quản trị tải lên |

Hàm trong database: `place_order` (gọi món), `customer_mark_paid` (khách báo đã chuyển QR), `admin_stats` (số liệu tổng quan), `is_admin()`, `is_staff()`.

### 3.2. Các chức năng thêm / sửa / xóa dữ liệu

Đề yêu cầu tối thiểu 2 chức năng chỉnh sửa database. Dự án có nhiều hơn:

| Chức năng | Thao tác | Bảng | Ai làm |
|---|---|---|---|
| Thêm món vào giỏ | **INSERT** | `cart_items` | Khách |
| Đổi số lượng trong giỏ | **UPDATE** | `cart_items` | Khách |
| Xóa món khỏi giỏ | **DELETE** | `cart_items` | Khách |
| Gọi món | **INSERT** đơn + **DELETE** giỏ + **UPDATE** bàn (hàm `place_order`) | `orders`, `cart_items`, `cafe_tables` | Khách |
| Báo đã chuyển QR | **UPDATE** | `orders.payment_status` | Khách (chỉ đơn của mình) |
| Chuyển bước đơn, hủy đơn | **UPDATE** | `orders.status` | Quầy |
| Xác nhận đã nhận tiền | **UPDATE** | `orders.payment_status` | Quầy |
| Có khách, đổi số khách, trả bàn | **UPDATE** | `cafe_tables` | Quầy |
| Thêm / xóa bàn | **INSERT / DELETE** | `cafe_tables` | Quản trị |
| Thêm / sửa / xóa món, giá, ảnh, bật/tắt còn hàng | **INSERT / UPDATE / DELETE** | `menu_items`, Storage | Quản trị |
| Thêm / sửa / xóa nhóm món | **INSERT / UPDATE / DELETE** | `categories` | Quản trị |

### 3.3. Quy trình chuẩn ở quầy

1. Khách quét mã QR trên bàn → chọn món → giỏ hàng → nhập tên, số điện thoại → bàn đã chọn sẵn → chọn tiền mặt hoặc QR → **Gửi đơn tới quầy**. Bàn tự chuyển sang **Có khách**.
2. Quầy nghe tiếng báo, đơn mới hiện ngay với **số bàn**, món, ghi chú, cách trả tiền.
3. Nhân viên bấm nút bước kế tiếp: **Nhận đơn, bắt đầu pha chế → Món đã xong → Đã mang ra bàn N**. Khách thấy trạng thái đổi theo ngay trên điện thoại.
4. Thu tiền: tiền mặt thì bấm **Xác nhận đã nhận X ₫**; QR thì khách bấm "Tôi đã thanh toán", quầy kiểm tra rồi xác nhận.
5. Mở **Hóa đơn** để xem hoặc in (khổ 80mm): logo, mã đơn, giờ, bàn, khách, thu ngân, từng món, tổng cộng, cách trả tiền.
6. Khách về: vào **Sơ đồ quán**, bấm **Trả bàn** (nếu bàn còn tiền chưa thu, hệ thống hỏi lại).
7. Cuối ngày, quản trị mở **Báo cáo doanh thu theo ngày**: doanh thu, đã thu, chưa thu, tiền mặt, QR, số đơn tại bàn/mang đi, từng món bán được bao nhiêu phần; in báo cáo.

### 3.4. Vai trò Quản trị và Nhân viên

| Việc | Quản trị | Nhân viên |
|---|---|---|
| Đơn hàng: xem, chuyển bước, hủy, xác nhận tiền, hóa đơn | Có | Có |
| Sơ đồ quán: có khách, số khách, trả bàn | Có | Có |
| In mã QR bàn | Có | Có |
| Thêm, xóa bàn | Có | Không |
| Thêm/sửa/xóa món, giá, ảnh, nhóm món | Có | Không |
| Tổng quan, báo cáo doanh thu theo ngày | Có | Không |

Vai trò được gắn trong `app_metadata` của tài khoản, chỉ chủ project Supabase mới gắn được. `schema.sql` tạo sẵn 2 tài khoản mẫu (Quản trị và Nhân viên) để giáo viên đăng nhập thử; trang đăng nhập quầy có 3 nút to, bấm là vào. Khách không cần tài khoản.

### 3.4b. Dữ liệu mặc định và khôi phục

- Database luôn có dữ liệu mặc định: 6 nhóm, 29 món có ảnh, 12 bàn và **hóa đơn giả lập 30 ngày** (mỗi ngày 14–33 đơn, cuối tuần đông hơn, món đúng theo giờ phục vụ).
- Hàm `seed_default_data()` tạo dữ liệu này. Hàm `reset_demo_data()` (nút **Khôi phục dữ liệu mẫu** ở trang Tổng quan) xóa món, bàn, đơn rồi tạo lại từ đầu; database kiểm tra chỉ tài khoản Quản trị mới gọi được.

### 3.5. Bảo mật

- **Row Level Security** bật trên mọi bảng: khách chỉ xem/sửa giỏ và đơn của chính mình; chỉ quầy đổi trạng thái đơn và bàn; chỉ quản trị sửa thực đơn và xem doanh thu. Quyền được database kiểm tra, không chỉ ẩn nút trên giao diện.
- Website chỉ dùng **Project URL** và **khóa public** (Publishable key) trong `js/config.js`. Khóa bí mật (Secret key / service_role) và mật khẩu database **không** có trong code, file .md hay trên GitHub. File `.gitignore` chặn các file chứa thông tin bí mật.
- Tổng tiền do **database tự tính** từ giá trong bảng món, không tin số tiền gửi lên từ trình duyệt.
- Khách không cần tạo tài khoản: Supabase tự cấp tài khoản ẩn danh cho mỗi trình duyệt.

### 3.5b. Kiểm tra toàn bộ quy trình (24/12/2026, trên database thật)

| Vai trò | Đã thử | Kết quả |
|---|---|---|
| **Khách** | Quét mã bàn 8 → chọn món → tăng, giảm, bỏ món → gửi đơn, thanh toán QR → "Tôi đã thanh toán" | Đạt. Đơn tới quầy ngay, trạng thái "Chờ quầy xác nhận" |
| Khách (bảo mật) | Tự sửa trạng thái đơn, sửa giá món, xem thống kê, khôi phục dữ liệu, xem đơn người khác | Bị database chặn hết; khách chỉ thấy đơn của mình |
| **Nhân viên** | Nhận đơn → Pha chế → Sẵn sàng → Đã giao → Xác nhận nhận tiền → In hóa đơn → Trả bàn | Đạt. Chỉ thấy 3 mục: Đơn hàng, Sơ đồ, Mã QR bàn |
| Nhân viên (bảo mật) | Sửa giá, thêm món, xóa bàn, xem doanh thu | Bị chặn |
| Quy tắc giờ phục vụ | Đặt cơm trưa mang đi, giờ lấy 8:00 rồi 12:00 | 8:00 bị từ chối kèm giờ phục vụ của món; 12:00 đặt được |
| Đăng nhập, nhóm món | Đăng nhập sai mật khẩu; xóa nhóm còn món | Báo sai rõ ràng; không cho xóa nhóm còn món |
| **Quản trị** | Thêm, sửa giá, tạm hết, xóa món; thêm/xóa nhóm món; thêm/xóa bàn; tải ảnh lên kho; xem tổng quan, báo cáo; khôi phục dữ liệu mẫu | Đạt |
| Lỗi tìm thấy | Quản trị không xóa được ảnh cũ trong kho ảnh (thiếu quyền xem danh sách file) | Đã sửa: thêm quy tắc "menu-images: quản trị xem" |

### 3.6. Giao diện và hiệu ứng

- Ảnh món là **ảnh chụp thật** (Wikimedia Commons, giấy phép cho dùng lại miễn phí), đã cắt sát vào món; nguồn ghi riêng trong `assets/menu/NGUON-ANH.md`, không hiện chữ bản quyền trên giao diện.
- Phần mở đầu Trang Chủ là cảnh sông đổi theo giờ thật: sáng vàng nhạt, trưa trong, chiều hoàng hôn cam đỏ, tối có trăng sao; có tia nắng, mây, đàn chim và vệt nắng trên sông.
- Hiệu ứng xoay quanh hình mặt nước của logo: mặt sông gợn sóng theo con trỏ và khi chạm, chữ "Bến Tư" trồi lên từ mặt nước, chuyển trang bằng màn nước, chiếc ghe chạy theo thanh cuộn, ảnh món nghiêng 3D có vệt sáng. Nút **Hiệu ứng** trên thanh menu để bật/tắt; tự tắt khi máy bật chế độ giảm chuyển động.
- Đơn và bàn cập nhật **tức thì** giữa khách và quầy nhờ Supabase Realtime.

### 3.7. Google Map

Trang **Về Chúng Tôi** nhúng Google Map khu Bến Vân Đồn, Quận 4 (iframe, có `title` cho trình đọc màn hình).

---

## 4. Các file .md và vai trò

| File | Vai trò |
|---|---|
| **PRD.md** | *Product Requirements Document* – "bản yêu cầu sản phẩm": mục tiêu, người dùng, các trang, toàn bộ chức năng khách (F1–F9) và quầy (A1–A14), quy tắc nghiệp vụ, vai trò và quy trình chuẩn, thiết kế từng bảng database, quy tắc Row Level Security và khóa, tiêu chí nghiệm thu, đối chiếu với đề bài. Trả lời câu hỏi "làm **cái gì**". Mọi bước viết code đều dựa vào file này. |
| **DESIGN.md** | "Sổ tay thiết kế": ý tưởng "Chiều trên bến", quy tắc dùng logo, bảng màu (đã kiểm tra độ tương phản), kiểu chữ, bố cục từng trang, mô tả từng thành phần giao diện (nút, sơ đồ bàn, hộp thanh toán, hóa đơn…), ảnh món, hiệu ứng, chất lượng tối thiểu và ghi chú quá trình thiết kế. Trả lời câu hỏi "trông **thế nào**", giúp các trang làm sau đồng bộ với trang làm trước. |
| **README.md** | Giới thiệu dự án, cấu trúc thư mục và **hướng dẫn từng bước**: tạo database Supabase, tạo tài khoản quầy, gắn khóa public, đưa lên GitHub và bật GitHub Pages, in mã QR bàn. |
| **BAO_CAO.md** | File này: báo cáo theo đúng các mục đề yêu cầu. |
| **PROMPTS.md** | Nguyên văn từng prompt đã gửi cho trợ lý AI theo đúng thứ tự, kèm tóm tắt kết quả. |
| `assets/menu/NGUON-ANH.md` | Nguồn và giấy phép của từng ảnh món. |

---

## 5. Thứ tự các prompt và kết quả

Nguyên văn đầy đủ của từng prompt nằm trong [PROMPTS.md](PROMPTS.md). Bảng dưới tóm tắt theo thứ tự.

| # | Yêu cầu (tóm tắt) | Kết quả chính |
|---|---|---|
| 1 | Đọc đề, nêu yêu cầu dự án; tạo logo, PRD.md, DESIGN.md trước rồi dừng chờ duyệt | Phân tích đề (tiêu chí chấm, lỗi trừ điểm); **tạo logo** `logo-mark.svg`, `logo.svg`; viết PRD.md, DESIGN.md, PROMPTS.md |
| 2 | Gửi thông tin dự án cũ để tham khảo; nhắc phải đưa lên GitHub và Supabase | Xác nhận cách nộp; dùng project Supabase mới, không dùng và không lưu thông tin cũ; khuyên đổi mật khẩu đã lộ |
| 3 | Hỏi có cần đăng nhập/kết nối gì không | Giải thích chỉ cần Project URL và khóa public; đề xuất cài GitHub CLI |
| 4 | Quán ven sông Quận 4, thực đơn đồ ăn đồ uống theo buổi, trang admin đầy đủ | PRD 1.1: 29 món, 6 nhóm có giờ phục vụ, trang quản trị 9 chức năng; DESIGN: mặt trời theo giờ |
| 5 | Dùng skill thiết kế UI/UX | Dùng skill frontend-design có sẵn |
| 6 | Duyệt, viết code | Viết `schema.sql`, 4 trang khách, trang quản trị, CSS/JS dùng chung; chạy thử trên máy |
| 7 | Dùng bộ skill tải sẵn, hiệu ứng "4D, 5D" | Đọc tài liệu skill (không chạy script lạ); thêm nghiêng 3D, parallax, bóng chữ phản chiếu |
| 8 | Hỏi đã áp dụng skill nào | Trả lời skill đã dùng và những gì đã áp dụng |
| 9 | Ảnh món thật, không dùng ảnh AI | Tìm ảnh chụp thật có giấy phép miễn phí trên Wikimedia Commons |
| 10 | Nâng cấp hiệu ứng, giao diện bắt mắt hơn | Tìm ra máy đang tắt hiệu ứng; thêm nút Hiệu ứng, mặt sông gợn sóng, chữ trồi lên, chuyển trang màn nước, ghe chạy theo cuộn |
| 11 | Gọi món tại bàn, trả tiền mặt hoặc QR, quầy thấy bàn số mấy gọi gì | Đơn có bàn, cách trả, trạng thái tiền; hộp thanh toán QR mô phỏng; quầy nhận đơn tức thì có tiếng báo, xác nhận tiền |
| 12 | Khách quét mã ra thực đơn, dùng tốt trên điện thoại/iPad | Mã QR từng bàn (`index.html?ban=N`), mục in Mã QR bàn; kiểm tra trên điện thoại, iPad |
| 13 | Admin quản lý đủ dữ liệu, ảnh, giá; vai trò quản trị và nhân viên khác nhau | Thêm vai trò Nhân viên, hàm `is_staff()`, phân quyền bằng RLS |
| 14 | Tự thêm dữ liệu và ảnh đầy đủ, làm xong trên máy rồi mới đưa lên mạng | Dữ liệu mẫu đầy đủ trong `schema.sql`; thống nhất thứ tự làm |
| 15 | Ghi tên sinh viên và lớp | Tên, lớp ở chân trang, README, PRD, BAO_CAO |
| 16 | Hộp thanh toán có tóm tắt đơn; bỏ chữ "thử nghiệm/đồ án" | Tóm tắt món, số lượng, ghi chú, tổng tiền; bỏ chữ thử nghiệm trên giao diện khách |
| 17 | Ảnh miễn phí, không hiện chữ bản quyền | Tải 29 ảnh thật miễn phí; nguồn chỉ ghi trong file riêng; phóng to ảnh thực đơn |
| 18 | Quy trình chuẩn: quản trị (menu, doanh thu ngày), nhân viên (xác nhận món, hóa đơn) | Thanh tiến độ và nút bước kế tiếp, hóa đơn in được, báo cáo doanh thu theo ngày; README, kiểm thử điện thoại và iPad |
| 19 | Trang khách tối giản (tên, SĐT, chọn bàn trống); sơ đồ quán, số khách, trả bàn | Bảng `cafe_tables`, sơ đồ chọn bàn cho khách, mục Sơ đồ quán cho quầy, bàn tự chuyển "có khách" khi gọi món |
| 20 | Ảnh bỏ phần thừa, chỉ giữ món | Cắt lại 29 ảnh sát vào món, bỏ nền, bàn ghế, logo quán khác; viết BAO_CAO.md |
| 21 | Quét mã phải vào thực đơn ngay; Trang Chủ có mã QR để quét đặt món | Quét mã bàn mở thẳng thực đơn; khối mã QR trên Trang Chủ; thanh gửi đơn nổi trên điện thoại |
| 22 | Đưa lên mạng thì điện thoại quét có ra món không? | Giải thích cần đủ GitHub Pages (trang web) và Supabase (dữ liệu) |
| 23 | Bắt đầu làm Supabase | Kiểm tra máy, mở trang Supabase để sinh viên tự đăng nhập |
| 24 | Đã đăng nhập xong | Điền sẵn form tạo project `ben-tu` |
| 25 | Đã tạo xong project | Project chạy tốt; mật khẩu database không ghi vào bất kỳ file nào |
| 26 | Dữ liệu mặc định, hóa đơn giả lập 30 ngày, phòng khi lỡ xóa hết | Hàm `seed_default_data()`, nút **Khôi phục dữ liệu mẫu** cho Quản trị |
| 27 | Tự chạy SQL giúp | Sửa lỗi ký tự trong schema.sql rồi chạy trên Supabase thật: 6 nhóm, 29 món, 12 bàn, 635 đơn; bật RLS |
| 28 | Tài khoản mẫu Quản trị, Nhân viên để thầy kiểm tra | 2 tài khoản mẫu tạo sẵn; khách không cần tài khoản |
| 29 | Làm GitHub luôn | Kiểm tra không lọt thông tin bí mật; lưu bản đầu vào Git; cài GitHub CLI |
| 30 | Không thấy mã đăng nhập GitHub | Chỉ chỗ xem mã trong tab Terminal và cách nhập |
| 31 | Dùng GitHub Desktop được không? | Được, nhưng cách đang làm chỉ còn một bước nên làm tiếp |
| 32 | (Ảnh: GitHub báo đăng nhập thành công) | Tạo repo công khai `ben-tu`, bật GitHub Pages, điền link vào báo cáo |
| 33 | Nút Quản trị lên đầu trang; ghi rõ tài khoản mẫu | Nút Quản trị trên thanh đầu trang; bảng tài khoản `quantri` / `nhanvien`, mật khẩu `BenTu2026`; đăng nhập bằng tên ngắn |
| 34 | Giao diện xem trên điện thoại ổn chưa, xếp hàng dọc hay ô 2–4 món? | Khuyên giữ hàng dọc vì tên món dài, nhưng thu gọn cho mỗi màn hình thấy nhiều món hơn |
| 35 | Trang chủ đẹp hơn, vuốt lướt hấp dẫn hơn; review 3 vai trò | Dải ảnh "Gợi ý lúc này" vuốt ngang, danh sách gọn, nhóm món dính; review đạt, sửa lỗi quyền xóa ảnh |
| 36 | Trang đăng nhập quầy rõ ràng hơn | 3 nút to: vào Quản trị, Nhân viên, Khách |
| 37 | Chân trang không cần link Quản trị nữa | Bỏ link ở chân trang, giữ nút trên đầu trang |
| 38 | Đang dùng skill gì để thiết kế? | Trả lời: skill frontend-design có sẵn; thư mục tải về chỉ đọc tham khảo |
| 39 | Quán gọi món, đừng dùng chữ "giỏ hàng" | Đổi thành "Món đã chọn", "Chọn món", "Xem món, gửi đơn"; biểu tượng phiếu gọi món |
| 40 | Realtime chưa, GitHub và database đẩy hết chưa? | Chạy lại schema.sql; thử realtime 2 chiều đạt |
| 41 | Chân trang ghi dòng nộp đồ án và ngày | Thêm "Nộp đồ án tốt nghiệp môn – Ngày 24/12/2026" |
| 42 | Tự quét bằng điện thoại, nhờ xem quầy có nhận không | Mở trang Nhân viên trên web thật chờ đơn |
| 43 | Đã gửi đơn | Đơn BT-0665 hiện ngay ở quầy |
| 44 | Kiểm tra thông tin có khớp không | Khớp hoàn toàn: bàn 3, 3 món, 136.000 ₫, tiền mặt |
| 45 | Viết trang báo cáo đầy đủ, có ảnh chụp, xem trên điện thoại là chính | Trang [bao-cao.html](bao-cao.html) với 20 ảnh chụp màn hình thật |
| 46 | Nâng cấp thiết kế bắt mắt hơn | Cảnh sông mới: màu trời theo từng buổi, tia nắng, mây, chim, vệt nắng; sửa lỗi hình cụt mép phải |
| 47 | Review và tiếp tục nâng cấp website | Về Chúng Tôi có ảnh; Chi tiết món gọn; sửa chữ rớt dòng ở trang quầy |
| 48 | Đọc kỹ đề, có cần Cloudflare không? | Đối chiếu lại toàn bộ đề; GitHub Pages là đủ |
| 49 | Bổ sung cho đủ yêu cầu | Tách từng prompt thành từng dòng, sửa chỗ cũ trong báo cáo |
| 50 | Nộp báo cáo HTML được không hay bắt buộc PDF? | Đề không quy định; có cả .md, trang HTML và bản PDF |
| 51 | Khôi phục dữ liệu mẫu | Đã khôi phục: 6 nhóm, 29 món, 12 bàn trống, 624 đơn mẫu trong 30 ngày |

---

## 6. Đối chiếu với tiêu chí chấm điểm

| Tiêu chí | Điểm | Đáp ứng |
|---|---|---|
| Tối thiểu 3 trang | 3 | 4 trang khách (Trang Chủ, Về Chúng Tôi, Chi tiết món, Giỏ hàng – ghi là "Món đã chọn") + trang Quầy, liên kết đầy đủ |
| Có database | 3 | Supabase: 5 bảng + kho ảnh, Row Level Security |
| Tối thiểu 2 chức năng chỉnh sửa database | 2 | Thêm/sửa/xóa giỏ hàng, gọi món, đổi trạng thái đơn, xác nhận tiền, sơ đồ bàn, quản lý món và nhóm món (mục 3.2) |
| Google Map hoặc YouTube | 0,5 | Google Map Bến Vân Đồn ở trang Về Chúng Tôi |
| File .md | 0,5 | PRD.md, DESIGN.md, README.md, BAO_CAO.md, PROMPTS.md |
| GitHub công khai | 0,5 | Repo Public: <https://github.com/it1993tiendat/ben-tu> |
| Deploy | 0,5 | GitHub Pages: <https://it1993tiendat.github.io/ben-tu/> |
| Trừ điểm: trang không liên kết | −0,5 | Không bị trừ: thanh menu giống nhau ở mọi trang khách |
| Trừ điểm: thương hiệu hư cấu không có logo / logo không thống nhất | −0,5 | Không bị trừ: logo tạo trước tiên, dùng cùng một file ở mọi trang, hóa đơn, mã QR bàn |

---

## 7. Hạn chế và hướng phát triển

- **Thanh toán QR đang là mô phỏng.** Muốn nhận tiền thật cần đăng ký cổng thanh toán (VietQR của ngân hàng, MoMo, ZaloPay…) và để máy chủ nhận thông báo đã chuyển tiền, tự chuyển đơn sang "đã thanh toán".
- **Nhận biết khách tự động bằng con chip / cảm biến ở bàn** (ý tưởng của sinh viên): gắn cảm biến hoặc thẻ NFC ở mỗi bàn để biết bàn có người hay không, tự cập nhật sơ đồ quán, không cần nhân viên bấm "Trả bàn". Cần phần cứng thật nên chưa làm trong đồ án.
- Thêm thông báo đẩy (push) tới điện thoại nhân viên khi có đơn mới; in hóa đơn thẳng ra máy in nhiệt ở quầy.
- Báo cáo theo tuần/tháng, xuất file Excel.
- Khách tích điểm theo số điện thoại.
