# Vinasat Express - Hệ Thống Bán Vé Tàu Trực Tuyến Premium MVP

Hệ thống bán vé tàu trực tuyến Premium được thiết kế theo kiến trúc **MVC / Layered Architecture (Controller -> Service -> Repository)**, đảm bảo khả năng mở rộng, dễ dàng bảo trì và tối ưu hiệu năng.

---

## 🌟 Công Nghệ Sử Dụng

### 🖥️ Frontend

- React 18 + Vite + TypeScript
- Tailwind CSS (Giao diện Premium Blue/White cao cấp, hỗ trợ Responsive)
- Lucide React Icons (Bộ icon tinh tế, hiện đại)
- Axios (Kết nối HTTP Client)

### ⚙️ Backend

- Node.js + Express.js + TypeScript
- MySQL + Prisma ORM
- JWT + Bcrypt (Hệ thống phân quyền Auth)
- Quy trình kiểm soát Seat Inventory và tự động mở khóa ghế tạm giữ sau 10 phút.

### 🐳 Infrastructure

- Docker Compose (Dựng nhanh cơ sở dữ liệu MySQL 8.0)

---

## 📁 Cấu Trúc Thư Mục Dự Án

```
/workspace
  ├── docker-compose.yml           # Cấu hình MySQL qua Docker
  ├── README.md                    # Hướng dẫn chạy hệ thống (File này)
  ├── /backend                     # Dự án Backend (NodeJS + Express)
  │     ├── prisma/
  │     │     ├── schema.prisma    # Khai báo schema thực thể database
  │     │     └── seed.ts          # Khởi tạo mock data mẫu đầy đủ
  │     ├── src/
  │     │     ├── config/          # Cấu hình db client
  │     │     ├── controllers/     # Controller xử lý Request/Response
  │     │     ├── middlewares/     # Middleware xác thực JWT, phân quyền ADMIN
  │     │     ├── repositories/    # Lớp tối ưu hóa truy vấn Database
  │     │     ├── services/        # Lớp xử lý nghiệp vụ Business Logic
  │     │     ├── routes/          # Khai báo các endpoints REST API
  │     │     └── index.ts         # Khởi động Express Server & scheduler
  │     ├── .env.example
  │     └── package.json
  └── /frontend                    # Dự án Frontend (ReactJS)
        ├── src/
        │     ├── components/      # UI Components dùng chung (Navbar, Footer...)
        │     ├── pages/           # Bộ sưu tập các trang giao diện (Home, Search, Seat...)
        │     ├── services/        # Khai báo API calls kết nối Backend
        │     ├── store/           # AuthContext quản lý đăng nhập
        │     ├── index.css        # Cấu hình Tailwind & micro-animations
        │     ├── App.tsx          # Đăng ký React Router
        │     └── main.tsx
        ├── .env.example
        └── package.json
```

---

## 🚀 Hướng Dẫn Cài Đặt Và Chạy Hệ Thống

### 📋 Yêu Cầu Hệ Thống

- Đã cài đặt **Node.js** (Phiên bản v18 trở lên)
- Đã cài đặt **Docker Desktop**

---

### Step 1: Dựng Cơ Sở Dữ Liệu MySQL qua Docker

Mở Terminal tại thư mục gốc của dự án (`/workspace`) và khởi động Docker:

```bash
docker-compose up -d
```

_Lệnh này sẽ khởi động một container MySQL tại cổng `3306` với tên database là `railway_booking`, tài khoản root và mật khẩu là `root`._

---

### Step 2: Cấu Hình Và Chạy Backend

1. Di chuyển vào thư mục backend:
   ```bash
   cd backend
   ```
2. Cài đặt các gói thư viện:
   ```bash
   npm install
   ```
3. Tạo file cấu hình môi trường `.env` từ file `.env.example`:
   ```bash
   cp .env.example .env
   ```
   _(Đã được điền sẵn URL kết nối `mysql://root:root@localhost:3306/railway_booking` và JWT Secret)._
