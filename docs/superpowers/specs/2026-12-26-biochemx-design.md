# Thiết Kế Dự Án: BioChemx — Nền Tảng Web Game Ôn Thi HSG Hóa Học & Sinh Học 12 Cấp Tỉnh

- **Tên dự án / Thương hiệu:** **BioChemx**
- **Ngày tạo:** 2026-12-25 (cập nhật 2026-12-26: chốt thương hiệu BioChemx, kiến trúc đa môn Hóa–Sinh & lớp trừu tượng dữ liệu sẵn sàng nâng cấp backend)
- **Quy mô:** Dự án hoàn chỉnh gồm 2 chặng triển khai cho **Môn Hóa học 12** — **kế hoạch lập trình đợt 1 tập trung trọn vẹn cho Chặng 1 (Hóa 12)**; kiến trúc thư mục, định tuyến, dữ liệu và tầng dịch vụ được chuẩn hóa đa môn ngay từ đầu để về sau mở rộng **Môn Sinh học 12** và **tầng `backend/`** mà không phải đập đi viết lại.
- **Định hướng triển khai:** Phương án A — Web ứng dụng tĩnh (React + Vite + Tailwind CSS + TypeScript) triển khai trên GitHub Pages từ repo riêng tư (tận dụng GitHub Student Developer Pack)

---

## 1. Mục tiêu & Lý do xây dựng (Intent & The Why)

### Bối cảnh (từ giáo viên)
- Học sinh đội tuyển lớp 12 đang ở giai đoạn nước rút chuẩn bị thi **Học sinh giỏi (HSG) môn Hóa học cấp tỉnh** theo cấu trúc chương trình mới (CTGDPT 2018), và sau này giáo viên muốn mở rộng thêm cả **HSG Sinh học 12** trên cùng một nền tảng mang tên **BioChemx**.
- Hiện tại các em chủ yếu chỉ còn bước **luyện đề**, nhưng việc cày đề giấy/PDF thông thường (mỗi đề 44 câu, dài 8–14 trang) gây nhàm chán, nặng nề và dễ tụt hứng.
- Giáo viên muốn biến việc luyện đề và củng cố lí thuyết thành **các trò chơi trên web mang tính giải trí nhẹ nhàng ("chơi cho vui, vừa vui vừa thấm kiến thức")** để học sinh tiếp cận đề HSG hứng thú hơn.
- Giáo viên có **một người bạn cùng biên soạn mảng lí thuyết**, còn kho đề 44 câu thật dùng cho chế độ đánh Boss (chơi nguyên đề hoặc từng phần). Giáo viên sẽ gửi trực tiếp ảnh chụp đề / tài liệu cho trợ lý AI chuyển hóa thành dữ liệu & giao diện hình ảnh sắc nét rồi đẩy lên GitHub.

### Cấu trúc & Thang điểm đề HSG cấp tỉnh (tham chiếu đề thật Bắc Ninh 2025–2026 — Mã đề 0304)
- **Thời gian làm bài chuẩn:** **90 phút** (không kể thời gian phát đề); đầu đề có bảng hằng số/nguyên tử khối cố định (`H=1; C=12; ...`) và quy ước làm tròn.
- **Tổng số câu:** 44 câu — **Thang điểm 20** (tất cả đều tự chấm điểm được):
  - **Phần I (Câu 1 – 30):** 30 câu trắc nghiệm 4 phương án A/B/C/D × **0,3 điểm/câu** = **9,0 điểm**. Đặc trưng HSG: nhiều câu dạng đếm số phát biểu đúng `(a)–(e)`.
  - **Phần II (Câu 1 – 8, tổng 8 câu):** 8 câu trắc nghiệm Đúng/Sai (mỗi câu 4 ý a, b, c, d) × **1,0 điểm/câu** = **8,0 điểm** (thang chấm chuẩn CTGDPT 2018: đúng 1 ý = 0,1đ; 2 ý = 0,25đ; 3 ý = 0,5đ; 4 ý = 1,0đ).
  - **Phần III (Câu 1 – 6, tổng 6 câu):** 6 câu trả lời ngắn × **0,5 điểm/câu** = **3,0 điểm**. Gồm 2 dạng phổ biến trong đề thật: (i) giá trị số có yêu cầu làm tròn (VD: `293`, `720`) và (ii) dãy số thứ tự các phát biểu đúng ghép liền tăng dần (VD: `123`, `1`, `1234`).
- Bản lưu đề gốc thường dài 8–14 trang, chứa nhiều **ký hiệu khoa học**, **bảng số liệu** (bảng hằng số `K_a`, nhiệt độ sôi, hàm lượng NPK, % nguyên tố) và **hình ảnh nằm ở phần đề bài** (công thức cấu tạo, cơ chế xà phòng, sơ đồ pin Galvani, đồ thị độ tan...).
- **Lợi thế kiến trúc đa môn:** Đề HSG Sinh học 12 CTGDPT 2018 cũng dùng chung đúng cấu trúc 3 phần (TN 4 lựa chọn, Đúng/Sai 4 ý, Trả lời ngắn) — nên động cơ **Đánh Boss**, **Tìm Kẻ Mạo Danh**, **Thám Tử Phòng Lab** và **Phản Xạ Chớp Nhoáng** đều tái sử dụng được nguyên vẹn cho môn Sinh!

---

