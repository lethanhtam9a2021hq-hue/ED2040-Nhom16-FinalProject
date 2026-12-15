# Lostedu - Tìm đồ thất lạc

Website Lost & Found tĩnh cho trường học. Giao diện được host trên GitHub Pages; Supabase cung cấp đăng nhập, cơ sở dữ liệu, ảnh, trạng thái đã đọc, thông báo và cập nhật trực tiếp giữa các thiết bị.

## Thiết lập Supabase

1. Tạo một project tại [Supabase](https://supabase.com/).
2. Trong **SQL Editor**, chạy toàn bộ nội dung của `supabase/schema.sql`. Script tạo bảng, RLS policies, bucket `listing-images`, thông báo khi duyệt/từ chối, dữ liệu mẫu và cấu hình Realtime.
3. Mở **Project Settings → API** và sao chép **Project URL** cùng **anon/public key** vào `supabase-config.js`:

   ```js
   window.LOSTEDU_SUPABASE_CONFIG = {
     url: "https://your-project-id.supabase.co",
     anonKey: "your-anon-public-key"
   };
   ```

   Khóa anon/public được thiết kế để dùng ở frontend. **Không bao giờ** đặt `service_role` key trong website.
4. Đăng ký tài khoản trong website. Để cấp quyền admin, chạy câu lệnh sau trong SQL Editor và thay email:

   ```sql
   update public.profiles
   set role = 'admin'
   where email = 'admin@truong.edu.vn';
   ```

   Đăng xuất rồi đăng nhập lại sau khi đổi quyền để website tải role mới.

5. Trong **Authentication → URL Configuration**, đặt URL website GitHub Pages làm **Site URL** và thêm URL đó vào **Redirect URLs**. Nếu bật xác nhận email, người dùng cần xác nhận email trước khi đăng nhập.
6. Mở `index.html` qua Live Server hoặc triển khai thư mục website lên GitHub Pages. Trang nạp `supabase-js` v2 từ CDN.

## Tính năng của website

- Đăng ký/đăng nhập bằng Supabase Auth; hồ sơ và quyền admin lưu trong `profiles`.
- Đăng tin mất/nhặt được có tối đa 3 ảnh. Ảnh được nén trên trình duyệt rồi tải lên Supabase Storage.
- Tìm kiếm và lọc theo loại tin, địa điểm, danh mục; xem chi tiết và liên hệ.
- Admin có thể mở từng tin chờ duyệt để xem đầy đủ ảnh, mô tả, người đăng và liên hệ trước khi duyệt hoặc từ chối.
- Chủ tin có thể chuyển tin đã duyệt giữa `approved` và `resolved`; admin duyệt, từ chối, ẩn hoặc xóa tin.
- Tin mới, trạng thái duyệt, thông báo và trạng thái đã đọc đồng bộ qua Supabase; Realtime cập nhật bảng tin giữa các phiên đang mở.
- RLS chỉ cho chủ sở hữu sửa tin của mình; trigger chỉ cho phép chủ tin đổi trạng thái `approved` ↔ `resolved`, còn duyệt, từ chối, ẩn và xóa chỉ dành cho admin.

## Công cụ phân tích dữ liệu bằng Python

LostEdu có bổ sung một công cụ Python nhằm hỗ trợ thống kê dữ liệu tin đăng từ hệ thống. Công cụ sử dụng thư viện có sẵn của Python để đọc và phân tích file CSV.

### Chức năng

- Đọc dữ liệu tin đăng từ file CSV.
- Thống kê tổng số tin đăng.
- Phân loại số lượng tin báo mất và tin nhặt được.
- Thống kê số lượng tin theo trạng thái.
- Thống kê số lượng tin theo địa điểm.
- Kiểm tra các cột dữ liệu bắt buộc và thông báo khi không tìm thấy file.

### Cách sử dụng

**Bước 1:** Cài đặt Python trên máy tính.

**Bước 2:** Mở thư mục dự án bằng VS Code và mở Terminal.

**Bước 3:** Chạy lệnh:

```bash
python js/python_tool/lostedu_analyzer.py
```

**Bước 4:** Khi chương trình yêu cầu nhập đường dẫn file CSV, nhập đường dẫn đến file dữ liệu. Ví dụ:

```text
js/python_tool/sample_listings.csv
```

**Bước 5:** Nhấn Enter để xem kết quả thống kê trên Terminal.

### Lưu ý

Công cụ Python hiện sử dụng file CSV làm đầu vào. Dữ liệu có thể được chuẩn bị từ hệ thống hoặc sử dụng file mẫu `sample_listings.csv` để kiểm thử. Công cụ chưa kết nối trực tiếp với cơ sở dữ liệu Supabase và không thực hiện chỉnh sửa dữ liệu trên website.

## Dữ liệu cũ

Tài khoản và tin đăng cũ trong `localStorage` nằm riêng trên từng trình duyệt và không được nhập tự động. Mật khẩu cũ không thể chuyển an toàn sang Supabase Auth, vì vậy người dùng cần đăng ký lại. Script SQL thêm các tin mẫu ban đầu; tin do người dùng đã đăng trên từng máy cần được tạo lại sau khi tài khoản mới được đăng ký.

Trạng thái đã đọc chỉ đồng bộ giữa thiết bị với người dùng đã đăng nhập. Khách chưa đăng nhập chỉ có trạng thái đã đọc trong phiên trang hiện tại.

## Cấu trúc mã nguồn

- `supabase/schema.sql`: schema, RLS, Storage, thông báo và Realtime.
- `supabase-config.js`: Project URL và anon/public key.
- `js/shared.js`: client Supabase, đọc/ghi dữ liệu, thống kê và Realtime.
- `js/auth.js`: đăng ký, đăng nhập, khôi phục phiên và đăng xuất.
- `js/images.js`: chọn/chụp, nén, tải lên và dọn ảnh.
- `js/posts.js`: đăng/sửa tin, tìm kiếm/lọc, trang chi tiết và tin của tôi.
- `js/stories.js`: widget tin mới nhất và trạng thái đã đọc.
- `js/admin.js`: duyệt hoặc từ chối tin.
- `app.js`: khởi tạo và kết nối sự kiện giao diện.
- `js/python_tool/lostedu_analyzer.py`: công cụ Python phân tích và thống kê dữ liệu tin đăng.
- `js/python_tool/sample_listings.csv`: file CSV mẫu dùng để kiểm thử công cụ Python.

## Bảo mật và triển khai

RLS trong `supabase/schema.sql` là bắt buộc. Không tắt RLS và không chia sẻ `service_role` key. Ảnh nằm trong bucket private; URL ký tạm thời chỉ được tạo cho admin, chủ sở hữu hoặc người xem tin đã duyệt. Chỉ người dùng đăng nhập mới được tải ảnh lên và chỉ chủ sở hữu mới được xóa ảnh trong thư mục của họ. Chỉ đăng thông tin liên hệ được phép công khai.

Supabase Auth tự quản lý token phiên trong trình duyệt để giữ trạng thái đăng nhập; mật khẩu, hồ sơ và dữ liệu Lostedu không được lưu bằng mã ứng dụng trong `localStorage`.
