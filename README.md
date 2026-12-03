# BookStoreFrontend – Hướng dẫn chạy

React + TypeScript + Vite. Web chạy ở http://localhost:5173.

## Yêu cầu

- Node.js 20 trở lên
- Backend đã chạy ở http://localhost:8080 (xem `BookStoreBackend/README.md`)

## Các bước

1. Cài thư viện (chỉ cần lần đầu, hoặc khi `package.json` đổi):

   ```powershell
   npm install
   ```

2. Chạy ở chế độ phát triển:

   ```powershell
   npm run dev
   ```

3. Mở http://localhost:5173.

## Tài khoản mẫu

Mật khẩu của cả hai: `123456`

| Vai trò | Email |
|---|---|
| Khách hàng | an.vu.04@gmail.com |
| Quản trị | admin@bookstore.vn |

Tài khoản quản trị vào trang quản lý tại http://localhost:5173/admin.

## Đổi địa chỉ backend (tùy chọn)

Mặc định web gọi `http://localhost:8080`. Nếu backend ở địa chỉ khác, tạo file `.env.local` cạnh `package.json`:

```
VITE_API_BASE_URL=https://dia-chi-backend
```

Rồi chạy lại `npm run dev`.

## Build bản chạy thật (tùy chọn)

```powershell
npm run build
npm run preview
```