## 2. Mục tiêu, Phi mục tiêu & Điều tuyệt đối tránh

### Mục tiêu (Goals)
1. **Chơi mượt, không lag trên cả điện thoại lẫn máy tính:** Ứng dụng web tĩnh phát qua CDN của GitHub Pages; tải dữ liệu lười (lazy-load) theo từng môn và từng gói đề/trò chơi để thao tác phản hồi tức thì, không ngủ đông server và không nghẽn khi nhiều học sinh vào cùng lúc.
2. **Sẵn sàng mở rộng Đa môn (Hóa + Sinh) & Tầng Backend tương lai:**
   - Phân tách thư mục dữ liệu (`public/data/chem/`, `public/data/bio/`), định tuyến (`#/chem/...`, `#/bio/...`), bộ nhận diện màu nhấn phụ từng môn và khóa lưu trữ (`biochemx:v1:<subject>:...`).
   - Toàn bộ thao tác đọc gói đề và lưu tiến độ đều đi qua **lớp trừu tượng dịch vụ (`ContentRepository` & `ProgressStore`)** — hiện chạy bằng JSON tĩnh + `localStorage`, nhưng khi nâng cấp thêm thư mục `backend/` (Supabase / Firebase / API riêng cho bảng xếp hạng online, tài khoản, hay quản trị) chỉ cần thay adapter mà không đụng tới giao diện trò chơi.
3. **Tách bạch hai luồng nội dung:**
   - **Đánh Boss Theo Phase** nhận thẳng đề 44 câu (cho phép chơi nguyên đề hoặc đánh lẻ từng Boss / từng Phần I–II–III).
   - **Các trò chơi còn lại** dùng các gói lí thuyết/câu đố chuyên biệt do giáo viên và bạn biên soạn riêng.
4. **Luồng chuyển hóa đề trực tiếp từ ảnh/tài liệu (AI-assisted Pipeline):** Giáo viên và bạn gửi ảnh chụp đề hoặc tài liệu lí thuyết cho trợ lý AI; trợ lý tự giải kiểm chứng Hóa học, vẽ lại các hình công thức/sơ đồ/đồ thị thành **hình SVG sắc nét** (sạch vết bút chì), kiểm tra hợp lệ bằng script `validate:data` rồi xuất bản lên GitHub Pages khi thầy/cô yêu cầu.
5. **Thẩm mỹ phòng thí nghiệm hiện đại, dễ đọc đề dài:** Giao diện "Bàn Thí Nghiệm Sứ Trắng & Thuốc Thử" độ tương phản cao (kèm chế độ *Phòng Phổ Tối* cho học sinh học đêm), font tiếng Việt sắc nét, công thức khoa học chuẩn, mỗi trò có không gian tương tác đặc trưng.

### Phi mục tiêu (Non-Goals — ngoài phạm vi 2 chặng Hóa 12 này)
- Dựng nội dung/trò chơi chi tiết cho môn Sinh học 12 ngay trong Chặng 1–2 (chỉ chuẩn bị sẵn kiến trúc, thư mục, bảng đăng ký môn và nút nhận diện để sẵn sàng cắm vào sau).
- Triển khai máy chủ backend thực tế, cơ sở dữ liệu đám mây, đăng nhập học sinh, hay bảng xếp hạng online trong Chặng 1–2 (chỉ thiết kế sẵn lớp interface `repositories/` và quy ước vị trí thư mục `backend/` để ghép nối không đau về sau).
- Phòng thi đấu thời gian thực nhiều người chơi cùng lúc (kiểu Kahoot/Quizizz Live).
- Trang quản trị / Trạm Soạn Đề trên web (`#/studio`) để giáo viên tự gõ tay.
- Tự chấm bài tự luận mở (essay) và trò *Săn Đồng Phân*.

### Điều tuyệt đối tránh (Anti-Goals)
- **Trải nghiệm nặng/giật trên 4G hoặc điện thoại cũ:** Không nhúng ảnh gốc 3–5 MB dạng base64 vào file `.json`; không dùng hiệu ứng 3D WebGL nặng không cần thiết.
- **Trộn lẫn cứng dữ liệu Hóa học vào mã lõi:** Không hardcode đường dẫn `public/data/boss-exams/` không có tiền tố môn, không trộn key `localStorage` giữa các môn, không gọi `fetch()` rải rác trực tiếp trong từng component trò chơi (bắt buộc đi qua `ContentRepository`).
- **Công thức khoa học xấu hoặc khó đọc:** Không để chữ thô kiểu `H2SO4` hay `Fe3+`; không để dấu tiếng Việt bị lệch; không để hình công thức/đồ thị bị mờ hoặc không phóng to được.
- **Giao diện kiểu mẫu AI đại trà:** Tuyệt đối không dùng màu tím/lavender, không dùng nền đen + xanh neon đại trà, không dùng nền kem + cam đất mặc định, không dùng emoji làm icon UI, không dàn lưới thẻ giống nhau như đúc cho mọi trò chơi.

---

## 3. Ràng buộc kỹ thuật & Vận hành (Constraints)

