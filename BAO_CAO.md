# Báo cáo đồ án: Website quán cà phê Bến Tư

- **Học viên:** Trần Lê Tiến Đạt
- **Lớp:** AVC1_318C7N
- **Ngày nộp:** 24/12/2026
- **Website:** <https://it1993tiendat.github.io/ben-tu/>
- **GitHub:** <https://github.com/it1993tiendat/ben-tu>
- **Báo cáo dạng trang web:** <https://it1993tiendat.github.io/ben-tu/bao-cao.html>

## 1. Mô tả dự án

- **Lĩnh vực:** Quán ăn uống: cà phê, điểm tâm, cơm trưa, ăn xế.
- **Thương hiệu:** Bến Tư, quán cà phê hư cấu ven sông ở Bến Vân Đồn, Quận 4, TP.HCM.
- **Website dùng để:** Giới thiệu quán và gọi món. Khách quét mã QR ở bàn, chọn món, gửi đơn bằng điện thoại.
- **Công nghệ:** HTML, CSS, JavaScript.
- **Database:** Supabase: `bmnbnyxobnitunehkiru.supabase.co`. File tạo 5 bảng: [supabase/schema.sql](supabase/schema.sql)
- **Mã nguồn:** Đã đưa lên GitHub, chế độ công khai (Public): <https://github.com/it1993tiendat/ben-tu>
- **Deploy:** GitHub Pages: <https://it1993tiendat.github.io/ben-tu/>

<img src="assets/logo-mark.svg" alt="Logo Bến Tư" width="104">

**Logo** tự thiết kế: số 4 là Quận 4, đứng trên mặt sông lúc mặt trời lặn, trong khung vòm của kho cảng. Logo này dùng chung cho mọi trang.

## 2. Các trang trong dự án

