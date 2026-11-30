// Kho luyện theo chuyên đề IKMC Ecolier: gom 192 câu của 8 đề theo 5 dạng bài.
// Câu hỏi lấy trực tiếp từ data_mock_exams.js (không chép lại) để sổ tay câu sai dùng chung mã câu.
const IKMC_TOPICAL_PRACTICE = {
 "title": "Kho Luyện Thi Theo Chuyên Đề IKMC Ecolier (Lớp 3 – 4)",
 "totalQuestions": 192,
 "categories": [
  {
   "id": "logic",
   "name": "Suy luận logic",
   "nameEn": "Logical Reasoning",
   "icon": "fa-brain",
   "color": "blue",
   "total": 52
  },
  {
   "id": "so",
   "name": "Số học & tính toán",
   "nameEn": "Arithmetic",
   "icon": "fa-calculator",
   "color": "emerald",
   "total": 56
  },
  {
   "id": "hinh",
   "name": "Hình học & không gian",
   "nameEn": "Geometry & Spatial",
   "icon": "fa-shapes",
   "color": "amber",
   "total": 49
  },
  {
   "id": "dem",
   "name": "Đếm & tổ hợp",
   "nameEn": "Counting & Combinatorics",
   "icon": "fa-cubes-stacked",
   "color": "rose",
   "total": 19
  },
  {
   "id": "quyluat",
   "name": "Quy luật & dãy số",
   "nameEn": "Patterns & Sequences",
   "icon": "fa-shuffle",
   "color": "purple",
   "total": 16
  }
 ]
};
(function(){var n={};IKMC_TOPICAL_PRACTICE.allQuestions=[];var order=IKMC_TOPICAL_PRACTICE.categories.map(function(c){return c.id;});
order.forEach(function(cid){IKMC_MOCK_EXAMS.forEach(function(ex){ex.questions.forEach(function(q){if(q.categoryId===cid&&!q.skip){n[cid]=(n[cid]||0)+1;q.topicIndex=n[cid];IKMC_TOPICAL_PRACTICE.allQuestions.push(q);}});});});})();
