# Kiểm thử thủ công và tự động

Tài liệu này mô tả cách thực hiện kiểm thử thủ công và kiểm thử tự động của hệ thống Agile Project Management.

Xem [Tổng hợp kết quả kiểm thử thực tế](test-results.md) để biết kết quả của lần chạy kiểm thử gần nhất.


## 1. Phương pháp kiểm thử

Áp dụng kiểm thử chức năng theo phương pháp hộp đen:

- Kiểm thử thủ công bằng giao diện trình duyệt.
- Kiểm thử tự động bằng Playwright cho giao diện và REST API.
- Mỗi test case ghi nhận thao tác, kết quả mong đợi, kết quả thực tế và kết luận.
- Test case đạt khi kết quả thực tế trùng với kết quả mong đợi.

## 2. Chuẩn bị kiểm thử

Hoàn thành cài đặt dự án, PostgreSQL, biến môi trường và migration trong [README chính](../../README.md).

Tạo hoặc cập nhật `.env.test` ở thư mục gốc:

```env
TEST_EMAIL=owner@example.com
TEST_PASSWORD=123456
```

Tài khoản kiểm thử phải tồn tại trong cơ sở dữ liệu, đăng nhập thành công và có quyền truy cập Project để thực hiện các luồng UI.

Nếu máy chưa cài Chromium cho Playwright:

```bash
npx playwright install chromium
```

## 3. Kiểm thử thủ công

| ID | Chức năng và thao tác | Kết quả mong đợi |
| --- | --- | --- |
| MTC01 | Đăng ký bằng họ tên, email chưa tồn tại và mật khẩu hợp lệ | Tạo tài khoản và hiển thị thông báo đăng ký thành công |
| MTC02 | Đăng ký bằng email đã tồn tại | Từ chối đăng ký và hiển thị thông báo email đã tồn tại |
| MTC03 | Đăng nhập bằng email và mật khẩu đúng | Đăng nhập thành công và chuyển đến Dashboard |
| MTC04 | Đăng nhập bằng mật khẩu sai | Từ chối đăng nhập và giữ người dùng ở trang đăng nhập |
| MTC05 | Tạo Project mới với tên và mô tả | Project xuất hiện trong danh sách và trên Dashboard |
| MTC06 | Thêm thành viên vào Project | Thành viên xuất hiện trong danh sách và xem được Project |
| MTC07 | Member thực hiện thao tác chỉ dành cho Owner hoặc Admin | Hệ thống từ chối thao tác hoặc ẩn chức năng |
| MTC08 | Tạo User Story với tên, mô tả và mức ưu tiên | User Story xuất hiện trong Product Backlog |
| MTC09 | Chọn Add to Sprint cho một User Story | User Story rời Backlog và xuất hiện trong Sprint ở cột To Do |
| MTC10 | Kéo thả Task sang cột khác rồi tải lại trang | Task ở cột đích và trạng thái được giữ sau khi tải lại |
| MTC11 | Tải tài liệu, sau đó tải phiên bản mới kèm ghi chú | Tài liệu hiển thị phiên bản mới và ghi chú thay đổi |
| MTC12 | Chuyển Task sang Done và mở Burndown Chart | Completed tăng, Remaining giảm và biểu đồ được cập nhật |
| MTC13 | Giao Task cho thành viên và mở Notifications bằng tài khoản đó | Tài khoản nhận được thông báo giao Task |
| MTC14 | Mở trực tiếp trang Project khi chưa đăng nhập | Chuyển về trang đăng nhập và không hiển thị dữ liệu Project |
| MTC15 | Gọi API cần đăng nhập mà không kèm token | API trả về mã trạng thái 401 và không trả về dữ liệu |

## 4. Kiểm thử tự động bằng Playwright

Các test tự động nằm trong thư mục `tests/`:

| File | Nội dung |
| --- | --- |
| `tests/auth.spec.js` | Đăng ký, đăng nhập, đăng xuất và kiểm tra JWT |
| `tests/authorization.spec.js` | Phân quyền Owner/Admin/Member và truy cập dữ liệu chéo |
| `tests/project.spec.js` | Tạo Project và validation trường bắt buộc |
| `tests/project-completion.spec.js` | Project hoàn thành ở chế độ chỉ đọc và mở lại |
| `tests/scrum-board.spec.js` | Tạo, di chuyển, cập nhật và xóa Task |
| `tests/security.spec.js` | Bảo vệ route/API, 404, mạng ngoại tuyến và upload tài liệu |

Playwright tự khởi động frontend và backend theo cấu hình `playwright.config.js`:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3000`
- API: `http://localhost:3000/api`
- Trình duyệt: Desktop Chrome

### Chạy toàn bộ kiểm thử

