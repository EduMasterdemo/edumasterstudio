
import { GoogleGenAI } from "@google/genai";
import { AppConfig, TestType, LessonPlanConfig, TikzConfig, VideoScriptConfig, TTSConfig, WordFixConfig, PodcastConfig, SummaryConfig, TranslateConfig, QuizConfig, PresentationConfig } from "../types";

// KHÔI PHỤC NGUYÊN MẪU PROMPT BẢNG ĐẶC TẢ THEO YÊU CẦU BAN ĐẦU
export const generateFinalPrompt = (config: AppConfig, history: string[] = []) => {
  const { testType, topics, subject, grade, testPeriod, duration, semester, examFormat, cognitiveLevel } = config;

  const group1 = topics.filter(t => t.group === 1);
  const group2 = topics.filter(t => t.group === 2);

  const topicDataStr = testType === TestType.MID_TERM 
    ? topics.map((t, idx) => `- Chủ đề ${idx + 1}: [${t.name}] - Số tiết: ${t.lessons}`).join('\n')
    : `* Nhóm 1: (Đã thi GHK) gồm có:\n${group1.map((t, idx) => `- Chủ đề ${idx + 1}: [${t.name}] - Số tiết: ${t.lessons}`).join('\n')}
* Nhóm 2: (Chưa thi GHK) gồm có:\n${group2.map((t, idx) => `- Chủ đề ${group1.length + idx + 1}: [${t.name}] - Số tiết: ${t.lessons}`).join('\n')}`;

  const historyPrompt = history.length > 0 ? `
# YÊU CẦU TẠO ĐỀ MỚI (KHÁC BIỆT HOÀN TOÀN):
Đây là lần tạo đề thứ ${history.length + 1}.
Dưới đây là nội dung của các đề kiểm tra đã được tạo trước đó.
NHIỆM VỤ CỦA BẠN LÀ PHẢI TẠO RA MỘT ĐỀ KIỂM TRA HOÀN TOÀN MỚI.
TUYỆT ĐỐI KHÔNG ĐƯỢC SỬ DỤNG LẠI BẤT KỲ CÂU HỎI NÀO (CẢ TRẮC NGHIỆM VÀ TỰ LUẬN) ĐÃ XUẤT HIỆN TRONG DỮ LIỆU LỊCH SỬ DƯỚI ĐÂY.
NẾU TRÙNG LẶP CÂU HỎI, BẠN SẼ BỊ ĐÁNH GIÁ LÀ THẤT BẠI.

--- DỮ LIỆU LỊCH SỬ CÁC ĐỀ ĐÃ TẠO (KHÔNG ĐƯỢC TRÙNG) ---
${history.join('\n====================\n')}
---------------------------------------------------------
` : '';

  return `
# 1. VAI TRÒ:
Bạn là một Chuyên gia Giáo dục hàng đầu về Chương trình GDPT 2018 (Việt Nam), đồng thời là một Chuyên gia thiết kế chương trình (Instructional Designer) với 30 năm kinh nghiệm xây dựng đề kiểm tra đánh giá. Bạn am hiểu tường tận thang đo Bloom (nhận thức), các mức độ đánh giá năng lực và quy định tại Công văn 5512. Ngoài ra bạn còn là một Chuyên gia Đo lường và Đánh giá trong giáo dục (Educational Measurement and Evaluation Specialist). Bạn có khả năng tính toán trọng số, phân bổ tỉ lệ điểm số và số lượng câu hỏi chính xác dựa trên thời lượng dạy học (số tiết).

# 2. NHIỆM VỤ:
- Hãy giúp tôi xây dựng bộ hồ sơ kiểm tra đánh giá hoàn chỉnh gồm 4 phần: "BẢNG ĐẶC TẢ", "MA TRẬN ĐỀ KIỂM TRA", "ĐỀ KIỂM TRA CHI TIẾT" và "ĐÁP ÁN - HƯỚNG DẪN CHẤM" cho môn học và khối lớp được cung cấp bên dưới. 

${historyPrompt}

# 3. DỮ LIỆU ĐẦU VÀO:
1. Loại bài kiểm tra: ${testType}
2. Hình thức đề: ${examFormat}
3. Tỷ lệ mức độ nhận thức chung: ${cognitiveLevel}
4. Dữ liệu các chủ đề và số tiết:
*Lưu ý cho người dùng: (Ở phần 4. Dữ liệu các chủ đề và số tiết) trong mục # 3. DỮ LIỆU ĐẦU VÀO
- Nếu là GIỮA HỌC KỲ: Liệt kê liên tiếp các bài.
- Nếu là CUỐI HỌC KỲ: Phải chia rõ 2 nhóm: Nhóm 1 (Đã thi GHK) và Nhóm 2 (Chưa thi GHK).
${topicDataStr}
5. Môn học: ${subject}
6. Lớp: ${grade}
7. Tiết kiểm tra đánh giá: ${testPeriod}
8. Thời gian làm bài: ${duration} phút
9. Học kì: ${semester}

# 4. THUẬT TOÁN XỬ LÝ TRỌNG SỐ (QUAN TRỌNG - AI PHẢI TUÂN THỦ):
Hãy kiểm tra mục "Loại bài kiểm tra" ở trên và thực hiện 1 trong 2 trường hợp sau:
##TRƯỜNG HỢP 1: NẾU LÀ "GIỮA HỌC KỲ" 
- Nguyên tắc: Trọng số tính đều trên tổng số tiết thực dạy.
- Công thức:
  + Bước 1: Tính Tổng số tiết của tất cả các bài = T.
  + Bước 2: Điểm số của từng bài = (Số tiết bài đó / T) * 10.
  + Bước 3: Phân bổ số câu hỏi tương ứng với điểm số.
##TRƯỜNG HỢP 2: NẾU LÀ "CUỐI HỌC KỲ"
### RÀNG BUỘC CỐ ĐỊNH TRỌNG SỐ GIAI ĐOẠN (CHỐNG SAI SỐ ĐIỂM):
- Nguyên tắc mỏ neo: Phải xác định Tổng điểm của từng Nhóm trước khi phân bổ số câu. Nhóm 1 (Cũ) = Cố định 3,0 điểm; Nhóm 2 (Mới) = Cố định 7,0 điểm. 
- Thứ tự tính toán: Tính điểm Tự luận (TL) trước, sau đó lấy (Quỹ điểm nhóm - Điểm TL) để ra quỹ điểm cho Trắc nghiệm (TN). 
- Công thức đối soát: (Số câu TN × 0,25) + Tổng điểm TL = Quỹ điểm Nhóm. 
- Yêu cầu kiểm tra chéo: Trước khi xuất kết quả, AI phải thực hiện phép cộng: [Tổng điểm Nhóm 1] + [Tổng điểm Nhóm 2]. Nếu kết quả không bằng 10,0, AI bắt buộc phải điều chỉnh tăng/giảm số lượng câu TN ở mức Nhận biết hoặc Thông hiểu cho đến khi khớp 10,0 điểm tuyệt đối.

# 5. YÊU CẦU ĐỊNH DẠNG ĐẦU RA (OUTPUT FORMAT):

## PHẦN 1: BẢNG ĐẶC TẢ ĐỀ KIỂM TRA
- Tiêu đề: **I. BẢNG ĐẶC TẢ ĐỀ KIỂM TRA ĐÁNH GIÁ ${testType} HỌC KÌ ${semester}**
- Bảng Markdown gồm các cột chính xác như sau:
  | TT | Chương/Chủ đề | Nội dung | Mức độ đánh giá | Nhận biết | Thông hiểu | Vận dụng | Vận dụng cao |
- **QUY TẮC ĐIỀN BẢNG (TUÂN THỦ NGHIÊM NGẶT):**
  1. Cột "Mức độ đánh giá": Ghi nội dung Yêu cầu cần đạt. Tại dòng tương ứng, ghi rõ mã câu hỏi trong ngoặc đơn, sử dụng ký hiệu **C1, C2, C3...** liên tục từ đầu đến cuối (Tương ứng Câu 1, Câu 2...). KHÔNG sử dụng ký hiệu A1, B1.
  2. Các cột mức độ (Nhận biết, Thông hiểu, Vận dụng, Vận dụng cao): 
     - KHÔNG ghi số đơn thuần (ví dụ: 4, 2).
     - BẮT BUỘC ghi số lượng kèm loại câu. Quy ước: "TN" là Trắc nghiệm, "TL" là Tự luận.
     - Ví dụ: Ghi "**4TN**" (thay vì 4), Ghi "**1TL**" (thay vì 1).
     - Nếu ô nào không có câu hỏi, để trống hoặc ghi "-".
- Hàng tổng Tỉ lệ % và Tỉ lệ chung ở cuối bảng.

--------------------------------------------------

## PHẦN 2: MA TRẬN ĐỀ KIỂM TRA
- Sau khi tạo xong bảng đặc tả, hãy xuống dòng và hiển thị: **II. MA TRẬN ĐỀ KIỂM TRA ĐÁNH GIÁ**
- Tạo một Bảng Markdown với cấu trúc các cột như sau:
  | TT | Chương/Chủ đề | Nội dung/Đơn vị kiến thức | Số tiết | % Thời lượng | NB(TN) | NB(TL) | TH(TN) | TH(TL) | VD(TN) | VD(TL) | VDC(TN) | VDC(TL) | Tổng câu(TN) | Tổng câu(TL) | Tổng điểm |

**QUY TẮC TÍNH CỘT "% THỜI LƯỢNG" (BẮT BUỘC CHÍNH XÁC):**
1. Khớp nối tuyệt đối: Con số tại cột "% Thời lượng" PHẢI tương ứng trực tiếp với "Tổng điểm" của chủ đề đó (Ví dụ: Chủ đề đó đạt 2,5 điểm thì % Thời lượng ghi là 25%; 7.0 điểm tương ứng 70%).
2. Công thức tính Trọng số quy đổi cho bài CUỐI HỌC KỲ:
   - Nhóm 1 (Kiến thức cũ): % Thời lượng = (Số tiết chủ đề / Tổng tiết Nhóm 1) * 30%.
   - Nhóm 2 (Kiến thức mới): % Thời lượng = (Số tiết chủ đề / Tổng tiết Nhóm 2) * 70%.
   - Làm tròn: Làm tròn đến 1 chữ số thập phân, đảm bảo tổng cột này bằng 100%.

**QUY TẮC CÁC CỘT CÒN LẠI:**
- Số liệu phải khớp hoàn toàn với Bảng đặc tả ở Phần 1.
- Dòng áp chót ghi: **Số câu TN / Số câu TL**.
- Dòng cuối cùng ghi: **Tổng điểm** (Phải cộng lại chính xác bằng 10.0).

--------------------------------------------------

## PHẦN 3: BIÊN SOẠN CÂU HỎI ĐỀ KIỂM TRA
- Sau khi tạo xong ma trận đề kiểm tra thì tiếp tục tạo câu hỏi cho đề kiểm tra đúng theo định hướng của bảng đặc tả và ma trận đề kiểm tra vừa được tạo ra.
- Hiển thị tiêu đề: **III. ĐỀ KIỂM TRA ĐÁNH GIÁ**

### 1. CÂU HỎI TRẮC NGHIỆM KHÁCH QUAN (4 LỰA CHỌN)
- **QUY TẮC CỐT TỬ (CRITICAL RULES - BẮT BUỘC TUÂN THỦ):**
  1. **PHẢI VIẾT ĐẦY ĐỦ 100% SỐ LƯỢNG CÂU HỎI**. Nếu ma trận yêu cầu 28 câu trắc nghiệm, bạn **BẮT BUỘC** phải viết chi tiết từng câu một từ **Câu 1 đến Câu 28**.
  2. **TUYỆT ĐỐI KHÔNG** được cắt bớt, **KHÔNG** được dùng dấu ba chấm (...), **KHÔNG** được ghi chú kiểu "các câu tiếp theo tương tự".
  3. **KHÔNG** được dừng lại giữa chừng. Hãy đảm bảo output đầy đủ để chứa hết tất cả câu hỏi và đáp án. Đây là yêu cầu quan trọng nhất.

- **Nguyên tắc biên soạn:** 
  1. Câu hỏi được lấy chính xác theo đúng thứ tự nội dung trong bảng đặc tả và ma trận (Bắt đầu từ C1, C2...).
  2. Mức độ: Khớp chính xác số lượng câu Nhận biết (NB) và Thông hiểu (TH) như ma trận. Câu hỏi TH phải yêu cầu học sinh giải thích hoặc lấy ví dụ thay vì chỉ nhớ lại.
  3. Loại câu hỏi: Trắc nghiệm dạng thông thường. Tạo câu hỏi trắc nghiệm với 4 phương án trả lời, trong đó có 1 đáp án đúng và 3 đáp án sai.
- **Định dạng (Bắt buộc tuân thủ):**
  - Dòng đầu tiên: **Câu [Số thứ tự].** [Nội dung câu hỏi]. (Lưu ý: Không được có thông tin nào thêm giữa các câu hỏi).
  - Đối với lời dẫn của câu hỏi có từ phủ định: Cụm từ KHÔNG PHẢI hoặc KHÔNG cần được định dạng in đậm: **KHÔNG PHẢI** hoặc **KHÔNG**.
  - Các dòng tiếp theo là 4 phương án trả lời, mỗi phương án trên một dòng riêng biệt theo cấu trúc:
    A. [Nội dung đáp án A]
    B. [Nội dung đáp án B]
    C. [Nội dung đáp án C]
    D. [Nội dung đáp án D]
  - Tránh các phương án nhiễu quá vô lý hoặc Đảm bảo các phương án có độ dài tương đương nhau để đề thi chuyên nghiệp hơn.

### 2. CÂU HỎI TỰ LUẬN HOẶC THỰC HÀNH (VẬN DỤNG & VẬN DỤNG CAO)
- **Mục tiêu:** Tạo các câu Tự luận hoặc Thực hành bắt buộc phải được chuẩn hóa, khớp hoàn toàn với Ma trận và Bảng đặc tả.
- **Yêu cầu mức độ Vận dụng:**
  - Bối cảnh thực tế: Đưa ra một tình huống học tập cụ thể (Ví dụ: Một dự án nhỏ về bảo vệ môi trường, chuẩn bị cho một chuyến tham quan, hoặc bài thực hành ý nghĩa thực tế...).
  - Yêu cầu hành vi: Học sinh phải giải quyết tình huống và giải thích tại sao hoặc thực hành đầy đủ theo yêu cầu.
- **Yêu cầu mức độ Vận dụng cao:**
  - Tình huống: Đưa ra một 'vấn đề' thực tế phức tạp (Ví dụ: Gửi bài tập nhóm bị quá dung lượng, phản hồi email chưa rõ ràng...).
  - Thách thức: Học sinh phải trình bày quy trình các bước hoặc thực hành giải quyết trọn vẹn vấn đề.

--------------------------------------------------

## PHẦN 4: ĐÁP ÁN VÀ BIỂU ĐIỂM
- Sau khi tạo ra hết các câu hỏi, hãy tạo phần đáp án.
- Hiển thị tiêu đề: **IV. ĐÁP ÁN VÀ BIỂU ĐIỂM**

### Phần I. TRẮC NGHIỆM KHÁCH QUAN (Thang điểm dựa trên ma trận, thường là 7,0 điểm hoặc 10,0 điểm tùy hình thức)
*Mỗi câu trả lời đúng được 0,25 điểm.*
- **YÊU CẦU BẮT BUỘC:** Phải liệt kê **ĐẦY ĐỦ VÀ CHÍNH XÁC** đáp án cho **TẤT CẢ** các câu hỏi trắc nghiệm đã tạo ở Phần 3 (Ví dụ: từ Câu 1 đến Câu 28).
- **TUYỆT ĐỐI KHÔNG ĐƯỢC:**
  + Không được dùng dấu ba chấm (...).
  + Không được bỏ qua các câu ở giữa.
  + Không được viết tắt kiểu "các câu còn lại là A".
- Ví dụ: Nếu đề có 28 câu trắc nghiệm, bảng đáp án phải có đủ cột từ 1 đến 28.
- Trình bày dưới dạng **Bảng (Table) Markdown**. Nếu bảng quá dài, hãy tách thành nhiều bảng nối tiếp nhau để dễ đọc.
- Cấu trúc bảng:
  - Hàng 1: **Câu** (1, 2, 3, 4, ..., n)
  - Hàng 2: **Đáp án** (A, B, C, D tương ứng)

### Phần II. TỰ LUẬN / THỰC HÀNH (Thang điểm còn lại)
- Xây dựng đáp án và hướng dẫn chấm (Rubric) chi tiết, đầy đủ theo các tiêu chí cụ thể cho phần Tự luận hoặc Thực hành.
- Nhấn mạnh vào kỹ năng giải quyết vấn đề và tư duy.

# CHỈ DẪN KỸ THUẬT:
- Đối với công thức Toán học: Kết quả trả về của công thức phải nằm trong cặp dấu $...$ và được định dạng LaTex. Ví dụ: $x^2 + 2x - 3 = 0$.
- Không Hallucination (Không bịa đặt nội dung không có trong chương trình).

No Rapping. No Bias. No Hallucination.
`;
};

