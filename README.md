# LostEdu – Tìm đồ thất lạc

## 1. Giới thiệu dự án

LostEdu là website quản lý đồ thất lạc trong trường học, giúp người dùng đăng tải thông tin về đồ vật bị mất hoặc nhặt được, tìm kiếm thông tin và hỗ trợ kết nối giữa người mất đồ với người nhặt được.

Website được triển khai trên GitHub Pages. Supabase được sử dụng để cung cấp chức năng đăng nhập, cơ sở dữ liệu, lưu trữ hình ảnh, thông báo và đồng bộ dữ liệu giữa các thiết bị.

Bên cạnh website, dự án còn xây dựng một công cụ Python nhằm hỗ trợ phân tích và thống kê dữ liệu tin đăng từ file CSV.

## 2. Công nghệ sử dụng

- HTML, CSS, JavaScript: xây dựng giao diện và chức năng website.
- GitHub Pages: triển khai và lưu trữ website.
- Supabase: quản lý tài khoản, cơ sở dữ liệu, hình ảnh và đồng bộ dữ liệu.
- Python 3: xây dựng công cụ phân tích dữ liệu.
- Thư viện `csv`, `collections.Counter`: đọc và thống kê dữ liệu CSV.
- Thư viện `unittest`: kiểm thử tự động chương trình Python.

## 3. Tính năng của website

- Đăng ký và đăng nhập bằng Supabase Auth.
- Quản lý hồ sơ và quyền người dùng.
- Đăng tin báo mất hoặc tin nhặt được với tối đa 3 hình ảnh.
- Tìm kiếm và lọc tin theo loại tin, địa điểm và danh mục.
- Xem chi tiết tin đăng và thông tin liên hệ.
- Admin có thể xem, duyệt hoặc từ chối tin đăng.
- Chủ tin có thể chuyển trạng thái tin giữa `approved` và `resolved`.
- Admin có thể duyệt, từ chối, ẩn hoặc xóa tin.
- Thông báo và trạng thái đã đọc được đồng bộ giữa các thiết bị.
- Supabase Realtime hỗ trợ cập nhật bảng tin giữa các phiên đang mở.

## 4. Thiết lập Supabase

### Bước 1. Tạo dự án Supabase