- **Hosting & Quyền lợi GitHub Student:**
  - Lưu mã nguồn và dữ liệu trong **1 repo riêng tư (private)** trên tài khoản GitHub Pro (Student Pack), ví dụ `biochemx`.
  - Xuất bản miễn phí bằng **GitHub Pages + GitHub Actions** tự động build và deploy mỗi lần có push lên nhánh `main` (chỉ commit/push khi giáo viên yêu cầu xuất bản).
  - Hỗ trợ cả URL mặc định (`https://<user>.github.io/biochemx/`) lẫn tên miền riêng (`.me`, `.dev`, `.app` từ Student Pack) bằng định tuyến hash (`#/`) và đường dẫn tương đối (`base: './'`) — *(Đề xuất của nhóm thiết kế)*.
- **Thực tế bảo mật nội dung:** Repo private bảo vệ mã nguồn và lịch sử chỉnh sửa; mọi dữ liệu đã xuất bản lên GitHub Pages đều truy cập được bởi người nắm đường link. Giáo viên chủ động chia sẻ link trong nhóm đội tuyển.
- **Hình minh họa sắc nét & siêu nhẹ:** Ưu tiên vẽ lại các hình công thức cấu tạo, sơ đồ pin Galvani, đồ thị độ tan (và sau này là sơ đồ phả hệ, tế bào, NST của Sinh học) thành **SVG chuẩn** lưu trong `public/data/<subject>/images/` (vài KB/hình, phóng to không vỡ, thích ứng chế độ Sáng/Tối); vẫn hỗ trợ ảnh WebP/PNG nén dưới 150 KB khi cần giữ hình thật.

---

## 4. Các phương án xây dựng đã cân nhắc (Approaches)

| Phương án | Mô tả | Đánh đổi | Trạng thái |
|---|---|---|---|
| **Phương án A: React + Vite + Tailwind + TypeScript — Lộ trình 2 chặng trên kiến trúc đa môn `BioChemx`** | Dựng 1 SPA tĩnh duy nhất với kiến trúc tách bạch rõ ràng theo môn (`chem`, chờ sẵn `bio`) và lớp dịch vụ `repositories/` (sẵn sàng cắm `backend/` về sau). **Chặng 1 (Hóa 12):** Trang chủ BioChemx, Đánh Boss Theo Phase, Thám Tử Phòng Lab, Tìm Kẻ Mạo Danh, bộ dữ liệu + hình SVG từ đề Bắc Ninh 0304, script `validate:data` & CI/CD GitHub Pages. **Chặng 2 (Hóa 12):** Gắn tiếp 4 trò còn lại (Domino, Phản Xạ, Pin Điện & Điện Phân, Cần Gạt Cân Bằng). **Tương lai:** Cắm tiếp nội dung & trò đặc thù cho Sinh 12 và/hoặc tầng `backend/`. | Chặng 1 chưa mở đủ cả 7 trò Hóa hay môn Sinh ngay ngày đầu, nhưng kiến trúc nền tảng vững chắc, học sinh có web Hóa 12 đẹp chơi ngay sớm nhất và mở rộng Sinh 12 sau này gần như không tốn công sửa nền. | **Đã chọn** (giáo viên chốt) |
| **Phương án B: Dựng trọn bộ tất cả trò chơi trong 1 đợt** | Xây đầy đủ cả 7 trò chơi Hóa trong một lần ra mắt duy nhất. | Khối lượng phát triển và kiểm thử một lượt rất lớn, chậm có bản thực tế để học sinh dùng thử. | Bỏ qua |
| **Phương án C: HTML/CSS/JS thuần không build tool** | Các file tĩnh thuần không qua Vite/React. | Khó tách module đa môn Hóa–Sinh, khó duy trì lớp trừu tượng chờ backend và dễ rối trạng thái với 7+ trò chơi. | Bỏ qua |

---

## 5. Đặc tả chức năng chi tiết

### 5.1. Kiến trúc đa môn BioChemx & Nền tảng hiển thị khoa học

- **Thanh điều hướng chính (Header):**
  - Logo SVG **BioChemx** (biểu tượng kết hợp cấu trúc lục giác/phân tử và nhánh xoắn nhẹ), **Bộ chuyển môn (Subject Switcher)** hiển thị rõ `Hóa 12` (đang hoạt động) và nhãn gọn `Sinh 12 · Sắp mở` (trạng thái khóa/chờ dữ liệu — *đề xuất của nhóm thiết kế để khẳng định bản sắc BioChemx ngay từ đầu mà không tạo trang rỗng*), các mục điều hướng gọn (`Phòng Lab`, `Đánh Boss`, `Luyện Nhanh`) và nút chuyển **Bàn Sứ (Sáng) / Phòng Phổ Tối (Tối)**.
  - Trên mobile gọn thành thanh trên + điều hướng chạm thân thiện (`≥ 44×44px`).
- **Trang chủ — Bàn Lab Trung Tâm (`#/` tự chuyển hoặc mở thẳng `#/chem`):**
  - **Khu nổi bật (Hero hành động):** Thẻ lớn *Đánh Boss Theo Phase* hiển thị ngay danh sách đề của môn đang chọn, nút tiếp tục đề đang làm dở (nếu có checkpoint), và nút vào nhanh chế độ đánh lẻ.
  - **Bảng Tiến Độ Cá Nhân (cạnh bên):** Số Boss đã hạ, tổng câu đúng, điểm cao nhất từng trò, chuỗi ngày luyện tập của môn hiện tại (lưu theo namespace môn trong `ProgressStore`).
  - **Kệ Phòng Thí Nghiệm Nhanh:** Lối vào các trò chơi lí thuyết của môn hiện tại với hình minh họa SVG đại diện dụng cụ riêng của từng trò. *Đề xuất của nhóm thiết kế:* Trong Chặng 1, chỉ hiển thị các trò đã chơi được của Hóa 12 để mọi nút bấm đều chơi thật được 100%; khi hoàn tất Chặng 2 sẽ mở đủ cả 7 trò Hóa.