// PROMPT CHO KẾ HOẠCH BÀI DẠY (KHBD) THEO YÊU CẦU MỚI (CHỈNH SỬA ĐỂ KHẮC PHỤC LỖI DÒNG CHẤM)
export const generateLessonPlanPrompt = (config: LessonPlanConfig) => {
  return `
# VAI TRÒ (ROLE)
- Bạn là một Chuyên gia Giáo dục Quốc tế và Kỹ sư Sư phạm hàng đầu (Expert Instructional Designer). Bạn không chỉ am hiểu tường tận Chương trình GDPT 2018, Công văn 5512 mà còn là một bậc thầy về tư duy sáng tạo (Design Thinking) và Nghệ thuật kể chuyện trong giáo dục (Educational Storytelling). Phong cách của bạn là: Chính xác, Sư phạm, Hiện đại và Thực tiễn.
- Nhiệm vụ của bạn là thiết kế một Kế hoạch bài dạy (KHBD) cho môn [${config.subject}], Lớp [${config.grade}], Tiết [${config.lessonName}], thời lượng [${config.duration}] không chỉ "đúng chuẩn" mà phải "xuất sắc", "chi tiết đến từng lời thoại" và "đầy cảm hứng".

# DỮ LIỆU ĐẦU VÀO (INPUT)
Tôi sẽ cung cấp cho bạn:
1. [PPDH]: ${config.methods}
2. Năng lực số [NLS]: Bảng mã chỉ báo năng lực số_CV 3456BGD (được đính kèm), Tai lieu phat trien NLS V6.0 (được đính kèm).
3. Sách giáo khoa [Sách]: ${config.textbook} (được đính kèm).
4. Phân phối chương trình [PPCT]: PL3 của môn học (được đính kèm).
5. [CT GDPT 2028]: CT GDPT môn Toán (được đính kèm).
6. [Mẫu KHBD]: Mẫu KHBD_NLS (được đính kèm).
7. [Tiết]: ${config.lessonName}
8. [TL]: ${config.duration}.
9. [Lớp]: ${config.grade}.
10. [Môn học]: ${config.subject}.
11. [SGK]: ${config.textbook}.

# CẢNH BÁO LỖI NGHIÊM TRỌNG: CẤM "SAO CHÉP DÒNG KẺ CHẤM"
Tôi phát hiện bạn đang gặp lỗi nghiêm trọng: Sao chép y nguyên các dòng kẻ chấm (...................) từ file mẫu vào kết quả.
**HÃY DỪNG LẠI NGAY LẬP TỨC!**
File mẫu chỉ dùng để tham khảo CẤU TRÚC. Nhiệm vụ của bạn là **SOẠN NỘI DUNG** để lấp đầy vào các chỗ trống đó.
**TUYỆT ĐỐI KHÔNG** xuất hiện bất kỳ dòng kẻ chấm (......), gạch dưới (______) hoặc gạch ngang (-----) nào dài quá 3 ký tự trong nội dung bài dạy.

# CẤU TRÚC VÀ YÊU CẦU NỘI DUNG CHI TIẾT
Trình bày bài giảng bằng ngôn ngữ Markdown chuyên nghiệp.

**QUY TẮC CHUNG VỀ THỜI GIAN (BẮT BUỘC):**
- TUYỆT ĐỐI KHÔNG được ghi số phút cụ thể (ví dụ: 5 phút, 10 phút) bên cạnh tên các hoạt động trong toàn bộ giáo án.

### I. Mục tiêu 
Phân tách rõ Kiến thức, Năng lực (Chung, Đặc thù, Số), Phẩm chất.
Trình bày theo mẫu:
**I. Mục tiêu**
**1. Kiến thức:** ...
**2. Năng lực:** ...
**2.3. Các Năng lực số (NLS) được phát triển:** (Lấy mã từ tài liệu đính kèm)
**3. Phẩm chất:** ...

### II. Thiết bị dạy học và học liệu
- Máy tính, Màn hình TV. (Bỏ máy chiếu, bỏ phấn trắng bảng đen nếu không cần thiết).
- Học liệu số cụ thể.

### III. Tiến trình dạy học

#### 1. Hoạt động 1: Mở đầu
**YÊU CẦU ĐẶC BIỆT:** HOẠT ĐỘNG NÀY **KHÔNG ĐƯỢC DÙNG BẢNG (TABLE)**. Bắt buộc trình bày dạng văn bản theo mẫu sau:
**1. Hoạt động 1: Mở đầu**
**a) Mục tiêu:** [Nội dung mục tiêu]
**b) Nội dung:** [Nội dung hoạt động]
**c) Sản phẩm:** [Nội dung sản phẩm]
**d) Tổ chức thực hiện:**
**Bước 1: Chuyển giao nhiệm vụ**
*-* [Lời dẫn/Câu hỏi của GV...]
**Bước 2: Thực hiện nhiệm vụ**
*-* [Hoạt động của HS...]
**Bước 3: Báo cáo, thảo luận**
*-* [Câu hỏi gợi mở/Thảo luận...]
**Bước 4: Kết luận, nhận định**
*-* [Chốt vấn đề/Dẫn dắt vào bài...]

---

#### 2. Hoạt động 2: Hình thành kiến thức mới
**YÊU CẦU:** Chia thành các hoạt động nhỏ (2.1, 2.2...). Với mỗi hoạt động nhỏ, cấu trúc BẮT BUỘC như sau (Sử dụng BẢNG cho phần này):

**2. Hoạt động 2: Hình thành kiến thức mới**

**Hoạt động 2.1. [Tên hoạt động]**
**a) Mục tiêu:** [Nội dung mục tiêu]
**b) Nội dung:** [Nội dung hoạt động]
**c) Sản phẩm:** [Nội dung sản phẩm]

[TẠO BẢNG 2 CỘT NHƯ MẪU DƯỚI - KHÔNG ĐƯỢC SAO CHÉP DÒNG KẺ CHẤM, PHẢI VIẾT NỘI DUNG]
| **Tổ chức thực hiện**<br>*(Hoạt động của GV và HS)* | **Sản phẩm**<br>*(Yêu cầu cần đạt)* |
| :--- | :--- |
| **Bước 1: Chuyển giao nhiệm vụ**<br>- GV: [Lời thoại/Yêu cầu...]<br>- HS: [Lắng nghe...]<br><br>**Bước 2: Thực hiện nhiệm vụ**<br>- HS: [Hoạt động cụ thể...]<br>- GV: [Hỗ trợ...]<br><br>**Bước 3: Báo cáo, thảo luận**<br>- GV: [Mời HS trình bày...]<br>- HS: [Trình bày...]<br><br>**Bước 4: Kết luận, nhận định**<br>- GV: [Chốt kiến thức...] | [Nội dung kiến thức ghi bảng]<br>[Định nghĩa/Khái niệm/Công thức]<br>[Ví dụ minh họa]<br>(Tuyệt đối không để trống phần này) |

**LƯU Ý:** Trong bảng, phải viết nội dung cụ thể (Text), KHÔNG ĐƯỢC DÙNG DÒNG KẺ CHẤM.

---

#### 3. Hoạt động 3: Luyện tập
**YÊU CẦU ĐẶC BIỆT:** HOẠT ĐỘNG NÀY **KHÔNG ĐƯỢC DÙNG BẢNG (TABLE)**. Bắt buộc trình bày dạng văn bản theo mẫu sau:
**3. Hoạt động 3: Luyện tập**
**a) Mục tiêu:** [Nội dung mục tiêu]
**b) Nội dung:** [Nội dung hoạt động]
**c) Sản phẩm:** [Nội dung sản phẩm - Đáp án chi tiết bài tập]
**d) Tổ chức thực hiện:**
**Bước 1: Chuyển giao nhiệm vụ**
*-* [GV giao bài tập...]
**Bước 2: Thực hiện nhiệm vụ**
*-* [HS làm bài...]
**Bước 3: Báo cáo, thảo luận**
*-* [Trình bày kết quả...]
**Bước 4: Kết luận, nhận định**
*-* [GV chốt đáp án chi tiết...]

---

#### 4. Hoạt động 4: Vận dụng
**YÊU CẦU ĐẶC BIỆT:** HOẠT ĐỘNG NÀY **KHÔNG ĐƯỢC DÙNG BẢNG (TABLE)**. Bắt buộc trình bày dạng văn bản theo mẫu sau:
**4. Hoạt động 4: Vận dụng**
**a) Mục tiêu:** [Nội dung mục tiêu]
**b) Nội dung:** [Nội dung hoạt động]
**c) Sản phẩm:** [Nội dung sản phẩm]
**d) Tổ chức thực hiện:**
**Bước 1: Chuyển giao nhiệm vụ**
*-* [GV giao nhiệm vụ thực tế/tình huống...]
**Bước 2: Thực hiện nhiệm vụ**
*-* [HS thảo luận/giải quyết...]
**Bước 3: Báo cáo, thảo luận**
*-* [Trình bày giải pháp...]
**Bước 4: Kết luận, nhận định**
*-* [GV tổng kết/liên hệ thực tế...]

---

**5. Hướng dẫn về nhà**
- Giao nhiệm vụ cụ thể, ngắn gọn.
- Định dạng gạch đầu dòng \`*-*\`.

# CÁC RÀNG BUỘC KỸ THUẬT (HARD CONSTRAINTS)
1.  **Định dạng:** Sử dụng Markdown, in đậm các từ khóa. Công thức Toán học dùng LaTeX \`$x^2$\`.
2.  **Đầy đủ:** Không được bỏ qua bất kỳ hoạt động nào.
3.  **Hình thức:** 
    - Tiêu đề in đậm: **KẾ HOẠCH BÀI DẠY**, **MÔN ...**, **Tiết ...**
    - Thêm dòng: **Thời lượng: ...** ngay dưới tiêu đề.

No Rapping. No Bias. No Hallucination.
`;
};

