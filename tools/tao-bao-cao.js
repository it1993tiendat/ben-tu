// Tạo báo cáo bao-cao.html theo đúng 5 mục "Nội dung báo cáo" của đề.
// Bảng prompt lấy từ BAO_CAO.md nên hai báo cáo luôn khớp nhau.
//   node tools/tao-bao-cao.js   → bao-cao.html và bản một file (ảnh nhúng sẵn) trong nop-bai/
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const WEB = 'https://it1993tiendat.github.io/ben-tu/';
const REPO = 'https://github.com/it1993tiendat/ben-tu';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = (s) => esc(s).replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/`([^`]+)`/g, '<code>$1</code>');

const md = fs.readFileSync(path.join(ROOT, 'BAO_CAO.md'), 'utf8').replace(/\r\n/g, '\n');
const prompts = md.slice(md.indexOf('## 5.')).split('\n').map((l) => l.match(/^\| (\d+) \| (.+?) \| (.+) \|$/)).filter(Boolean);
prompts.forEach((m, i) => { if (+m[1] !== i + 1) throw new Error('Thiếu prompt ' + (i + 1)); });

const shot = (f, name, text, link) => `<figure><img src="assets/bao-cao/${f}.jpg" alt="${name}" width="469" height="1015" loading="lazy"><figcaption><b>${link !== undefined ? `<a href="${WEB}${link}">${name}</a>` : name}</b>${text ? ' ' + text : ''}</figcaption></figure>`;
const list = (rows) => `<ul class="fn">${rows.map(([t, d]) => `<li>${t}${d ? ` <code>${d}</code>` : ''}</li>`).join('')}</ul>`;

const css = `
:root{--dem:#12302C;--kenh:#1E5B54;--vang:#F0A830;--cafe:#5A3A28;--nuoc:#F3F6F1;--suong:#E3E9E1;--chu:#2E4B46;--ke:#C3D0C8}
*{box-sizing:border-box}
html{scroll-behavior:smooth;scroll-padding-top:68px;-webkit-text-size-adjust:100%}
body{overflow-x:clip;margin:0;background:var(--suong);color:var(--dem);font:400 1.0625rem/1.6 'Be Vietnam Pro',system-ui,sans-serif}
img{max-width:100%;height:auto;display:block}
a{color:var(--kenh);text-underline-offset:3px}
h1,h2,h3{font-family:'Bricolage Grotesque','Be Vietnam Pro',sans-serif;font-stretch:85%;line-height:1.12;text-wrap:balance;margin:0}
h2{font-size:clamp(1.875rem,7.6vw,2.75rem);margin-bottom:16px}h3{font-size:1.375rem;margin:36px 0 8px}
p{margin:0 0 12px;max-width:44rem}
code{font:600 .8125rem/1.4 'Be Vietnam Pro',sans-serif;background:#CFE0D7;padding:2px 8px;border-radius:999px;overflow-wrap:anywhere}
:focus-visible{outline:3px solid var(--vang);outline-offset:2px}
.w{width:min(100% - 32px,960px);margin-inline:auto}
.cover{--hz:236px;position:relative;overflow:hidden;color:var(--nuoc);background:linear-gradient(#173C48 0,#93594F calc(var(--hz)*.6),#F49A45 var(--hz),#4c5344 calc(var(--hz) + 1px),#143C3A calc(var(--hz) + 74px),#0D2A28 100%);padding:22px 0 36px;isolation:isolate}
.sun{position:absolute;z-index:-1;left:78%;top:calc(var(--hz) - 150px);width:84px;aspect-ratio:1;border-radius:50%;background:#FFB24C;box-shadow:0 0 0 16px rgba(255,150,60,.4),0 0 0 38px rgba(255,150,60,.18),0 0 110px 40px rgba(255,150,60,.5);translate:-50% 0}
.brand{display:inline-flex;align-items:center;gap:10px;font:800 1.25rem 'Bricolage Grotesque',sans-serif;min-height:44px}
.brand img{width:36px}
.cover h1{font-size:clamp(3.25rem,16.5vw,7rem);line-height:.92;margin:96px 0 34px;text-shadow:0 3px 24px rgba(13,36,34,.5)}
.who{display:grid;gap:8px 28px;margin:0}
.who div{display:grid;grid-template-columns:80px 1fr;gap:8px}
.who dt{color:#B9CEC6}.who dd{margin:0;font-weight:600;overflow-wrap:anywhere}.who a{color:var(--vang);font-size:.9375rem;letter-spacing:-.01em}
.toc{position:sticky;top:0;z-index:20;background:var(--suong);border-bottom:1px solid var(--ke)}
.toc div{display:flex;gap:8px;overflow-x:auto;padding:9px 16px;scrollbar-width:none;max-width:992px;margin:auto}
.toc div::-webkit-scrollbar{display:none}
.toc a{flex:none;display:flex;align-items:center;min-height:42px;padding:6px 16px;border-radius:999px;border:1.5px solid var(--kenh);font-weight:600;font-size:.9375rem;text-decoration:none}
section{padding:48px 0 12px}section:last-child{padding-bottom:56px}
.logo{display:grid;grid-template-columns:104px 1fr;gap:18px;align-items:center;margin-top:20px}.logo p{margin:0}
.pics{display:grid;grid-template-columns:1fr 1fr;gap:24px 14px;margin:18px 0 0}
figure{margin:0}
figure img{width:100%;border-radius:18px;border:4px solid var(--dem);background:var(--dem)}
figcaption{margin-top:9px;font-size:.9375rem;line-height:1.45;color:var(--chu)}figcaption b{display:block;color:var(--dem)}
.fn{margin:0;padding-left:20px}.fn li{margin-bottom:6px}
.rows{margin:0;border-top:1px solid var(--ke)}
.rows div{padding:12px 0;border-bottom:1px solid var(--ke)}.rows dt{font-weight:600}.rows dd{margin:2px 0 0;color:var(--chu)}
.prompts{list-style:none;margin:16px 0 0;padding:0;border-top:1px solid var(--ke)}
.prompts li{display:grid;grid-template-columns:30px 1fr;gap:2px 10px;padding:12px 0;border-bottom:1px solid var(--ke)}
.prompts i{font:800 1rem/1.6 'Bricolage Grotesque',sans-serif;color:var(--cafe)}
.prompts code{font:inherit;background:none;padding:0}.prompts b{font-weight:600}.prompts span{grid-column:2;color:var(--chu);overflow-wrap:anywhere}
@media(min-width:760px){
 .cover{--hz:372px}.sun{left:74%;top:104px;width:160px}.cover h1{margin:190px 0 44px}.who{grid-template:auto auto auto/1fr 1.4fr;grid-auto-flow:column}
 .pics{grid-template-columns:repeat(4,1fr);gap:28px 18px}.pics.p3{grid-template-columns:repeat(3,1fr);max-width:760px}
 .rows div{display:grid;grid-template-columns:200px 1fr;gap:24px}.rows dd{margin:0}
 .prompts li{grid-template-columns:30px 1fr 1.3fr;gap:16px}.prompts span{grid-column:3}
 section{padding-top:64px}
}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
@media print{
 @page{size:A4;margin:14mm 13mm}
 *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
 body{font-size:10.5pt;background:#fff}.toc{display:none}.w{width:auto;margin:0 5mm}
 .cover{--hz:205px;border-radius:14px;padding-bottom:26px}.sun{top:52px;width:100px}.cover h1{font-size:54pt;margin:90px 0 38px}.who{grid-template:none;grid-auto-flow:row}
 #chuc-nang{break-before:page}section,section:last-child{padding:24px 0 4px}h2{font-size:22pt;margin-bottom:10px}h3{font-size:14pt;margin-top:20px}h2,h3{break-after:avoid}
 .pics,.pics.p3{grid-template-columns:repeat(4,1fr);gap:14px 10px;max-width:none}.pics.p3{grid-template-columns:repeat(3,1fr);max-width:135mm}
 figure img{border-width:3px;border-radius:11px}figcaption{font-size:8.5pt;margin-top:4px}
 figure,.rows div,.prompts li,.logo,.fn li{break-inside:avoid}
 .rows div{display:grid;grid-template-columns:125px 1fr;gap:14px;padding:6px 0}.rows dd{margin:0}
 .prompts li{grid-template-columns:22px 1fr 1.3fr;gap:12px;padding:4.5px 0;font-size:9pt;line-height:1.4}.prompts span{grid-column:3}.prompts i{font-size:9pt}
}`;

const html = `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Báo cáo đồ án Bến Tư – Trần Lê Tiến Đạt</title>
<meta name="description" content="Báo cáo đồ án cuối khóa: website quán cà phê Bến Tư. Trần Lê Tiến Đạt, lớp AVC1_318C7N.">
<meta name="theme-color" content="#173C48">
<link rel="icon" type="image/svg+xml" href="assets/logo-mark.svg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,700..800&display=swap">
<style>${css}</style>
</head>
<body>
<header class="cover"><div class="sun" aria-hidden="true"></div><div class="w">
<span class="brand"><img src="assets/logo-mark.svg" alt="" width="36" height="43">Bến Tư</span>
<h1>Báo cáo đồ án</h1>
<dl class="who">
<div><dt>Sinh viên</dt><dd>Trần Lê Tiến Đạt</dd></div>
<div><dt>Lớp</dt><dd>AVC1_318C7N</dd></div>
<div><dt>Ngày nộp</dt><dd>24/12/2026</dd></div>
<div><dt>Website</dt><dd><a href="${WEB}">it1993tiendat.github.io/ben-tu</a></dd></div>
<div><dt>GitHub</dt><dd><a href="${REPO}">github.com/it1993tiendat/ben-tu</a></dd></div>
</dl>
</div></header>

<nav class="toc" aria-label="Mục lục"><div>
<a href="#mo-ta">1. Mô tả</a><a href="#cac-trang">2. Các trang</a><a href="#chuc-nang">3. Chức năng</a><a href="#file-md">4. File .md</a><a href="#prompt">5. Prompt</a>
</div></nav>

<main>
<section id="mo-ta"><div class="w">
<h2>1. Mô tả dự án</h2>
<dl class="rows">
<div><dt>Lĩnh vực</dt><dd>Quán ăn uống: cà phê, điểm tâm, cơm trưa, ăn xế.</dd></div>
<div><dt>Thương hiệu</dt><dd>Bến Tư, quán cà phê hư cấu ven sông ở Bến Vân Đồn, Quận 4, TP.HCM.</dd></div>
<div><dt>Website dùng để</dt><dd>Giới thiệu quán và gọi món. Khách quét mã QR ở bàn, chọn món, gửi đơn bằng điện thoại.</dd></div>
<div><dt>Công nghệ</dt><dd>HTML, CSS, JavaScript.</dd></div>
<div><dt>Database</dt><dd>Supabase: <a href="https://bmnbnyxobnitunehkiru.supabase.co">bmnbnyxobnitunehkiru.supabase.co</a><br>File tạo 5 bảng: <a href="${REPO}/blob/main/supabase/schema.sql">supabase/schema.sql</a></dd></div>
<div><dt>Mã nguồn</dt><dd>Đã đưa lên GitHub, chế độ công khai (Public): <a href="${REPO}">github.com/it1993tiendat/ben-tu</a></dd></div>
<div><dt>Deploy</dt><dd>GitHub Pages: <a href="${WEB}">it1993tiendat.github.io/ben-tu</a></dd></div>
</dl>
<div class="logo"><img src="assets/logo-mark.svg" alt="Logo Bến Tư" width="104" height="124"><p><b>Logo</b> tự thiết kế: số 4 là Quận 4, đứng trên mặt sông lúc mặt trời lặn, trong khung vòm của kho cảng. Logo này dùng chung cho mọi trang.</p></div>
</div></section>

<section id="cac-trang"><div class="w">
<h2>2. Các trang trong dự án</h2>
<div class="pics p3">
${shot('trang-chu', 'Trang Chủ', 'Giới thiệu quán và thực đơn 29 món.', '')}
${shot('ve-chung-toi', 'Về Chúng Tôi', 'Câu chuyện quán, giờ phục vụ.', 'about.html')}
${shot('ban-do', 'Google Map', 'Nằm trong trang Về Chúng Tôi.', 'about.html#ban-do')}
${shot('chi-tiet-mon', 'Chi tiết món', 'Ảnh, giá, mô tả, thành phần.', 'detail.html?id=com-tam-suon')}
${shot('mon-da-chon', 'Món đã chọn', 'Giỏ món, gửi đơn, thanh toán.', 'cart.html')}
${shot('dang-nhap', 'Quản trị', 'Dành cho chủ quán và nhân viên.', 'admin.html')}
</div>
</div></section>

<section id="chuc-nang"><div class="w">
<h2>3. Các chức năng</h2>
<p>Dữ liệu lưu trên Supabase gồm 5 bảng: món, nhóm món, món đã chọn, đơn hàng, bàn.</p>
<h3>Khách hàng</h3>
${list([['Quét mã QR ở bàn để mở thực đơn, lọc món theo nhóm'], ['Chọn món', 'insert'], ['Đổi số lượng', 'update'], ['Bỏ món', 'delete'], ['Gửi đơn tại bàn hoặc mang đi', 'insert'], ['Thanh toán tiền mặt hoặc QR (mô phỏng), theo dõi trạng thái đơn']])}
<div class="pics">${shot('thuc-don', 'Chọn món')}${shot('chon-ban', 'Chọn bàn')}${shot('thanh-toan-qr', 'Thanh toán QR')}${shot('don-cua-ban', 'Theo dõi đơn')}</div>
<h3>Nhân viên</h3>
${list([['Nhận đơn mới ngay khi khách gửi, không cần tải lại trang'], ['Cập nhật trạng thái đơn, xác nhận đã thu tiền, trả bàn', 'update'], ['In hóa đơn, in mã QR cho từng bàn']])}
<div class="pics">${shot('don-hang', 'Xử lý đơn')}${shot('so-do-quan', 'Sơ đồ bàn')}${shot('hoa-don', 'Hóa đơn')}${shot('ma-qr-ban', 'Mã QR bàn')}</div>
<h3>Quản trị</h3>
${list([['Thêm, sửa, xóa món, giá, ảnh, nhóm món, bàn', 'insert, update, delete'], ['Xem doanh thu theo ngày, món bán chạy'], ['Khôi phục dữ liệu mẫu']])}
<div class="pics">${shot('sua-mon', 'Sửa món')}${shot('doanh-thu', 'Doanh thu theo ngày')}</div>
<p style="margin-top:20px">Tài khoản dùng thử ở <a href="${WEB}admin.html">trang Quản trị</a>: <b>quantri</b> hoặc <b>nhanvien</b>, mật khẩu <b>BenTu2026</b>.</p>
</div></section>

<section id="file-md"><div class="w">
<h2>4. Các file .md</h2>
<dl class="rows">
<div><dt><a href="${REPO}/blob/main/PRD.md">PRD.md</a></dt><dd>Bản yêu cầu sản phẩm: website làm gì, có trang nào, chức năng và database ra sao. AI dựa vào đây để viết code đúng yêu cầu.</dd></div>
<div><dt><a href="${REPO}/blob/main/DESIGN.md">DESIGN.md</a></dt><dd>Quy định thiết kế: logo, màu, chữ, bố cục, hiệu ứng. Giúp mọi trang đồng bộ.</dd></div>
<div><dt><a href="${REPO}/blob/main/README.md">README.md</a></dt><dd>Giới thiệu dự án và hướng dẫn cài đặt.</dd></div>
<div><dt><a href="${REPO}/blob/main/PROMPTS.md">PROMPTS.md</a></dt><dd>Nguyên văn các prompt theo thứ tự và kết quả.</dd></div>
<div><dt><a href="${REPO}/blob/main/BAO_CAO.md">BAO_CAO.md</a></dt><dd>Báo cáo dạng văn bản.</dd></div>
<div><dt><a href="${REPO}/blob/main/assets/menu/NGUON-ANH.md">NGUON-ANH.md</a></dt><dd>Nguồn các ảnh món.</dd></div>
</dl>
</div></section>

<section id="prompt"><div class="w">
<h2>5. Thứ tự các prompt và kết quả</h2>
<p>Dòng đậm là prompt (tóm tắt), dòng thường là kết quả. Nguyên văn có trong <a href="${REPO}/blob/main/PROMPTS.md">PROMPTS.md</a>.</p>
<ol class="prompts">
${prompts.map((m) => `<li><i>${m[1]}</i><b>${inline(m[2])}</b><span>${inline(m[3])}</span></li>`).join('\n')}
</ol>
</div></section>
</main>
</body>
</html>
`;
fs.writeFileSync(path.join(ROOT, 'bao-cao.html'), html);
const type = { jpg: 'image/jpeg', svg: 'image/svg+xml' };
const one = html.replace(/(src|href)="(assets\/[^"]+\.(jpg|svg))"/g, (_, k, f, ext) => `${k}="data:${type[ext]};base64,${fs.readFileSync(path.join(ROOT, f)).toString('base64')}"`);
fs.mkdirSync(path.join(ROOT, 'nop-bai'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'nop-bai', 'BaoCao_TranLeTienDat_AVC1_318C7N.html'), one.replace(/ loading="lazy"/g, ''));
console.log(prompts.length, 'prompt,', Math.round(html.length / 1024) + ' KB, một file', Math.round(one.length / 1024) + ' KB');
