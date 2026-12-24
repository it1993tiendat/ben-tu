# DESIGN – Giao diện website Bến Tư

> **DESIGN.md là gì?** Là "sổ tay thiết kế": quy định logo, màu, kiểu chữ, bố cục từng trang và cách các thành phần (nút, thực đơn, giỏ hàng) trông ra sao. Nhờ có file này, các trang làm sau vẫn đồng bộ với các trang làm trước, và ai đọc cũng biết vì sao giao diện được chọn như vậy. PRD.md trả lời câu hỏi "làm **cái gì**", còn DESIGN.md trả lời "trông **thế nào**".

---

## 1. Ý tưởng chủ đạo: "Chiều trên bến"

Bến Tư không phải quán cà phê "vintage kem nâu" chung chung. Thứ riêng của quán là **mặt nước kênh Bến Nghé lúc chiều**: nước xanh rêu, mặt trời vàng cam rơi xuống phía Quận 1, cọc bến, kho cảng cũ. Mọi lựa chọn bên dưới đều lấy từ cảnh đó.

Quán mở từ sáng tới tối, nên **mặt trời trong logo cũng là chiếc đồng hồ** của website: buổi sáng mặt trời thấp bên trái, trưa lên cao, chiều hạ xuống sông, tối là trăng. Vị trí đó báo cho khách biết quán đang phục vụ bữa nào.

Bốn nguyên tắc:

1. **Đường mặt nước là điểm nhấn duy nhất.** Phần mở đầu Trang Chủ có một đường chân trời chia trời và nước; tên quán in phía trên, bóng của nó in ngược, mờ dần dưới nước. Chỗ "táo bạo" chỉ có ở đây, phần còn lại giữ yên tĩnh.
2. **Thực đơn đọc như tấm bảng giá treo ở quán**, không phải lưới thẻ sản phẩm: mỗi món một dòng, tên bên trái, giá bên phải, nối bằng hàng chấm.
3. **Viết như người bán quán nói chuyện**: câu ngắn, rõ, không quảng cáo quá lời. Nút ghi đúng việc nó làm ("Chọn món", "Gửi đơn tới quầy").
4. **Trang quản trị là "quầy pha chế"**: cùng màu, cùng logo với trang khách nhưng dày thông tin hơn, ưu tiên đọc nhanh và bấm nhanh. Đơn mới phải nổi bật nhất.

## 2. Logo

Logo được tạo **trước** khi làm website và chỉ dùng đúng hai file này:

| File | Dùng ở đâu |
|---|---|
| `assets/logo-mark.svg` | Biểu tượng: favicon (icon trên tab trình duyệt), thanh menu trên điện thoại, hình minh họa trang Về Chúng Tôi |
| `assets/logo.svg` | Logo đầy đủ (biểu tượng + chữ): thanh menu trên máy tính, chân trang, màn hình đăng nhập quản trị, báo cáo |

**Ý nghĩa**

- **Khung vòm**: lấy từ khung cửa sổ vòm của các dãy kho cảng cũ ven sông Quận 4.
- **Số 4** (Quận Tư): nét đứng của số 4 là một **cọc bến** cắm thẳng xuống nước.
- **Mặt trời lặn** vàng cam trên đường chân trời, có **bóng phản chiếu** dưới nước, và một **gợn sóng** ở đáy.
- **Chữ "Bến Tư"**: kiểu chữ Bricolage Grotesque, đậm, hẹp ngang, gợi bảng hiệu sơn tay ở các quán ven đường Sài Gòn. Dòng phụ: "cà phê ven sông Quận 4".

**Quy tắc dùng**

