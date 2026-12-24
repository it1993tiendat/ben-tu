// =====================================================================
//  CẤU HÌNH SUPABASE (chỉ dùng khóa PUBLIC)
//
//  Lấy 2 giá trị này trong Supabase Dashboard:
//    - Project URL:     Project Settings → Data API (hoặc nút "Connect")
//    - Publishable key: Project Settings → API Keys → Publishable key
//                       (bắt đầu bằng sb_publishable_...)
//
//  Khóa publishable được phép công khai vì database đã bật Row Level
//  Security. TUYỆT ĐỐI KHÔNG dán Secret key (sb_secret_...), service_role
//  hay mật khẩu database vào đây.
// =====================================================================
window.BT_CONFIG = {
  SUPABASE_URL: 'https://bmnbnyxobnitunehkiru.supabase.co',
  SUPABASE_KEY: 'sb_publishable_jvPoXexNyebfnScWMq00_Q_5Qsd3Uhy',
};