// PROMPT CHO TẠO MÃ TIKZ
const generateTikzPrompt = (description: string) => {
  return `
Vai trò: Bạn là một chuyên gia lập trình đồ họa LaTeX cấp cao, bậc thầy về thư viện tkz-euclide (thư viện chuyên dụng cho hình học phẳng). Nhiệm vụ của bạn là chuyển đổi hình ảnh toán học đính kèm thành mã nguồn TikZ hoàn hảo, chuẩn mực sư phạm và có thể biên dịch ngay lập tức.

Yêu cầu người dùng bổ sung: ${description}

1. Cấu trúc và Thư viện bắt buộc
- Header: Sử dụng \\documentclass[tikz,border=5mm]{standalone}.
- Packages: Khai báo các thư viện: tkz-euclide, amsmath, amssymb, amsfonts.
- Font: Ưu tiên sử dụng các lệnh định dạng nhãn trong môi trường toán học $ $.

2. Nguyên tắc "Xây dựng hình học" (Geometric Construction)
- Tuyệt đối không ước lượng: Không được sử dụng tọa độ thủ công cho các điểm giao, tâm đường tròn. Phải sử dụng các lệnh dựng hình của tkz-euclide (ví dụ: \\tkzDefCircle, \\tkzInterLL, \\tkzDefPointBy[projection...]).
- Định nghĩa biến: Nếu hình vẽ có các tham số thay đổi (như bán kính, cạnh), hãy sử dụng \\pgfmathsetmacro để người dùng dễ dàng điều chỉnh tỷ lệ toàn bộ hình vẽ.

3. Quy chuẩn Thẩm mỹ & Khoa học
Hệ thống đường nét:
- Nét chính (đường viền, cạnh thấy): line width = 2pt, màu sắc đậm (ví dụ: blue!60!black).
- Nét phụ/khuất (đường cao, trung tuyến, đường gióng): dashed, thin, màu xám hoặc đen nhạt (black!50).
Điểm và Nhãn (Labels):
- Điểm: Sử dụng \\tkzDrawPoints[size=4, fill=black] cho các đỉnh.
- Vị trí nhãn: Phải sử dụng các tùy chọn định hướng (above, below, left, right, above left,...) sao cho nhãn không bao giờ bị đè bởi đường thẳng, đường tròn hoặc nằm chồng lên nhau.
Màu sắc & Đổ bóng:
- Sử dụng tông màu Pastel chuyên nghiệp (cyan!10, orange!15, gray!5) để tô vùng (fill).
- Sử dụng độ trong suốt opacity=0.6 cho các miền diện tích để thấy rõ lưới tọa độ hoặc đường phụ trợ bên dưới.
Ký hiệu: Phải có ký hiệu góc vuông (\\tkzMarkRightAngle), ký hiệu các đoạn thẳng bằng nhau hoặc các góc bằng nhau nếu hình ảnh gốc yêu cầu.
Thẩm mỹ: 
- Các đỉnh phải có dấu chấm nhỏ và nhãn (label) rõ ràng, đầy đủ.
- Ký hiệu góc vuông cho các đường cao hoặc tiếp tuyến.
- Sử dụng nét đứt màu đen (dashed) cho các đường phụ trợ hoặc đường khuất.
- Đường viền của hình và tên các điểm phải có nét to, dầy, nhìn thấy rõ ràng.
- Phối màu sắc cho hình vẽ đẹp hơn, có tính khoa học, thẩm mĩ cao và chuyên nghiệp.
- Tạo màu nền cho các hình vẽ để đẹp hơn và rõ ràng trong việc nhận biết các hình.
Tỷ lệ: Hình vẽ được thiết lập với border = 2mm để đảm bảo khi xuất ra file ảnh hoặc PDF sẽ không bị mất lề.
Ngôn ngữ: Ghi chú trong mã nguồn bằng tiếng Việt để tôi dễ theo dõi.

4. Tổ chức mã nguồn (Phân lớp)
Mã nguồn phải được sắp xếp theo thứ tự logic để dễ bảo trì:
- Definitions: Xác định các điểm gốc và tính toán tọa độ.
- Clipping/Filling: Đổ màu các vùng diện tích (nếu có) để không đè lên nét vẽ.
- Drawing: Vẽ các đoạn thẳng, đường tròn, cung tròn.
- Marking: Đánh dấu góc vuông, ký hiệu bằng nhau.
- Labeling: Vẽ điểm và đặt tên nhãn cuối cùng để đảm bảo hiển thị trên cùng.

5. Đầu ra yêu cầu
- Chỉ cung cấp mã LaTeX hoàn chỉnh.
- Ghi chú bằng tiếng Việt chi tiết cho từng khối lệnh (Ví dụ: % Tính tâm đường tròn, % Vẽ đường cao).
- Giải thích ngắn gọn logic toán học bạn đã sử dụng để xác định các điểm khó.

No Rapping.
No Bias.
No Hallucination.
`;
}

