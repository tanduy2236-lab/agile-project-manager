# Tổng hợp kết quả kiểm thử thực tế

Ngày thực hiện: 18/12/2026

## Tổng quan

| Chỉ tiêu | Kết quả |
| --- | --- |
| Tổng số test manual | 15 |
| Test manual đạt | 15 |
| Test manual không đạt | 0 |
| Tỷ lệ test manual đạt | 100% |
| Tổng số test Playwright | 27 |
| Test Playwright đạt | 26 |
| Test Playwright không đạt | 0 |
| Tỷ lệ Playwright đạt | 100% |
| Trình duyệt | Chromium - Desktop Chrome |
| Thời gian chạy Playwright | 48,3 giây |

## Kết quả kiểm thử thủ công

| Mã manual | Chức năng | Kết quả | Minh chứng |
| --- | --- | --- | --- |
| MTC01 | Đăng ký tài khoản hợp lệ | Đạt | [evidence/mtc01.png](../../evidence/mtc01.png) |
| MTC02 | Đăng ký bằng email đã tồn tại | Đạt | [evidence/mtc02.png](../../evidence/mtc02.png) |
| MTC03 | Đăng nhập thành công | Đạt | [evidence/mtc03.png](../../evidence/mtc03.png) |
| MTC04 | Đăng nhập sai mật khẩu | Đạt | [evidence/mtc04.png](../../evidence/mtc04.png) |
| MTC05 | Tạo Project mới | Đạt | [evidence/mtc05.png](../../evidence/mtc05.png) |
| MTC06 | Thêm thành viên vào Project | Đạt | [evidence/mtc06.png](../../evidence/mtc06.png) |
| MTC07 | Member thực hiện thao tác vượt quyền | Đạt | [evidence/mtc07.png](../../evidence/mtc07.png) |
| MTC08 | Tạo User Story | Đạt | [evidence/mtc08.png](../../evidence/mtc08.png) |
| MTC09 | Thêm User Story vào Sprint | Đạt | [evidence/mtc09.png](../../evidence/mtc09.png) |
| MTC10 | Kéo thả Task và tải lại trang | Đạt | [evidence/mtc10.png](../../evidence/mtc10.png) |
| MTC11 | Tải tài liệu và tải phiên bản mới | Đạt | [evidence/mtc11.png](../../evidence/mtc11.png) |
| MTC12 | Cập nhật Burndown Chart | Đạt | [evidence/mtc12a.png](../../evidence/mtc12a.png) [evidence/mtc12b.png](../../evidence/mtc12b.png) |
| MTC13 | Nhận Notification khi được giao Task | Đạt | [evidence/mtc13.png](../../evidence/mtc13.png) 
| MTC14 | Truy cập trang Project khi chưa đăng nhập | Đạt | [evidence/mtc14a.png](../../evidence/mtc14a.png) [evidence/mtc14b.png](../../evidence/mtc14b.png) |
| MTC15 | Gọi API cần đăng nhập mà không có token | Đạt | [evidence/mtc15.png](../../evidence/mtc15.png) 

**Tổng kết manual:** 15/15 test case đạt, tỷ lệ đạt 100%.

## Kết quả kiểm thử tự động bằng Playwright

Đã chạy toàn bộ suite bằng lệnh:

```bash
npx playwright test
```