- **Khung tra cứu nhanh theo môn (Subject Reference Sheet):**
  - Mỗi môn đăng ký 1 bảng tra cứu nhanh mở từ thanh đỉnh của màn *Đánh Boss*:
    - **Hóa 12:** *Bảng Nguyên Tử Khối & Quy ước đề* (`H=1; C=12...`, ký hiệu `s/l/g/aq`).
    - **Sinh 12 (chờ mở rộng):** *Bảng Mã Di Truyền (Codon) / Công thức cơ bản ADN–NST*.
- **Bộ hiển thị khoa học chuẩn (dùng chung cho mọi môn & mọi trò):**
  - Render công thức bằng **KaTeX + `mhchem`** (`\ce{...}` cho phương trình Hóa học, mũi tên điều kiện, điện tích, số oxi hóa; `$...$` cho biểu thức toán/sinh như $K_c$, $\Delta_r H^\circ$, $E^\circ_{\text{pin}}$, công thức Hardy–Weinberg $p^2 + 2pq + q^2 = 1$).
  - **Hỗ trợ bảng số liệu Markdown (`| ... |`)** ngay trong nội dung câu hỏi để hiển thị sắc nét các bảng `K_a`, nhiệt độ sôi, NPK, % nguyên tố (và sau này là bảng kiểu hình/tần số alen Sinh học), có cuộn ngang gọn trên điện thoại.
  - Bắt lỗi cú pháp LaTeX/mhchem an toàn để tuyệt đối không làm sập màn chơi.
  - Mọi hình minh họa (SVG công thức cấu tạo, sơ đồ pin, đồ thị độ tan, ảnh phổ) ở phần đề bài đều có **hộp phóng to toàn màn hình (Image Lightbox)** khi bấm vào.

---

### 5.2. Chặng 1 (Môn Hóa 12) — Các trò chơi cốt lõi

#### Trò 1: Đánh Boss Theo Phase (`#/:subject/boss` & `#/:subject/boss/:examId`) — *Dùng chung cho cả Hóa & Sinh*
- **Quyết định từ giáo viên:**
  - Sử dụng đề 44 câu thang **20 điểm**: Phần I (30 câu × 0,3đ), Phần II (8 câu × 1,0đ), Phần III (6 câu × 0,5đ); thời gian chuẩn 90 phút; hình ảnh đặt ở phần đề bài.
  - Cho phép chơi **nguyên đề** (vượt liên tiếp 3–4 Boss theo chủ đề) HOẶC **đánh lẻ 1 phần của đề** (chọn riêng 1 Boss hoặc lọc theo Phần I / Phần II / Phần III).
  - Mỗi Boss có thanh **HP**, đúng liên tiếp 3 câu bật **Combo ×1.5 sát thương**, kèm **3 thẻ kỹ năng dùng 1 lần/đề**:
    1. **Soi bẫy:** hiện ghi chú chỗ dễ mất điểm oan của câu đang làm (`trapHint`).
    2. **Mở khóa dòng đầu:** hiện bước biến đổi/tư duy đầu tiên (`firstStepHint`).
    3. **Bỏ qua chiến thuật:** đẩy câu hiện tại xuống cuối hàng đợi của Boss hiện tại để làm sau mà không gãy chuỗi Combo.