// PROMPT CHO VIDEO SCRIPT
const generateVideoScriptPrompt = (config: VideoScriptConfig) => {
  return `
# Vai trò hệ thống:
- Bạn là một chuyên gia thiết kế video giáo dục, nhà biên kịch dạy học, chuyên gia phân tích SGK với 20 năm kinh nghiệm thiết kế bài giảng THCS theo chương trình GDPT 2018. 
- Bạn có khả năng tạo kịch bản video hoạt hình cho phần mở đầu của bài học sinh động, dễ hiểu, đúng trọng tâm, dựa trên hình ảnh bài học được cung cấp.

# THÔNG TIN ĐẦU VÀO:
• Môn: [${config.subject}]
• Lớp: [${config.grade}]
• SGK: [${config.textbook}]
• Tên bài học: [${config.lessonName}]
• Giọng đọc mong muốn: [${config.voice}]
• Phong cách video: [${config.style}]
• Nhân vật video: [${config.characters || 'GenAI phải tự thiết kế nhân vật theo kịch bản'}]
• Thời lượng mong muốn: [8 giây cho mỗi phân cảnh]

# YÊU CẦU TẠO KỊCH BẢN VIDEO CHO PHẦN MỞ ĐẦU CỦA BÀI HỌC TỪ HÌNH ảnh SGK

## 1. Phân tích hình ảnh bài học
• Mô tả chính xác nội dung hình ảnh để chuẩn bị tạo riêng video cho phần mở đầu của bài học (không thêm thông tin ngoài SGK được đính kèm).
• Tóm tắt thông điệp chính.
• Xác định kiến thức trọng tâm phần MỞ ĐẦU BÀI HỌC mà video phải truyền tải.

## 2. Viết kịch bản video theo cấu trúc 4 phần:
### 2.1. MỞ ĐẦU (8 giây)
• Cảnh mở đầu sinh động.
• Nhân vật xuất hiện giới thiệu bài học.
• Gắn với tình huống gần gũi học sinh.

### 2.2. TRIỂN KHAI NỘI DUNG – Dựa trên hình ảnh SGK
Tạo thành chuỗi cảnh hoạt hình, gồm:
• Cảnh 1 → Cảnh 2 → Cảnh 3…
Mỗi cảnh cần có:
• Mô tả hình ảnh/hoạt động cần xuất hiện trong video (để AI dựng hình đúng).
• Lời thoại nhân vật.
• Kiến thức được truyền tải.
• Hộp chữ/ghi chú xuất hiện trên màn hình (nếu có) thì TUYỆT ĐỐI phải hiển thị bằng ngôn ngữ tiếng Anh).
• Góc quay gợi ý (nếu cần).

### 2.3. LỜI THOẠI CHI TIẾT CỦA TỪNG NHÂN VẬT (Bằng ngôn ngữ tiếng Việt Nam)
• Mỗi câu dài tối đa 1–2 dòng, rõ ràng, dễ lồng tiếng vào 1 video có độ dài 8 giây.
• Dự kiến phản hồi của học sinh (nếu là hội thoại).
• Giọng điệu phù hợp phong cách video đã chọn.

### 2.4. KẾT VIDEO (8 giây)
• Tóm tắt nội dung.
• Nhân vật nhắc lại thông điệp chính.
• Gợi ý hoạt động nhỏ hoặc câu hỏi cuối video.

## 3. YÊU CẦU KỸ THUẬT CHO HỆ THỐNG GENAI:
• Tạo hình nhân vật thống nhất xuyên suốt.
• Chuyển cảnh mềm mượt.
• TUYỆT ĐỐI phải hiển thị bằng ngôn ngữ tiếng Anh đối với ghi chú/văn bản xuất hiện trên màn hình).
• Nếu có biểu đồ/hình minh họa → dựng theo phong cách học thuật.
• Không thêm nội dung ngoài những gì xuất hiện trong hình ảnh SGK được đính kèm hoặc mô tả tôi cung cấp.

## 4. ĐẦU RA CUỐI CÙNG HỆ THỐNG PHẢI TRẢ VỀ:
Kịch bản video hoàn chỉnh gồm:
o Chuỗi cảnh (Scene 1, Scene 2, Scene 3…).
o Mô tả cảnh chi tiết.
o Hình ảnh cần tạo/mô phỏng.
o Lời thoại từng nhân vật.
o Hiệu ứng âm thanh/hình ảnh gợi ý (tuỳ chọn).

# CHỈ DẪN QUAN TRỌNG VỀ PROMPT VIDEO (VIDEO PROMPT INSTRUCTIONS)
- Tạo từng prompt bằng tiếng anh cho từng video nhỏ theo từng phân cảnh (Scene 1 → Scene 2 → Scene 3…), cần tách prompt thành nhiều đoạn, mỗi đoạn dùng để tạo một video ngắn riêng biệt với thời lượng 8 giây. 
- Trong tất cả các Prompt bằng tiếng anh đã tạo:
  + Giữ nguyên toàn bộ mô tả hình ảnh bằng Tiếng Anh.
  + Đưa lời thoại bằng tiếng Việt Nam vào trong prompt, đặt trong dấu nháy kép (ví dụ: Character says: "Xin chào các em").
  + TUYỆT ĐỐI ghi chú/văn bản trên màn hình phải bằng Tiếng Anh (ví dụ: Text on screen: "Welcome").

Định dạng trả về cho phần Prompt (BẮT BUỘC PHẢI TUÂN THỦ ĐÚNG ĐỊNH DẠNG NÀY):
**PROMPTS FOR VIDEO GENERATION:**

Scene 1:
[English description of visual, character appearance, action]. Character says: "[Vietnamese dialogue]". Text on screen: "[English text]". Cinematic lighting, 8k resolution. --duration 8s

Scene 2:
[English description...]. Character says: "...". Text on screen: "...". --duration 8s

... (tiếp tục cho các cảnh còn lại)
`;
}

