# Chi Tiêu

PWA ghi thu chi cá nhân bằng giọng nói tiếng Việt. Next.js 16, Supabase, Gemini.

## Cài đặt

Cần Node.js 22 trở lên.

**1. Supabase**
- Tạo project tại [supabase.com](https://supabase.com).
- Mở **SQL Editor**, dán toàn bộ `supabase/schema.sql`, bấm **Run**.
- Vào **Authentication → URL Configuration**: đặt **Site URL** là địa chỉ app, và thêm `http://localhost:3000/**` cùng `https://ten-mien-cua-ban/**` vào **Redirect URLs**.

**2. Biến môi trường**

Sao chép `.env.example` thành `.env.local` rồi điền:

| Biến | Lấy ở đâu |
|---|---|
| `SUPABASE_URL` | Supabase → Project Settings → Data API |
| `SUPABASE_ANON_KEY` | Supabase → Project Settings → API Keys (`anon` hoặc `publishable`) |
| `GEMINI_API_KEY` | [Google AI Studio](https://aistudio.google.com/apikey) |
| `GEMINI_MODEL` | Tùy chọn, mặc định `gemini-3.8-flash` |
| `SITE_URL` | Tùy chọn, địa chỉ công khai của app để tạo link trong email |

Cả ba key chỉ nằm trên server. Không dùng `service_role` hay `secret` key của Supabase.

**3. Chạy**

```bash
npm install
npm run dev
```

Mở http://localhost:3000 và tạo tài khoản.

## Đưa lên mạng

Deploy lên Vercel (hoặc nơi nào chạy được Next.js) và khai báo các biến trên.

- **Phải có HTTPS** thì điện thoại mới cho dùng micro. Mở qua địa chỉ IP trong mạng LAN sẽ không nói được, chỉ gõ được.
- **Tạo tài khoản của bạn xong, hãy tắt đăng ký mới** tại Supabase → Authentication → Sign In / Providers → *Allow new users to sign up*. Nếu để mở, người lạ có thể đăng ký và dùng hết lượt Gemini của bạn.

## Lệnh

| Lệnh | Việc |
|---|---|
| `npm run typecheck` | Kiểm tra kiểu |
| `npm test` | Test hàm lõi, kiểm tra JSON từ AI, chạy thử `schema.sql` và RLS |
| `npm run build` | Build bản chính thức |
| `npm run eval:parse` | Gửi 16 câu mẫu tới Gemini thật để đo độ chính xác |
| `npm run icons` | Tạo lại icon |

## Cần biết

- **Micro trên iPhone:** nhận giọng nói có thể không chạy khi mở app từ màn hình chính. Khi đó hãy chạm vào ô chữ và dùng nút micro trên bàn phím.
- **Quy ước tiền lóng:** `lít` và `xị` là 100.000đ, `củ` là 1.000.000đ. Đổi trong `src/lib/gemini/prompt.ts`.
- **Hạn mức tháng** có hiệu lực từ tháng bạn đặt cho tới khi đổi.
- **Ngày** luôn tính theo giờ Việt Nam.
- **Đổi danh mục:** sửa `src/lib/categories.ts` và ràng buộc trong `supabase/schema.sql`, rồi chạy lại file SQL.
- **Link đặt lại mật khẩu** phải mở trên cùng trình duyệt đã yêu cầu. Muốn mở ở đâu cũng được, sửa mẫu email *Reset password* của Supabase thành `{{ .RedirectTo }}&token_hash={{ .TokenHash }}&type=recovery`.