Truy cập [Supabase](https://supabase.com/) và tạo một project mới.

### Bước 2. Thiết lập cơ sở dữ liệu

Mở **SQL Editor** trong Supabase và chạy toàn bộ nội dung file `supabase/schema.sql`.

Script này tạo các bảng dữ liệu, RLS policies, bucket `listing-images`, thông báo khi duyệt hoặc từ chối tin, dữ liệu mẫu và cấu hình Realtime.

### Bước 3. Cấu hình kết nối

Mở **Project Settings → API**, sao chép Project URL và anon/public key vào file `supabase-config.js` theo cấu trúc:

```javascript
window.LOSTEDU_SUPABASE_CONFIG = {
    url: "https://your-project-id.supabase.co",
    anonKey: "your-anon-public-key"
};
```

Lưu ý: Không đưa `service_role` key vào mã nguồn frontend hoặc chia sẻ khóa này công khai.

### Bước 4. Cấp quyền quản trị

Đăng ký tài khoản trên website. Để cấp quyền admin, chạy câu lệnh sau trong SQL Editor và thay email bằng email tài khoản cần cấp quyền:

```sql
update public.profiles
set role = 'admin'
where email = 'admin@truong.edu.vn';
```

Sau khi thay đổi quyền, đăng xuất và đăng nhập lại để website tải quyền mới.

### Bước 5. Cấu hình URL xác thực

Trong **Authentication → URL Configuration**, đặt URL website GitHub Pages làm Site URL và thêm URL đó vào Redirect URLs.

Nếu bật xác nhận email, người dùng cần xác nhận email trước khi đăng nhập.

### Bước 6. Chạy website

Có thể mở `index.html` bằng Live Server trong VS Code hoặc triển khai thư mục website lên GitHub Pages.

Website sử dụng Supabase JS v2 được tải từ CDN.

## 5. Công cụ phân tích dữ liệu bằng Python

### 5.1. Giới thiệu

LostEdu bổ sung chương trình Python nhằm hỗ trợ đọc, phân tích và thống kê dữ liệu tin đăng được lưu dưới định dạng CSV.

Công cụ giúp tổng hợp thông tin về các tin báo mất, tin nhặt được, trạng thái và địa điểm đăng tin.

### 5.2. Chức năng

- Đọc dữ liệu tin đăng từ file CSV.
- Thống kê tổng số tin đăng.
- Thống kê số lượng tin báo mất và tin nhặt được.
- Thống kê số lượng tin theo trạng thái.
- Thống kê số lượng tin theo địa điểm.
- Kiểm tra các cột dữ liệu bắt buộc.
- Thông báo khi không tìm thấy file hoặc file không có dữ liệu.
- Xử lý trường hợp thiếu thông tin địa điểm.

### 5.3. Hướng dẫn chạy chương trình

**Bước 1:** Cài đặt Python 3 trên máy tính.

**Bước 2:** Mở thư mục dự án bằng VS Code và mở Terminal tại thư mục gốc.

**Bước 3:** Chạy chương trình bằng lệnh:

```bash
python js/python_tool/lostedu_analyzer.py
```

**Bước 4:** Khi chương trình yêu cầu nhập đường dẫn file CSV, nhập đường dẫn đến file dữ liệu. Ví dụ:

```text
js/python_tool/sample_listings.csv
```

**Bước 5:** Nhấn Enter để chương trình đọc dữ liệu và hiển thị kết quả thống kê trên Terminal.

### 5.4. Kiểm thử tự động

Dự án sử dụng thư viện `unittest` để kiểm tra hoạt động của chương trình Python.

Tại Terminal ở thư mục gốc dự án, chạy lệnh:

```bash
python -m unittest discover -s js/python_tool/tests -t js/python_tool -v
```

Các trường hợp kiểm thử:

| STT | Trường hợp kiểm thử | Mục đích |
|---|---|---|
| 1 | Dữ liệu hợp lệ | Kiểm tra khả năng thống kê dữ liệu |
| 2 | Thiếu cột bắt buộc | Kiểm tra khả năng phát hiện cột dữ liệu bị thiếu |
| 3 | File CSV rỗng | Kiểm tra xử lý file không có nội dung |
| 4 | Thiếu địa điểm | Kiểm tra xử lý thông tin địa điểm trống |
| 5 | File chỉ có tiêu đề | Kiểm tra trường hợp không có bản ghi dữ liệu |

**Kết quả kiểm thử:** 5/5 trường hợp thành công.

### 5.5. Hạn chế của công cụ Python

- Chương trình hiện phân tích dữ liệu từ file CSV, chưa kết nối trực tiếp với cơ sở dữ liệu Supabase.
- Dữ liệu đầu vào cần có cấu trúc phù hợp với các cột bắt buộc.
- Kết quả thống kê phụ thuộc vào chất lượng dữ liệu được cung cấp.
- Công cụ được xây dựng ở mức cơ bản, phục vụ mục đích minh họa khả năng ứng dụng Python trong xử lý dữ liệu của dự án LostEdu.

## 6. Cấu trúc mã nguồn

```text
LostEdu/
│
├── js/
│   ├── python_tool/
│   │   ├── lostedu_analyzer.py
│   │   ├── sample_listings.csv
│   │   ├── empty_data.csv
│   │   ├── invalid_data.csv
│   │   ├── missing_column.csv
│   │   └── tests/
│   │       ├── __init__.py
│   │       └── test_lostedu_analyzer.py
│   │
│   ├── shared.js
│   ├── auth.js
│   ├── images.js
│   ├── posts.js
│   ├── stories.js
│   └── admin.js
│
├── supabase/
│   └── schema.sql
│
├── README.md
├── index.html
├── styles.css
├── app.js
└── supabase-config.js
```

## 7. Dữ liệu cũ

Tài khoản và tin đăng cũ trong `localStorage` nằm riêng trên từng trình duyệt và không được nhập tự động.

Mật khẩu cũ không thể chuyển an toàn sang Supabase Auth, vì vậy người dùng cần đăng ký lại. Script SQL thêm các tin mẫu ban đầu; tin do người dùng đã đăng trên từng máy cần được tạo lại sau khi tài khoản mới được đăng ký.

Trạng thái đã đọc chỉ đồng bộ giữa các thiết bị đối với người dùng đã đăng nhập. Khách chưa đăng nhập chỉ có trạng thái đã đọc trong phiên trang hiện tại.

## 8. Bảo mật và triển khai

- RLS trong `supabase/schema.sql` là bắt buộc.
- Không tắt RLS và không chia sẻ `service_role` key.
- Ảnh được lưu trong bucket private.
- URL ký tạm thời chỉ được tạo cho admin, chủ sở hữu hoặc người xem tin đã duyệt.
- Chỉ người dùng đăng nhập mới được tải ảnh lên.
- Chỉ chủ sở hữu mới được xóa ảnh trong thư mục của họ.
- Chỉ đăng thông tin liên hệ được phép công khai.
- Supabase Auth quản lý token phiên trong trình duyệt để duy trì trạng thái đăng nhập.
- Mật khẩu, hồ sơ và dữ liệu LostEdu không được lưu bằng mã ứng dụng trong `localStorage`.

## 9. Thành viên thực hiện

| STT | Họ và tên | Vai trò |
|---|---|---|
| 1 | Lê Thanh Tâm | Nhóm trưởng |
| 2 | Nguyễn Thủy Tiên | Thành viên |

## 10. Hướng phát triển

Trong tương lai, dự án có thể tiếp tục hoàn thiện theo các hướng:

- Nâng cao khả năng thống kê và trực quan hóa dữ liệu tin đăng.
- Nghiên cứu kết nối công cụ Python trực tiếp với dữ liệu Supabase.
- Bổ sung các chức năng tìm kiếm và quản lý dữ liệu.
- Cải thiện giao diện và trải nghiệm sử dụng trên nhiều thiết bị.