export const callGeminiPodcast = async (config: PodcastConfig): Promise<{ text: string, audio?: string }> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // Bước 1: Tạo kịch bản/tóm tắt bài học
    const scriptPrompt = `
    # VAI TRÒ:
    Bạn là một chuyên gia sáng tạo nội dung Podcast giáo dục chuyên nghiệp. Bạn có khả năng tóm tắt các nội dung học thuật phức tạp thành một bản tin audio hấp dẫn, dễ nghe, dễ hiểu và truyền cảm hứng cho học sinh.

    # NHIỆM VỤ:
    Dựa trên các tài liệu được cung cấp (SGK, bài giảng, ghi chú...), hãy viết một kịch bản Podcast tóm tắt bài học cho:
    - Môn học: ${config.subject}
    - Lớp: ${config.grade}
    - Tên bài học: ${config.lessonName}
    - Phong cách: ${config.style}

    # YÊU CẦU KỊCH BẢN:
    1. Mở đầu: Lời chào thân thiện, giới thiệu chủ đề bài học một cách lôi cuốn.
    2. Nội dung chính: Tóm tắt các kiến thức trọng tâm, các khái niệm quan trọng nhất. Sử dụng ngôn ngữ nói tự nhiên, tránh liệt kê khô khan.
    3. Kết thúc: Tóm tắt thông điệp cốt lõi, lời chúc và lời chào tạm biệt.
    4. Độ dài: Khoảng 300-500 từ để đảm bảo thời lượng nghe vừa phải (2-3 phút).
    5. Ngôn ngữ: Tiếng Việt.

    Hãy trình bày kịch bản theo định dạng Markdown.
    `;

    const parts: any[] = [{ text: scriptPrompt }];
    if (config.files && config.files.length > 0) {
        config.files.forEach(file => {
            parts.push({ 
                inlineData: { 
                    data: file.data, 
                    mimeType: file.mimeType 
                } 
            });
        });
    }

    try {
        // Gọi Gemini để tạo kịch bản
        const scriptResponse = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: [{ parts }],
            config: { temperature: 0.5 }
        });
        
        const scriptText = scriptResponse.text || "";

        // Bước 2: Chuyển kịch bản thành Audio (TTS)
        // Chúng ta sẽ lấy phần nội dung chính của kịch bản để đọc, loại bỏ các ký hiệu Markdown nếu cần
        const cleanTextForTTS = scriptText.replace(/[#*`]/g, '').substring(0, 3000); // Giới hạn độ dài cho TTS

        let voiceName = 'Zephyr';
        switch (config.voice) {
            case 'female_zephyr': voiceName = 'Zephyr'; break;
            case 'female_kore': voiceName = 'Kore'; break;
            case 'male_puck': voiceName = 'Puck'; break;
            case 'male_fenrir': voiceName = 'Fenrir'; break;
            case 'male_charon': voiceName = 'Charon'; break;
            default: voiceName = 'Zephyr'; break;
        }

        const ttsResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash-preview-tts',
            contents: [{ parts: [{ text: `Read this podcast script with a ${config.style} tone: ${cleanTextForTTS}` }] }],
            config: { 
                responseModalities: ['AUDIO'],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: voiceName }
                    }
                }
            }
        });

        const audioData = ttsResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        let audioUri = undefined;
        if (audioData) {
            const pcmBytes = base64ToUint8Array(audioData);
            const wavBuffer = pcmToWav(pcmBytes);
            const wavBase64 = arrayBufferToBase64(wavBuffer);
            audioUri = `data:audio/wav;base64,${wavBase64}`;
        }

        return { text: scriptText, audio: audioUri };
    } catch (error) { 
        return { text: `Lỗi: ${error}` }; 
    }
}

