# Birthday Card

Website thiệp sinh nhật, tách giao diện thành HTML, CSS, JavaScript và chạy bằng Node.js/Express.

## Chạy trên máy

Cần cài Node.js 18 trở lên.

```bash
npm install
npm start
```

Mở `http://localhost:3000`.

## Triển khai lên Render

1. Đẩy project lên GitHub.
2. Trên Render, chọn **New > Blueprint** và kết nối repository.
3. Render đọc `render.yaml` để cài dependencies, chạy web service và kiểm tra `/health`.

Nếu tạo Web Service thủ công, để **Root Directory** trống, **Build Command** là `npm ci` và **Start Command** là `npm start`.

## Cấu trúc

- `backend/server.js`: Express server và endpoint `/health`.
- `frontend/`: giao diện website.
- `render.yaml`: cấu hình deploy Render.