- **Quy ước chi tiết *(Đề xuất của nhóm thiết kế)*:**
  - **Cấu hình thang điểm linh hoạt:** Mỗi file đề mang trường `scoring` với mặc định chuẩn tỉnh (`part1: 0.3`, `part2: 1.0` theo mốc `0.1 / 0.25 / 0.5 / 1.0`, `part3: 0.5`, tổng 20 điểm), tùy biến riêng được từng đề trong JSON. Khi chơi **đề rút gọn** hoặc **đánh lẻ 1 Boss / 1 Phần**, màn tổng kết hiển thị rõ **điểm đạt / tổng điểm tối đa của phần vừa chơi** (VD: `6,4 / 8,0 điểm`) kèm tỷ lệ `%`, chỉ hiện nhãn "Thang 20" khi làm trọn đề đủ 20 điểm.
  - **Cơ chế sát thương HP Boss:**
    - *Phần I (TN 4 lựa chọn)* & *Phần III (Trả lời ngắn)*: Trả lời đúng gây **10 sát thương gốc** (×1.5 = 15 khi đang có Combo).
    - *Phần II (Đúng/Sai — 4 ý a, b, c, d)*: Gây sát thương tỉ lệ theo số ý đúng (`2,5 / 5 / 7,5 / 10` sát thương); đạt từ 3/4 ý trở lên được giữ/tăng Combo, dưới 3/4 ý bị ngắt Combo.
    - **Tổng HP mỗi Boss** = `số câu của Boss × 10` (nếu đạt Combo ×1.5 có thể tạo "Sát thương vượt mức" nâng hạng S/A/B nhưng vẫn cho làm trọn các câu còn lại của Boss để không bỏ sót bài thi).
  - **Tiện ích thực chiến bám đề HSG thật:**
    - **Nút "Bảng Tra Cứu / Nguyên Tử Khối"** ngay trên thanh đỉnh màn chơi.
    - **Đánh dấu nháp Đúng/Sai (`✓ / ✗`)** trực tiếp trên từng phát biểu `(a)–(e)` trong các câu dạng *"Số phát biểu đúng là..."* (Phần I) và *"Các phát biểu đúng gồm..."* (Phần III) — mô phỏng gạch bút chì trên đề giấy (chỉ là nháp cá nhân).
  - **So khớp Trả lời ngắn (Phần III):** Tự động chuẩn hóa khoảng trắng, không phân biệt chữ hoa/thường:
    - Dạng số (`shortAnswerMode: "numeric"`): **chấp nhận cả `,` và `.`** (VD: `12,5` và `12.5`) cùng dung sai tùy chọn (`numericTolerance`).
    - Dạng liệt kê phát biểu (`shortAnswerMode: "statement_list"`): tự loại bỏ khoảng trắng, dấu phẩy/chấm phẩy (VD: `123`, `1, 2, 3`, `1 2 3` đều khớp `123`).
  - **Tự lưu dở dang (Checkpoint):** Tự động lưu sau mỗi câu đã chốt để không mất tiến độ đề 44 câu.
  - **Phím tắt máy tính:** `1–4` chọn A–D, `Enter` chốt câu / sang câu kế tiếp.
  - **Màn tổng kết sau trận:** Điểm quy đổi theo 3 phần (I / II / III), số Boss đã hạ, thời gian làm, và bộ lọc **"Chỉ xem các câu làm sai / thiếu ý"** kèm lời giải chi tiết.

#### Trò 2: Thám Tử Phòng Lab — "Lọ Hóa Chất Mất Nhãn" (`#/:subject/detective`) — *Tái sử dụng được cho Sinh*
- **Quyết định từ giáo viên:**
  - Khởi đầu **100 điểm vốn** cho mỗi chất bí mật.
  - Các hành động "mua" manh mối:
    - Mua peak **phổ IR** → tốn **10 điểm**.
    - Mua khối lượng mol **M từ phổ MS** → tốn **15 điểm**.
    - Thử **1 thuốc thử tự chọn** (Tollens, Br₂, Cu(OH)₂, NaOH, HCl, quỳ tím, FeCl₃...) → tốn **15 điểm / lần thử**.
    - Gợi ý **số nhóm chức / tính quang hoạt / màu kết tủa** → tốn **20 điểm**.
  - Đoán đúng càng sớm (dư nhiều điểm nhất) càng thắng lớn.
- **Quy ước chi tiết *(Đề xuất của nhóm thiết kế)*:**
  - **Hiển thị trực quan phòng lab:**
    - Mua *Phổ IR* hiển thị bảng số sóng đặc trưng kèm **biểu đồ phổ IR tối giản bằng SVG** (vẽ các mũi hấp thụ tại đúng `cm⁻¹` đã khai báo) và ảnh phổ thật nếu có.
    - Mua *Phổ MS* hiển thị giá trị `M` kèm biểu đồ cột `m/z` SVG (nếu có khai báo thêm mảnh đặc trưng).
    - Mua *Thuốc thử* hiển thị **ống nghiệm SVG đổi màu/kết tủa/sủi bọt/gương bạc** kèm mô tả hiện tượng chuẩn Hóa học.
  - **Cơ chế chốt đáp án:** Chọn đáp án từ danh sách **6–8 chất gợi ý hợp lý** (kèm tùy chọn gõ tên/công thức), tránh chấm sai oan do gõ lệch danh pháp. Đoán sai trừ **15 điểm** (không âm; về 0 điểm thì mở đáp án & bài phân tích con đường thử tối ưu).

#### Trò 3: Tìm Kẻ Mạo Danh — "Bắt Lỗi Lời Giải" (`#/:subject/impostor`) — *Dùng chung cho cả Hóa & Sinh*
- **Quyết định từ giáo viên:**
  - Hiển thị 1 đoạn bài giải viết sẵn có ẩn **1–2 lỗi tinh vi** (quên xét dư/hết, nhầm chiều phản ứng oxi hóa–khử theo E°, nhầm H₂SO₄ loãng/đặc, viết ngược anode/cathode...).
  - Học sinh đóng vai "giám khảo" soi và sửa lỗi trong **60 giây**.
- **Quy ước chi tiết *(Đề xuất của nhóm thiết kế)*:**
  - Lời giải trình bày dạng **tờ bài làm chia thành 4–7 bước bấm chọn được**.
  - Bấm vào bước **có lỗi** → khoanh bút đỏ và mở 3–4 phương án sửa ngắn gọn. Bấm vào bước **đúng** → báo chính xác và trừ **5 giây** (tối đa 3 lần bấm nhầm/hồ sơ).
  - Có nút gạt phụ **"Chế độ ôn thong thả (tắt đồng hồ)"** ở màn chọn gói; mặc định bật đồng hồ **60 giây**.
  - Sau khi hoàn thành (hoặc hết giờ): hiện bảng đối chiếu "Bẫy cài sẵn vs Cách làm chuẩn".

