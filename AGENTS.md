# Quy định dự án (Project Rules) — Assignment 1

## 🚀 Quy tắc Git & Bàn giao
- **Làm xong phần nào push phần đó lên ngay lập tức**:
  - Khi hoàn thành bất kỳ task, tính năng, màn hình, hoặc module nào (theo từng Task 1 -> Task 10 của Assignment 1), phải kiểm tra chạy tốt, tạo commit với message rõ ràng và chạy lệnh `git push origin <branch>` ngay lập tức.
  - Không được trì hoãn hay gộp nhiều task vào 1 lần push trừ khi người dùng yêu cầu rõ ràng.
- **Tiêu chuẩn Commit**:
  - Viết commit message theo chuẩn Conventional Commits (ví dụ: `feat: ...`, `fix: ...`, `chore: ...`).
  - Luôn đảm bảo `.gitignore` chặt chẽ, không commit `node_modules`, build artifacts (`.next`, `dist`), hoặc file biến môi trường bí mật `.env`.

## 🚫 Quy tắc viết code
- **Tuyệt đối không comment trong code**:
  - Không viết bất kỳ comment giải thích, chú thích, ghi chú nào trong các file mã nguồn (`.ts`, `.tsx`, `.js`, `.css`,...).
  - Code phải tự tường minh (Self-documenting code) bằng cách đặt tên biến, hàm, kiểu dữ liệu, component rõ nghĩa và chuẩn chỉ.
  - Không để lại code thừa bị comment (`commented-out code`).

## 📄 Căn cứ yêu cầu đề tài (Single Source of Truth)
- **Tuyệt đối tuân thủ tệp Markdown đề bài gốc**:
  - Toàn bộ nội dung yêu cầu, quy trình Agile Scrum và 10 Tasks của Assignment 1 được lưu trữ nguyên bản tại [`docs/DE_BAI_ASSIGNMENT_1_GOC.md`](docs/DE_BAI_ASSIGNMENT_1_GOC.md).
