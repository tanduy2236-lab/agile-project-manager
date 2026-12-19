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
| MTC13 | Nhận Notification khi được giao Task | Đạt | Chèn ảnh MTC13 |
| MTC14 | Truy cập trang Project khi chưa đăng nhập | Đạt | Chèn ảnh MTC14 |
| MTC15 | Gọi API cần đăng nhập mà không có token | Đạt | Chèn ảnh MTC15 |

**Tổng kết manual:** 15/15 test case đạt, tỷ lệ đạt 100%.

## Kết quả kiểm thử tự động bằng Playwright

Đã chạy toàn bộ suite bằng lệnh:

```bash
npx playwright test
```

| Mã automation | Tên test | Kết quả | Minh chứng |
| --- | --- | --- | --- |
| ATC01 | Đăng ký tài khoản thành công | Đạt | Chèn ảnh ATC01 |
| ATC02 | Không thể đăng ký bằng email đã tồn tại | Đạt | Chèn ảnh ATC02 |
| ATC03 | Đăng nhập thành công và chuyển đến dashboard | Đạt | Chèn ảnh ATC03 |
| ATC04 | Không thể đăng nhập bằng mật khẩu sai | Đạt | Chèn ảnh ATC04 |
| ATC05 | Tạo Project thành công | Đạt | Chèn ảnh ATC05 |
| ATC10 | Tạo, di chuyển và xóa Task trên Scrum Board | Đạt | Chèn ảnh ATC10 |
| ATC14 | Truy cập trang Project khi chưa đăng nhập | Đạt | [evidence/tc14.png](../../evidence/tc14.png) |
| ATC15 | Gọi API không có token | Đạt | [evidence/tc15.png](../../evidence/tc15.png) |
| ATC16 | Không thể đăng nhập bằng email không tồn tại | Đạt | Chèn ảnh ATC16 |
| ATC17 | Đăng xuất và không thể truy cập lại trang cần đăng nhập | Đạt | Chèn ảnh ATC17 |
| ATC18 | Sử dụng Access Token đã hết hạn để gọi API | Đạt | Chèn ảnh ATC18 |
| ATC19 | Gửi API với Token sai định dạng | Đạt | Chèn ảnh ATC19 |
| ATC20 | Tài khoản không thuộc Project truy cập trực tiếp URL | Đạt | Chèn ảnh ATC20 |
| ATC21 | Lấy thông tin Project của người khác bằng token hợp lệ | Đạt | Chèn ảnh ATC21 |
| ATC22 | MEMBER gọi trực tiếp API xóa Task | Đạt | Chèn ảnh ATC22 |
| ATC23 | ADMIN thực hiện thao tác chỉ dành cho OWNER | Đạt | Chèn ảnh ATC23 |
| ATC24 | Hoàn thành Sprint khi còn Task chưa hoàn thành | Đạt | Chèn ảnh ATC24 |
| ATC25 | Cập nhật Task đồng thời cùng phiên bản dữ liệu | Đạt | Chèn ảnh ATC25 |
| ATC26 | Thêm User Story vào Sprint thuộc Project khác | Đạt | Chèn ảnh ATC26 |
| ATC27 | Truy cập API sau khi mất quyền thành viên Project | Đạt | Chèn ảnh ATC27 |
| ATC28 | Tạo Task với Column thuộc Project khác | Đạt | Chèn ảnh ATC28 |
| ATC29 | Truy cập một URL không tồn tại | Đạt | Chèn ảnh ATC29 |
| ATC30 | Ngắt kết nối Internet khi gọi API | Đạt | Chèn ảnh ATC30 |
| ATC31 | Khôi phục Internet sau khi mất kết nối | Đạt | Chèn ảnh ATC31 |
| ATC32 | Upload tài liệu với định dạng hoặc dung lượng không hỗ trợ | Đạt | Chèn ảnh ATC32 |
| ATC33 | Project hoàn thành ở chế độ chỉ đọc và mở lại bởi Owner | Đạt | Chèn ảnh ATC33 |
| ATC34 | Tạo Project với tên để trống | Đạt | Chèn ảnh ATC34 |


## Minh chứng đầu ra

- Báo cáo HTML: `playwright-report/index.html`
- Trạng thái lần chạy cuối: `test-results/.last-run.json`
- Trace được lưu cho test thất bại theo cấu hình `trace: retain-on-failure`.
