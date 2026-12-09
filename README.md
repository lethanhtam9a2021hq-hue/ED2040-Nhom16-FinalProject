# Lostedu - Tìm đồ thất lạc

Website Lost & Found tĩnh, không cần cài thư viện hay máy chủ để dùng thử.

## Chạy website

Mở `index.html` bằng trình duyệt hiện đại. Có thể chạy trực tiếp bằng file hoặc dùng tiện ích Live Server trong VS Code.

## Tính năng

- Tạo tài khoản, đăng nhập và đăng xuất.
- Gửi tin mất/nhặt được để admin duyệt; chỉnh sửa tin cũng cần duyệt lại. Mỗi tin bắt buộc có ít nhất 1 ảnh và hỗ trợ tối đa 3 ảnh bằng cách chọn từ thư viện hoặc chụp bằng camera trên thiết bị hỗ trợ.
- Xem trước, xóa ảnh đã chọn; ảnh được nén trước khi lưu. Mỗi ảnh đầu vào tối đa 8 MB.
- Tìm kiếm theo từ khóa; lọc theo loại tin, địa điểm và danh mục.
- Tin đã duyệt mới xuất hiện trên bảng tin; ảnh đầu tiên được dùng làm ảnh đại diện. Nếu chưa có tin kèm ảnh, trang chủ hiển thị tin mới nhất.
- Nhấn ảnh đại diện để mở đúng bài viết; trang chi tiết hiển thị tối đa 3 ảnh đã đăng cùng thông tin và cách liên hệ.
- Widget "Tin mới nhất" hiển thị bài chưa đọc gần nhất; nhấn để xem từng tin dạng story, điều hướng bằng vuốt, nhấn hai mép, phím mũi tên hoặc nút điều khiển. Tin được đánh dấu đã đọc khi mở story hoặc trang chi tiết.
- Chủ tin có thể đánh dấu món đồ đã tìm thấy.
- Admin có trang riêng để duyệt hoặc từ chối các tin đang chờ.
- Admin vẫn có đầy đủ chức năng như tài khoản thường: đăng tin, xem và chỉnh sửa tin của mình, tìm kiếm/lọc; ngoài ra có thêm mục duyệt tin.
- Bố cục tương thích với điện thoại, máy tính bảng và máy tính.

## Cấu trúc mã nguồn

JavaScript được chia theo chức năng trong thư mục `js/`:

- `js/shared.js`: dữ liệu, cấu hình, tiện ích và lưu trữ dùng chung.
- `js/auth.js`: đăng ký, đăng nhập và đăng xuất.
- `js/images.js`: chọn/chụp ảnh, nén ảnh và xem trước ảnh.
- `js/posts.js`: đăng/sửa tin, tìm kiếm/lọc, trang chi tiết và tin của tôi.
- `js/stories.js`: widget tin mới nhất và trạng thái đã đọc.
- `js/admin.js`: duyệt hoặc từ chối tin.
- `app.js`: khởi tạo các chức năng và kết nối sự kiện giao diện.

`index.html` nạp các tệp theo thứ tự phụ thuộc; hãy giữ nguyên các thẻ script này khi chỉnh sửa cấu trúc.

Tạo tài khoản trên màn hình đăng nhập để gửi tin. Tin mới và thay đổi khi chỉnh sửa sẽ ở trạng thái chờ cho đến khi admin duyệt.
Tài khoản admin demo cũng có thể gửi và quản lý tin như người dùng khác; tin admin đăng vẫn cần được duyệt trước khi công khai.

## Tài khoản admin demo

- Email: `admin@truong.edu.vn`
- Mật khẩu: `admin123`

## Lưu ý triển khai

Đây là bản demo frontend, không có API hoặc cơ sở dữ liệu máy chủ. Tin đăng, tài khoản, ảnh và trạng thái tin đã đọc của khách/người dùng lưu trong localStorage của trình duyệt hiện tại; trạng thái đọc được phân tách theo tài khoản, còn phiên đăng nhập lưu trong sessionStorage. Dữ liệu không đồng bộ giữa thiết bị hoặc trình duyệt. Ảnh được thu nhỏ tối đa còn 1200 px cạnh dài và chuyển sang JPEG; tổng dữ liệu ảnh một tin giới hạn khoảng 1,8 MB để tránh vượt dung lượng trình duyệt. Chụp ảnh trực tiếp tùy thuộc vào trình duyệt và thiết bị; khi triển khai qua website, cần dùng HTTPS để camera hoạt động đáng tin cậy.

Mật khẩu demo lưu cục bộ và **không an toàn cho dữ liệu thật**. Tài khoản admin demo được ghi trong mã nguồn và không được dùng cho trường học thật. Người dùng khác trên thiết bị có thể xem hoặc chỉnh sửa dữ liệu; không có đồng bộ giữa thiết bị, phân quyền an toàn hay máy chủ xác thực.

Trước khi triển khai thật, cần thay phần lưu trữ/đăng nhập bằng backend có xác thực, phân quyền admin, kiểm tra và giới hạn ảnh phía máy chủ, chính sách bảo vệ thông tin liên hệ, cùng quy trình xóa dữ liệu. Chỉ đăng thông tin liên hệ được phép công khai.