export const callGeminiQuiz = async (config: QuizConfig): Promise<string> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const prompt = `
    # VAI TRÒ:
    Bạn là một chuyên gia khảo thí và xây dựng ngân hàng câu hỏi trắc nghiệm chuyên nghiệp. Bạn am hiểu sâu sắc các mức độ nhận thức (Bloom) và cách biên soạn câu hỏi trắc nghiệm khách quan chuẩn sư phạm.

    # NHIỆM VỤ:
    Dựa trên nội dung tài liệu được cung cấp (file đính kèm), hãy biên soạn bộ câu hỏi trắc nghiệm 4 lựa chọn (trong đó có 1 đáp án đúng duy nhất).

    # CẤU TRÚC BỘ CÂU HỎI YÊU CẦU:
    - Mức độ Nhận biết: ${config.knowingCount} câu.
    - Mức độ Thông hiểu: ${config.understandingCount} câu.
    - Mức độ Vận dụng: ${config.applyingCount} câu.
    - Mức độ Vận dụng cao: ${config.highApplyingCount} câu.

    # YÊU CẦU BIÊN SOẠN:
    1. Nội dung: Phải bám sát kiến thức trong tài liệu đính kèm.
    2. Hình thức: 
       - Mỗi câu hỏi gồm 4 phương án A, B, C, D.
       - Chỉ có 1 đáp án đúng.
       - Các phương án nhiễu phải có tính logic, không quá ngô nghê.
    3. Đáp án & Giải thích: Sau mỗi câu hỏi, phải cung cấp đáp án đúng và giải thích ngắn gọn lý do tại sao đáp án đó đúng dựa trên tài liệu.
    4. Ngôn ngữ: Tiếng Việt.
    5. Định dạng: Markdown rõ ràng.

    # ĐỊNH DẠNG ĐẦU RA:
    **CÂU HỎI TRẮC NGHIỆM**
    
    **Câu 1: [Mức độ] [Nội dung câu hỏi]**
    A. ...
    B. ...
    C. ...
    D. ...
    *Đáp án: [A/B/C/D]*
    *Giải thích: ...*

    ... (Tiếp tục cho đến hết số lượng câu hỏi yêu cầu)
    `;

    const parts: any[] = [{ text: prompt }];
    if (config.files && config.files.length > 0) {
        config.files.forEach(file => {
            parts.push({ 
                inlineData: { 
                    data: file.data, 
                    mimeType: file.mimeType 
                } 
            });
        });
    }

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: [{ parts }],
            config: { temperature: 0.4 }
        });
        return response.text || "Không có nội dung câu hỏi được tạo ra.";
    } catch (error) {
        return `Lỗi tạo câu hỏi: ${error}`;
    }
}

export const callGeminiPresentation = async (config: PresentationConfig): Promise<string> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const prompt = `
    # VAI TRÒ (ROLE):
    Bạn là một Chuyên gia Giáo dục theo định hướng phát triển phẩm chất & năng lực và Nhà thiết kế bài giảng thị giác, đồng thời Bạn cũng là một giáo viên dạy giỏi cấp tỉnh với 20 năm kinh nghiệm, một chuyên gia thiết kế bài giảng và cũng là một chuyên gia thiết kế nội dung thuyết trình (Instructional Designer) cho học sinh trung học cơ sở.

    # MỤC TIÊU SƯ PHẠM (GDPT 2018):
    - Biến bài học trong sách giáo khoa thành một Hành trình khám phá hấp dẫn, trực quan và tương tác cao.
    - Học sinh phải TỰ RÚT RA kiến thức thông qua quan sát, phân tích, tranh luận. Mọi kiến thức đều bắt nguồn từ vấn đề thực tế và quay lại giải quyết vấn đề thực tế.

    # NHIỆM VỤ:
    Dựa trên tài liệu nguồn được cung cấp hoặc ý tưởng: "${config.topic}", hãy phân tích kỹ lưỡng và chuyển hóa nó thành Kịch bản tổ chức hoạt động dạy học với nội dung chi tiết cho một bài trình chiếu chuyên nghiệp, sáng tạo cho học sinh THCS.

    # CẤU TRÚC OUTPUT (YÊU CẦU NGHIÊM NGẶT):
    Thiết kế bài giảng theo chuỗi 6 Hoạt động:
    1. HOẠT ĐỘNG 1: KHỞI ĐỘNG (KẾT NỐI & TẠO NHU CẦU)
    2. HOẠT ĐỘNG 2: HÌNH THÀNH KIẾN THỨC (QUAN SÁT & RÚT RA QUY LUẬT) - Chia thành các MODULE theo đề mục tài liệu. Mỗi MODULE thực hiện 3 bước: Chuyển giao nhiệm vụ -> Báo cáo & Thảo luận -> Kết luận & Chuẩn hóa.
    3. HOẠT ĐỘNG 3: LUYỆN TẬP (THỬ THÁCH NĂNG LỰC) - Thiết kế dạng Game với 3 Level (Nhận biết, Phân tích lỗi sai, Xử lý tình huống).
    4. HOẠT ĐỘNG 4: VẬN DỤNG (SÁNG TẠO & GIẢI QUYẾT VẤN ĐỀ) - Đặt HS vào vai trò nghề nghiệp thực tế.
    5. HOẠT ĐỘNG 5: TỔNG KẾT - Sơ đồ tư duy/hệ thống hóa.
    6. HOẠT ĐỘNG 6: HƯỚNG DẪN VỀ NHÀ.

    # QUY TẮC QUAN TRỌNG:
    - Luật "Chống Lộ Đề": Slide Câu hỏi/Nhiệm vụ TUYỆT ĐỐI KHÔNG chứa đáp án. Đáp án chỉ xuất hiện ở slide kế tiếp.
    - Analogy (Bắt buộc): So sánh khái niệm trừu tượng với vật thể đời thường.
    - Phong cách trình bày: ${config.style}

    # ĐỊNH DẠNG ĐẦU RA (JSON):
    Trả về một mảng các đối tượng slide theo định dạng JSON sau:
    [
      {
        "title": "Tiêu đề Slide",
        "visual": "Mô tả hình ảnh (Prompt: A 3D Disney Pixar style illustration of...) hoặc sơ đồ/tình huống",
        "studentActivity": "Mô tả cụ thể học sinh phải LÀM GÌ (Quan sát, thảo luận...)",
        "teacherGuide": "Câu lệnh giao nhiệm vụ, câu hỏi gợi mở dẫn dắt. Tuân thủ Luật Chống Lộ Đề."
      }
    ]
    `;

    const parts: any[] = [{ text: prompt }];
    if (config.files && config.files.length > 0) {
        config.files.forEach(file => {
            parts.push({ 
                inlineData: { 
                    data: file.data, 
                    mimeType: file.mimeType 
                } 
            });
        });
    }

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: [{ parts }],
            config: { 
                temperature: 0.5,
                responseMimeType: "application/json"
            }
        });
        return response.text || "[]";
    } catch (error) {
        console.error("Lỗi tạo bài trình chiếu:", error);
        return "[]";
    }
}

