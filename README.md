# NEXUS Publisher Integration

Bộ khung tích hợp giao diện chat NEXUS với OpenAI API thông qua Supabase Edge Function.

## Cấu trúc

```text
.
├── index.html
├── README.md
└── supabase/
    ├── config.toml
    └── functions/
        └── nexus-chat/
            └── index.ts
```

## Kiến trúc bảo mật

- Trình duyệt đăng nhập bằng Supabase Auth.
- Frontend gửi JWT phiên đăng nhập đến Edge Function.
- Edge Function xác minh người dùng và kiểm tra quyền bằng RPC `is_nexus_admin()`.
- OpenAI API key chỉ được lưu trong Supabase Function Secrets, tuyệt đối không đặt trong HTML, GitHub hoặc mã frontend.
- Function giới hạn nội dung đầu vào tối đa 8.000 ký tự.

## 1. Cấu hình frontend

Mở `index.html`, thay hai giá trị sau bằng thông tin project Supabase của bạn:

- `YOUR_SUPABASE_URL`: Project URL.
- `YOUR_SUPABASE_ANON_KEY`: anon/publishable key.

Đây là khóa public dành cho frontend; không dùng service-role key ở trình duyệt.

## 2. Cấu hình Supabase secrets

Trong Supabase project, đặt các secrets:

- `OPENAI_API_KEY`: API key của OpenAI.
- `OPENAI_MODEL`: model được phép dùng, ví dụ `gpt-4.1-mini`.

Ví dụ dùng Supabase CLI:

```bash
supabase secrets set OPENAI_API_KEY=your_key_here
supabase secrets set OPENAI_MODEL=gpt-4.1-mini
```

Không commit API key vào GitHub và không gửi API key qua tin nhắn/chat.

## 3. Deploy Edge Function

Cài Supabase CLI, đăng nhập và liên kết đúng project:

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase functions deploy nexus-chat
```

File `supabase/config.toml` bật xác minh JWT cho function.

## 4. Điều kiện quyền truy cập

Function gọi RPC `is_nexus_admin()`. Project Supabase cần có RPC này và cần trả về boolean `true` cho tài khoản quản trị hợp lệ. Người dùng không phải admin nhận HTTP 403.

## 5. Chạy giao diện

Có thể bật GitHub Pages cho repository để phục vụ `index.html`. Sau khi deploy frontend và Edge Function, đăng nhập bằng tài khoản Supabase rồi thử gửi tin nhắn.

## Ghi chú

- ChatGPT Free và OpenAI API là hai dịch vụ riêng; API có cơ chế tính phí riêng.
- Cần bật phương thức đăng nhập Email/Password trong Supabase Auth.
- Không công khai API key, service-role key, mật khẩu hoặc mã xác minh.
- Trước khi sử dụng thật, nên cấu hình giới hạn tốc độ (rate limit), hạn mức chi phí và chính sách quyền truy cập phù hợp.