#### Bộ dữ liệu mẫu đi kèm Chặng 1 (chuyển hóa thẳng từ đề thật Bắc Ninh 2025–2026 & mở rộng)
- **Nguồn & kiểm chứng:** Trợ lý AI chuyển hóa trực tiếp các câu tiêu biểu từ 8 trang đề thi HSG tỉnh Bắc Ninh 2025–2026 (Mã đề 0304) giáo viên đã gửi — **tự giải và kiểm chứng Hóa học độc lập 100% (không chép theo vết bút chì trên ảnh)** — đồng thời vẽ lại các hình công thức cấu tạo, sơ đồ pin Galvani `Ag–Cu`, đồ thị độ tan `NaCl/KCl`, cấu tạo `maltose / methyl anthranilate / PBAT / cellulose` thành **hình SVG sạch đẹp** và mở rộng thêm câu hỏi đồng phong cách thực tiễn CTGDPT 2018:
  - **Đánh Boss (`chem`):** *Đề 1 (Bắc Ninh 2025–2026 — Mã 0304, phần trích & mở rộng)* gồm **18–20 câu chuẩn HSG chia 3 Boss** (*Vô Cơ, Ăn Mòn & Pin Điện*; *Hữu Cơ, Polymer & Carbohydrate*; *Thực Tiễn, Độ Tan & Xử Lý Môi Trường*), bao phủ đủ 3 phần I, II, III.
  - **Thám Tử Phòng Lab (`chem`):** 6 chất bí mật đặc trưng Hóa 12 (methyl anthranilate, maltose, glycerol, ethyl acetate, aniline, phức chất đồng/sắt).
  - **Tìm Kẻ Mạo Danh (`chem`):** 6 hồ sơ bài giải gài bẫy rút thẳng từ các lỗi học sinh hay mắc nhất trong đề HSG thật (nhầm cực nguồn khi *bảo vệ cathode*, ngược chiều ion cầu muối pin `Ag–Cu`, nhầm tỉ lệ `NaOH` ester phenol, quên xét dư/hết hiệu suất, nhầm `H₂SO₄` đặc/loãng, nhầm phản ứng oxi hóa–khử).

#### Công cụ kiểm chứng nội bộ (`npm run validate:data`)
- Script kiểm tra tự động mọi file trong `public/data/` cho **mọi môn học** (kiểm tra đủ trường bắt buộc, `questionIds` của từng Boss khớp câu hỏi, file hình trong `images[]` tồn tại thật, `manifest.json` và `subjects.json` đồng bộ) — chạy trước mỗi lần build/đẩy lên GitHub.

---

### 5.3. Chặng 2 (Môn Hóa 12) — Mở rộng 4 trò chơi còn lại

Cả 4 trò dưới đây cắm thẳng vào kiến trúc đa môn của Chặng 1 *(sẽ lập kế hoạch kỹ thuật chi tiết riêng sau khi hoàn tất Chặng 1)*:

- **Trò 4: Domino Chuỗi Phản Ứng — "Escape the Lab" (`#/chem/domino`):** Chuỗi chuyển hóa tuyến tính `A ──[?]──> B ──[?]──> ... ──[?]──> Z`, thẻ tác nhân trộn thẻ bẫy (`NaOH loãng/đặc`, có/không `t°`, `Br₂ khan/dd`...), chọn sai "Nổ bình" (trừ 1 tim & lùi 1 mắt xích + giải thích sản phẩm phụ), kèm chế độ Speedrun bấm giờ.
- **Trò 5: Phản Xạ Chớp Nhoáng — Memory Match (`#/:subject/memory` — dùng chung được cho Sinh):** Lật thẻ 3D CSS 60–90 giây (4×3 hoặc 4×4), ghép cặp màu kết tủa/phức/ngọn lửa (kèm ô màu swatch thật), tên IUPAC, mùi đặc trưng.
- **Trò 6 (Mới): Kỹ Sư Pin Điện & Điện Phân (`#/chem/electrochem`):** Sơ đồ SVG tương tác tích hợp sẵn bảng thế điện cực chuẩn `E°` CTGDPT 2018; 2 chế độ: *Lắp Pin Galvani* (chọn Anode/Cathode, chiều dòng e⁻, chiều ion cầu muối, `E°_pin`) và *Vận Hành Bình Điện Phân* (thứ tự phóng điện kể cả `H₂O` và điện cực tan/trơ + dự đoán sản phẩm & pH).
- **Trò 7 (Mới): Cần Gạt Cân Bằng — "Le Chatelier Rush" (`#/chem/equilibrium`):** 12 lượt tác động × 6 giây/lượt với 3 tim ổn định lò phản ứng; gạt nhanh **Thuận (→) / Nghịch (←) / Không đổi (=)** khi nhận tác động nhiệt độ, áp suất, nồng độ, chất rắn, xúc tác.

---

## 6. Hệ thống Thiết kế Giao diện (UI/UX Design System)

Chủ đề **Bàn Thí Nghiệm Sứ Trắng & Thuốc Thử** (tôn trọng chuẩn WCAG AA ≥ 4.5:1 và kỷ luật chống giao diện đại trà):

