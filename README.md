# ☕ BrewLite — Cashless Coffee Ordering System
## Đề tài Bài tập lớn môn Công nghệ Phần mềm (Software Engineering) — ĐH Sài Gòn
### Assignment 1: Agile Scrum & 10 Tasks MVP (VER 1.0) — Thang điểm 10.0

> **Mô hình quy trình:** Quy trình Agile Scrum đầy đủ (Product Backlog $\rightarrow$ Sprint Planning $\rightarrow$ Sprint Backlog $\rightarrow$ Increment $\rightarrow$ Sprint Review & Retrospective)  
> **Product Vision:** *"BrewLite giúp khách hàng đặt và thanh toán đồ uống không dùng tiền mặt chỉ trong vài chạm, giảm thời gian xếp hàng và nhận đơn nhanh tại quầy."*  
> **Kho mã nguồn:** [nphat-code/brewlite-assignment-1](https://github.com/nphat-code/brewlite-assignment-1)  
> 🌐 **Live Production URL (AWS EC2):** [https://nphat-brewlite.duckdns.org](https://nphat-brewlite.duckdns.org)  
> 🔌 **Live REST API:** [https://nphat-brewlite.duckdns.org/api](https://nphat-brewlite.duckdns.org/api)  
> 🩺 **Live Health Probe:** [https://nphat-brewlite.duckdns.org/health](https://nphat-brewlite.duckdns.org/health)

---

## 📚 Hồ Sơ Tài Liệu Dự Án (Assignment 1 Deliverables)

* 📜 **[Đặc Tả Đề Bài Gốc Assignment 1 (Single Source of Truth)](docs/DE_BAI_ASSIGNMENT_1_GOC.md):** Toàn văn nội dung gốc 12 mục của Assignment 1, lộ trình 3 Sprint và tiêu chí chấm Task 1–10.
* 📝 **[Danh mục 10 User Stories & Acceptance Criteria](docs/requirements/user-stories.md):** Bộ User Stories (`US-01` $\rightarrow$ `US-10`) chuẩn Agile Scrum kèm tiêu chí chấp nhận.
* 🏃 **Tạo phẩm Agile Scrum (`docs/sprint/`):**
  * 📋 [Product Backlog (10 Tasks Scrum)](docs/sprint/product-backlog.md)
  * 🏃 [Sprint 1 Backlog & Đánh giá](docs/sprint/sprint-1-backlog.md)
  * 📈 [Sprint 2 Backlog, Burndown Chart, Review & Retrospective](docs/sprint/sprint-2-backlog.md)
  * 🏁 [Định nghĩa Hoàn thành (Definition of Done - DoD)](docs/sprint/definition-of-done.md)
  * 🌿 [Chiến lược phân nhánh Git & Quy trình Pull Request](docs/sprint/branching-strategy.md)
* 📊 **Sơ đồ nghiệp vụ & dữ liệu minh họa (`docs/diagrams/`):**
  * 🔄 [Sơ đồ Hoạt động luồng đặt món & thanh toán (Activity Diagram)](docs/diagrams/activity/README.md)
  * 🏛️ [Sơ đồ Lớp Domain & Thực thể (Class Diagram)](docs/diagrams/class/README.md)
* 📦 **Bàn giao sản phẩm & Báo cáo:**
  * 📄 [Báo cáo LaTeX Assignment 1 (`Assignment1_report.tex`)](docs/report/README.md)
  * 🐳 [Hướng dẫn Triển khai & Vận hành (Deployment Guide)](docs/deployment.md)
  * 🏷️ [Release Notes v1.0.0 & Hướng dẫn Rollback](docs/release-notes.md)

---

## 🏗️ Kiến trúc & Công nghệ

* **Frontend:** [Next.js](https://nextjs.org/) (React 19, TypeScript, TailwindCSS v4, App Router, Mobile-First / PWA, Zustand)
* **Backend:** [NestJS](https://nestjs.com/) (TypeScript, REST API, Modular Architecture, `class-validator`, Passport JWT)
* **Cơ sở dữ liệu:** PostgreSQL + Prisma ORM
* **Nghiệp vụ Task 10 (Backend):**
  * **Order State Machine:** `CREATED` $\rightarrow$ `PENDING_PAYMENT` $\rightarrow$ `PAID` $\rightarrow$ `PREPARING` $\rightarrow$ `READY` $\rightarrow$ `COMPLETED` (kèm `PAYMENT_FAILED`, `CANCELLED` và kiểm tra chuyển trạng thái hợp lệ)
  * **Voucher Validation:** Kiểm tra điều kiện đơn tối thiểu, hạn sử dụng, phần trăm giảm & giới hạn tối đa
  * **Inventory & Concurrency:** Optimistic Locking (`version`) chống overselling khi đặt hàng đồng thời
  * **Idempotent Payment:** Bảo vệ chống thanh toán trùng lặp bằng `Idempotency-Key`
  * **Loyalty Points:** Tích điểm tự động khi thanh toán thành công (`PAID`)
* **Thanh toán không tiền mặt:** PayOS VietQR tích hợp Webhook xác nhận tự động

---

## 📁 Cấu trúc Thư mục Monorepo

```plaintext
brewlite-assignment-1/
├── .github/workflows/       # Pipeline CI kiểm thử tự động
├── backend/                 # NestJS REST API Server (Auth, Products, Vouchers, Orders, Payments, Health)
│   ├── prisma/              # Prisma Schema, Migrations & Seed script
│   ├── src/                 # Source code & Unit/Integration tests (bao gồm Task 10)
│   └── test/                # HTTP End-to-End Tests (Supertest + Jest)
├── frontend/                # Next.js App Router Web App (Menu, Detail, Cart, Auth, Checkout, History)
├── docs/                    # Hồ sơ tài liệu Assignment 1 & Báo cáo LaTeX
│   ├── DE_BAI_ASSIGNMENT_1_GOC.md # Đề bài gốc Assignment 1 (10 Tasks Scrum)
│   ├── requirements/        # 10 User Stories & Acceptance Criteria
│   ├── sprint/              # Product Backlog, Sprint Backlogs, Burndown, DoD
│   ├── diagrams/            # Activity Diagram & Class Diagram
│   ├── report/              # Báo cáo LaTeX Assignment1_report.tex
│   ├── deployment.md        # Hướng dẫn chạy & bàn giao
│   └── release-notes.md     # Release Notes v1.0.0
├── scripts/                 # Script khởi chạy dev đồng thời (dev.mjs)
├── docker-compose.yml       # Docker Compose 3 services (postgres, backend, frontend)
├── .env.example             # Biến môi trường mẫu
├── AGENTS.md                # Quy định dự án
└── README.md                # Tài liệu hướng dẫn Assignment 1
```

---

## 🚀 Hướng dẫn Cài đặt, Khởi chạy & Kiểm thử

### 1. Yêu cầu hệ thống
* Node.js >= 20.x (khuyên dùng Node 22 LTS)
* npm >= 10.x
* Docker Engine >= 24.x & Docker Compose v2.x

### 2. Chạy nhanh trọn bộ 3 Services bằng Docker Compose (Khuyên dùng)
```bash
docker compose up --build -d
```
* **Web Frontend:** `http://localhost:3000`
* **Backend API & Swagger:** `http://localhost:3001` và `http://localhost:3001/api`
* **Health Check:** `http://localhost:3001/health`

Tài khoản & mã giảm giá mẫu đã được seed sẵn:
* **Khách hàng:** `customer@brewlite.vn` / `BrewLite@2026`
* **Nhân viên quầy (Barista):** `barista@brewlite.vn` / `BrewLite@2026`
* **Mã Voucher:** `BREWLITEFIRST` (giảm 20%, tối đa 30k, đơn từ 40k) & `COFFEELOVER` (giảm 10%, tối đa 25k, đơn từ 50k)

### 3. Chạy chế độ phát triển cục bộ (Local Node.js Dev)
```bash
cp .env.example .env
docker compose up -d postgres
npm --prefix backend install
npm --prefix frontend install
npm --prefix backend exec prisma migrate deploy
npm --prefix backend exec prisma db seed
npm run dev
```

### 4. Kiểm thử & Đóng gói
```bash
npm run lint
npm run typecheck
npm run test
npm --prefix backend run test:e2e
npm run build
```

---

## 📊 Danh mục 10 Tasks Assignment 1 (Thang điểm 10.0)

| Task | Tên hạng mục | Điểm | Trạng thái |
| :---: | :--- | :---: | :--- |
| **Task 1** | Khởi tạo Monorepo (`frontend/` Next.js + `backend/` NestJS + PostgreSQL/Prisma) | **1.0** | 🟢 **Đã xong** |
| **Task 2** | Hiển thị danh sách sản phẩm (Menu đồ uống kèm hình, tên, giá, bộ lọc) | **1.0** | 🟢 **Đã xong** |
| **Task 3** | Xem chi tiết sản phẩm, chọn Size & Topping, tính giá động | **1.0** | 🟢 **Đã xong** |
| **Task 4** | Quản lý Giỏ hàng (Thêm/Sửa/Xóa/Cập nhật số lượng, tự tính tổng tiền) | **1.0** | 🟢 **Đã xong** |
| **Task 5** | Đăng ký / Đăng nhập tài khoản bảo mật JWT & bcrypt | **1.0** | 🟢 **Đã xong** |
| **Task 6** | Tạo đơn hàng từ giỏ hàng, lưu DB & áp dụng mã Voucher | **1.0** | 🟢 **Đã xong** |
| **Task 7** | Thanh toán không tiền mặt (PayOS VietQR + Webhook xác nhận tự động) | **1.0** | 🟢 **Đã xong** |
| **Task 8** | Xác nhận đơn hàng & Lịch sử đơn hàng theo người dùng | **1.0** | 🟢 **Đã xong** |
| **Task 9** | Đóng gói, tài liệu bàn giao, kiểm thử & triển khai chạy được | **1.0** | 🟢 **Đã xong** |
| **Task 10** | Nghiệp vụ Backend nâng cao (Order State Machine, Idempotency, Concurrency Stock Lock, Voucher, Loyalty) | **1.0** | 🟢 **Đã xong** |
