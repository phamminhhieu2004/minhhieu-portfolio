# Phạm Minh Hiếu — Personal Profile & Bilingual CMS Portfolio

Trang web hồ sơ cá nhân hiện đại phong cách **Bento Grid & Glassmorphism** xây dựng với **Next.js (App Router) + TypeScript + Tailwind CSS + Supabase + Google Gemini AI**, hỗ trợ song ngữ **Tiếng Việt / English** và chuyển giao diện **Sáng / Tối**.

## Tính năng chính

- **Xác thực 5 cổng (Supabase Auth + Telegram Bridge)**: Email/Mật khẩu, Google OAuth, GitHub OAuth, Số điện thoại (SMS OTP) và Telegram Login Widget (`/api/auth/telegram` xác thực `HMAC-SHA256`).
- **Hồ sơ chuyên nghiệp**: Giới thiệu, Kỹ năng phân nhóm, Dự án có lọc công nghệ & case study Markdown, Chứng chỉ có lightbox xem minh chứng, Xem trước & Tải CV PDF song ngữ (`/cv`).
- **Thời gian thực**: Đồng hồ theo giây & Thời tiết trực tiếp Open-Meteo (mặc định **TP. Thái Nguyên**, cho phép tìm thành phố toàn cầu hoặc định vị GPS).
- **Blog kỹ thuật**: Soạn thảo Markdown, tô màu code, thả tim & bình luận lưu trên Supabase.
- **Không gian Giải trí (`/entertainment`)**: Trình phát **Spotify Embed**, đồng hồ **Pomodoro**, bộ trộn âm thanh nền đa kênh **Web Audio Ambient Mixer** (mưa, quán cafe, lửa trại, sóng biển), góc Sở thích (Phim, Sách, Game, Ảnh) và Quotes / Fun Facts / Đố vui (Quiz).
- **Chatbot AI Gemini**: Bong bóng chat nổi trên mọi trang dùng SDK `@google/genai` (`gemini-helium`) nạp dữ liệu trực tiếp từ Supabase.
- **Liên hệ đa kênh**: Mạng xã hội, số điện thoại, gửi tin nhắn đồng thời qua **EmailJS** và hộp thư **Supabase**.
- **Admin CMS Dashboard (`/admin`)**: Quản trị toàn bộ dữ liệu song ngữ, upload CV PDF & hình ảnh lên Supabase Storage, duyệt bình luận, đọc tin nhắn liên hệ và cấp quyền Admin (tự động cấp quyền Admin khi đăng ký bằng `phamminhhieu18022004@gmail.com`).

## Chạy ở máy cá nhân

```bash
cp .env.example .env.local
npm install
npm run dev
```