### Bảng màu (Tokens — hỗ trợ màu nhấn theo môn)
| Vai trò | Chế độ Sáng (*Bàn Sứ Trắng* — mặc định) | Chế độ Tối (*Phòng Phổ Tối*) | Ghi chú sử dụng |
|---|---|---|---|
| Nền chính (`--bg-canvas`) | `#F5F7FA` | `#0D1520` | Sạch, dịu mắt khi đọc đề 44 câu |
| Bề mặt phiếu/thẻ (`--bg-surface`) | `#FFFFFF` | `#152030` | Viền mảnh `1px`, không bóng xám đục dày |
| Viền cấu trúc (`--border-subtle`) | `#DCE3EE` | `#243447` | Phân tách khu vực bằng cấu trúc |
| Chữ chính (`--text-primary`) | `#0F172A` | `#F1F5F9` | Độ tương phản > 14:1 |
| Chữ phụ (`--text-secondary`) | `#475569` | `#94A3B8` | Nhãn phụ, chú thích nguồn |
| Màu môn **Hóa học** — Quỳ xanh / Cu²⁺ (`--subject-chem`) | `#0B5ED7` | `#38BDF8` | Nút hành động chính khi ở môn Hóa |
| Màu môn **Sinh học** (dự phòng) — Diệp lục (`--subject-bio`) | `#15803D` | `#4ADE80` | Tự động kích hoạt khi chuyển sang môn Sinh |
| Xác nhận — Bromothymol (`--accent-success`) | `#0F766E` | `#2DD4BF` | Đáp án đúng, phản ứng khớp |
| Điểm nhấn — Cromat / Na⁺ (`--accent-amber`) | `#D97706` | `#FBBF24` | Điểm vốn, Combo ×1.5, thẻ kỹ năng |
| Cảnh báo — Chỉ thị Đỏ (`--accent-danger`) | `#DC2626` | `#F87171` | Bắt lỗi Kẻ Mạo Danh, Nổ bình, sát thương Boss |

*(Tuyệt đối không dùng sắc tím/lavender trong bảng màu hệ thống.)*

### Typography & Tương tác
- **Chữ chính & Tiêu đề:** `Be Vietnam Pro` (weights 400, 500, 600, 700, 800) — tối ưu dấu thanh tiếng Việt, chiều rộng dòng đề dễ đọc (`≤ 72–78 ký tự/dòng`, cỡ nền `16px`, `line-height: 1.6`).
- **Số liệu phòng lab:** `JetBrains Mono` (`tabular-nums`) cho đồng hồ, HP, điểm, `cm⁻¹`, `m/z`, `E°`.
- **Công thức khoa học:** `KaTeX` + `mhchem`.
- **Icon & Tiếp cận:** 100% SVG sắc nét (không dùng emoji làm icon UI); vùng chạm `≥ 44×44px`, khoảng cách `≥ 8px`, không tràn ngang `320px–390px`; chuyển động ngắn có ý nghĩa (`180–260ms`), tôn trọng `prefers-reduced-motion`; hỗ trợ bàn phím đầy đủ.

---

## 7. Kiến trúc Thư mục, Dữ liệu & Điểm nối Backend tương lai

### Cấu trúc repo toàn dự án (chuẩn bị sẵn cho đa môn & `backend/`)
```text
biochemx/
├── docs/superpowers/specs/        # Tài liệu thiết kế & kế hoạch
├── scripts/
│   └── validate-data.mjs          # Kiểm lỗi toàn bộ dữ liệu Hóa/Sinh trước khi build
├── public/data/
│   ├── subjects.json              # Danh mục môn (chem: active, bio: coming_soon)
│   ├── chem/                      # Toàn bộ dữ liệu Môn Hóa 12
│   │   ├── manifest.json
│   │   ├── images/                # SVG công thức, sơ đồ pin, đồ thị độ tan...
│   │   ├── boss-exams/            # Đề 44 câu / phần đề Đánh Boss
│   │   ├── detective/             # Hồ sơ Thám Tử Phòng Lab
│   │   ├── impostor/              # Hồ sơ Tìm Kẻ Mạo Danh
│   │   ├── domino/                # (Chặng 2)
│   │   ├── memory/                # (Chặng 2)
│   │   ├── electrochem/           # (Chặng 2)
│   │   └── equilibrium/           # (Chặng 2)
│   └── bio/                       # Thư mục chờ sẵn đối xứng cho Môn Sinh 12
│       ├── manifest.json          # Cấu trúc khung hợp lệ (trống ban đầu)
│       ├── images/
│       └── boss-exams/
├── src/
│   ├── app/                       # Router (#/:subject/...), Layout, Theme & Subject Context
│   ├── subjects/                  # Cấu hình từng môn (chem.ts, bio.ts): màu, bảng tra cứu, danh sách game
│   ├── services/                  # Lớp trừu tượng dữ liệu — điểm nối duy nhất để nâng cấp Backend
│   │   ├── types.ts               # Interface ContentRepository & ProgressStore
│   │   ├── staticContentRepo.ts   # Adapter hiện tại: đọc JSON tĩnh từ public/data/<subject>/
│   │   ├── localProgressStore.ts  # Adapter hiện tại: lưu localStorage (biochemx:v1:<subject>:...)
│   │   └── index.ts               # Export instance hiện hành (sau chỉ đổi 1 dòng sang ApiRepo)
│   ├── domain/                    # Lược đồ TypeScript & logic chấm điểm thuần (testable 100%)
│   │   ├── schemas/               # BossExam, DetectivePack, ImpostorPack, SubjectConfig...
│   │   └── scoring/               # Tính điểm 3 phần thang 20, HP/Combo, chuẩn hóa Phần III
│   ├── components/                # UI dùng chung: ChemText (KaTeX+Markdown table), Lightbox, ReferenceModal
│   └── games/                     # Các trò chơi tách module rõ ràng
│       ├── shared/                # Game dùng chung đa môn: boss/, detective/, impostor/, (Chặng 2: memory/)
│       ├── chem/                  # (Chặng 2) Game đặc thù Hóa: domino/, electrochem/, equilibrium/
│       └── bio/                   # (Tương lai) Game đặc thù Sinh: pedigree/, genetics/...
├── backend/                       # (Chưa tạo mã nguồn ở Chặng 1–2; quy ước vị trí sẵn nếu sau này gắn API/DB)
└── .github/workflows/deploy.yml   # Tự động validate, build & deploy lên GitHub Pages
```