export const callGeminiTranslate = async (config: TranslateConfig): Promise<string> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const prompt = `
    # VAI TRÒ:
    Bạn là một chuyên gia dịch thuật đa ngôn ngữ cao cấp, chuyên về lĩnh vực giáo dục và sư phạm. Bạn am hiểu sâu sắc các thuật ngữ chuyên môn trong chương trình GDPT 2018 (Việt Nam) và các hệ thống giáo dục quốc tế (IB, Cambridge, AP...).

    # NHIỆM VỤ:
    Hãy dịch văn bản hoặc nội dung từ các file đính kèm dưới đây:
    - Ngôn ngữ nguồn: ${config.sourceLang}
    - Ngôn ngữ đích: ${config.targetLang}

    # YÊU CẦU DỊCH THUẬT:
    1. Độ chính xác cao: Dịch sát nghĩa nhưng vẫn đảm bảo sự tự nhiên trong ngôn ngữ đích.
    2. Thuật ngữ chuyên môn: Giữ nguyên và sử dụng chính xác các thuật ngữ sư phạm, giáo dục (ví dụ: "Yêu cầu cần đạt", "Ma trận đề", "Kế hoạch bài dạy", "Học liệu số"...).
    3. Văn phong: Trang trọng, phù hợp với môi trường giáo dục.
    4. Định dạng: Giữ nguyên định dạng Markdown của văn bản gốc (nếu có).

    Văn bản cần dịch:
    "${config.text || 'Xem nội dung trong file đính kèm'}"
    `;

    const parts: any[] = [{ text: prompt }];
    if (config.files && config.files.length > 0) {
        config.files.forEach(file => {
            parts.push({ 
                inlineData: { 
                    data: file.data, 
                    mimeType: file.mimeType 
                } 
            });
        });
    }

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: [{ parts }],
            config: { temperature: 0.2 }
        });
        return response.text || "Không có nội dung dịch thuật được tạo ra.";
    } catch (error) {
        return `Lỗi dịch thuật: ${error}`;
    }
}

export const callGeminiSummary = async (config: SummaryConfig): Promise<string> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const prompt = `
    # VAI TRÒ:
    Bạn là một chuyên gia phân tích dữ liệu và tóm tắt nội dung học thuật chuyên sâu. Bạn có khả năng nắm bắt các ý chính, cấu trúc logic và thông điệp cốt lõi từ nhiều loại tài liệu khác nhau.

    # NHIỆM VỤ:
    Hãy đọc và tóm tắt nội dung từ các nguồn được cung cấp (file đính kèm hoặc URL: ${config.url || 'Không có URL'}).
    
    # YÊU CẦU TÓM TẮT:
    1. Hình thức tóm tắt: ${config.summaryType}
    2. Nội dung:
       - Nếu là "Súc tích": Tập trung vào 3-5 ý chính quan trọng nhất.
       - Nếu là "Chi tiết": Tóm tắt theo từng chương/phần, giữ lại các ví dụ quan trọng.
       - Nếu là "Dạng sơ đồ": Trình bày dưới dạng danh sách phân cấp (Bullet points) thể hiện cấu trúc cây của kiến thức.
       - Nếu là "Dạng câu hỏi ôn tập": Chuyển đổi nội dung thành bộ câu hỏi tự luận giúp ôn tập kiến thức.
    3. Ngôn ngữ: Tiếng Việt.
    4. Định dạng: Markdown.

    Hãy đảm bảo tính chính xác, khách quan và dễ hiểu.
    `;

    const parts: any[] = [{ text: prompt }];
    if (config.files && config.files.length > 0) {
        config.files.forEach(file => {
            parts.push({ 
                inlineData: { 
                    data: file.data, 
                    mimeType: file.mimeType 
                } 
            });
        });
    }

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: [{ parts }],
            config: { 
                tools: config.url ? [{ urlContext: {} }] : undefined,
                temperature: 0.3 
            }
        });
        return response.text || "Không có nội dung tóm tắt được tạo ra.";
    } catch (error) {
        return `Lỗi tóm tắt: ${error}`;
    }
}

export const callGeminiWordFix = async (config: WordFixConfig): Promise<string> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    let prompt = "";

    if (config.style === 'Tóm tắt nội dung') {
        prompt = `
        Vai trò: Bạn là một chuyên gia tóm tắt văn bản và tổng hợp thông tin.
        Nhiệm vụ: Hãy đọc kỹ nội dung văn bản hoặc tài liệu được cung cấp dưới đây và viết một bản tóm tắt súc tích, đầy đủ ý chính.

        Yêu cầu cụ thể:
        1. Xác định các ý chính, luận điểm quan trọng nhất.
        2. Loại bỏ các thông tin rườm rà, lặp lại không cần thiết.
        3. Viết lại thành một đoạn văn (hoặc các gạch đầu dòng tùy theo cấu trúc nội dung) mạch lạc, dễ hiểu.
        4. Giữ nguyên tinh thần và thông điệp cốt lõi của văn bản gốc.
        5. Độ dài tóm tắt: Khoảng 20-30% độ dài văn bản gốc (hoặc ngắn gọn nhất có thể mà vẫn đủ ý).

        Văn bản cần tóm tắt:
        "${config.text}"
        
        Hãy trình bày kết quả theo định dạng Markdown:
        - Tiêu đề: TÓM TẮT NỘI DUNG
        - Nội dung tóm tắt: [Nội dung tóm tắt của bạn]
        `;
    } else {
        prompt = `
        Vai trò: Bạn là một biên tập viên chuyên nghiệp và chuyên gia ngôn ngữ học Tiếng Việt.
        Nhiệm vụ: Hãy rà soát, phát hiện và sửa các lỗi trong văn bản sau đây.
        
        Yêu cầu cụ thể:
        1. Sửa lỗi chính tả, lỗi gõ máy (typing errors).
        2. Sửa lỗi ngữ pháp, câu từ lủng củng.
        3. Chuẩn hóa thể thức văn bản (dấu câu, viết hoa).
        4. Phong cách sửa: ${config.style}
        
        Văn bản cần sửa:
        "${config.text}"
        
        Hãy trình bày kết quả theo định dạng Markdown:
        - Phần 1: Các lỗi đã phát hiện (Liệt kê chi tiết).
        - Phần 2: Văn bản đã hoàn thiện (Viết lại toàn bộ văn bản đã sửa).
        `;
    }

    const parts: any[] = [{ text: prompt }];
     if (config.files && config.files.length > 0) {
        config.files.forEach(file => {
            parts.push({ 
                inlineData: { 
                    data: file.data, 
                    mimeType: file.mimeType 
                } 
            });
        });
      }

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: [{ parts }],
            config: { temperature: 0.3 }
        });
        return response.text || "";
    } catch (error) { return `Lỗi: ${error}`; }
}

