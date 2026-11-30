// CLB TOÁN M32 - CẤU HÌNH APP ÔN LUYỆN IKMC Benjamin (Lớp 5 – 6)
// SHEET_URL: dán link Web App của Google Apps Script (file _google_sheet/Code.gs) để nhận danh sách học sinh đăng ký và điểm thi.
//            Để trống thì app vẫn chạy bình thường, chỉ không gửi dữ liệu về Sheet.
// HOTLINE:   số Zalo hiện ở phiếu kết quả để phụ huynh nhắn tư vấn. Để trống sẽ ẩn nút Zalo.

window.IKMC_APP_CONFIG = {
  GRADE_ID: "ikmc56",
  LEVEL_NAME: "Benjamin",
  GRADES: "Lớp 5 – 6",
  SHEET_URL: "",
  HOTLINE: "0389444171"
};

// Bí kíp IKMC (tab "Bí kíp IKMC")
window.IKMC_TIPS = [
  {
    category: "Luật thi",
    title: "Cách tính điểm Kangaroo",
    summary: "Mỗi bạn được tặng sẵn số điểm bằng số câu hỏi để không bao giờ bị âm điểm. Câu càng về sau càng nhiều điểm.",
    formula: "Điểm = Số câu + Σ(điểm câu đúng) − Σ(¼ điểm câu sai)",
    example: "Đề 24 câu: câu 1 – 8 được 3 điểm, câu 9 – 16 được 4 điểm, câu 17 – 24 được 5 điểm. Tối đa 24 + 96 = 120 điểm."
  },
  {
    category: "Chiến thuật",
    title: "Không chắc thì bỏ trống",
    summary: "Câu sai bị trừ ¼ số điểm của câu, còn bỏ trống thì không mất gì. Chỉ đoán khi đã loại được ít nhất 2 phương án.",
    formula: "Loại được 2 phương án → đoán có lợi. Không loại được → bỏ trống.",
    example: "Câu 5 điểm: đoán bừa trong 5 phương án, trung bình được 1 − 4 × 1,25 / 5 = 0 điểm. Loại được 2 phương án thì trung bình được (5 − 2 × 1,25) / 3 ≈ 0,8 điểm."
  },
  {
    category: "Chiến thuật",
    title: "Chia thời gian 75 phút",
    summary: "Làm nhanh nhóm câu 3 điểm, dành nhiều thời gian cho nhóm câu 5 điểm. Câu nào nghĩ quá 3 phút thì đánh dấu để quay lại.",
    formula: "≈ 15 phút câu dễ · 25 phút câu vừa · 30 phút câu khó · 5 phút soát lại",
    example: "Bấm nút \"Xem lại sau\" trong phần Thi thử để đánh dấu câu, rồi bấm vào ô số câu để quay lại."
  },
  {
    category: "Mẹo làm bài",
    title: "Thử ngược từ đáp án",
    summary: "IKMC luôn cho 5 phương án. Với bài tìm số, thay lần lượt từng đáp án vào đề thường nhanh hơn giải xuôi.",
    formula: "Thay đáp án vào đề → kiểm tra điều kiện → loại dần",
    example: "\"Tổng 2 số là 20, số lớn hơn số bé 4\": thử 12 và 8 thì thỏa mãn ngay, không cần lập sơ đồ."
  },
  {
    category: "Số học",
    title: "Bài toán tổng – hiệu",
    summary: "Biết tổng và hiệu của hai số thì tìm được ngay từng số.",
    formula: "Số lớn = (Tổng + Hiệu) : 2 · Số bé = (Tổng − Hiệu) : 2",
    example: "Hai bạn có 30 viên bi, An hơn Bình 6 viên. An có (30 + 6) : 2 = 18 viên, Bình có 12 viên."
  },
  {
    category: "Logic",
    title: "Nói thật – nói dối",
    summary: "Giả sử một bạn nói thật rồi suy ra hết các câu còn lại. Nếu gặp mâu thuẫn thì giả sử đó sai.",
    formula: "Giả sử → suy luận → mâu thuẫn? → đổi giả sử",
    example: "A nói \"B nói dối\", B nói \"A và C cùng nói dối\". Giả sử B nói thật thì A nói dối, nghĩa là B nói thật: khớp. Kiểm tra tiếp với C."
  },
  {
    category: "Hình học",
    title: "Đếm hình không sót",
    summary: "Đếm theo kích thước từ nhỏ đến lớn, hoặc đếm theo từng đỉnh/cạnh xuất phát. Ghi số ra nháp từng nhóm.",
    formula: "Đoạn thẳng trên n điểm: n × (n − 1) : 2",
    example: "Có 5 điểm trên một đường thẳng thì có 5 × 4 : 2 = 10 đoạn thẳng. Đếm tam giác có chung đỉnh cũng dùng cách này."
  },
  {
    category: "Không gian",
    title: "Xúc xắc và hình lập phương",
    summary: "Trên xúc xắc chuẩn, hai mặt đối diện có tổng là 7. Khi trải phẳng, hai mặt đối diện không bao giờ chạm nhau.",
    formula: "1 ↔ 6 · 2 ↔ 5 · 3 ↔ 4",
    example: "Nhìn thấy mặt 2 ở trên thì mặt dưới là 5. Ba mặt nhìn thấy cùng lúc ở một góc không bao giờ có hai mặt đối diện nhau."
  },
  {
    category: "Không gian",
    title: "Gấp giấy và đục lỗ",
    summary: "Mở dần từng nếp gấp theo thứ tự ngược lại. Mỗi lần mở, các lỗ đối xứng qua đường gấp.",
    formula: "Gấp k lần rồi đục 1 lỗ → mở ra được 2ᵏ lỗ",
    example: "Gấp đôi 2 lần rồi đục 1 lỗ, mở ra có 4 lỗ đối xứng qua 2 đường gấp."
  },
  {
    category: "Quy luật",
    title: "Tìm quy luật dãy",
    summary: "Xét hiệu hai số liên tiếp, rồi hiệu của các hiệu. Với hình, xét từng đặc điểm riêng: màu, số cạnh, vị trí, chiều quay.",
    formula: "Dãy lặp chu kỳ k → vị trí n giống vị trí (n chia k dư)",
    example: "Dãy hình lặp 3 kiểu ★ ● ▲. Hình thứ 20: 20 : 3 dư 2, nên là ●."
  },
  {
    category: "Đếm & tổ hợp",
    title: "Quy tắc nhân khi đếm",
    summary: "Một việc làm qua nhiều bước, mỗi bước có một số cách chọn, thì nhân số cách của các bước.",
    formula: "Số cách = a × b × c …",
    example: "3 áo và 4 quần thì có 3 × 4 = 12 cách phối đồ. Xếp 3 bạn thành hàng có 3 × 2 × 1 = 6 cách."
  },
  {
    category: "Thời gian",
    title: "Tính tuổi và ngày tháng",
    summary: "Hiệu số tuổi của hai người không đổi theo thời gian. Mỗi năm, mọi người cùng thêm 1 tuổi.",
    formula: "Sau n năm: tổng tuổi của k người tăng k × n",
    example: "Năm nay mẹ 32 tuổi, con 8 tuổi. Mẹ gấp 3 lần tuổi con khi con (32 − 8) : (3 − 1) = 12 tuổi, tức là sau 4 năm."
  }
];