### Quy ước lược đồ JSON cốt lõi (`schemaVersion: 1`)
- Mọi file gói dữ liệu đều có `"schemaVersion": 1`, `"subject": "chem" | "bio"`, `"id"`, `"title"`, `"topicTags"`, `"updatedAt"`.
- **Đề Đánh Boss (`public/data/<subject>/boss-exams/*.json`):** Gồm `durationMinutes` (mặc định `90`), `examMeta` (`referenceTitle`, `constants`, `notes[]`), `scoring` (`part1: 0.3`, `part2: 1.0`, `part2Curve: [0.1, 0.25, 0.5, 1.0]`, `part3: 0.5`), danh sách `bosses[]` và `questions[]` thuộc 3 loại:
  - `type: "mcq"` (Phần I): `prompt` (KaTeX + bảng Markdown), `images?` (mảng đường dẫn ảnh/SVG đề bài), `subStatements?` (phát biểu `(a)–(e)` cho tích nháp `✓/✗`), `options[4]`, `correctIndex`, `trapHint?`, `firstStepHint?`, `explanation`.
  - `type: "true_false"` (Phần II): `prompt`, `images?`, `statements[4]` (`{ label: "a"|"b"|"c"|"d", text, isTrue }`), `trapHint?`, `firstStepHint?`, `explanation`.
  - `type: "short_answer"` (Phần III): `prompt`, `images?`, `subStatements?`, `shortAnswerMode: "numeric" | "statement_list"`, `acceptedAnswers: string[]`, `numericTolerance?`, `unit?`, `trapHint?`, `firstStepHint?`, `explanation`.
- **Gói Thám Tử (`detective/*.json`):** Danh sách đối tượng bí mật gồm `id`, `name`, `formula`, `irPeaks` (`{ wavenumber, bond, intensity }[]`, `image?`), `msData` (`{ molarMass, fragments? }`), `reagents` (map thuốc thử → `{ phenomenon, visualEffect, colorHex? }`), `extraHint`, `candidateChoices`, `optimalPathNote`.
- **Gói Kẻ Mạo Danh (`impostor/*.json`):** Danh sách hồ sơ gồm `title`, `problemPrompt`, `timeLimitSec` (mặc định 60), `steps[]` (`id`, `text`, `isImpostor`, `fixOptions?`, `correctFixIndex?`, `errorReason?`).

### Quy trình nạp đề mới & xuất bản lên GitHub
1. Giáo viên (hoặc bạn làm lí thuyết) gửi **ảnh chụp đề thi / tài liệu lí thuyết** trực tiếp cho trợ lý AI.
2. Trợ lý AI bóc tách nội dung, tự giải kiểm chứng lại đáp án, vẽ lại hình công thức/đồ thị/sơ đồ thành **SVG sắc nét** (lưu trong `public/data/<subject>/images/`), ghi vào đúng file `.json` và cập nhật `manifest.json`.
3. Chạy kiểm tra tự động (`npm run validate:data && npm run build`) để đảm bảo không lỗi cú pháp, không thiếu ảnh.
4. Khi giáo viên kiểm tra xong và yêu cầu xuất bản, đẩy bản cập nhật lên repo GitHub private → **GitHub Actions** tự build và đăng lên GitHub Pages trong ~30–60 giây.

---

## 8. Những phần để ngỏ cho người xây dựng (Left to the Builder)

Người lập trình thực thi có toàn quyền quyết định các chi tiết kỹ thuật bên trong mà không làm thay đổi kiến trúc đa môn và trải nghiệm trên:
- Chi tiết cấu trúc component con bên trong mỗi thư mục trò chơi (`src/games/...`) và cách quản lý state cục bộ (React hooks / `useReducer` / Context).
- Phiên bản cụ thể của Tailwind CSS (v3 hoặc v4), Lucide icons, và cấu hình Vite + Vitest.
- Thiết kế chi tiết các bộ kiểm thử đơn vị (unit tests) cho tầng `domain/scoring/`, `services/`, và script `validate-data.mjs`.
- Các bản vẽ SVG chi tiết (logo BioChemx, ống nghiệm, biểu đồ IR/MS mini, hình cấu tạo hóa học từ đề Bắc Ninh 0304, sơ đồ pin `Ag–Cu`, đồ thị độ tan `NaCl/KCl`) tuân thủ đúng bảng màu và kỷ luật tối giản ở Mục 6.