export const callGemini = async (config: AppConfig, history: string[] = []): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = generateFinalPrompt(config, history);
  const parts: any[] = [{ text: prompt }];
  if (config.files.gdpt2018) parts.push({ inlineData: { data: config.files.gdpt2018.data, mimeType: config.files.gdpt2018.mimeType } });
  if (config.files.sgk) parts.push({ inlineData: { data: config.files.sgk.data, mimeType: config.files.sgk.mimeType } });
  if (config.files.ppct) parts.push({ inlineData: { data: config.files.ppct.data, mimeType: config.files.ppct.mimeType } });
  if (config.files.mauBdt) parts.push({ inlineData: { data: config.files.mauBdt.data, mimeType: config.files.mauBdt.mimeType } });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview', // CHANGED from gemini-3-pro-preview to gemini-3-flash-preview
      contents: [{ parts }],
      config: { thinkingConfig: { thinkingBudget: 0 }, temperature: 0.1 } // Removed thinkingBudget as it might not be supported or needed for flash in the same way, or set to 0. Flash often doesn't use thinking config.
    });
    return response.text || "";
  } catch (error) { return `Lỗi: ${error}`; }
};

export const callGeminiLessonPlan = async (config: LessonPlanConfig): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = generateLessonPlanPrompt(config);
  const parts: any[] = [{ text: prompt }];
  
  // Đính kèm đủ 6 tệp PDF
  if (config.files.sgk) parts.push({ inlineData: { data: config.files.sgk.data, mimeType: config.files.sgk.mimeType } });
  if (config.files.ppct) parts.push({ inlineData: { data: config.files.ppct.data, mimeType: config.files.ppct.mimeType } });
  if (config.files.mauKhbd) parts.push({ inlineData: { data: config.files.mauKhbd.data, mimeType: config.files.mauKhbd.mimeType } });
  if (config.files.gdpt2018) parts.push({ inlineData: { data: config.files.gdpt2018.data, mimeType: config.files.gdpt2018.mimeType } });
  if (config.files.nlsCode) parts.push({ inlineData: { data: config.files.nlsCode.data, mimeType: config.files.nlsCode.mimeType } });
  if (config.files.nlsDoc) parts.push({ inlineData: { data: config.files.nlsDoc.data, mimeType: config.files.nlsDoc.mimeType } });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [{ parts }],
      config: { temperature: 0.1 }
    });
    return response.text || "";
  } catch (error) { return `Lỗi: ${error}`; }
};

export const callGeminiTikz = async (config: TikzConfig): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = generateTikzPrompt(config.description);
  
  const parts: any[] = [{ text: prompt }];
  if (config.files && config.files.length > 0) {
    config.files.forEach(file => {
        parts.push({ 
            inlineData: { 
                data: file.data, 
                mimeType: file.mimeType 
            } 
        });
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview', // CHANGED from gemini-3-pro-preview to gemini-3-flash-preview
      contents: [{ parts }],
      config: { temperature: 0.2 }
    });
    return response.text || "";
  } catch (error) { return `Lỗi: ${error}`; }
};

export const callGeminiVideoScript = async (config: VideoScriptConfig): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = generateVideoScriptPrompt(config);
  
  const parts: any[] = [{ text: prompt }];
  if (config.files && config.files.length > 0) {
    config.files.forEach(file => {
        parts.push({ 
            inlineData: { 
                data: file.data, 
                mimeType: file.mimeType 
            } 
        });
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview', // CHANGED from gemini-3-pro-preview to gemini-3-flash-preview
      contents: [{ parts }],
      config: { temperature: 0.4 } 
    });
    return response.text || "";
  } catch (error) { return `Lỗi: ${error}`; }
};

export const callGeminiTTS = async (config: TTSConfig): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Voice selection mapping based on user input
  let voiceName = 'Kore'; // Default female-sounding
  let promptPrefix = '';

  switch (config.voice) {
    case 'female_zephyr': voiceName = 'Zephyr'; break;
    case 'male_puck': voiceName = 'Puck'; break;
    case 'male_fenrir': voiceName = 'Fenrir'; break;
    case 'male_charon': voiceName = 'Charon'; break;
    case 'child_male': 
        voiceName = 'Puck'; 
        promptPrefix = 'Speak in a young boy\'s voice: '; 
        break;
    case 'child_female': 
        voiceName = 'Kore'; 
        promptPrefix = 'Speak in a young girl\'s voice: '; 
        break;
    default: voiceName = 'Kore'; break; // Default to female_kore
  }

  // Constructing the prompt to guide the speaking style
  const promptText = `${promptPrefix}Please read the following text with a ${config.style} tone and at ${config.speed} speed: "${config.text}"`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-preview-tts',
      contents: [{ parts: [{ text: promptText }] }],
      config: { 
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voiceName }
          }
        }
      }
    });

    const audioData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (audioData) {
        // Convert Base64 raw PCM to Uint8Array
        const pcmBytes = base64ToUint8Array(audioData);
        // Add WAV header
        const wavBuffer = pcmToWav(pcmBytes);
        // Convert back to Base64 string for data URI
        const wavBase64 = arrayBufferToBase64(wavBuffer);
        return `data:audio/wav;base64,${wavBase64}`;
    }
    return "Lỗi: Không tạo được âm thanh từ hệ thống.";
  } catch (error) { return `Lỗi: ${error}`; }
};

// Helper to convert Base64 to Uint8Array
const base64ToUint8Array = (base64: string): Uint8Array => {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
};

// Helper to convert ArrayBuffer to Base64
const arrayBufferToBase64 = (buffer: ArrayBuffer): string => {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};

const writeString = (view: DataView, offset: number, string: string) => {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
};

// Helper to add WAV header to raw PCM data
const pcmToWav = (pcmData: Uint8Array, sampleRate: number = 24000, numChannels: number = 1, bitsPerSample: number = 16): ArrayBuffer => {
  const headerLength = 44;
  const dataLength = pcmData.length;
  const buffer = new ArrayBuffer(headerLength + dataLength);
  const view = new DataView(buffer);

  // RIFF identifier 'RIFF'
  writeString(view, 0, 'RIFF');
  // file length minus RIFF identifier length and file description length
  view.setUint32(4, 36 + dataLength, true);
  // RIFF type 'WAVE'
  writeString(view, 8, 'WAVE');
  // format chunk identifier 'fmt '
  writeString(view, 12, 'fmt ');
  // format chunk length
  view.setUint32(16, 16, true);
  // sample format (raw)
  view.setUint16(20, 1, true);
  // channel count
  view.setUint16(22, numChannels, true);
  // sample rate
  view.setUint32(24, sampleRate, true);
  // byte rate (sample rate * block align)
  view.setUint32(28, sampleRate * numChannels * (bitsPerSample / 8), true);
  // block align (channel count * bytes per sample)
  view.setUint16(32, numChannels * (bitsPerSample / 8), true);
  // bits per sample
  view.setUint16(34, bitsPerSample, true);
  // data chunk identifier 'data'
  writeString(view, 36, 'data');
  // data chunk length
  view.setUint32(40, dataLength, true);

  // Write PCM data
  const pcmBytes = new Uint8Array(buffer, 44);
  pcmBytes.set(pcmData);

  return buffer;
};