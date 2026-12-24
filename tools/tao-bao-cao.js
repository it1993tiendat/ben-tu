// Tạo trang bao-cao.html từ nội dung bên dưới và PROMPTS.md (để 50+ prompt luôn khớp nguyên văn).
// Cách chạy:  node tools/tao-bao-cao.js            → bao-cao.html
//             node tools/tao-bao-cao.js --mot-file → thêm bản một file (ảnh nhúng sẵn) trong nop-bai/
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const WEB = 'https://it1993tiendat.github.io/ben-tu/';
const REPO = 'https://github.com/it1993tiendat/ben-tu';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = (s) => esc(s)
  .replace(/`([^`]+)`/g, '<code>$1</code>')
  .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
  .replace(/&lt;(https?:[^&]+)&gt;/g, '<a href="$1">$1</a>')
  .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1');

// ---------- Prompt ----------
const md = fs.readFileSync(path.join(ROOT, 'PROMPTS.md'), 'utf8').replace(/\r\n/g, '\n');
const prompts = md.split(/^## Prompt /m).slice(1).map((c) => {
  const no = c.match(/^\d+/)[0];
  const text = c.match(/```text\n([\s\S]*?)\n```/)[1];
  const res = c.slice(c.indexOf('**Kết quả:**') + 12).replace(/\n---\s*$/, '').trim();
  const items = res.split('\n').filter((l) => l.trim());
  const html = items.map((l) => /^\s*- /.test(l) ? `<li>${inline(l.replace(/^\s*- /, ''))}</li>` : `<li class="plain">${inline(l)}</li>`).join('');
  return { no, text, html };
});
const promptHTML = prompts.map((p) => {
  const first = p.text.split('\n').map((l) => l.trim()).filter(Boolean).join(' ');
  return `<details class="pr"><summary><b>${p.no}</b><span>${esc(first.length > 92 ? first.slice(0, 90).trim() + '…' : first)}</span></summary><div class="pr-in"><h4>Nguyên văn</h4><pre>${esc(p.text)}</pre><h4>Kết quả</h4><ul>${p.html}</ul></div></details>`;
}).join('\n');

// ---------- Ảnh ----------
const shot = (f, cap, alt) => `<figure class="shot"><img src="assets/bao-cao/${f}.jpg" alt="${alt || cap}" width="469" height="1015" loading="lazy"><figcaption>${cap}</figcaption></figure>`;
const strip = (label, ...s) => `<div class="strip" tabindex="0" role="group" aria-label="${label}">${s.join('')}</div>`;
const dl = (rows) => `<dl class="rows">${rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;

const css = `
:root{--dem:#12302C;--kenh:#1E5B54;--vang:#F0A830;--cafe:#5A3A28;--nuoc:#F3F6F1;--suong:#E3E9E1;--chu:#2E4B46;--ke:#C3D0C8}
*{box-sizing:border-box}
html{scroll-behavior:smooth;scroll-padding-top:68px;-webkit-text-size-adjust:100%}
body{overflow-x:clip;margin:0;background:var(--suong);color:var(--dem);font:400 1.0625rem/1.65 'Be Vietnam Pro',system-ui,sans-serif}
img{max-width:100%;height:auto;display:block}
a{color:var(--kenh);text-underline-offset:3px}
h1,h2,h3{font-family:'Bricolage Grotesque','Be Vietnam Pro',sans-serif;font-stretch:85%;line-height:1.12;text-wrap:balance;margin:0}
h2{font-size:clamp(2rem,8vw,3rem)}h3{font-size:1.375rem;margin:40px 0 10px}
h4{font:600 .9375rem/1.4 'Be Vietnam Pro',sans-serif;margin:0 0 6px;color:var(--chu)}
p{margin:0 0 14px;max-width:44rem}
code{font-size:.9em;background:rgba(30,91,84,.1);padding:1px 6px;border-radius:6px;overflow-wrap:anywhere}
:focus-visible{outline:3px solid var(--vang);outline-offset:2px}
.w{width:min(100% - 32px,1040px);margin-inline:auto}
/* Bìa: hoàng hôn trên bến */
.cover{position:relative;overflow:hidden;color:var(--nuoc);--hz:236px;background:linear-gradient(#173C48 0,#93594F calc(var(--hz)*.6),#F49A45 var(--hz),#4c5344 calc(var(--hz) + 1px),#143C3A calc(var(--hz) + 74px),#0D2A28 100%);padding:22px 0 40px;isolation:isolate}
.cover .sun{position:absolute;z-index:-1;left:78%;top:calc(var(--hz) - 150px);width:84px;aspect-ratio:1;border-radius:50%;background:#FFB24C;box-shadow:0 0 0 16px rgba(255,150,60,.4),0 0 0 38px rgba(255,150,60,.18),0 0 110px 40px rgba(255,150,60,.5);translate:-50% 0}
.brand{display:inline-flex;align-items:center;gap:10px;color:inherit;text-decoration:none;font:800 1.25rem 'Bricolage Grotesque',sans-serif;min-height:44px}
.brand img{width:36px}
.cover h1{font-size:clamp(3.25rem,16.5vw,7.5rem);line-height:.92;margin:96px 0 34px;text-shadow:0 3px 24px rgba(13,36,34,.5)}
.cover .sub{font-size:1.1875rem;line-height:1.5;margin-bottom:26px}
.who{display:grid;gap:10px 28px;margin:0 0 26px;padding:0}
.who div{display:grid;grid-template-columns:104px 1fr;gap:10px}
.who dt{color:#B9CEC6}.who dd{margin:0;font-weight:600}
.go{display:flex;flex-wrap:wrap;gap:10px}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:50px;padding:12px 14px;white-space:nowrap;border-radius:999px;font-weight:600;text-decoration:none;background:var(--vang);color:var(--dem);flex:1 1 150px;max-width:260px}
.btn--l{background:var(--nuoc)}
/* Mục lục dính */
.toc{position:sticky;top:0;z-index:20;background:var(--suong);border-bottom:1px solid var(--ke)}
.toc div{display:flex;gap:8px;overflow-x:auto;padding:9px 16px;scrollbar-width:none;max-width:1072px;margin:auto}
.toc div::-webkit-scrollbar{display:none}
.toc a{flex:none;display:flex;align-items:center;min-height:42px;padding:6px 16px;border-radius:999px;border:1.5px solid var(--kenh);font-weight:600;font-size:.9375rem;text-decoration:none}
.toc a[aria-current]{background:var(--kenh);color:var(--nuoc)}
section{padding:56px 0 24px}
section>.w>p:first-of-type{margin-top:16px}
.dark{background:var(--dem);color:var(--nuoc);padding-bottom:56px;margin-top:40px}.dark a{color:var(--vang)}.dark h4{color:#B9CEC6}
/* Bảng tiêu chí */
.crit{list-style:none;margin:22px 0 0;padding:0;border-top:2px solid var(--dem)}
.crit li{display:grid;grid-template-columns:1fr auto;gap:2px 14px;padding:14px 0;border-bottom:1px solid var(--ke)}
.crit b{font-size:1.0625rem}.crit em{font:800 1.125rem 'Bricolage Grotesque',sans-serif;color:var(--cafe);white-space:nowrap}
.crit span{grid-column:1/-1;color:var(--chu)}
/* Dòng thông tin */
.rows{margin:14px 0 0;border-top:1px solid var(--ke)}
.rows div{padding:12px 0;border-bottom:1px solid var(--ke)}
.rows dt{font-weight:600}.rows dd{margin:2px 0 0;color:var(--chu)}
.dark .rows,.dark .rows div{border-color:rgba(243,246,241,.18)}.dark .rows dd{color:#C9D8D2}
/* Dải ảnh vuốt ngang */
.strip{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;margin:22px calc(50% - 50vw) 8px;padding:4px max(16px,calc(50vw - 520px)) 18px;scrollbar-width:thin;scrollbar-color:var(--kenh) transparent}
.shot{flex:none;width:min(70vw,264px);margin:0;scroll-snap-align:center}
.shot img{width:100%;border-radius:26px;border:5px solid var(--dem);background:var(--dem);box-shadow:0 18px 30px -20px rgba(18,48,44,.8)}
.dark .shot img{border-color:#2b5750}
figcaption{margin-top:12px;font-size:.9375rem;line-height:1.45;color:var(--chu)}.dark figcaption{color:#C9D8D2}
.wide img{width:100%;border-radius:16px;border:5px solid var(--dem)}.wide{margin:24px 0}
.proof{display:grid;gap:20px;margin:22px 0}.proof .shot{width:min(100%,300px);margin:auto}
/* Logo, màu */
.logo{display:grid;grid-template-columns:112px 1fr;gap:18px;align-items:center;margin:18px 0}
.logo p{margin:0}
.sw{display:grid;grid-template-columns:repeat(2,1fr);gap:0;border-radius:16px;overflow:hidden;margin:16px 0;border:1px solid var(--ke)}
.sw span{padding:30px 14px 12px;font-size:.875rem;font-weight:600;line-height:1.35}
/* Quy trình */
.flow{counter-reset:s;list-style:none;margin:20px 0;padding:0}
.flow li{counter-increment:s;position:relative;padding:0 0 22px 52px}
.flow li::before{content:counter(s);position:absolute;left:0;top:0;width:34px;height:34px;display:grid;place-items:center;border-radius:50%;background:var(--vang);color:var(--dem);font:800 1rem 'Bricolage Grotesque',sans-serif}
.flow li:not(:last-child)::after{content:'';position:absolute;left:16px;top:38px;bottom:4px;width:2px;background:var(--ke)}
.flow b{display:block}
.tag{display:inline-block;padding:1px 9px;margin-right:4px;border-radius:999px;font-size:.8125rem;font-weight:700;background:#CFE3D6;color:var(--dem)}
.tag.u{background:#F8DDA6}.tag.d{background:#F0CFC9}
/* Prompt */
.pr{border-bottom:1px solid var(--ke)}
.pr summary{display:grid;grid-template-columns:34px 1fr 16px;gap:8px;align-items:start;padding:13px 0;cursor:pointer;list-style:none;min-height:48px}
.pr summary::-webkit-details-marker{display:none}
.pr summary::after{content:'+';font-weight:700;color:var(--kenh)}.pr[open] summary::after{content:'–'}
.pr summary b{font-family:'Bricolage Grotesque',sans-serif;color:var(--cafe)}
.pr summary span{overflow-wrap:anywhere}
.pr[open] summary span{font-weight:600}
.pr-in{padding:0 0 20px}
.pr pre{margin:0 0 16px;padding:14px;border-radius:12px;background:var(--nuoc);white-space:pre-wrap;overflow-wrap:anywhere;font:400 .9375rem/1.6 'Be Vietnam Pro',sans-serif}
.pr ul{margin:0;padding-left:20px}.pr li{margin-bottom:6px;overflow-wrap:anywhere}.pr .plain{list-style:none;margin-left:-20px}
.all{font:600 1rem 'Be Vietnam Pro',sans-serif;min-height:46px;padding:10px 20px;border-radius:999px;border:2px solid var(--kenh);background:none;color:var(--kenh);cursor:pointer;margin:6px 0 14px}
footer{background:var(--dem);color:#C9D8D2;padding:36px 0;font-size:.9375rem}footer a{color:var(--vang)}
@media(min-width:800px){
 .who{grid-template-columns:1fr 1fr;max-width:820px}.cover{--hz:392px}.cover .sun{left:72%;top:110px;width:170px}.cover h1{margin:200px 0 44px}
 .crit li{grid-template-columns:minmax(250px,1fr) 1.7fr auto}.crit span{grid-column:2;grid-row:1}.crit em{grid-column:3}
 .rows div{display:grid;grid-template-columns:minmax(200px,1fr) 2.4fr;gap:24px}.rows dd{margin:0}
 .proof{grid-template-columns:300px 1fr;gap:48px;align-items:center}.sw{grid-template-columns:repeat(6,1fr)}
 section{padding-top:84px}
}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
@media print{
 @page{size:A4;margin:14mm 13mm}
 *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
 body{font-size:10.5pt;background:#fff}.toc,.all,.scr{display:none}
 .cover{border-radius:14px}.cover{--hz:250px}.cover .sun{top:80px;width:110px}.cover h1{font-size:60pt;margin:130px 0 40px}.w{width:auto;margin:0 6mm}
 section{padding:22px 0 6px}h2{font-size:24pt}h2,h3,h4{break-after:avoid}
 .dark{background:none;color:var(--dem);padding:22px 0 6px;margin:0}.dark a{color:var(--kenh)}.dark h4,.dark .rows dd,.dark figcaption{color:var(--chu)}.dark .rows,.dark .rows div{border-color:var(--ke)}
 .strip{display:grid;grid-template-columns:repeat(4,1fr);margin:12px 0;padding:0;overflow:visible;gap:10px}
 .shot{width:auto;break-inside:avoid}.shot img{border-width:3px;border-radius:12px;box-shadow:none}figcaption{font-size:8.5pt;margin-top:5px}
 .proof{grid-template-columns:150px 1fr;gap:20px}.proof .shot{width:150px}
 .rows div,.crit li,.flow li,.logo,.sw{break-inside:avoid}.pr summary{padding:6px 0;min-height:0;break-after:avoid}.pr summary::after{display:none!important}.pr pre{padding:8px;font-size:9pt;background:#EEF3EF}.pr-in{padding-bottom:8px}
 footer{background:none;color:var(--dem);padding:12px 0}
}`;

const html = `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Báo cáo đồ án Bến Tư – Trần Lê Tiến Đạt</title>
<meta name="description" content="Báo cáo đồ án cuối khóa: website gọi món quán cà phê Bến Tư. Trần Lê Tiến Đạt, lớp AVC1_318C7N.">
<meta name="theme-color" content="#173C48">
<link rel="icon" type="image/svg+xml" href="assets/logo-mark.svg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,700..800&display=swap">
<style>${css}</style>
</head>
<body>
<header class="cover"><div class="sun" aria-hidden="true"></div><div class="w">
<a class="brand" href="${WEB}"><img src="assets/logo-mark.svg" alt="" width="36" height="43">Bến Tư</a>
<h1>Báo cáo đồ án</h1>
<p class="sub">Website gọi món của quán cà phê ven sông Bến Tư, Quận 4. Khách quét mã ở bàn, chọn món và gửi đơn ngay trên điện thoại.</p>
<dl class="who">
<div><dt>Sinh viên</dt><dd>Trần Lê Tiến Đạt</dd></div>
<div><dt>Lớp</dt><dd>AVC1_318C7N</dd></div>
<div><dt>Ngày nộp</dt><dd>24/12/2026</dd></div>
<div><dt>Công cụ</dt><dd>HTML, CSS, JavaScript, Supabase, trợ lý AI Claude</dd></div>
</dl>
<div class="go"><a class="btn" href="${WEB}">Mở website</a><a class="btn btn--l" href="${REPO}">Xem mã nguồn</a></div>
</div></header>

<nav class="toc" aria-label="Mục lục"><div>
<a href="#yeu-cau">Yêu cầu đề bài</a><a href="#mo-ta">1. Mô tả</a><a href="#cac-trang">2. Các trang</a><a href="#chuc-nang">3. Chức năng</a><a href="#file-md">4. File .md</a><a href="#prompt">5. Prompt</a><a href="#huong-phat-trien">Hướng phát triển</a><a href="#dung-thu">Dùng thử</a>
</div></nav>

<main>
<section id="yeu-cau"><div class="w">
<h2>Đối chiếu yêu cầu đề bài</h2>
<p>Từng yêu cầu của đề, điểm tối đa và chỗ xem trong dự án.</p>
<ul class="crit">
<li><b>Ít nhất 3 trang</b><em>3 đ</em><span>5 trang: <a href="${WEB}">Trang Chủ</a>, <a href="${WEB}about.html">Về Chúng Tôi</a>, <a href="${WEB}detail.html?id=com-tam-suon">Chi tiết món</a>, <a href="${WEB}cart.html">Món đã chọn</a>, <a href="${WEB}admin.html">Quản trị</a>.</span></li>
<li><b>Có database</b><em>3 đ</em><span>Supabase: 5 bảng dữ liệu và một kho ảnh. Thực đơn 29 món đọc trực tiếp từ database.</span></li>
<li><b>Ít nhất 2 chức năng sửa database</b><em>2 đ</em><span>Có đủ insert, update, delete: chọn món, đổi số lượng, bỏ món, gửi đơn, quản lý thực đơn và bàn.</span></li>
<li><b>Nhúng Google Map</b><em>0,5 đ</em><span>Bản đồ Bến Vân Đồn ở trang <a href="${WEB}about.html#ban-do">Về Chúng Tôi</a>.</span></li>
<li><b>Sử dụng file .md</b><em>0,5 đ</em><span>PRD.md, DESIGN.md, README.md, BAO_CAO.md, PROMPTS.md.</span></li>
<li><b>Đưa code lên GitHub, công khai</b><em>0,5 đ</em><span><a href="${REPO}">github.com/it1993tiendat/ben-tu</a></span></li>
<li><b>Deploy website</b><em>0,5 đ</em><span>GitHub Pages: <a href="${WEB}">it1993tiendat.github.io/ben-tu</a></span></li>
</ul>
<h3>Các lỗi bị trừ điểm đã tránh</h3>
${dl([['Các trang liên kết với nhau', 'Thanh menu giống nhau ở mọi trang khách. Từ Trang Chủ bấm “Về Chúng Tôi”, “Món đã chọn” hay tên món đều tới đúng trang.'],
['Thương hiệu hư cấu phải tạo logo trước', 'Bến Tư là thương hiệu hư cấu. Logo được tạo ở prompt đầu tiên, trước khi viết code, rồi dùng đúng file đó ở mọi trang, hóa đơn và mã QR bàn.']])}
</div></section>

<section id="mo-ta"><div class="w">
<h2>1. Mô tả dự án</h2>
<p><b>Lĩnh vực:</b> quán ăn uống. <b>Thương hiệu:</b> Bến Tư, một quán cà phê hư cấu ven kênh Bến Nghé, phía Bến Vân Đồn, Quận 4. Tên ghép từ “bến”, chỗ ghe xuồng ghé vào, và “Tư”, cách người Sài Gòn gọi Quận 4. Quán mở từ 6:00 đến 22:00, bán cà phê, trà, điểm tâm, cơm trưa, món ăn xế và bánh ngọt.</p>
<p><b>Khách hàng chính</b> là người trẻ, gọi món bằng điện thoại. Vì vậy mọi màn hình được thiết kế cho điện thoại trước: nút to, danh sách gọn, ảnh vuốt ngang, không cần tạo tài khoản.</p>
<h3>Logo</h3>
<div class="logo"><img src="assets/logo-mark.svg" alt="Logo Bến Tư: số 4 trên mặt sông lúc mặt trời lặn, trong khung vòm" width="112" height="134"><p>Khung vòm là cửa kho cảng Quận 4. Số 4 dựng từ cọc bến. Mặt trời lặn trên sông, bên dưới là sóng nước. Hình vòm, mặt trời và sóng được dùng lại khắp website.</p></div>
<h3>Màu sắc</h3>
<div class="sw"><span style="background:#12302C;color:#F3F6F1">Sông đêm<br>#12302C</span><span style="background:#1E5B54;color:#F3F6F1">Nước kênh<br>#1E5B54</span><span style="background:#F0A830">Vàng ghe<br>#F0A830</span><span style="background:#5A3A28;color:#F3F6F1">Cà phê<br>#5A3A28</span><span style="background:#F3F6F1">Mặt nước<br>#F3F6F1</span><span style="background:#E3E9E1">Sương sông<br>#E3E9E1</span></div>
<h3>Cảnh sông đổi theo giờ thật</h3>
<p>Mở web buổi trưa thấy nắng trong, buổi chiều thấy hoàng hôn, buổi tối thấy trăng sao và đèn trong kho sáng lên.</p>
${strip('Trang Chủ theo từng buổi', shot('trang-chu', 'Buổi trưa'), shot('hoang-hon', 'Hoàng hôn'), shot('ban-dem', 'Buổi tối'))}
</div></section>

<section id="cac-trang"><div class="w">
<h2>2. Các trang trong dự án</h2>
<p>Ảnh chụp từ website đang chạy, trên màn hình điện thoại. <span class="scr">Vuốt ngang để xem tiếp.</span></p>
<h3>Trang Chủ</h3>
<p>Mở đầu bằng cảnh sông, tiếp theo là món gợi ý theo buổi đang phục vụ và thực đơn 29 món chia 6 nhóm. Bấm dấu + là chọn món.</p>
${strip('Ảnh Trang Chủ', shot('trang-chu', 'Mở đầu Trang Chủ'), shot('goi-y', '“Gợi ý lúc này”: ảnh món lớn, vuốt ngang'), shot('thuc-don', 'Thực đơn gọn, nhóm món luôn nằm trên đầu'))}
<figure class="wide"><img src="assets/bao-cao/may-tinh.jpg" alt="Trang Chủ trên máy tính" width="1279" height="810" loading="lazy"><figcaption>Trang Chủ trên máy tính</figcaption></figure>
<h3>Về Chúng Tôi và Chi tiết món</h3>
<p>Về Chúng Tôi kể câu chuyện quán, một ngày ở Bến Tư và chỉ đường bằng Google Map. Chi tiết món có ảnh lớn, giá, giờ phục vụ, thành phần và món gọi kèm.</p>
${strip('Ảnh Về Chúng Tôi và Chi tiết món', shot('ve-chung-toi', 'Về Chúng Tôi'), shot('ban-do', 'Google Map khu Bến Vân Đồn'), shot('chi-tiet-mon', 'Chi tiết món'))}
<h3>Món đã chọn (giỏ hàng)</h3>
<p>Khách đang gọi món chứ không mua hàng, nên website ghi là “Món đã chọn”. Trang này để đổi số lượng, bỏ món, chọn bàn, thanh toán và theo dõi đơn.</p>
${strip('Ảnh trang Món đã chọn', shot('mon-da-chon', 'Đổi số lượng, bỏ món'), shot('chon-ban', 'Chọn bàn, thấy bàn nào trống'), shot('thanh-toan-qr', 'Thanh toán bằng mã QR mô phỏng'), shot('don-cua-ban', 'Theo dõi đơn, tự cập nhật'))}
<h3>Quản trị và Nhân viên</h3>
<p>Một trang riêng cho quầy. Nhân viên lo đơn, bàn và hóa đơn. Quản trị có thêm thực đơn, nhóm món và doanh thu.</p>
${strip('Ảnh trang quầy', shot('dang-nhap', 'Chọn vai trò, bấm là vào'), shot('don-hang', 'Đơn mới, từng bước xử lý'), shot('so-do-quan', 'Sơ đồ quán, trả bàn'), shot('hoa-don', 'Hóa đơn in được'), shot('ma-qr-ban', 'Mã QR dán ở từng bàn'), shot('sua-mon', 'Quản trị sửa món, giá, ảnh'), shot('doanh-thu', 'Báo cáo doanh thu theo ngày'))}
</div></section>

<section id="chuc-nang" class="dark"><div class="w">
<h2>3. Chức năng</h2>
<h3>Từ lúc khách quét mã tới lúc trả bàn</h3>
<ol class="flow">
<li><b>Quét mã QR trên bàn</b>Mở thẳng thực đơn, website tự nhớ số bàn.</li>
<li><b>Chọn món, gửi đơn</b>Nhập tên, số điện thoại, chọn tiền mặt hoặc QR. Bàn tự chuyển sang “Có khách”.</li>
<li><b>Quầy thấy đơn ngay</b>Có số bàn, món, cách trả tiền và tiếng báo, không cần tải lại trang.</li>
<li><b>Pha chế, mang ra bàn</b>Nhân viên bấm từng bước, điện thoại của khách tự đổi trạng thái.</li>
<li><b>Thu tiền, in hóa đơn</b>Quầy xác nhận đã nhận tiền rồi mới tính là đã thanh toán.</li>
<li><b>Trả bàn</b>Khách về, bàn trống trở lại. Cuối ngày quản trị xem doanh thu.</li>
</ol>
<div class="proof"><figure class="shot"><img src="assets/bao-cao/dien-thoai-that.webp" alt="Ảnh chụp điện thoại thật: quầy đã nhận đơn BT-0665, bàn 3" width="933" height="2000" loading="lazy"><figcaption>Ảnh chụp từ điện thoại của sinh viên</figcaption></figure>
<div><h3 style="margin-top:0">Đã thử bằng điện thoại thật</h3><p>Sinh viên quét mã bàn 3 và gửi đơn BT-0665 gồm cơm tấm, cà phê cốt dừa và trà tắc xí muội, tổng 136.000 ₫. Trang Nhân viên hiện đúng số bàn, món và tiền ngay lúc đó. Sơ đồ quán tự báo bàn 3 có khách.</p></div></div>
<h3>Thêm, sửa, xóa dữ liệu</h3>
${dl([
['Chọn món', '<span class="tag">insert</span> bảng <code>cart_items</code>, khách làm'],
['Đổi số lượng', '<span class="tag u">update</span> bảng <code>cart_items</code>, khách làm'],
['Bỏ món', '<span class="tag d">delete</span> bảng <code>cart_items</code>, khách làm'],
['Gửi đơn', '<span class="tag">insert</span> đơn vào <code>orders</code>, <span class="tag d">delete</span> món đã chọn, <span class="tag u">update</span> bàn thành có khách'],
['Xử lý đơn, xác nhận tiền, trả bàn', '<span class="tag u">update</span> <code>orders</code>, <code>cafe_tables</code>, nhân viên và quản trị làm'],
['Quản lý món, giá, ảnh, nhóm món, bàn', '<span class="tag">insert</span><span class="tag u">update</span><span class="tag d">delete</span> <code>menu_items</code>, <code>categories</code>, <code>cafe_tables</code>, chỉ quản trị'],
])}
<h3>Database Supabase</h3>
${dl([
['categories', '6 nhóm món và giờ phục vụ từng nhóm'],
['menu_items', '29 món: tên, giá, mô tả, thành phần, ảnh, còn hàng hay không'],
['cart_items', 'Món đã chọn của từng khách'],
['orders', 'Đơn hàng, số bàn, món, tổng tiền, trạng thái đơn và tiền'],
['cafe_tables', '12 bàn: khu, số ghế, trống hay có khách'],
['Dữ liệu mẫu', 'Hóa đơn giả lập 30 ngày. Lỡ xóa hết thì quản trị bấm “Khôi phục dữ liệu mẫu”.'],
])}
<h3>Bảo mật</h3>
<p>Bật Row Level Security trên cả 5 bảng: khách chỉ thấy món và đơn của mình, chỉ quản trị sửa được thực đơn. Website chỉ dùng khóa công khai. Khóa bí mật và mật khẩu database không có trong mã nguồn hay trên GitHub. Tổng tiền do database tự tính.</p>
<h3>Kết quả kiểm tra</h3>
${dl([
['Khách', 'Chọn món, đổi số lượng, bỏ món, gửi đơn, thanh toán QR: đạt. Thử tự sửa giá, sửa đơn, xem đơn người khác: bị chặn.'],
['Nhân viên', 'Nhận đơn, xử lý từng bước, xác nhận tiền, in hóa đơn, trả bàn: đạt. Thử sửa giá, xem doanh thu: bị chặn.'],
['Quản trị', 'Thêm, sửa, xóa món, nhóm món, bàn; tải ảnh; xem doanh thu; khôi phục dữ liệu: đạt.'],
['Lỗi đã tìm và sửa', 'Quản trị không xóa được ảnh cũ trong kho ảnh; danh sách món trên điện thoại quá cao; hình nền Trang Chủ bị cụt mép phải.'],
])}
</div></section>

<section id="file-md"><div class="w">
<h2>4. Các file .md</h2>
${dl([
[`<a href="${REPO}/blob/main/PRD.md">PRD.md</a>`, '<b>Làm cái gì.</b> Bản yêu cầu sản phẩm: mục tiêu, người dùng, các trang, chức năng, bảng database, quy tắc bảo mật, tiêu chí nghiệm thu. Viết code dựa theo file này nên không làm thiếu hay lạc đề.'],
[`<a href="${REPO}/blob/main/DESIGN.md">DESIGN.md</a>`, '<b>Trông thế nào.</b> Sổ tay thiết kế: cách dùng logo, màu, chữ, bố cục, hiệu ứng. Nhờ file này các trang làm trước và làm sau giống nhau.'],
[`<a href="${REPO}/blob/main/README.md">README.md</a>`, 'Giới thiệu dự án, cấu trúc thư mục, hướng dẫn cài database và đưa website lên mạng.'],
[`<a href="${REPO}/blob/main/BAO_CAO.md">BAO_CAO.md</a>`, 'Báo cáo dạng văn bản, đủ các mục đề yêu cầu.'],
[`<a href="${REPO}/blob/main/PROMPTS.md">PROMPTS.md</a>`, 'Nguyên văn từng prompt theo thứ tự và kết quả.'],
[`<a href="${REPO}/blob/main/assets/menu/NGUON-ANH.md">NGUON-ANH.md</a>`, 'Nguồn và giấy phép của từng ảnh món.'],
])}
</div></section>

<section id="prompt"><div class="w">
<h2>5. Thứ tự các prompt</h2>
<p>${prompts.length} prompt theo đúng thứ tự trong cuộc trò chuyện với Claude. <span class="scr">Bấm vào từng dòng để xem nguyên văn và kết quả.</span> Mật khẩu lỡ gửi trong prompt đã được lược bỏ.</p>
<button type="button" class="all" id="all">Mở tất cả</button>
${promptHTML}
</div></section>

<section id="huong-phat-trien"><div class="w">
<h2>Hạn chế và hướng phát triển</h2>
${dl([
['Thanh toán QR là mô phỏng', 'Muốn nhận tiền thật cần đăng ký cổng thanh toán của ngân hàng hoặc ví điện tử.'],
['Tự nhận biết bàn có khách', 'Ý tưởng: gắn cảm biến hoặc thẻ NFC ở bàn để sơ đồ quán tự cập nhật. Cần phần cứng nên chưa làm.'],
['Thông báo và máy in', 'Báo đơn mới tới điện thoại nhân viên, in hóa đơn thẳng ra máy in nhiệt.'],
['Báo cáo và tích điểm', 'Báo cáo theo tuần, theo tháng, xuất Excel; tích điểm theo số điện thoại.'],
])}
</div></section>

<section id="dung-thu"><div class="w">
<h2>Dùng thử</h2>
${dl([
['Khách', `Không cần đăng nhập. <a href="${WEB}index.html?ban=5#thuc-don">Mở thực đơn như khách ngồi bàn 5</a>.`],
['Quản trị', `<a href="${WEB}admin.html">Mở trang Quản trị</a>, bấm nút đầu tiên. Tên <code>quantri</code>, mật khẩu <code>BenTu2026</code>.`],
['Nhân viên', `<a href="${WEB}admin.html">Mở trang Quản trị</a>, bấm nút thứ hai. Tên <code>nhanvien</code>, mật khẩu <code>BenTu2026</code>.`],
])}
</div></section>
</main>
<footer><div class="w">Báo cáo đồ án Bến Tư. Trần Lê Tiến Đạt, lớp AVC1_318C7N, ngày 24/12/2026. <a href="${WEB}">Về website</a></div></footer>
<script>
(function(){
 var btn=document.getElementById('all'),ds=[].slice.call(document.querySelectorAll('.pr'));
 btn.addEventListener('click',function(){var open=ds.some(function(d){return !d.open});ds.forEach(function(d){d.open=open});btn.textContent=open?'Đóng tất cả':'Mở tất cả'});
 addEventListener('beforeprint',function(){ds.forEach(function(d){d.open=true});document.querySelectorAll('img[loading]').forEach(function(i){i.loading='eager'})});
 var links=[].slice.call(document.querySelectorAll('.toc a'));
 if('IntersectionObserver' in window){var io=new IntersectionObserver(function(en){en.forEach(function(e){if(!e.isIntersecting)return;links.forEach(function(a){var on=a.hash==='#'+e.target.id;if(on){a.setAttribute('aria-current','true');var p=a.parentNode;p.scrollTo({left:a.offsetLeft-p.clientWidth/2+a.offsetWidth/2,behavior:'smooth'})}else a.removeAttribute('aria-current')})})},{rootMargin:'-30% 0px -65% 0px'});
 document.querySelectorAll('main section').forEach(function(s){io.observe(s)})}
})();
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(ROOT, 'bao-cao.html'), html);
console.log('bao-cao.html', Math.round(html.length / 1024) + ' KB,', prompts.length, 'prompt');

if (process.argv.includes('--mot-file')) {
  const type = { jpg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml' };
  const one = html.replace(/(src|href)="(assets\/[^"]+\.(jpg|webp|svg))"/g, (_, k, f, ext) => `${k}="data:${type[ext]};base64,${fs.readFileSync(path.join(ROOT, f)).toString('base64')}"`);
  fs.mkdirSync(path.join(ROOT, 'nop-bai'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'nop-bai', 'BaoCao_TranLeTienDat_AVC1_318C7N.html'), one);
  console.log('nop-bai/ một file', Math.round(one.length / 1024) + ' KB');
}
