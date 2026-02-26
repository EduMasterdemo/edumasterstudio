# EduMaster Studio - Hệ sinh thái Sư phạm Kiến tạo

Ứng dụng hỗ trợ giáo viên toàn diện với các tính năng:
- Thiết kế đề kiểm tra đánh giá (Ma trận, Đặc tả, Đề bài)
- Soạn Kế hoạch bài dạy (Giáo án)
- Tạo mã TikZ để vẽ hình học
- Tạo Kịch bản và Prompt Video bài giảng
- Tạo ảnh minh họa Sách giáo khoa
- Chuyển văn bản thành giọng nói (Text-to-Speech)
- Tạo sách lật (Flipbook)
- Chuẩn hoá văn bản Word

## Hướng dẫn cài đặt và chạy ứng dụng

1.  **Cài đặt NodeJS**: Tải và cài đặt NodeJS từ trang chủ (https://nodejs.org/).
2.  **Tải mã nguồn**: Giải nén file zip mã nguồn.
3.  **Cài đặt thư viện**: Mở terminal tại thư mục dự án và chạy lệnh:
    ```bash
    npm install
    ```
4.  **Chạy ứng dụng**:
    ```bash
    npm run dev
    ```
5.  **Truy cập**: Mở trình duyệt và truy cập địa chỉ `http://localhost:5173` (hoặc địa chỉ hiển thị trên terminal).

## Lưu ý
- Để sử dụng các tính năng AI, bạn cần có API Key của Google Gemini.
- Tạo file `.env` từ file `.env.example` và điền API Key vào đó.

## Công nghệ sử dụng
- React
- Vite
- Tailwind CSS
- Google Gemini API
- Lucide React Icons