4. Tạo cấu trúc bảng MySQL thông qua Prisma Migration:
   ```bash
   npx prisma migrate dev --name init
   ```
5. Đổ dữ liệu mẫu (Seed Data) vào Database:
   ```bash
   npm run prisma:seed
   ```
   _(Script seed sẽ tạo ra 5 nhà ga, các tuyến hành trình mẫu, 3 đoàn tàu SE1, SE2, SE3 với đầy đủ các khoang ghế thường/VIP, các chuyến tàu chạy ngày hôm nay & ngày mai, cùng các tài khoản thử nghiệm)._
6. Khởi động server backend ở chế độ phát triển:
   ```bash
   npm run dev
   ```
   \*Backend sẽ chạy tại địa chỉ: **http://localhost:5000\***

---

### Step 3: Cấu Hinh Và Chạy Frontend

1. Mở một terminal mới và di chuyển vào thư mục frontend:
   ```bash
   cd frontend
   ```
2. Cài đặt các gói thư viện:
   ```bash
   npm install
   ```
3. Tạo file môi trường `.env` từ `.env.example`:
   ```bash
   cp .env.example .env
   ```
   _(Đã cấu hình sẵn VITE_API_URL chỉ đến backend `http://localhost:5000/api`)._
4. Khởi động ứng dụng React:
   ```bash
   npm run dev
   ```
   \*Frontend sẽ chạy tại địa chỉ: **http://localhost:3000\***

---

## 🔑 Tài Khoản Thử Nghiệm Hệ Thống (Mặc Định)

Dữ liệu seed cung cấp sẵn 2 tài khoản chính để bạn dễ dàng đăng nhập và test chức năng:

- **Tài khoản USER thường (Đặt vé):**
  - Email: `user@gmail.com`
  - Mật khẩu: `user512` hoặc `user123`
- **Tài khoản ADMIN quản trị:**
  - Email: `admin@gmail.com`
  - Mật khẩu: `admin123`

---

## 🛤️ Luồng Trải Nghiệm Nghiệp Vụ MVP (End-to-End)

1. **Tìm chuyến tàu**: Tại trang chủ, chọn ga đi (ví dụ: _Ga Hà Nội_), ga đến (_Ga Sài Gòn_), chọn ngày đi và bấm **Tìm Kiếm**.
2. **Chọn ghế**: Tại trang kết quả tìm kiếm, bấm **Chọn Vé** của chuyến tàu mong muốn. Chọn các ghế trống (màu trắng là ghế thường, màu vàng nhạt là ghế VIP/Giường nằm).
3. **Nhập thông tin & Khóa ghế**: Bấm **Nhập thông tin hành khách**, điền thông tin liên hệ và thông tin giấy tờ của từng hành khách. Hệ thống tự động bắt đầu bộ đếm ngược 10 phút giữ chỗ.
4. **Mock Thanh Toán**: Bấm thanh toán, bạn sẽ được đưa đến cổng thanh toán ảo. Chọn **Giả lập thanh toán thành công** hoặc **thất bại**.
5. **Xuất vé điện tử**: Sau khi thanh toán thành công, hệ thống sinh ra thẻ lên tàu hỏa điện tử (Boarding Pass) có sẵn mã đặt vé và mã QR. Có nút **In Vé** hỗ trợ in trực tiếp.
6. **Tra cứu vé**: Sử dụng mã đặt vé + email + số điện thoại để tra cứu lại vé tại trang **Tra Cứu Vé**.
7. **Trả vé qua OTP giả lập**: Bấm **Yêu cầu trả vé** trên vé cần trả, hệ thống gửi yêu cầu sinh OTP ảo. Nhập **123456** tại popup xác nhận để hủy vé trực tuyến và giải phóng ghế tức thì.
8. **Admin Control**: Đăng nhập tài khoản Admin (`admin@gmail.com` / `admin123`) để quản lý CRUD đoàn tàu, toa xe, ga tàu, tuyến đường, chuyến tàu, và theo dõi doanh thu trên trang Dashboard.