```bash
npx playwright test
```

### Chạy từng file

```bash
npx playwright test tests/auth.spec.js
npx playwright test tests/authorization.spec.js
npx playwright test tests/project.spec.js
npx playwright test tests/project-completion.spec.js
npx playwright test tests/scrum-board.spec.js
npx playwright test tests/security.spec.js
```

### Chạy theo tên test case

```bash
npx playwright test -g "Đăng nhập"
npx playwright test -g "ATC07"
npx playwright test -g "Scrum Board"
```

### Chạy có giao diện và debug

```bash
npx playwright test --headed
npx playwright test --debug
npx playwright test --last-failed
```

## 5. Đối chiếu test case

| Nhóm manual | Mã manual | Mã automation tương ứng | File automation |
| --- | --- | --- | --- |
| Đăng ký tài khoản | MTC01 | ATC01 | `auth.spec.js` |
| Đăng ký bằng email trùng | MTC02 | ATC02 | `auth.spec.js` |
| Đăng nhập hợp lệ | MTC03 | ATC03 | `auth.spec.js` |
| Đăng nhập sai mật khẩu | MTC04 | ATC04 | `auth.spec.js` |
| Tạo Project | MTC05 | ATC05 | `project.spec.js` |
| Thêm thành viên | MTC06 | ATC20 | `authorization.spec.js` |
| Member vượt quyền | MTC07 | ATC15, ATC16 | `authorization.spec.js` |
| Tạo User Story | MTC08 | ATC17, ATC19 | `authorization.spec.js` |
| Thêm User Story vào Sprint | MTC09 | ATC17, ATC19 | `authorization.spec.js` |
| Kéo thả Task trên Scrum Board | MTC10 | ATC06 | `scrum-board.spec.js` |
| Quản lý tài liệu | MTC11 | ATC25 | `security.spec.js` |
| Burndown Chart | MTC12 | Chưa có test Playwright riêng | — |
| Notification | MTC13 | Chưa có test Playwright riêng | — |
| Truy cập trang Project khi chưa đăng nhập | MTC14 | ATC07 | `security.spec.js` |
| Gọi API không có token | MTC15 | ATC08 | `security.spec.js` |

Các mã automation bổ sung trong `authorization.spec.js`:

- ATC13: tài khoản không thuộc Project truy cập trực tiếp URL.
- ATC14: lấy Project của người khác bằng token hợp lệ.
- ATC15: MEMBER gọi API xóa Task.
- ATC16: ADMIN thực hiện thao tác chỉ dành cho OWNER.
- ATC17: hoàn thành Sprint khi còn Task chưa hoàn thành.
- ATC18: cập nhật Task đồng thời cùng phiên bản dữ liệu.
- ATC19: thêm User Story vào Sprint thuộc Project khác.
- ATC20: truy cập API sau khi mất quyền thành viên.
- ATC21: tạo Task với Column thuộc Project khác.

Các test automation bổ sung không trùng với bảng test case manual gồm:

- `auth.spec.js`: ATC09 đến ATC12 cho email không tồn tại, đăng xuất, token hết hạn và token sai định dạng.
- `security.spec.js`: ATC22 đến ATC25 cho URL 404, mất/khôi phục Internet và upload tài liệu.
- `project-completion.spec.js`: ATC26 cho Project hoàn thành ở chế độ chỉ đọc và mở lại.
- `project.spec.js`: ATC27 cho validation tên Project để trống.

## 6. Minh chứng và kết quả

Sau khi chạy:

```bash
npx playwright show-report
```

Báo cáo HTML nằm trong `playwright-report/`. Kết quả lần chạy cuối nằm trong `test-results/` và có thể gồm screenshot, trace, response API và các minh chứng đính kèm.

- Một số minh chứng cứng nằm trong `evidence/`.
- Screenshot Scrum Board demo nằm trong `screenshots/`.
- Playwright cấu hình ghi screenshot và trace khi test thất bại trong `playwright.config.js`.

## 7. Thêm test case

Tạo hoặc cập nhật file trong `tests/`. Ví dụ:

```js
import { test, expect } from "@playwright/test";

test("Tên test case", async ({ page }) => {
    await page.goto("/login");
    await expect(page).toHaveURL(/\/login$/);
});
```

Khi thêm test case:

- Đặt tên rõ ràng và gắn mã TC nếu thuộc kịch bản.
- Dùng `data-testid` khi phần tử giao diện đã có test ID.
- Kiểm tra kết quả bằng `expect`.
- Dùng dữ liệu động để tránh trùng tên Project hoặc tài khoản.
- Dọn dữ liệu test tạo ra nếu test làm thay đổi database.
- Chụp hoặc đính kèm minh chứng cho kết quả quan trọng.