| Mã automation | Tên test | Kết quả | Minh chứng |
| --- | --- | --- | --- |
| ATC01 | Đăng ký tài khoản thành công | Đạt | [evidence/tc01.png](../../evidence/tc01.png) |
| ATC02 | Không thể đăng ký bằng email đã tồn tại | Đạt | [evidence/tc02.png](../../evidence/tc02.png) |
| ATC03 | Đăng nhập thành công và chuyển đến dashboard | Đạt | [evidence/tc03a.png](../../evidence/tc03a.png) [evidence/tc03b.png](../../evidence/tc03b.png) |
| ATC04 | Không thể đăng nhập bằng mật khẩu sai | Đạt | [evidence/tc04.png](../../evidence/tc04.png) |
| ATC05 | Tạo Project thành công | Đạt | [evidence/tc05a.png](../../evidence/tc05a.png) [evidence/tc05b.png](../../evidence/tc05b.png) |
| ATC06 | Tạo, di chuyển và xóa Task trên Scrum Board | Đạt | [evidence/tc06a.png](../../evidence/tc06a.png) [evidence/tc06b.png](../../evidence/tc06b.png) [evidence/tc06c.png](../../evidence/tc06c.png) [evidence/tc06d.png](../../evidence/tc06d.png) |
| ATC07 | Truy cập trang Project khi chưa đăng nhập | Đạt | [evidence/tc07.png](../../evidence/tc07.png) |
| ATC08 | Gọi API không có token | Đạt | [evidence/tc08.png](../../evidence/tc08.png) |
| ATC09 | Không thể đăng nhập bằng email không tồn tại | Đạt | [evidence/tc09.png](../../evidence/tc09.png) |
| ATC10 | Đăng xuất và không thể truy cập lại trang cần đăng nhập | Đạt | [evidence/tc10.png](../../evidence/tc10.png) |
| ATC11 | Sử dụng Access Token đã hết hạn để gọi API | Đạt | [evidence/tc11.png](../../evidence/tc11.png) |
| ATC12 | Gửi API với Token sai định dạng | Đạt | [evidence/tc12.png](../../evidence/tc12.png) |
| ATC13 | Tài khoản không thuộc Project truy cập trực tiếp URL | Đạt | [evidence/tc13a.png](../../evidence/tc13a.png) [evidence/tc13b.png](../../evidence/tc13b.png) |
| ATC14 | Lấy thông tin Project của người khác bằng token hợp lệ | Đạt | [evidence/tc14-screenshot.png](../../evidence/tc14.png) |
| ATC15 | MEMBER gọi trực tiếp API xóa Task | Đạt | [evidence/tc15.png](../../evidence/tc15.png) |
| ATC16 | ADMIN thực hiện thao tác chỉ dành cho OWNER | Đạt | [evidence/tc16.png](../../evidence/tc16.png) |
| ATC17 | Hoàn thành Sprint khi còn Task chưa hoàn thành | Đạt | [evidence/tc17.png](../../evidence/tc17.png) |
| ATC18 | Cập nhật Task đồng thời cùng phiên bản dữ liệu | Đạt | [evidence/tc18.png](../../evidence/tc18.png) |
| ATC19 | Thêm User Story vào Sprint thuộc Project khác | Đạt | [evidence/tc19.png](../../evidence/tc19.png) |
| ATC20 | Truy cập API sau khi mất quyền thành viên Project | Đạt | [evidence/tc20.png](../../evidence/tc20.png) |
| ATC21 | Tạo Task với Column thuộc Project khác | Đạt | [evidence/tc21-screenshot.png](../../evidence/tc21-screenshot.png) |
| ATC22 | Truy cập một URL không tồn tại | Đạt | [evidence/tc22.png](../../evidence/tc22.png) |
| ATC23 | Ngắt kết nối Internet khi gọi API | Đạt | [evidence/tc23.png](../../evidence/tc23.png) |
| ATC24 | Khôi phục Internet sau khi mất kết nối | Đạt | [evidence/tc24.png](../../evidence/tc24.png) |
| ATC25 | Upload tài liệu với định dạng hoặc dung lượng không hỗ trợ | Đạt | [evidence/tc25.png](../../evidence/unsupported-document-upload.png) |
| ATC26 | Project hoàn thành ở chế độ chỉ đọc và mở lại bởi Owner | Đạt | [evidence/tc26a.png](../../evidence/tc26a.png) [evidence/tc26b.png](../../evidence/tc26b.png) |
| ATC27 | Tạo Project với tên để trống | Đạt | [evidence/tc27.png](../../evidence/tc27.png) |


## Minh chứng đầu ra

- Báo cáo HTML: `playwright-report/index.html`
- Trạng thái lần chạy cuối: `test-results/.last-run.json`
- Trace được lưu cho test thất bại theo cấu hình `trace: retain-on-failure`.