| [Trang Chủ](https://it1993tiendat.github.io/ben-tu/) | [Về Chúng Tôi](https://it1993tiendat.github.io/ben-tu/about.html) | [Google Map](https://it1993tiendat.github.io/ben-tu/about.html#ban-do) |
|:---:|:---:|:---:|
| <img src="assets/bao-cao/trang-chu.jpg" alt="Trang Chủ" width="200"> | <img src="assets/bao-cao/ve-chung-toi.jpg" alt="Về Chúng Tôi" width="200"> | <img src="assets/bao-cao/ban-do.jpg" alt="Google Map" width="200"> |
| Giới thiệu quán và thực đơn 29 món. | Câu chuyện quán, giờ phục vụ. | Nằm trong trang Về Chúng Tôi. |

| [Chi tiết món](https://it1993tiendat.github.io/ben-tu/detail.html?id=com-tam-suon) | [Món đã chọn](https://it1993tiendat.github.io/ben-tu/cart.html) | [Quản trị](https://it1993tiendat.github.io/ben-tu/admin.html) |
|:---:|:---:|:---:|
| <img src="assets/bao-cao/chi-tiet-mon.jpg" alt="Chi tiết món" width="200"> | <img src="assets/bao-cao/mon-da-chon.jpg" alt="Món đã chọn" width="200"> | <img src="assets/bao-cao/dang-nhap.jpg" alt="Quản trị" width="200"> |
| Ảnh, giá, mô tả, thành phần. | Giỏ món, gửi đơn, thanh toán. | Dành cho chủ quán và nhân viên. |

## 3. Các chức năng

Dữ liệu lưu trên Supabase gồm 5 bảng: món, nhóm món, món đã chọn, đơn hàng, bàn.

### Khách hàng

- Quét mã QR ở bàn để mở thực đơn, lọc món theo nhóm
- Chọn món (`insert`)
- Đổi số lượng (`update`)
- Bỏ món (`delete`)
- Gửi đơn tại bàn hoặc mang đi (`insert`)
- Thanh toán tiền mặt hoặc QR (mô phỏng), theo dõi trạng thái đơn

| Chọn món | Chọn bàn | Thanh toán QR | Theo dõi đơn |
|:---:|:---:|:---:|:---:|
| <img src="assets/bao-cao/thuc-don.jpg" alt="Chọn món" width="200"> | <img src="assets/bao-cao/chon-ban.jpg" alt="Chọn bàn" width="200"> | <img src="assets/bao-cao/thanh-toan-qr.jpg" alt="Thanh toán QR" width="200"> | <img src="assets/bao-cao/don-cua-ban.jpg" alt="Theo dõi đơn" width="200"> |

### Nhân viên

- Nhận đơn mới ngay khi khách gửi, không cần tải lại trang
- Cập nhật trạng thái đơn, xác nhận đã thu tiền, trả bàn (`update`)
- In hóa đơn, in mã QR cho từng bàn

| Xử lý đơn | Sơ đồ bàn | Hóa đơn | Mã QR bàn |
|:---:|:---:|:---:|:---:|
| <img src="assets/bao-cao/don-hang.jpg" alt="Xử lý đơn" width="200"> | <img src="assets/bao-cao/so-do-quan.jpg" alt="Sơ đồ bàn" width="200"> | <img src="assets/bao-cao/hoa-don.jpg" alt="Hóa đơn" width="200"> | <img src="assets/bao-cao/ma-qr-ban.jpg" alt="Mã QR bàn" width="200"> |

### Quản trị

- Thêm, sửa, xóa món, giá, ảnh, nhóm món, bàn (`insert`, `update`, `delete`)
- Xem doanh thu theo ngày, món bán chạy
- Khôi phục dữ liệu mẫu

| Sửa món | Doanh thu theo ngày |
|:---:|:---:|
| <img src="assets/bao-cao/sua-mon.jpg" alt="Sửa món" width="200"> | <img src="assets/bao-cao/doanh-thu.jpg" alt="Doanh thu theo ngày" width="200"> |

Tài khoản dùng thử ở [trang Quản trị](https://it1993tiendat.github.io/ben-tu/admin.html): **quantri** hoặc **nhanvien**, mật khẩu **BenTu2026**.

## 4. Các file .md

| File | Tác dụng |
|---|---|
| [PRD.md](PRD.md) | Bản yêu cầu sản phẩm: website làm gì, có trang nào, chức năng và database ra sao. AI dựa vào đây để viết code đúng yêu cầu. |
| [DESIGN.md](DESIGN.md) | Quy định thiết kế: logo, màu, chữ, bố cục, hiệu ứng. Giúp mọi trang đồng bộ. |
| [README.md](README.md) | Giới thiệu dự án và hướng dẫn cài đặt. |
| [PROMPTS.md](PROMPTS.md) | Nguyên văn các prompt theo thứ tự và kết quả. |
| [BAO_CAO.md](BAO_CAO.md) | Báo cáo dạng văn bản. |
| [NGUON-ANH.md](assets/menu/NGUON-ANH.md) | Nguồn các ảnh món. |

## 5. Thứ tự các prompt và kết quả

Bảng tóm tắt từng prompt theo thứ tự. Nguyên văn có trong [PROMPTS.md](PROMPTS.md).

| # | Prompt (tóm tắt) | Kết quả |
|---|---|---|
| 1 | Đọc đề, nêu yêu cầu dự án; tạo logo, PRD.md, DESIGN.md trước rồi dừng chờ duyệt | Đọc đề; **tạo logo** `logo-mark.svg`, `logo.svg`; viết PRD.md, DESIGN.md, PROMPTS.md |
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
| 15 | Ghi tên học viên và lớp | Tên, lớp ở chân trang, README, PRD, BAO_CAO |
| 16 | Hộp thanh toán có tóm tắt đơn; bỏ chữ "thử nghiệm/đồ án" | Tóm tắt món, số lượng, ghi chú, tổng tiền; bỏ chữ thử nghiệm trên giao diện khách |
| 17 | Ảnh miễn phí, không hiện chữ bản quyền | Tải 29 ảnh thật miễn phí; nguồn chỉ ghi trong file riêng; phóng to ảnh thực đơn |
| 18 | Quy trình chuẩn: quản trị (menu, doanh thu ngày), nhân viên (xác nhận món, hóa đơn) | Thanh tiến độ và nút bước kế tiếp, hóa đơn in được, báo cáo doanh thu theo ngày; README, kiểm thử điện thoại và iPad |
| 19 | Trang khách tối giản (tên, SĐT, chọn bàn trống); sơ đồ quán, số khách, trả bàn | Bảng `cafe_tables`, sơ đồ chọn bàn cho khách, mục Sơ đồ quán cho quầy, bàn tự chuyển "có khách" khi gọi món |
| 20 | Ảnh bỏ phần thừa, chỉ giữ món | Cắt lại 29 ảnh sát vào món, bỏ nền, bàn ghế, logo quán khác; viết BAO_CAO.md |
| 21 | Quét mã phải vào thực đơn ngay; Trang Chủ có mã QR để quét đặt món | Quét mã bàn mở thẳng thực đơn; khối mã QR trên Trang Chủ; thanh gửi đơn nổi trên điện thoại |
| 22 | Đưa lên mạng thì điện thoại quét có ra món không? | Giải thích cần đủ GitHub Pages (trang web) và Supabase (dữ liệu) |
| 23 | Bắt đầu làm Supabase | Kiểm tra máy, mở trang Supabase để học viên tự đăng nhập |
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
| 52 | Báo cáo ghi quá nhiều, viết lại ngắn gọn theo đúng nội dung đề yêu cầu, kèm hình | Báo cáo HTML và PDF còn đúng 5 mục của đề, bỏ các phần thừa |
| 53 | Rút gọn BAO_CAO.md cho khớp bản HTML | BAO_CAO.md còn đúng 5 mục, cùng nội dung và hình với bản HTML |
| 54 | Kiểm tra kỹ lại đã đủ yêu cầu đề bài chưa | Thử trên web thật: các trang, database, thêm/sửa/xóa, Google Map, GitHub đều đạt; sửa một lỗi nhỏ trong Console khi chuyển trang |
| 55 | Thêm ngày nộp vào báo cáo; nộp 1 file HTML và 1 file PDF, nội dung khớp nhau | Thêm ngày nộp 24/12/2026; PDF xuất thẳng từ file HTML nên nội dung giống nhau |
| 56 | Viết đoạn tin nhắn gửi báo cáo; đính kèm HTML hay PDF | Viết tin nhắn nộp bài kèm 2 link; đính kèm 1 file PDF là đủ |
| 57 | Viết ngắn hơn; báo cáo đã ghi rõ GitHub và Supabase chưa | Rút ngắn tin nhắn; Supabase đã ghi rõ, GitHub mới có link |
| 58 | Thêm dòng mã nguồn GitHub vào báo cáo | Mục 1 ghi rõ database Supabase, mã nguồn trên GitHub công khai, deploy GitHub Pages |
| 59 | Điền luôn link database Supabase vào báo cáo | Mục 1 có địa chỉ project Supabase và link file tạo database |
| 60 | Hỏi lại đã đủ yêu cầu đề bài chưa | Đã đủ; việc còn lại là gửi bài |
| 61 | Soạn tin nhắn ngắn gọn để nộp bài | Tin nhắn có link GitHub, link website, file PDF đính kèm |
| 62 | Sửa "Sinh viên" thành "Học viên" | Đã đổi trong báo cáo HTML, PDF và các file .md |