- Không đổi màu, không kéo méo, không xoay, không thêm hiệu ứng đổ bóng.
- Chừa khoảng trống quanh logo ít nhất bằng ½ chiều rộng nét số 4.
- Biểu tượng nhỏ nhất: cao 28px. Logo đầy đủ nhỏ nhất: cao 40px.
- Trên nền tối (`Sông đêm`), dùng logo đầy đủ với chữ màu `Mặt nước` (#F3F6F1); biểu tượng giữ nguyên màu.
- Trên website, chữ trong logo được hiển thị bằng font web đã nạp sẵn. Khi mở riêng file `logo.svg` mà máy không có mạng, chữ có thể hiện bằng font dự phòng; phần biểu tượng thì luôn đúng.

## 3. Màu sắc

| Tên | Mã | Vai trò |
|---|---|---|
| Sông đêm | `#12302C` | Chữ chính, nền chân trang |
| Nước kênh | `#1E5B54` | Màu thương hiệu: thanh menu đang chọn, nút chính, liên kết |
| Lòng sông | `#164842` | Phần "nước" trong phần mở đầu, trạng thái nút khi rê chuột |
| Sương sông | `#E3E9E1` | Nền trang |
| Mặt nước | `#F3F6F1` | Nền khối nội dung (giỏ hàng, form), chữ trên nền tối |
| Vàng ghe | `#F0A830` | Điểm nhấn: mặt trời, số đếm trên giỏ hàng, viền khi bấm Tab (focus). Chỉ dùng cho mảng nhỏ, không dùng làm màu chữ trên nền sáng |
| Cà phê phin | `#5A3A28` | Giá tiền, nhãn nhóm món |

Màu trạng thái: thành công `#2F7D4F`, lỗi `#B3261E` (luôn đi kèm chữ, không chỉ dựa vào màu).

Màu trạng thái đơn (dùng cho nhãn ở trang quản trị và "Đơn của bạn"; luôn có chữ đi kèm):

| Trạng thái | Nền nhãn | Chữ |
|---|---|---|
| Mới | Vàng ghe `#F0A830` | Sông đêm |
| Đang pha chế | `#CFE0DA` | Nước kênh |
| Sẵn sàng | `#2F7D4F` | Mặt nước |
| Đã lấy | `#D5D9D4` | Sông đêm |
| Đã hủy | `#F3D6D3` | `#8A1C14` |

**Độ tương phản** (chuẩn WCAG AA, chữ thường cần ≥ 4,5:1):

- Sông đêm trên Sương sông ≈ 11:1 ✔
- Mặt nước trên Nước kênh ≈ 7:1 ✔ (chữ trên nút chính)
- Sông đêm trên Vàng ghe ≈ 7:1 ✔ (số trên huy hiệu giỏ hàng)
- Cà phê phin trên Sương sông ≈ 8:1 ✔

## 4. Kiểu chữ

Cả hai font đều có đủ dấu tiếng Việt, nạp từ Google Fonts.

| Font | Vai trò |
|---|---|
| **Bricolage Grotesque** (đậm 700–800, hẹp ngang) | Tên quán, tiêu đề trang, tên nhóm món, giá lớn ở trang chi tiết |
| **Be Vietnam Pro** (400, 500, 600) | Toàn bộ chữ thường, nút, form, thực đơn |

Thang cỡ chữ (tỷ lệ ~1,25):

| Dùng cho | Cỡ (máy tính / điện thoại) | Giãn dòng |
|---|---|---|
| Tên quán ở phần mở đầu | 120px / 64px | 0,9 |
| Tiêu đề trang (H1) | 56px / 38px | 1,05 |
| Tiêu đề mục (H2) | 36px / 28px | 1,15 |
| Tên nhóm món, H3 | 23px / 20px | 1,25 |
| Chữ thường | 17px / 16px | 1,6 |
| Chữ nhỏ (ghi chú, chân trang) | 14px | 1,5 |

- Dòng chữ dài tối đa ~70 ký tự (`max-width: 38rem`).
- Không viết HOA toàn bộ cho nhãn; dùng chữ thường như câu bình thường.
- Không tô màu hay in nghiêng riêng một chữ trong tiêu đề.
- Căn trái cho mọi đoạn văn; chỉ tên quán ở phần mở đầu được căn giữa.

## 5. Khoảng cách, góc bo, đường nét

- Đơn vị khoảng cách 8px: 4, 8, 16, 24, 32, 48, 64, 96.
- Chiều rộng nội dung tối đa 1120px, lề hai bên 24px trên điện thoại.
- Góc bo: nút **dạng viên thuốc** (bo tròn hết), ô nhập liệu 10px, khối giỏ hàng 16px. Hình minh họa món được cắt theo **khung vòm** giống logo (bo tròn phía trên, vuông phía dưới).
- Không dùng đổ bóng xám mờ dưới mọi khối. Phân tách bằng màu nền (Sương sông ↔ Mặt nước) và đường gợn sóng mảnh.
- Đường phân cách giữa các phần lớn: một **đường gợn sóng** SVG màu Nước kênh, mỏng 2px, lấy từ gợn sóng trong logo.

## 6. Bố cục từng trang

### Thanh menu (mọi trang khách)

```
Máy tính
┌──────────────────────────────────────────────────────────────┐
│ [logo đầy đủ]        Trang Chủ  Thực đơn  Về Chúng Tôi  Giỏ (3)│
└──────────────────────────────────────────────────────────────┘
Điện thoại
┌──────────────────────────────┐
│ [biểu tượng] Bến Tư   Giỏ(3) ☰│   ☰ mở danh sách menu
└──────────────────────────────┘
```

- Mục của trang đang mở được gạch chân bằng đường gợn sóng nhỏ màu Vàng ghe và có `aria-current="page"`.
- "Thực đơn" dẫn tới `index.html#thuc-don`.
- Thanh menu dính trên đầu khi cuộn, nền Sương sông.

### Trang Chủ – `index.html`

```
┌──────────────────────────────────────────────┐
│   ●                (trời: Nước kênh)          │  ← mặt trời đặt theo giờ hiện tại
│                    Bến Tư                      │  ← chữ lớn, căn giữa
│     cà phê, điểm tâm, cơm trưa, ăn xế ven sông │
│ ───────────────────────────────────────────── │  ← đường chân trời
│                    ʇ∩ɹ uǝꓭ                     │  ← bóng chữ lật ngược, mờ dần
│                 (nước: Lòng sông)              │
│        [ Xem thực đơn ]   [ Đường tới quán ]   │
└──────────────────────────────────────────────┘
  Đang phục vụ: Điểm tâm sáng, tới 10:30   [Xem món sáng]   ← dải "Đang phục vụ"
  ~~~~~~~~~~~~~~~~~~ gợn sóng ~~~~~~~~~~~~~~~~~~
  Thực đơn                               (H2, căn trái)
  [Tất cả] [Cà phê] [Trà, nước ép] [Điểm tâm] [Cơm trưa] [Ăn xế] [Tráng miệng]
                                          ← nút lọc nhóm, cuộn ngang trên điện thoại

  Điểm tâm sáng          phục vụ 6:00 – 10:30   ← tên nhóm + giờ phục vụ
  ┌──┐ Bánh mì ốp la ............. 35.000 ₫  [ + ]
  └──┘ hai trứng, pa-tê, đồ chua       Xem chi tiết
  ┌──┐ Hủ tiếu Nam Vang .......... 55.000 ₫  [ + ]
  └──┘ ...
  (2 cột trên máy tính, 1 cột trên điện thoại)

  Giờ mở cửa  |  Địa chỉ  |  [Xem bản đồ: about.html#ban-do]
```

**Mặt trời theo giờ** (chỗ "độc" nhất của website):

| Giờ hiện tại | Mặt trời trong phần mở đầu | Dải "Đang phục vụ" | Nhóm đưa lên đầu |
|---|---|---|---|
| 6:00 – 10:30 | Thấp, bên trái, vàng nhạt | Điểm tâm sáng | Điểm tâm sáng |
| 10:30 – 14:00 | Cao, giữa trời, vàng sáng | Cơm trưa | Cơm trưa |
| 14:00 – 18:00 | Hạ dần bên phải, cam đậm, chạm mặt nước | Ăn xế chiều | Ăn xế chiều |
| 18:00 – 22:00 | Trăng tròn màu Mặt nước, trời tối hơn | Cà phê, đồ uống, tráng miệng | Cà phê |
| 22:00 – 6:00 | Trăng, kèm dòng "Quán đã nghỉ, mở lại lúc 6:00. Bạn vẫn đặt trước được." | – | Điểm tâm sáng |

Chuyển động duy nhất của trang: khi trang mở, mặt trời (hoặc trăng) trượt theo đường vòng cung tới vị trí của giờ hiện tại và bóng chữ dưới nước hiện dần (khoảng 1,2 giây). Người dùng bật "giảm chuyển động" trong máy thì mặt trời đứng sẵn ở vị trí, không trượt.

### Về Chúng Tôi – `about.html`

```
  Về Bến Tư                               (H1)
  ┌───────────┐  Đoạn câu chuyện quán (2–3 đoạn ngắn)
  │  biểu     │
  │  tượng    │
  └───────────┘
  ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
  Một ngày ở Bến Tư                        (H2)
  6:00 ──── 10:30 ──── 14:00 ──── 18:00 ──── 22:00   ← trục thời gian thật
  Cà phê     Cơm trưa    Ăn xế      Đèn bên sông
  & điểm tâm cho văn     ngồi nhìn  cà phê tối,
  sáng       phòng       sông       tráng miệng
  ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
  Ba điều quán giữ                         (H2)
  Hạt cà phê | Chỗ ngồi nhìn sông | Giá vừa túi   ← 3 cột chữ, không khung thẻ
  ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
  Tìm đường tới quán            (H2, id="ban-do")
  ┌──────────────────────────────┐  Địa chỉ
  │      Google Map (iframe)      │  Giờ mở cửa
  │      khu Bến Vân Đồn          │  Gửi xe
  └──────────────────────────────┘
```

Trục "Một ngày ở Bến Tư" là một trình tự thời gian thật nên được đánh dấu bằng giờ. Mốc của buổi hiện tại có chấm Vàng ghe. Bản đồ: khung bo 16px, cao 380px (280px trên điện thoại), có `title` cho trình đọc màn hình, `loading="lazy"`.

### Chi tiết món – `detail.html?id=...`

```
  Thực đơn / Cơm trưa / Cơm tấm sườn bì chả   ← đường dẫn ngược
  ┌─────────────┐   Cơm tấm sườn bì chả     (H1)
  │ ảnh / hình  │   55.000 ₫                (Bricolage, Cà phê phin)
  │ minh họa    │   Phục vụ 10:30 – 14:00
  │ (khung vòm) │   Mô tả dài
  └─────────────┘   Thành phần: ...
                    Số lượng  [–] 1 [+]
                    [ Chọn món ]
  ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
  Gọi kèm cũng ngon                        (3 món cùng nhóm hoặc đồ uống)
```

### Giỏ hàng – `cart.html`

```
  Giỏ hàng                                         (H1)
  ┌────────────────────────────────┐  ┌───────────────────┐
  │ Cà phê sữa đá   [–] 2 [+]   70.000 ₫ Xóa │  │ Đặt món mang đi    │
  │ Cơm tấm sườn    [–] 1 [+]   55.000 ₫ Xóa │  │ Tên  [          ]  │
  │   phục vụ 10:30 – 14:00                   │  │ SĐT  [          ]  │
  │ ───────────────────────────── │  │ Giờ ghé lấy [12:00]│
  │ Tổng               125.000 ₫  │  │ (gợi ý: 10:30–14:00)│
  └────────────────────────────────┘  │ Ghi chú [        ]  │
                                      │ [ Đặt món ]         │
                                      └───────────────────┘
  ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
  Đơn của bạn                                      (H2)
  BT-0012   12:00   125.000 ₫   [Đang pha chế]
  BT-0009   07:30    64.000 ₫   [Đã lấy]
  (điện thoại: form nằm dưới danh sách)
```

- Dưới ô giờ ghé lấy luôn hiện khung giờ hợp lệ, tính từ các món trong giỏ.
- Giỏ trống: "Giỏ đang trống. Chọn vài món trong thực đơn nhé." + nút "Xem thực đơn".
- Đặt xong: thay form bằng khối "Đã nhận đơn BT-0012. Quán sẽ chuẩn bị xong lúc 12:00." + nút "Về Trang Chủ".
- "Đơn của bạn" tự cập nhật trạng thái khi quán đổi (không cần tải lại).

### Chân trang (mọi trang khách)

Nền Sông đêm, logo đầy đủ (chữ sáng), địa chỉ, giờ mở cửa, link tới 4 trang, link nhỏ "Quản trị", dòng "Bến Tư là thương hiệu hư cấu, làm cho đồ án cuối khóa."

### Trang quản trị – `admin.html`

Cùng màu, cùng font, cùng logo với trang khách. Khác ở chỗ chữ nhỏ hơn một bậc (chữ thường 15px), khoảng cách chặt hơn, dữ liệu xếp thành bảng để đọc nhanh.

**Màn hình đăng nhập**

```
┌──────────────────────────────────────────────┐
│            (nền: đường chân trời buổi tối)    │
│              ┌──────────────────┐            │
│              │  [logo đầy đủ]    │            │
│              │  Quầy quản trị    │            │
│              │  Email   [      ] │            │
│              │  Mật khẩu[      ] │            │
│              │  [ Đăng nhập ]    │            │
│              │  Về trang khách   │            │
│              └──────────────────┘            │
└──────────────────────────────────────────────┘
```

**Sau khi đăng nhập**

```
Máy tính
┌────────────┬─────────────────────────────────────────────┐
│[biểu tượng]│ Đơn hàng                    admin@…  Đăng xuất│
│ Bến Tư     ├─────────────────────────────────────────────┤
│            │ [Mới 3] [Đang pha 2] [Sẵn sàng 1] [Tất cả]   │
│ Tổng quan  │ Ngày [24/12/2026]  Tìm [mã, tên, SĐT     ]   │
│ Đơn hàng 3 │ ┌─────────────────────────────────────────┐ │
│ Thực đơn   │ │BT-0012 12:00 Lan  0909… 125.000₫ [Mới ▾]│ │
│ Nhóm món   │ │  2× Cà phê sữa đá, 1× Cơm tấm sườn      │ │
│            │ │BT-0011 07:30 Minh 0912…  64.000₫ [Đã lấy]│ │
│ Xem trang  │ └─────────────────────────────────────────┘ │
│ khách      │                                             │
└────────────┴─────────────────────────────────────────────┘
Điện thoại: thanh bên thu thành 4 tab ở đáy màn hình.
```

| Mục | Bố cục |
|---|---|
| Tổng quan | 3 con số lớn trên một hàng (đơn hôm nay, doanh thu hôm nay, đang chờ xử lý), bên dưới biểu đồ cột doanh thu 7 ngày (cột Nước kênh, cột hôm nay Vàng ghe) và danh sách 5 món bán chạy |
| Đơn hàng | Nút lọc theo trạng thái có số đếm; mỗi đơn một dòng, bấm để mở danh sách món; nút đổi trạng thái là một menu chọn có nhãn màu. Đơn mới: dải Vàng ghe bên trái dòng, nhấp nháy nhẹ 1 lần khi vừa tới, kèm tiếng "ting" ngắn (bật/tắt được) |
| Thực đơn | Bảng: ảnh vòm 40px, tên, nhóm, giá, công tắc "Còn hàng", nút Sửa, nút Xóa. Nút "Thêm món" ở góc trên. Bấm Thêm/Sửa mở khung bên phải (điện thoại: toàn màn hình) với form đầy đủ và ô tải ảnh có xem trước |
| Nhóm món | Danh sách nhóm: tên, giờ phục vụ, số món, nút Sửa/Xóa; nút Xóa bị khóa khi nhóm còn món, có dòng giải thích |

- Xóa món/nhóm luôn hỏi lại: "Xóa Cơm tấm sườn bì chả? Món sẽ biến mất khỏi thực đơn. Đơn cũ vẫn giữ nguyên."
- Mỗi thao tác lưu xong hiện toast: "Đã lưu Cơm tấm sườn bì chả", "Đã chuyển BT-0012 sang Đang pha chế".
- Lỗi quyền: "Tài khoản này không có quyền quản trị. Chạy file supabase/make-admin.sql với email này rồi đăng nhập lại."
- Số đơn mới hiện cả trên tiêu đề tab trình duyệt: "(3) Quầy quản trị – Bến Tư".

## 7. Thành phần giao diện

| Thành phần | Mô tả |
|---|---|
| Nút chính | Nền Nước kênh, chữ Mặt nước, dạng viên thuốc, cao ≥ 44px. Rê chuột: nền Lòng sông |
| Nút phụ | Viền 2px Nước kênh, nền trong suốt |
| Nút tăng/giảm | Tròn 36px, viền Nước kênh, ký hiệu – và + |
| Huy hiệu giỏ hàng | Tròn, nền Vàng ghe, chữ Sông đêm, đổi số khi thêm món (nảy nhẹ 1 lần) |
| Dòng thực đơn | Ảnh vòm 112px (điện thoại 88px) + tên + mô tả ngắn + hàng chấm + giá; món hết hàng: ảnh chuyển xám, giá gạch ngang, nhãn chữ "Tạm hết" (chữ vẫn đủ tương phản, không làm mờ cả dòng) |
| Ô nhập | Nền Mặt nước, viền 1.5px `#6F8A82` (tương phản 3,4:1 với nền ô), bo 10px; lỗi: viền đỏ + câu báo lỗi ngay dưới ô |
| Thông báo nhỏ (toast) | Hiện góc dưới 3 giây: "Đã thêm Cà phê sữa đá vào giỏ" |
| Focus bàn phím | Viền 3px Vàng ghe, cách 2px, trên mọi nút và link |
| Đang tải | Ba gợn sóng nhỏ chạy ngang + chữ "Đang tải thực đơn…" |
| Lỗi kết nối | "Chưa tải được thực đơn. Kiểm tra mạng rồi bấm Thử lại." + nút Thử lại |
| Dải "Đang phục vụ" | Nền Mặt nước, chấm tròn màu mặt trời của buổi hiện tại, tên bữa + giờ kết thúc + nút phụ "Xem món …" |
| Nhãn giờ phục vụ | Chữ nhỏ Cà phê phin cạnh tên nhóm và ở trang chi tiết: "phục vụ 10:30 – 14:00" |
| Nhãn trạng thái đơn | Viên thuốc nhỏ, màu theo bảng trạng thái ở mục 3, luôn có chữ |
| Công tắc "Còn hàng" (quản trị) | Rộng 44px, bật: nền Nước kênh; tắt: nền `#D5D9D4`; có nhãn chữ ẩn cho trình đọc màn hình |
| Bảng dữ liệu (quản trị) | Dòng cao 52px, kẻ ngang mảnh `#CFD8D3`, tiêu đề cột in đậm, rê chuột: nền Mặt nước; trên điện thoại mỗi dòng xếp thành một khối dọc |
| Khung sửa món (quản trị) | Trượt ra từ bên phải, rộng 440px, nền Mặt nước; Esc hoặc nút "Đóng" để đóng; nút "Lưu món" và "Hủy" cố định ở đáy |
| Con số tổng quan | Số lớn Bricolage 44px, nhãn chữ thường bên dưới, không có khung thẻ |
| Hộp xác nhận xóa | Hộp thoại giữa màn hình, nói rõ sẽ xóa gì; nút "Xóa" màu lỗi, nút "Giữ lại" mặc định được chọn |
| Nhãn số bàn | Viên thuốc nền Sông đêm, chấm vàng nhấp nháy nhẹ: "Bạn đang ngồi bàn 5" (trang Giỏ hàng); ở quầy là chữ "Bàn 5" in đậm nền tối |
| Sơ đồ chọn bàn (khách) | Ô vuông bo 14px cho từng bàn, chia theo khu. Bàn trống: nền xanh nhạt, ghi số ghế; bàn có khách: nền xám, chữ "Có khách"; bàn đang chọn: nền Sông đêm, viền Vàng ghe. Ô "Mang đi" rộng gấp đôi ở cuối |
| Thẻ bàn (quầy) | Thẻ rộng ≥ 180px. Trống: nền xanh nhạt, nút "Có khách". Có khách: nền Sông đêm, số khách màu vàng với nút –/+, "Ngồi 25 phút · 2 đơn", tiền chưa thu màu vàng, nút vàng "Trả bàn" |
| Thẻ lựa chọn | Hai thẻ lớn cạnh nhau (Tiền mặt / QR). Thẻ được chọn: viền Nước kênh 2px và nền nhạt. Trên điện thoại hẹp xếp dọc |
| Hộp thanh toán QR | Tiêu đề "Thanh toán", dòng mã đơn + bàn + tên, khối tóm tắt món và tổng tiền, mã QR 210px có viền vàng và vạch quét chạy, nút vàng "Tôi đã thanh toán". Sau khi bấm: chờ quầy xác nhận; quầy xác nhận xong: dấu tích vẽ ra |
| Nhãn tiền | Chưa trả (vàng nhạt), Chờ quầy xác nhận (cam), Đã thanh toán (xanh), luôn có chữ |
| Thanh tiến độ đơn (quầy) | 4 đoạn: Nhận đơn → Pha chế → Sẵn sàng → Đã giao. Đoạn đã qua màu Nước kênh, đoạn đang làm màu Vàng ghe |
| Nút bước kế tiếp (quầy) | Một nút chính duy nhất ghi rõ việc cần làm: "Nhận đơn, bắt đầu pha chế", "Món đã xong", "Đã mang ra bàn 5" |
| Hóa đơn | Hộp nền trắng rộng 420px: logo, HÓA ĐƠN BT-0012, giờ, bàn, khách, thu ngân, bảng món, tổng cộng, cách trả tiền, lời cảm ơn. Khi in chỉ in hóa đơn, khổ 80mm |
| Báo cáo ngày | Chọn ngày, 6 ô số (doanh thu, đã thu, chưa thu, tiền mặt, QR, tại bàn/mang đi) và bảng món bán được. Nút "In báo cáo" |
| Thẻ mã QR bàn | Lưới 12 thẻ, mỗi thẻ có logo, "Bàn N", mã QR, dòng "Quét để gọi món". Khi in: 3 cột |

## 8. Hình ảnh món

Bản 1.2 dùng **ảnh chụp thật** cho cả 29 món (người dùng yêu cầu ảnh thật, không dùng ảnh do AI tạo).

- Nguồn: Wikimedia Commons, chỉ chọn ảnh có giấy phép cho dùng lại miễn phí (CC0, Public domain, CC BY, CC BY-SA). Ưu tiên ảnh chụp món Việt ở Việt Nam, góc nhìn rõ món, màu tươi.
- Ảnh được **cắt sát vào món** theo khung dọc 4:5 (480×600 px), bỏ bớt nền, bàn ghế, người và logo quán khác, để mắt khách nhìn thẳng vào món. Mỗi ảnh 25–100 KB, tải nhanh trên điện thoại. Lưu trong `assets/menu/<mã món>.jpg`.
- Trên giao diện **không ghi tên tác giả** để thực đơn gọn mắt. Nguồn và giấy phép của từng ảnh được ghi đầy đủ trong `assets/menu/NGUON-ANH.md` (đúng điều kiện của giấy phép CC BY / CC BY-SA).
- Ảnh được cắt theo **khung vòm** giống logo (bo tròn phía trên) bằng CSS, nên ảnh từ nhiều nguồn vẫn trông đồng bộ. Ảnh quản trị tải lên sau này cũng được cắt như vậy.
- Món tạm hết: ảnh chuyển trắng đen.

## 9. Thực đơn mẫu (29 món)

Giờ mở cửa (hư cấu): 6:00 – 22:00 mỗi ngày.

**Cà phê** (6:00 – 22:00)

| Mã | Tên | Giá |
|---|---|---|
| `ca-phe-den-da` | Cà phê đen đá | 29.000 ₫ |
| `ca-phe-sua-da` | Cà phê sữa đá | 35.000 ₫ |
| `bac-xiu` | Bạc xỉu | 39.000 ₫ |
| `ca-phe-muoi` | Cà phê muối | 45.000 ₫ |
| `ca-phe-trung` | Cà phê trứng | 49.000 ₫ |
| `ca-phe-cot-dua` | Cà phê cốt dừa | 49.000 ₫ |

**Trà, nước ép & sinh tố** (6:00 – 22:00)

| Mã | Tên | Giá |
|---|---|---|
| `tra-dao-cam-sa` | Trà đào cam sả | 45.000 ₫ |
| `tra-tac-xi-muoi` | Trà tắc xí muội | 32.000 ₫ |
| `nuoc-mia-tac` | Nước mía tắc | 25.000 ₫ |
| `nuoc-ep-cam` | Nước ép cam | 39.000 ₫ |
| `chanh-day-da-xay` | Chanh dây đá xay | 42.000 ₫ |
| `sinh-to-bo` | Sinh tố bơ | 45.000 ₫ |

**Điểm tâm sáng** (6:00 – 10:30)

| Mã | Tên | Giá |
|---|---|---|
| `banh-mi-op-la` | Bánh mì ốp la | 35.000 ₫ |
| `xoi-ga-xe` | Xôi gà xé | 35.000 ₫ |
| `banh-cuon-cha-lua` | Bánh cuốn chả lụa | 40.000 ₫ |
| `hu-tieu-nam-vang` | Hủ tiếu Nam Vang | 55.000 ₫ |
| `chao-suon` | Cháo sườn quẩy | 35.000 ₫ |

**Cơm trưa** (10:30 – 14:00)

| Mã | Tên | Giá |
|---|---|---|
| `com-tam-suon` | Cơm tấm sườn bì chả | 55.000 ₫ |
| `com-ga-xoi-mo` | Cơm gà xối mỡ | 55.000 ₫ |
| `bun-thit-nuong` | Bún thịt nướng chả giò | 50.000 ₫ |
| `mi-quang` | Mì Quảng tôm thịt | 55.000 ₫ |

**Ăn xế chiều** (14:00 – 18:00)

| Mã | Tên | Giá |
|---|---|---|
| `banh-trang-tron` | Bánh tráng trộn | 30.000 ₫ |
| `bot-chien` | Bột chiên trứng | 35.000 ₫ |
| `goi-cuon` | Gỏi cuốn tôm thịt (2 cuốn) | 30.000 ₫ |
| `bap-xao-bo` | Bắp xào bơ tép | 30.000 ₫ |
| `banh-mi-que` | Bánh mì que pa-tê | 25.000 ₫ |

**Bánh & tráng miệng** (6:00 – 22:00)

| Mã | Tên | Giá |
|---|---|---|
| `banh-flan` | Bánh flan cà phê | 22.000 ₫ |
| `che-khuc-bach` | Chè khúc bạch | 35.000 ₫ |
| `bong-lan-trung-muoi` | Bông lan trứng muối | 39.000 ₫ |

## 10. Chất lượng tối thiểu

- Dùng tốt trên điện thoại rộng 360px, máy tính bảng 768px, máy tính 1280px.
- Dùng được hoàn toàn bằng bàn phím (Tab, Enter); có link "Bỏ qua tới nội dung".
- Ảnh có chữ thay thế (`alt`), bản đồ có `title`, nút chỉ có biểu tượng thì có `aria-label`.
- Tôn trọng cài đặt "giảm chuyển động" (`prefers-reduced-motion`): mặc định làm theo cài đặt của máy, và có nút **"Hiệu ứng"** trên thanh menu để khách tự bật/tắt (lựa chọn được nhớ lại).
- Thông báo thay đổi giỏ hàng và đơn mới ở trang quản trị được trình đọc màn hình đọc lên (`aria-live`).
- Trang quản trị cũng phải dùng được trên điện thoại, vì chủ quán hay xem đơn bằng điện thoại.

## 11. Ghi chú quá trình thiết kế

Bản nháp đầu tiên rơi vào lối quen "nền kem + nâu cà phê + font có chân", trông giống hàng trăm website quán cà phê khác. Đã đổi:

- **Màu**: từ kem/nâu sang xanh rêu nước kênh + vàng mặt trời, lấy từ cảnh sông Quận 4 lúc chiều.
- **Thực đơn**: từ lưới thẻ có bóng đổ sang dạng bảng giá từng dòng, giống bảng treo ở quán.
- **Điểm nhấn**: thay vì ảnh nền lớn + chữ, dùng đường chân trời với bóng chữ phản chiếu, gắn trực tiếp với logo (mặt trời và bóng nước).
- **Thực đơn theo buổi** (bản 1.1): thay vì chỉ thêm nhóm món, cho mặt trời trong phần mở đầu chạy theo giờ thật, để khách biết ngay quán đang phục vụ bữa nào. Cùng một hình ảnh (mặt trời) vừa là logo, vừa là đồng hồ, vừa là bộ lọc thực đơn.
- **Trang quản trị** (bản 1.1): không dùng giao diện admin mẫu có sẵn (nền xám, thẻ có bóng đổ); giữ màu và logo Bến Tư để quản trị trông như cùng một quán.
- **Hiệu ứng nâng cao** (bản 1.2): người dùng muốn giao diện "bắt mắt, hiệu ứng 4D/5D". Thay vì rải hiệu ứng khắp nơi, mọi hiệu ứng đều xoay quanh **mặt nước** của logo:
  - Mặt sông ở phần mở đầu là canvas gợn sóng: chạm/rê chuột tạo gợn, thỉnh thoảng có giọt nước rơi; buổi tối gợn sóng ánh vàng.
  - Chữ "Bến Tư" trồi lên từ mặt nước từng chữ cái, chữ gần con trỏ nhô lên và ánh vàng.
  - Chuyển trang bằng màn nước kéo (View Transitions), thanh tiến độ cuộn là chiếc ghe chạy dọc bờ sông.
  - Ảnh món nghiêng 3D theo con trỏ, có vệt sáng lướt qua; nút chính hơi hút theo con trỏ và gợn sóng khi bấm.
  - Tất cả tắt được bằng nút "Hiệu ứng" và tự tắt khi máy bật giảm chuyển động.
- **Gọi món tại bàn** (bản 1.2): luồng gọi món được thiết kế cho điện thoại cầm một tay: thẻ chọn lớn, nút cao ≥ 44px, hộp thanh toán cuộn được trên màn hình thấp, chữ tóm tắt món đủ to để khách kiểm tra trước khi trả tiền. Không có chữ "thử nghiệm" trên giao diện khách.
- **Quầy** (bản 1.2): nhân viên chỉ cần nhìn một nút: nút luôn nói việc tiếp theo ("Món đã xong"), thay vì bắt chọn trạng thái trong danh sách. Đơn chờ xác nhận tiền có viền cam để không bị sót. Trên điện thoại, thanh điều hướng nằm ở đáy để bấm bằng ngón cái.
- **Tối giản trang khách** (bản 1.2): khách chỉ làm 4 việc: nhập tên, số điện thoại, chạm vào bàn mình ngồi (đã chọn sẵn nếu quét mã trên bàn), chọn cách trả tiền. Ghi chú gập lại trong "Thêm ghi chú". Bỏ câu hỏi "ngồi tại quán hay mang đi": ô "Mang đi" nằm luôn trong sơ đồ bàn.
- **Sơ đồ quán** (bản 1.2): bàn có khách dùng nền tối của logo, bàn trống nền sáng, nên nhìn lướt là biết quán đang đông hay vắng. Ba con số trên cùng: bàn trống, bàn có khách, khách đang ngồi.

### Điện thoại trước (24/12/2026)

- **Điểm nhấn duy nhất:** dải **"Gợi ý lúc này"** ngay dưới phần mở đầu: thẻ ảnh món lớn hình mái vòm (lấy từ cửa vòm kho cảng trong logo), vuốt ngang, tự dừng đúng giữa thẻ. Thẻ ở giữa to nhất, ảnh trôi nhẹ ngược chiều ngón tay; chấm tròn bên dưới cho biết đang ở thẻ nào. Món lấy theo buổi đang phục vụ, kèm vài món cà phê.
- **Danh sách món gọn:** ảnh 76px | tên, mô tả một dòng, giá | nút **+** tròn. Mỗi màn hình thấy 4–5 món thay vì 2 món rưỡi. Bấm **+**: nút nảy nhẹ, ảnh bay vào biểu tượng, thanh "Xem món, gửi đơn" nhún lên.
- **Nhóm món dính** dưới thanh đầu trang khi cuộn; nhóm đang xem tự sáng và tự trượt vào giữa. Bấm nhóm là cuộn tới nhóm đó (không ẩn các nhóm khác).
- **Thanh đầu trang:** tên quán một dòng, nút hiệu ứng chỉ còn biểu tượng ✦ trên điện thoại và máy tính bảng.
- **Từ ngữ:** quán gọi món nên không dùng "giỏ hàng": trang ghi **"Món đã chọn"**, nút **"Chọn món"**, thanh nổi **"Xem món, gửi đơn"**, biểu tượng là tờ phiếu gọi món thay cho túi mua hàng.
- **Trang đăng nhập quầy:** 3 nút to, mỗi nút một việc: "Bấm vào đây để vào trang Quản trị / Nhân viên / Khách (gọi món)", ghi sẵn tên đăng nhập và mật khẩu mẫu. Ô nhập tay để trong mục gập "Đăng nhập bằng tài khoản khác".

### Cảnh sông theo buổi và trang báo cáo (24/12/2026)

- **Màu trời theo buổi:** sáng (xanh lam nhạt → vàng), trưa (xanh ngọc → vàng kem), chiều (xanh đêm → nâu đỏ → cam), tối (xanh đen, trăng sao, cửa sổ sáng đèn). Mặt nước lấy một phần màu chân trời để trời và sông ăn nhập nhau.
- **Lớp hình:** tia nắng, mây, đàn chim, dãy phố xa, kho cảng, chữ "Bến Tư", bóng chữ cắt sọc trên nước, vệt nắng, ghe, cọc bến. Trên điện thoại dãy phố phóng to gấp đôi, chữ cao gần 1/3 bề ngang màn hình.
- **Về Chúng Tôi:** ba cửa vòm (phin cà phê, logo, cơm tấm) đứng trên một đường mặt nước; mỗi buổi trong "Một ngày ở Bến Tư" có ảnh món.
- **Báo cáo (`bao-cao.html`):** cùng màu, chữ và logo với website; ảnh chụp màn hình xếp thành dải vuốt ngang; prompt gập lại, bấm để mở; in ra PDF được.
