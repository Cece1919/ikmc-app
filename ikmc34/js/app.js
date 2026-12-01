// CLB TOÁN M32 - IKMC Practice App Engine (dựng theo khung app TIMO 6)
// Phiên bản 1.0: Luyện chuyên đề, Thi thử 75 phút, Sổ tay câu sai, Nhật ký, Bí kíp IKMC
// Khác TIMO: câu hỏi trắc nghiệm 5 phương án A – E, chấm điểm theo luật IKMC (3/4/5 điểm, câu sai trừ 1/4).

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

// Linh vật Kangaroo vẽ tay (CLB Toán M32) – chỉ để trang trí
const KANGAROO_SVG = (cls = 'w-12 h-12') => `<svg class="${cls}" viewBox="0 -2 120 114" aria-hidden="true"><g fill="none" stroke="#0A4F48" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"> <path d="M42 76 C 26 84, 12 94, 3 107 C 16 101, 32 95, 48 90 Z" fill="#F7943F"/> <path d="M40 86 C 30 70, 36 46, 56 40 C 70 36, 80 44, 82 58 C 84 72, 76 86, 62 90 C 54 92, 46 91, 40 86 Z" fill="#F7943F"/> <path d="M62 52 C 72 56, 74 72, 66 84 C 62 88, 56 86, 56 80 C 56 70, 56 60, 62 52 Z" fill="#FFE0BF" stroke-width="2"/> <path d="M46 86 C 48 96, 56 100, 74 102 C 80 103, 82 98, 76 96 L 60 94" fill="#F7943F"/> <path d="M76 62 C 82 64, 86 66, 88 70" /> <path d="M60 42 C 58 30, 64 20, 74 18 C 82 16, 92 20, 98 24 C 102 27, 101 32, 96 33 C 90 34, 84 36, 80 42 C 74 48, 64 48, 60 42 Z" fill="#F7943F"/> <path d="M68 20 C 64 10, 66 2, 70 1 C 74 3, 75 12, 73 18" fill="#F7943F"/> <path d="M76 18 C 76 8, 80 2, 84 3 C 86 7, 84 14, 80 19" fill="#F7943F"/> <path d="M70 6 C 71 10, 71 13, 70.5 16" stroke="#E06A1B" stroke-width="2"/> <circle cx="84" cy="25" r="2.2" fill="#0A4F48" stroke="none"/> <circle cx="99" cy="27" r="2" fill="#0A4F48" stroke="none"/> <path d="M88 31 C 91 33, 94 33, 96 31" stroke-width="2"/> <circle cx="79" cy="31" r="2.6" fill="#FF9AA8" stroke="none" opacity=".8"/> </g></svg>`;

// Màu riêng cho từng dạng bài (giao diện)
const CAT_STYLE = {
  logic:   { c: '#7C3AED', bg: '#F3E8FF', bd: '#DDD6FE' },
  so:      { c: '#D95F12', bg: '#FFF1E6', bd: '#FFD1A8' },
  hinh:    { c: '#0F7A6E', bg: '#E6FAF6', bd: '#A8EADD' },
  dem:     { c: '#B45309', bg: '#FEF9C3', bd: '#FDE68A' },
  quyluat: { c: '#DB2777', bg: '#FCE7F3', bd: '#FBCFE8' }
};
const catStyle = (id) => CAT_STYLE[id] || CAT_STYLE.hinh;
const catVars = (id) => { const st = catStyle(id); return `--cat:${st.c};--cat-bg:${st.bg};--cat-bd:${st.bd};`; };
const tierOf = (pts) => pts >= 5 ? 'tier-5' : pts >= 4 ? 'tier-4' : 'tier-3';

// Hình vẽ tay trang trí (bút chì, sách, ngôi sao) – chỉ để trang trí
const DOODLES = `<svg class="doodle doodle-pencil" viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="#0A4F48" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14 50 L44 14 L52 21 L22 57 Z" fill="#FDE68A"/><path d="M44 14 L48 9 C50 7 53 7 55 9 L57 11 C59 13 59 16 57 18 L52 21" fill="#FB7185"/><path d="M14 50 L11 60 L22 57" fill="#FFE0BF"/><path d="M12 56.5 L11 60 L14.5 59" fill="#0A4F48"/><path d="M40 19 L48 26"/></g></svg><svg class="doodle doodle-book" viewBox="0 0 72 56" aria-hidden="true"><g fill="none" stroke="#0A4F48" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M36 12 C 28 6, 14 5, 5 8 L 5 48 C 14 45, 28 46, 36 52 Z" fill="#A8EADD"/><path d="M36 12 C 44 6, 58 5, 67 8 L 67 48 C 58 45, 44 46, 36 52 Z" fill="#FFD1A8"/><path d="M12 18 C 18 16, 24 16, 29 18 M12 26 C 18 24, 24 24, 29 26 M43 18 C 48 16, 54 16, 60 18 M43 26 C 48 24, 54 24, 60 26"/></g></svg><svg class="doodle doodle-star" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4 L24.5 15 L36 16 L27 23.5 L30 35 L20 28.5 L10 35 L13 23.5 L4 16 L15.5 15 Z" fill="#FDE047" stroke="#B45309" stroke-width="2" stroke-linejoin="round"/></svg><svg class="doodle doodle-plus" viewBox="0 0 30 30" aria-hidden="true"><path d="M15 4 V26 M4 15 H26" stroke="#7C3AED" stroke-width="3.5" stroke-linecap="round"/></svg>`;

class IkmcApp {
  constructor() {
    this.cfg = window.IKMC_APP_CONFIG || {};
    this.mockExams = (typeof IKMC_MOCK_EXAMS !== 'undefined' && Array.isArray(IKMC_MOCK_EXAMS)) ? IKMC_MOCK_EXAMS : [];
    this.currentExamIndex = 0;
    this.data = this.mockExams[0];
    this.topicsData = (typeof IKMC_TOPICAL_PRACTICE !== 'undefined') ? IKMC_TOPICAL_PRACTICE : null;
    this.storage = window.m32Storage;
    this.currentMode = 'exam'; // 'practice' | 'exam' | 'mistakes' | 'journal' | 'formulas'
    this.currentLang = 'vi';       // 'bilingual' | 'vi' | 'en'
    this.currentCategory = 'all';
    this.currentSource = 'all';    // lọc theo đề trong phần luyện chuyên đề
    this.soundEnabled = true;

    this.examState = {
      active: false, currentQuestionIndex: 0, answers: {}, flags: {},
      startTime: null, timeRemaining: 75 * 60, timerInterval: null, submitted: false, results: null
    };
    this.practiceAnswers = {}; // { [qId]: { answer: 'A', isCorrect: bool, checked: true } }
    this.audioCtx = null;
    this.isDrawing = false;
    this.scratchpadColor = '#0a4f48';
    this.scratchpadSize = 3;
    this.isEraser = false;
    this.init();
  }

  init() {
    this.updateUserHeader();
    this.renderHeaderStats();
    this.setupEventListeners();
    this.renderCurrentView();
    this.setupScratchpad();
    this.requireAccount();
    this.initAudio();
  }

  initAudio() {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) this.audioCtx = new AudioContext();
    } catch (e) { console.warn('AudioContext not supported', e); }
  }

  findQuestionById(qId) {
    const numId = Number(qId);
    for (const ex of this.mockExams) {
      const q = ex.questions.find(item => item.id === numId);
      if (q) return q;
    }
    return null;
  }

  examOf(q) { return this.mockExams[q.examIndex]; }

  selectExam(index) {
    if (this.mockExams[index]) {
      this.currentExamIndex = index;
      this.data = this.mockExams[index];
      this.renderCurrentView();
    }
  }

  backToExamList() {
    this.examState.active = false;
    this.examState.submitted = false;
    this.renderCurrentView();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  playSound(type) {
    if (!this.soundEnabled || !this.audioCtx) return;
    if (this.audioCtx.state === 'suspended') this.audioCtx.resume();
    const now = this.audioCtx.currentTime;
    const tone = (f, t, dur, wave = 'triangle', vol = 0.2) => {
      const o = this.audioCtx.createOscillator(); const g = this.audioCtx.createGain();
      o.type = wave; o.frequency.setValueAtTime(f, now + t);
      g.gain.setValueAtTime(vol, now + t); g.gain.exponentialRampToValueAtTime(0.001, now + t + dur);
      o.connect(g); g.connect(this.audioCtx.destination); o.start(now + t); o.stop(now + t + dur + 0.05);
    };
    if (type === 'correct') [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.08, 0.25));
    else if (type === 'incorrect') {
      const o = this.audioCtx.createOscillator(); const g = this.audioCtx.createGain();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(180, now); o.frequency.exponentialRampToValueAtTime(110, now + 0.25);
      g.gain.setValueAtTime(0.18, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      o.connect(g); g.connect(this.audioCtx.destination); o.start(now); o.stop(now + 0.3);
    } else if (type === 'fanfare') [[523.25, 0], [659.25, 0.12], [783.99, 0.24], [1046.5, 0.38], [1046.5, 0.55], [1046.5, 0.7]].forEach(([f, t]) => tone(f, t, 0.3, 'triangle', 0.25));
  }

  // ==========================================
  // QUẢN LÝ TÀI KHOẢN & MODAL ĐĂNG NHẬP (giống TIMO 6)
  // ==========================================
  updateUserHeader() {
    const user = this.storage.getCurrentUser();
    const nameEl = document.getElementById('user-display-name');
    const loginBtn = document.getElementById('btn-header-login');
    const logoutBtn = document.getElementById('btn-header-logout');
    const bar = document.getElementById('modal-logout-bar');
    const modalName = document.getElementById('modal-student-name');
    const isReal = !this.isGuest();
    if (isReal) {
      const n = user.fullName || user.username;
      const x = document.getElementById('auth-close-btn'); if (x) x.classList.remove('hidden');
      const note = document.getElementById('auth-gate-note'); if (note) note.classList.add('hidden');
      if (nameEl) nameEl.textContent = n;
      if (loginBtn) loginBtn.classList.add('hidden');
      if (logoutBtn) logoutBtn.classList.remove('hidden');
      if (bar) bar.classList.remove('hidden');
      if (modalName) modalName.textContent = n;
    } else {
      if (nameEl) nameEl.textContent = 'Chưa đăng nhập';
      if (loginBtn) loginBtn.classList.remove('hidden');
      if (logoutBtn) logoutBtn.classList.add('hidden');
      if (bar) bar.classList.add('hidden');
    }
  }

  isGuest() {
    const user = this.storage.getCurrentUser();
    return !user || user.username === 'hocthu';
  }

  // Bắt buộc có tài khoản: chưa đăng nhập thì hiện bảng Đăng nhập / Đăng ký, không đóng được
  requireAccount() {
    if (this.isGuest()) this.openAuthModal('register');
  }

  openAuthModal(defaultTab = 'login') {
    const gate = this.isGuest();
    const x = document.getElementById('auth-close-btn');
    if (x) x.classList.toggle('hidden', gate);
    const note = document.getElementById('auth-gate-note');
    if (note) note.classList.toggle('hidden', !gate);
    const modal = document.getElementById('auth-modal');
    if (modal) modal.classList.remove('hidden');
    this.setAuthTab(defaultTab);
    if (!this.pendingGoogle) this.showGoogleStep('start');
    this.updateUserHeader();
  }

  closeAuthModal() {
    if (this.isGuest()) return; // chưa có tài khoản thì chưa vào học được
    const modal = document.getElementById('auth-modal');
    if (modal) modal.classList.add('hidden');
  }

  setAuthTab(tab) {
    const lf = document.getElementById('form-login'), rf = document.getElementById('form-register');
    const lb = document.getElementById('tab-login-btn'), rb = document.getElementById('tab-register-btn');
    const on = 'pb-2 border-b-2 border-navy-900 text-navy-900 flex-1 text-center';
    const off = 'pb-2 border-b-2 border-transparent text-slate-400 flex-1 text-center';
    if (tab === 'login') { lf.classList.remove('hidden'); rf.classList.add('hidden'); lb.className = on; rb.className = off; }
    else { lf.classList.add('hidden'); rf.classList.remove('hidden'); lb.className = off; rb.className = on; }
  }

  refreshAll() { this.updateUserHeader(); this.renderHeaderStats(); this.renderCurrentView(); }

  handleLoginForm(e) {
    e.preventDefault();
    const uname = document.getElementById('login-username').value;
    if (uname.trim().toLowerCase() === 'hocthu') { alert('Bạn hãy đăng ký tài khoản riêng (miễn phí) để lưu bài làm nhé!'); this.setAuthTab('register'); return; }
    const res = this.storage.login(uname, document.getElementById('login-password').value);
    if (res.success) {
      this.closeAuthModal(); this.refreshAll(); this.playSound('correct');
      alert(`Xin chào ${res.user.fullName}! Dữ liệu bài học của bạn đã được tải.`);
    } else alert(res.message);
  }

  handleRegisterForm(e) {
    e.preventDefault();
    const fullName = document.getElementById('reg-fullname').value;
    const username = document.getElementById('reg-username').value;
    const pass = document.getElementById('reg-password').value;
    const passConfirm = document.getElementById('reg-password-confirm').value;
    const phoneRaw = (document.getElementById('reg-phone') || {}).value || '';
    const phone = phoneRaw.replace(/[^\d+]/g, '').replace(/^\+84/, '0').replace(/^84(?=\d{9}$)/, '0');
    if (pass !== passConfirm) {
      alert('Mật khẩu nhập lại không khớp! Vui lòng kiểm tra lại để ghi nhớ chính xác.');
      document.getElementById('reg-password-confirm').focus();
      return;
    }
    if (phone && !/^0\d{9}$/.test(phone)) {
      alert('Số Zalo phụ huynh cần đủ 10 chữ số, bắt đầu bằng số 0.');
      document.getElementById('reg-phone').focus();
      return;
    }
    const res = this.storage.register(username, fullName, pass, true, phone);
    if (res.success) {
      this.sendLead({ action: 'register', username: res.user.username, name: res.user.fullName, phone });
      this.closeAuthModal(); this.refreshAll(); this.playSound('correct');
      alert(`Chúc mừng ${res.user.fullName}! Tài khoản học viên của bạn đã sẵn sàng.`);
    } else alert(res.message);
  }

  // ==========================================
  // ĐĂNG NHẬP BẰNG GOOGLE
  // ==========================================
  isInAppBrowser() {
    const ua = navigator.userAgent || '';
    return /FBAN|FBAV|FB_IAB|FBIOS|Instagram|Zalo|Line\/|MicroMessenger|; wv\)/i.test(ua);
  }

  showGoogleStep(step) {
    // step: 'start' (nút Google) | 'profile' (điền tên bé sau khi chọn Gmail)
    const start = document.getElementById('google-start'), prof = document.getElementById('form-google-profile');
    const classic = document.getElementById('auth-classic');
    if (start) start.classList.toggle('hidden', step !== 'start');
    if (prof) prof.classList.toggle('hidden', step !== 'profile');
    if (classic) classic.classList.toggle('hidden', step !== 'start');
    const warn = document.getElementById('inapp-warning');
    if (warn) warn.classList.toggle('hidden', !(step === 'start' && this.isInAppBrowser()));
  }

  copyAppLink() {
    const url = location.href.split('#')[0];
    const done = () => alert('Đã sao chép đường link. Bạn mở Chrome hoặc Safari rồi dán link vào thanh địa chỉ nhé!');
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done).catch(() => prompt('Sao chép đường link này:', url));
    else prompt('Sao chép đường link này:', url);
  }

  async handleGoogleLogin() {
    const btn = document.getElementById('btn-google-login');
    const label = btn ? btn.innerHTML : '';
    if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang mở Google…'; }
    try {
      const res = await this.storage.signInWithGoogle();
      if (res.status === 'ok') {
        this.closeAuthModal(); this.refreshAll(); this.playSound('correct');
        alert(`Xin chào ${res.user.fullName}! Dữ liệu bài học của bạn đã được tải.`);
      } else {
        this.pendingGoogle = res.google;
        const em = document.getElementById('gp-email'); if (em) em.textContent = res.google.email;
        const nm = document.getElementById('gp-fullname'); if (nm) { nm.value = ''; setTimeout(() => nm.focus(), 50); }
        this.showGoogleStep('profile');
      }
    } catch (err) {
      const code = (err && err.code) || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') { /* phụ huynh tự đóng */ }
      else if (code === 'auth/popup-blocked') alert('Trình duyệt đang chặn cửa sổ đăng nhập Google. Bạn cho phép cửa sổ bật lên rồi bấm lại nhé.');
      else if (code === 'auth/unauthorized-domain' || code === 'auth/operation-not-allowed' || code === 'auth/configuration-not-found') alert('Đăng nhập Google đang được CLB cài đặt. Bạn tạm dùng "Đăng ký bằng mã học sinh" ở bên dưới nhé.');
      else if (code === 'auth/network-request-failed' || code === 'm32/no-auth') alert('Chưa kết nối được Google. Bạn kiểm tra mạng rồi thử lại, hoặc dùng "Đăng ký bằng mã học sinh" ở bên dưới nhé.');
      else if (this.isInAppBrowser()) alert('Google không cho đăng nhập trong Zalo/Facebook. Bạn bấm ⋯ ở góc màn hình, chọn "Mở bằng trình duyệt" rồi đăng nhập lại nhé.');
      else alert('Chưa đăng nhập Google được (' + (code || 'lỗi không rõ') + '). Bạn thử lại hoặc dùng "Đăng ký bằng mã học sinh" ở bên dưới nhé.');
      console.warn('Google sign-in', err);
    } finally {
      if (btn) { btn.disabled = false; btn.innerHTML = label; }
    }
  }

  handleGoogleProfileForm(e) {
    e.preventDefault();
    if (!this.pendingGoogle) { this.showGoogleStep('start'); return; }
    const fullName = document.getElementById('gp-fullname').value;
    const phoneRaw = (document.getElementById('gp-phone') || {}).value || '';
    const phone = phoneRaw.replace(/[^\d+]/g, '').replace(/^\+84/, '0').replace(/^84(?=\d{9}$)/, '0');
    if (phone && !/^0\d{9}$/.test(phone)) { alert('Số Zalo phụ huynh cần đủ 10 chữ số, bắt đầu bằng số 0.'); return; }
    const res = this.storage.registerGoogle(this.pendingGoogle, fullName, phone);
    if (!res.success) { alert(res.message); return; }
    this.sendLead({ action: 'register', username: res.user.username, name: res.user.fullName, phone, email: res.user.email });
    this.pendingGoogle = null;
    this.showGoogleStep('start');
    this.closeAuthModal(); this.refreshAll(); this.playSound('correct');
    alert(`Chúc mừng ${res.user.fullName}! Tài khoản học viên của bạn đã sẵn sàng.`);
  }

  cancelGoogleProfile() {
    this.pendingGoogle = null;
    try { if (window.firebase && firebase.auth && firebase.apps.length) firebase.auth().signOut(); } catch (e) {}
    this.showGoogleStep('start');
  }

  handleLogout() {
    this.storage.logout();
    this.storage.ensureSeedData();
    this.refreshAll();
    this.openAuthModal('login');
  }

  // Gửi thông tin về Google Sheet của CLB (nếu đã cấu hình trong js/config.js)
  sendLead(payload) {
    const url = this.cfg.SHEET_URL;
    if (!url) return;
    try {
      fetch(url, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(Object.assign({ app: this.cfg.GRADE_ID, level: this.cfg.LEVEL_NAME }, payload)), keepalive: true }).catch(() => {});
    } catch (e) {}
  }

  // ==========================================
  // SỔ TAY CÂU SAI
  // ==========================================
  addMistake(qId, wrongAns = '') { this.storage.saveMistake(qId, wrongAns); this.renderHeaderStats(); }

  removeMistake(qId) {
    this.storage.removeMistake(qId);
    this.renderHeaderStats();
    if (this.currentMode === 'mistakes') this.renderMistakesView(document.getElementById('main-content'));
  }

  renderHeaderStats() {
    const count = Object.keys(this.storage.getMistakes()).length;
    const badge = document.getElementById('mistake-badge');
    if (badge) { badge.textContent = count; badge.style.display = count > 0 ? 'inline-flex' : 'none'; }
  }

  setupEventListeners() {
    document.querySelectorAll('[data-tab]').forEach(btn => btn.addEventListener('click', (e) => this.switchTab(e.currentTarget.getAttribute('data-tab'))));
    document.querySelectorAll('[data-lang]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.currentLang = e.currentTarget.getAttribute('data-lang');
        this.paintLangButtons();
        this.renderCurrentView();
      });
    });
    this.paintLangButtons();
    const soundBtn = document.getElementById('btn-sound-toggle');
    if (soundBtn) soundBtn.addEventListener('click', () => {
      this.soundEnabled = !this.soundEnabled;
      soundBtn.innerHTML = this.soundEnabled ? '<i class="fa-solid fa-volume-high"></i>' : '<i class="fa-solid fa-volume-xmark text-rose-400"></i>';
    });
    const scratchBtn = document.getElementById('btn-scratchpad-toggle');
    const scratchModal = document.getElementById('scratchpad-modal');
    if (scratchBtn && scratchModal) scratchBtn.addEventListener('click', () => {
      scratchModal.classList.toggle('hidden');
      if (!scratchModal.classList.contains('hidden')) this.resizeCanvas();
    });
    const closeBtn = document.getElementById('btn-close-scratchpad');
    if (closeBtn && scratchModal) closeBtn.addEventListener('click', () => scratchModal.classList.add('hidden'));
  }

  paintLangButtons() {
    document.querySelectorAll('[data-lang]').forEach(b => {
      const on = b.getAttribute('data-lang') === this.currentLang;
      b.classList.toggle('bg-navy-700', on); b.classList.toggle('text-white', on); b.classList.toggle('shadow', on);
      b.classList.toggle('text-slate-600', !on);
    });
  }

  switchTab(tab) {
    if (this.examState.active && tab !== 'exam') {
      if (!confirm('Bạn đang trong bài thi thử tính giờ! Nếu rời khỏi, thời gian thi vẫn sẽ tiếp tục. Bạn có chắc chắn muốn chuyển tab?')) return;
    }
    this.currentMode = tab;
    document.querySelectorAll('[data-tab]').forEach(btn => {
      const active = btn.getAttribute('data-tab') === tab;
      btn.classList.toggle('is-active', active); btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    this.renderCurrentView();
    window.scrollTo({ top: 0 });
  }

  renderCurrentView() {
    const c = document.getElementById('main-content');
    if (!c) return;
    if (this.currentMode === 'practice') this.renderPracticeView(c);
    else if (this.currentMode === 'exam') this.renderExamView(c);
    else if (this.currentMode === 'mistakes') this.renderMistakesView(c);
    else if (this.currentMode === 'journal') this.renderJournalView(c);
    else if (this.currentMode === 'formulas') this.renderFormulasView(c);
    this.renderMath();
  }

  renderMath() {
    if (window.renderMathInElement) {
      setTimeout(() => renderMathInElement(document.getElementById('main-content'), {
        delimiters: [{ left: '$$', right: '$$', display: true }, { left: '\\(', right: '\\)', display: false }], throwOnError: false
      }), 50);
    }
  }

  // ==========================================
  // KHỐI HIỂN THỊ DÙNG CHUNG: ĐỀ BÀI, HÌNH, PHƯƠNG ÁN, LỜI GIẢI
  // ==========================================
  questionTextHtml(q, big = false) {
    const size = big ? 'text-base md:text-lg' : 'text-sm md:text-base';
    const vi = q.questionVi + (q.note ? `<div class="mt-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">Lưu ý: ${q.note}</div>` : '')
      + (q.skip ? '<div class="mt-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">Câu này đề gốc bị thiếu hình nên không tính điểm. Bạn có thể bỏ qua.</div>' : '');
    const hasEn = !!q.questionEn;
    if (this.currentLang === 'bilingual' && hasEn) {
      return `
        <div class="space-y-3">
          <div class="p-3 md:p-4 bg-blue-50/70 rounded-xl border border-blue-100 text-slate-800 ${size} font-serif leading-relaxed">
            <span class="font-sans font-bold text-blue-900 text-xs uppercase tracking-wider block mb-1"><i class="fa-solid fa-globe mr-1"></i> English (đề gốc IKMC):</span>
            ${q.questionEn}
          </div>
          <div class="p-3 md:p-4 bg-slate-50 rounded-xl border border-slate-200 text-slate-800 ${size} leading-relaxed">
            <span class="font-sans font-bold text-slate-700 text-xs uppercase tracking-wider block mb-1"><i class="fa-solid fa-language mr-1"></i> Tiếng Việt (bản dịch M32):</span>
            ${vi}
          </div>
        </div>`;
    }
    if (this.currentLang === 'en' && hasEn) {
      return `<div class="text-slate-800 ${big ? 'text-base md:text-lg' : 'text-base'} font-serif leading-relaxed p-4 bg-blue-50/50 rounded-xl border border-blue-100">${q.questionEn}</div>`;
    }
    return `<div class="qtext text-slate-800 ${big ? 'text-base md:text-lg' : 'text-base'} leading-relaxed">${vi}</div>`;
  }

  figuresHtml(q) {
    let h = '';
    if (q.svg) h += `<div class="my-3 flex justify-center"><div class="w-44 max-w-full ikmc-svg">${q.svg}</div></div>`;
    if (q.figs && q.figs.length) {
      h += `<div class="my-4 flex flex-wrap items-end justify-center gap-4">` + q.figs.map((f, k) => `
        <figure class="m-0 p-3 bg-white rounded-xl border border-slate-200 shadow-sm text-center max-w-full">
          <img src="${f.src}" alt="Hình minh họa câu ${q.qNum}" loading="lazy" width="${f.w}" height="${f.h}" style="width:${Math.round(f.w * 0.42)}px" class="max-w-full h-auto mx-auto">
          ${q.caps && q.caps[k] ? `<figcaption class="text-xs text-slate-500 mt-1 italic">${q.caps[k]}</figcaption>` : ''}
        </figure>`).join('') + `</div>`;
    }
    if (q.ofigs && q.ofigs.length) {
      if (q.ofigs.length === 1 && q.ofigs[0].parts) {
        h += `<div class="my-4 flex flex-wrap items-end justify-center gap-3">` + q.ofigs[0].parts.map(p => `
          <div class="p-2 bg-white rounded-xl border border-slate-200 shadow-sm max-w-[30%] sm:max-w-none">
            <img src="${p.src}" alt="Phương án" loading="lazy" width="${p.w}" height="${p.h}" style="width:${Math.round(p.w * 0.55)}px" class="max-w-full h-auto">
          </div>`).join('') + `</div>`;
      } else {
        h += `<div class="my-4 flex flex-col items-center gap-3">` + q.ofigs.map(f => `
          <div class="p-2 bg-white rounded-xl border border-slate-200 shadow-sm max-w-full">
            <img src="${f.src}" alt="Các phương án" loading="lazy" width="${f.w}" height="${f.h}" style="width:${Math.round(f.w * 0.6)}px" class="max-w-full h-auto">
          </div>`).join('') + `</div>`;
      }
    }
    return h;
  }

  optionText(q, i) {
    if (!q.options) return '';
    const vi = q.options[i];
    const en = q.optionsEn ? q.optionsEn[i] : null;
    if (this.currentLang === 'en' && en) return en;
    if (this.currentLang === 'bilingual' && en && en !== vi) return `${vi} <span class="text-slate-400 text-xs">/ ${en}</span>`;
    return vi;
  }

  // Lưới nút phương án A – E. state: { picked, correct (letter, khi đã chấm), locked }
  optionsHtml(q, handler, state = {}) {
    const n = q.options ? q.options.length : 5;
    const lettersOnly = !q.options;
    return `<div class="opt-grid ${lettersOnly ? 'opt-grid-letters' : 'opt-grid-text'}">` + LETTERS.slice(0, n).map((L, i) => {
      let st = '';
      if (state.picked === L) st = 'is-picked';
      if (state.correct) {
        if (L === state.correct) st = 'is-correct';
        else if (state.picked === L) st = 'is-wrong';
      } else if (state.picked === L && state.wrong) st = 'is-wrong';
      return `
        <button type="button" ${state.locked ? 'disabled' : `onclick="${handler}'${L}')"`}
          class="opt-btn opt-${L} ${st} ${lettersOnly ? 'opt-letter-only' : ''}">
          <span class="opt-dot">${st === 'is-correct' ? '<i class="fa-solid fa-check"></i>' : st === 'is-wrong' ? '<i class="fa-solid fa-xmark"></i>' : L}</span>
          ${lettersOnly ? '' : `<span class="opt-text">${this.optionText(q, i)}</span>`}
        </button>`;
    }).join('') + `</div>`;
  }

  answerLabel(q) {
    if (!q.answer) return 'chờ bổ sung';
    return q.options ? `${q.answer} – ${q.options[LETTERS.indexOf(q.answer)]}` : q.answer;
  }

  solutionHtml(q, compact = false) {
    return `
      <div class="sol-head">
        <span class="flex items-center gap-2"><span class="sol-ic"><i class="fa-solid fa-pencil"></i></span> Lời giải chi tiết (CLB Toán M32)</span>
        <span class="sol-ans"><i class="fa-solid fa-star mr-1"></i>Đáp án: ${this.answerLabel(q)}</span>
      </div>
      <div class="sol-paper text-slate-700 ${compact ? 'text-xs md:text-sm' : 'text-sm md:text-base'} leading-relaxed space-y-2">
        <div class="sol-method"><strong class="text-navy-900"><i class="fa-solid fa-compass-drafting mr-1 text-amber-500"></i>Phương pháp:</strong> <em>${q.hint}</em></div>
        <ol class="sol-steps">${q.steps.map(s => `<li>${s}</li>`).join('')}</ol>
        <div class="font-bold text-emerald-700"><i class="fa-solid fa-circle-check mr-1"></i>Đáp án chính xác: ${this.answerLabel(q)}</div>
        ${q.vocab && this.currentLang !== 'vi' ? `<div class="text-xs text-slate-500 italic"><i class="fa-solid fa-book-open mr-1"></i> Từ vựng: ${q.vocab}</div>` : ''}
      </div>`;
  }

  // ==========================================
  // CHẾ ĐỘ 1: LUYỆN TẬP THEO CHUYÊN ĐỀ
  // ==========================================
  renderPracticeView(container) {
    const allQs = this.topicsData.allQuestions;
    let questions = allQs;
    if (this.currentCategory !== 'all') questions = questions.filter(q => q.categoryId === this.currentCategory);
    if (this.currentSource !== 'all') questions = questions.filter(q => q.examId === this.currentSource);
    const categories = this.topicsData.categories;

    const catBtns = [{ id: 'all', name: 'Tất cả', icon: 'fa-list-check', total: allQs.length }, ...categories].map(cat => {
      const active = this.currentCategory === cat.id;
      return `
        <button onclick="window.timoApp.setCategory('${cat.id}')"
          class="cat-chip ${active ? 'is-active' : ''}" style="${cat.id === 'all' ? '--cat:#0A4F48;--cat-bg:#E6FAF6;--cat-bd:#A8EADD;' : catVars(cat.id)}">
          <i class="fa-solid ${cat.icon || 'fa-tag'}"></i><span>${cat.name} (${cat.total} câu)</span>
        </button>`;
    }).join('');

    const srcOptions = [`<option value="all">Tất cả ${this.mockExams.length} đề</option>`]
      .concat(this.mockExams.map(ex => `<option value="${ex.id}" ${this.currentSource === ex.id ? 'selected' : ''}>${ex.title}</option>`)).join('');

    const user = this.storage.getCurrentUser();

    container.innerHTML = `
      <div class="space-y-6">
        <div class="relative overflow-hidden rounded-3xl text-white shadow-xl shadow-navy-900/20" style="background: linear-gradient(120deg, #063530 0%, #0A4F48 38%, #0F7A6E 78%, #16A593 100%);">
          <!-- Họa tiết: sóng như logo M32 + quầng sáng -->
          <div class="absolute -top-24 -right-16 w-80 h-80 rounded-full pointer-events-none" style="background: radial-gradient(closest-side, rgba(238,118,35,.35), transparent);"></div>
          <div class="absolute -bottom-28 left-1/3 w-96 h-96 rounded-full pointer-events-none" style="background: radial-gradient(closest-side, rgba(22,165,147,.35), transparent);"></div>
          <svg class="absolute inset-x-0 bottom-0 w-full h-24 md:h-28 opacity-[0.18] pointer-events-none" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 90 C 150 10, 300 10, 450 90 S 750 170, 900 90 S 1100 10, 1200 60" fill="none" stroke="#ffffff" stroke-width="2"/>
            <path d="M0 105 C 150 40, 300 40, 450 105 S 750 160, 900 105 S 1100 40, 1200 80" fill="none" stroke="#EE7623" stroke-width="2"/>
          </svg>
          <div class="absolute inset-x-0 top-0 h-1.5" style="background: linear-gradient(90deg, #EE7623, #F7943F 40%, transparent);"></div>

          <div class="relative z-10 p-6 md:p-8 flex flex-col md:flex-row md:items-center gap-6">
            <div class="flex-1 min-w-0">
              <span class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] md:text-xs font-extrabold uppercase tracking-wider bg-amber-500 text-white shadow-lg shadow-amber-900/30 mb-4">
                <i class="fa-solid fa-layer-group"></i> Luyện Thi Chuyên Đề IKMC ${this.cfg.LEVEL_NAME}
              </span>
              <h1 class="text-2xl md:text-[2.1rem] font-black leading-tight tracking-tight mb-3">
                ${(() => { const t = this.topicsData.title; const i = t.indexOf('('); return i > 0 ? `${t.slice(0, i).trim()} <span class="whitespace-nowrap text-amber-300">${t.slice(i)}</span>` : t; })()}
              </h1>
              ${user ? `<div class="inline-flex items-center gap-2 pl-1 pr-3.5 py-1 rounded-full bg-white/10 ring-1 ring-white/20 text-sm"><span class="w-7 h-7 rounded-full bg-white text-navy-900 flex items-center justify-center text-xs"><i class="fa-solid fa-user-graduate"></i></span><span class="text-teal-50/90">Học viên:</span><strong class="text-white">${user.fullName}</strong></div>` : ''}
            </div>
            <div class="hidden md:flex flex-shrink-0 items-center justify-center">
              <div class="relative">
                <div class="absolute -inset-3 rounded-full border-2 border-dashed border-white/25"></div>
                <img src="logo_m32.png" alt="M32 Education" class="relative w-36 h-36 lg:w-40 lg:h-40 rounded-full bg-white p-1.5 shadow-2xl ring-4 ring-amber-500/80 object-cover">
              </div>
            </div>
          </div>
        </div>

        <div class="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">${catBtns}</div>

        <div class="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 font-semibold px-1">
          <span>Đang hiển thị: <strong class="text-navy-900">${questions.length}</strong> câu hỏi</span>
          <label class="flex items-center gap-2">Lọc theo đề:
            <select onchange="window.timoApp.setSource(this.value)" class="src-select">${srcOptions}</select>
          </label>
        </div>

        <div class="space-y-6">${questions.map(q => this.buildQuestionCard(q)).join('')}</div>
      </div>`;
  }

  setCategory(catId) { this.currentCategory = catId; this.renderCurrentView(); }
  setSource(id) { this.currentSource = id; this.renderCurrentView(); }

  buildQuestionCard(q) {
    const mistakes = this.storage.getMistakes();
    const m = mistakes[q.id];
    const st = this.practiceAnswers[q.id] || {};
    let feedback = '';
    if (st.checked) {
      feedback = st.isCorrect ? `
        <div class="fb fb-ok animate-pop">
          <div class="fb-mascot">${KANGAROO_SVG('w-14 h-14 kangaroo-hop')}</div>
          <div class="flex-1 min-w-0">
            <div class="font-black text-emerald-800 text-base flex items-center gap-1.5"><i class="fa-solid fa-circle-check text-emerald-600"></i> Xuất sắc! Đáp án chính xác: <span class="underline">${this.answerLabel(q)}</span></div>
            <button onclick="window.timoApp.toggleSolution(${q.id})" class="mt-1 text-xs font-bold text-emerald-700 hover:text-emerald-900 underline">Xem lời giải chi tiết</button>
          </div>
        </div>` : `
        <div class="fb fb-bad animate-shake">
          <div class="fb-ic"><i class="fa-solid fa-circle-xmark"></i></div>
          <div class="flex-1 min-w-0">
            <div class="font-bold text-rose-800">Chưa chính xác! Câu này đã được lưu vào Sổ tay câu sai của bạn.</div>
            <div class="flex flex-wrap gap-2 mt-2">
              <button onclick="window.timoApp.retryPractice(${q.id})" class="chip-btn chip-navy"><i class="fa-solid fa-rotate-left"></i> Làm lại</button>
              <button onclick="window.timoApp.toggleHint(${q.id})" class="chip-btn chip-amber"><i class="fa-solid fa-lightbulb"></i> Xem gợi ý</button>
            </div>
          </div>
        </div>`;
    }
    const optState = st.checked ? { picked: st.answer, correct: st.isCorrect ? st.answer : null, wrong: !st.isCorrect, locked: st.isCorrect } : {};
    const cs = catStyle(q.categoryId);
    return `
      <div id="q-card-${q.id}" class="qcard ${st.checked ? (st.isCorrect ? 'qcard-ok' : 'qcard-bad') : ''}" style="${catVars(q.categoryId)}">
        <div class="qcard-head">
          <div class="flex flex-wrap items-center gap-2">
            <span class="qnum">${q.topicIndex || q.qNum}</span>
            <span class="cat-pill"><i class="fa-solid ${(this.topicsData && (this.topicsData.categories.find(c => c.id === q.categoryId) || {}).icon) || 'fa-shapes'}"></i> ${q.category}</span>
            <span class="src-pill ${tierOf(q.points)}"><i class="fa-solid fa-bookmark"></i>${q.source} · ${q.points} điểm</span>
          </div>
          <div class="flex items-center gap-2">
            ${m ? `<span class="chip-btn chip-rose cursor-default"><i class="fa-solid fa-triangle-exclamation"></i> Sai ${m.count} lần</span>` : ''}
            <button onclick="window.timoApp.toggleHint(${q.id})" class="chip-btn chip-amber"><i class="fa-regular fa-lightbulb"></i> Gợi ý</button>
            <button onclick="window.timoApp.openScratchpadForQuestion(${q.id})" class="chip-btn chip-teal"><i class="fa-solid fa-pen-to-square"></i> Nháp</button>
          </div>
        </div>
        ${this.questionTextHtml(q)}
        ${this.figuresHtml(q)}
        <div class="mt-5 space-y-3">
          <div class="flex items-center justify-between gap-3">
            <span class="opt-label"><i class="fa-solid fa-hand-pointer"></i> Chọn đáp án:</span>
            <button onclick="window.timoApp.toggleSolution(${q.id})" class="text-xs md:text-sm font-bold text-slate-500 hover:text-navy-900 flex items-center gap-1.5">
              <i class="fa-solid fa-book-open text-amber-500"></i><span>Lời giải chi tiết</span><i class="fa-solid fa-chevron-down text-[10px] transition-transform" id="sol-icon-${q.id}"></i>
            </button>
          </div>
          ${this.optionsHtml(q, `window.timoApp.checkPracticeAnswer(${q.id}, `, optState)}
        </div>
        <div class="mt-4">${feedback}</div>
        <div id="hint-box-${q.id}" class="hidden mt-3 hint-box">
          <div class="font-bold text-amber-900 flex items-center gap-1.5 mb-1"><i class="fa-solid fa-lightbulb text-amber-500"></i> Gợi ý tư duy:</div>
          <div class="text-slate-700 leading-relaxed">${q.hint}</div>
        </div>
        <div id="solution-box-${q.id}" class="hidden mt-4 sol-box">${this.solutionHtml(q)}</div>
      </div>`;
  }

  checkPracticeAnswer(qId, letter) {
    const q = this.findQuestionById(qId);
    if (!q || q.skip) return;
    const isCorrect = letter === q.answer;
    this.practiceAnswers[qId] = { answer: letter, isCorrect, checked: true };
    if (isCorrect) { this.playSound('correct'); this.storage.removeMistake(qId); this.renderHeaderStats(); }
    else { this.playSound('incorrect'); this.addMistake(qId, letter); }
    this.replaceCard(q);
  }

  retryPractice(qId) {
    delete this.practiceAnswers[qId];
    const q = this.findQuestionById(qId);
    if (q) this.replaceCard(q);
  }

  replaceCard(q) {
    const el = document.getElementById(`q-card-${q.id}`);
    if (el) { const t = document.createElement('div'); t.innerHTML = this.buildQuestionCard(q); el.replaceWith(t.firstElementChild); this.renderMath(); }
  }

  toggleHint(qId) { const b = document.getElementById(`hint-box-${qId}`); if (b) b.classList.toggle('hidden'); }

  toggleSolution(qId) {
    const box = document.getElementById(`solution-box-${qId}`);
    const icon = document.getElementById(`sol-icon-${qId}`);
    if (box) { box.classList.toggle('hidden'); if (icon) icon.classList.toggle('rotate-180', !box.classList.contains('hidden')); this.renderMath(); }
  }

  // ==========================================
  // CHẾ ĐỘ 2: THI THỬ 75 PHÚT
  // ==========================================
  examMinutes() { return (this.data && this.data.timeMinutes) || 75; }

  renderExamView(container) {
    if (!this.examState.active && !this.examState.submitted) {
      const best = {};
      this.storage.getExamHistory().forEach(h => { if (h.examId && (!best[h.examId] || h.score > best[h.examId].score)) best[h.examId] = h; });
      const selector = this.mockExams.map((ex, idx) => {
        const sel = idx === this.currentExamIndex;
        const b = best[ex.id];
        return `
          <div onclick="window.timoApp.selectExam(${idx})" class="ex-tile ${sel ? 'is-sel' : ''} ${ex.isPractice ? 'is-practice' : ''}">
            <div class="flex items-center gap-3 min-w-0">
              <div class="ex-num">Đề ${idx + 1}</div>
              <div class="min-w-0">
                <div class="font-extrabold text-navy-950 text-sm md:text-base">${ex.title.replace(/^Đề số \d+: /, '')}</div>
                <div class="text-xs text-slate-500 font-medium">${ex.totalQuestions} câu trắc nghiệm • ${ex.timeMinutes} phút • tối đa ${ex.maxScore} điểm${b ? ` • <span class="ex-best"><i class="fa-solid fa-trophy"></i> Điểm cao nhất: ${this.fmt(b.score)}</span>` : ''}</div>
              </div>
            </div>
            <div class="flex-shrink-0 ml-2">
              ${sel ? '<span class="ex-pick is-on"><i class="fa-solid fa-check"></i><span class="hidden sm:inline"> Đang chọn</span></span>'
                    : '<span class="ex-pick">Chọn<span class="hidden sm:inline"> đề này</span></span>'}
            </div>
          </div>`;
      }).join('');
      const ex = this.data;
      const tile = (c, bg, ic, k, v, s) => `<div class="stat-tile" style="--tc:${c};--tb:${bg}"><div class="stat-ic"><i class="fa-solid ${ic}"></i></div><div class="stat-k">${k}</div><div class="stat-v">${v}</div><div class="stat-s">${s}</div></div>`;
      container.innerHTML = `
        <div class="max-w-3xl mx-auto space-y-5 animate-pop">
          <div class="page-hero">
            ${DOODLES}
            <div class="relative flex flex-col sm:flex-row items-center gap-4 md:gap-6 text-center sm:text-left">
              <div class="hero-mascot">${KANGAROO_SVG('w-20 h-20 md:w-24 md:h-24 kangaroo-hop')}<span class="hero-badge"><i class="fa-solid fa-stopwatch"></i></span></div>
              <div class="min-w-0">
                <span class="eyebrow">Phòng thi giả lập IKMC</span>
                <h2 class="text-2xl md:text-3xl font-black text-navy-950 tracking-tight mt-2">Thi thử Kangaroo IKMC ${this.cfg.LEVEL_NAME} (${this.cfg.GRADES})</h2>
                <p class="text-slate-500 text-sm md:text-base mt-2">${this.mockExams.length} đề: đề thật IKMC 2021 – 2026 (song ngữ) và 2 đề tự luyện | Bản quyền biên soạn CLB Toán M32</p>
              </div>
            </div>
          </div>
          <div class="panel space-y-3">
            <label class="opt-label block"><i class="fa-solid fa-layer-group"></i> Chọn đề thi:</label>
            <div class="space-y-2.5">${selector}</div>
          </div>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            ${tile('#0F7A6E', '#E6FAF6', 'fa-stopwatch', 'Thời gian', `${ex.timeMinutes} Phút`, 'Đếm ngược liên tục')}
            ${tile('#D95F12', '#FFF1E6', 'fa-list-ol', 'Số lượng câu', `${ex.totalQuestions} Câu`, '3 phần 3 – 4 – 5 điểm')}
            ${tile('#7C3AED', '#F3E8FF', 'fa-star', 'Thang điểm', `${ex.maxScore} Điểm`, `Tặng sẵn ${ex.totalQuestions} điểm`)}
            ${tile('#B45309', '#FEF9C3', 'fa-circle-check', 'Hình thức', 'Trắc nghiệm', '5 phương án A – E')}
          </div>
          <div class="rule-note">
            <div class="font-bold flex items-center gap-2 text-amber-950 mb-2"><span class="rule-ic"><i class="fa-solid fa-circle-info"></i></span> Quy chế phòng thi IKMC:</div>
            <ul class="rule-list">
              <li>Không dùng máy tính bỏ túi. Mỗi câu chỉ chọn 1 đáp án A, B, C, D hoặc E.</li>
              <li>Câu đúng được 3, 4 hoặc 5 điểm theo phần. Câu sai bị trừ 1/4 số điểm của câu đó.</li>
              <li>Câu bỏ trống không được điểm và không bị trừ. Không chắc chắn thì nên bỏ trống.</li>
              <li>Dùng nút "Bảng nháp" ở góc trên nếu cần tính toán hoặc vẽ hình.</li>
            </ul>
          </div>
          <div class="text-center pb-2">
            <button onclick="window.timoApp.startExam()" class="btn-cta w-full md:w-auto">
              <i class="fa-solid fa-play mr-2"></i> Bắt đầu làm ${ex.title.replace(/^Đề số \d+: /, '')} ngay
            </button>
          </div>
        </div>`;
      return;
    }
    if (this.examState.submitted) { this.renderExamResult(container); return; }

    const qs = this.data.questions, N = qs.length;
    const cur = qs[this.examState.currentQuestionIndex];
    const answered = Object.keys(this.examState.answers).filter(k => !!this.examState.answers[k]).length;
    const flagged = !!this.examState.flags[cur.id];
    const chips = qs.map((q, idx) => {
      const isCur = idx === this.examState.currentQuestionIndex;
      const isAns = !!this.examState.answers[q.id];
      const fl = !!this.examState.flags[q.id];
      const c = `qchip ${fl ? 'is-flag' : isAns ? 'is-done' : ''} ${isCur ? 'is-cur' : ''} ${tierOf(q.points)}`;
      return `<button onclick="window.timoApp.jumpToQuestion(${idx})" class="${c}" title="Câu ${idx + 1}">${idx + 1}${fl ? '<i class="fa-solid fa-flag qchip-flag"></i>' : isAns ? `<span class="qchip-ans">${this.examState.answers[q.id]}</span>` : ''}</button>`;
    }).join('');

    const pctDone = Math.round((answered / N) * 100);
    const low = this.examState.timeRemaining <= 5 * 60;
    container.innerHTML = `
      <div class="space-y-5">
        <div class="exam-bar sticky top-[7.5rem] md:top-[8.5rem] z-20">
          <div class="exam-timer ${low ? 'is-low' : ''}">
            <div class="exam-timer-ic"><i class="fa-solid fa-stopwatch"></i></div>
            <div>
              <div class="text-[10px] md:text-xs text-slate-500 uppercase tracking-wider font-bold">Thời gian còn lại</div>
              <div id="exam-timer-display" class="exam-timer-num">${this.formatTime(this.examState.timeRemaining)}</div>
            </div>
          </div>
          <div class="exam-progress">
            <div class="flex items-center justify-between text-[11px] md:text-xs font-bold text-slate-500 mb-1.5">
              <span>Tiến độ làm bài</span><span class="text-navy-900">${answered} / ${N} câu</span>
            </div>
            <div class="hop-track">
              <div class="hop-fill" style="width:${pctDone}%"></div>
              <div class="hop-roo" style="left:${pctDone}%">${KANGAROO_SVG('w-9 h-9 md:w-10 md:h-10')}</div>
              <div class="hop-flag"><i class="fa-solid fa-flag-checkered"></i></div>
            </div>
          </div>
          <button onclick="window.timoApp.confirmSubmitExam()" class="btn-submit"><i class="fa-solid fa-paper-plane"></i><span>Nộp bài</span></button>
        </div>
        <div class="grid grid-cols-1 lg:grid-cols-4 gap-5">
          <div class="lg:col-span-3 min-w-0">
            <div class="qcard qcard-exam" style="${catVars(cur.categoryId)}">
              <div class="qcard-head">
                <div class="flex items-center gap-3">
                  <span class="qnum-big ${tierOf(cur.points)}"><small>Câu</small>${cur.qNum}</span>
                  <div class="space-y-1">
                    <div class="pts-pill ${tierOf(cur.points)}">${cur.skip ? 'Không tính điểm' : `<i class="fa-solid fa-star"></i> ${cur.points} điểm`}</div>
                    <div class="cat-pill"><i class="fa-solid ${(this.topicsData && (this.topicsData.categories.find(c => c.id === cur.categoryId) || {}).icon) || 'fa-shapes'}"></i> ${cur.category}</div>
                  </div>
                </div>
                <div class="flex items-center gap-2">
                  <button onclick="window.timoApp.toggleExamFlag(${cur.id})" class="chip-btn ${flagged ? 'chip-flag-on' : 'chip-ghost'}">
                    <i class="fa-${flagged ? 'solid' : 'regular'} fa-flag"></i><span>${flagged ? 'Đã đánh dấu' : 'Xem lại sau'}</span></button>
                  <button onclick="window.timoApp.openScratchpadForQuestion(${cur.id})" class="chip-btn chip-teal"><i class="fa-solid fa-pen-nib"></i><span>Nháp</span></button>
                </div>
              </div>
              ${this.questionTextHtml(cur, true)}
              ${this.figuresHtml(cur)}
              <div class="mt-6">
                <div class="flex items-center justify-between mb-2.5">
                  <label class="opt-label"><i class="fa-solid fa-hand-pointer"></i> Đáp án của bạn:</label>
                  ${this.examState.answers[cur.id] ? `<button onclick="window.timoApp.saveExamAnswer(${cur.id}, '')" class="text-xs font-bold text-slate-400 hover:text-rose-600"><i class="fa-solid fa-eraser mr-1"></i> Bỏ chọn</button>` : ''}
                </div>
                ${this.optionsHtml(cur, `window.timoApp.saveExamAnswer(${cur.id}, `, { picked: this.examState.answers[cur.id] })}
              </div>
              <div class="mt-7 pt-4 border-t border-dashed border-slate-200 flex items-center justify-between gap-2">
                <button onclick="window.timoApp.prevExamQuestion()" ${this.examState.currentQuestionIndex === 0 ? 'disabled' : ''} class="btn-nav btn-nav-ghost"><i class="fa-solid fa-arrow-left"></i> Câu trước</button>
                <span class="text-xs font-bold text-slate-400 whitespace-nowrap">${this.examState.currentQuestionIndex + 1} / ${N}</span>
                ${this.examState.currentQuestionIndex === N - 1
                  ? `<button onclick="window.timoApp.confirmSubmitExam()" class="btn-nav btn-nav-green">Nộp bài <i class="fa-solid fa-check-double"></i></button>`
                  : `<button onclick="window.timoApp.nextExamQuestion()" class="btn-nav btn-nav-orange">Câu tiếp <i class="fa-solid fa-arrow-right"></i></button>`}
              </div>
            </div>
          </div>
          <div>
            <div class="side-card lg:sticky lg:top-[15rem]">
              <h3 class="font-extrabold text-navy-950 text-sm flex items-center justify-between"><span><i class="fa-solid fa-table-cells text-amber-500 mr-1.5"></i>Danh sách câu hỏi</span><span class="text-xs font-semibold text-slate-400">${answered}/${N} đã làm</span></h3>
              <div class="grid grid-cols-6 sm:grid-cols-8 lg:grid-cols-5 gap-2">${chips}</div>
              <div class="pt-3 border-t border-slate-100 grid grid-cols-1 gap-1.5 text-xs text-slate-500 font-semibold">
                <div class="flex items-center gap-2"><span class="legend-dot bg-[#0F7A6E]"></span> Đã chọn đáp án</div>
                <div class="flex items-center gap-2"><span class="legend-dot bg-[#F7943F]"></span> Đã đánh dấu xem lại</div>
                <div class="flex items-center gap-2"><span class="legend-dot bg-white border-2 border-slate-200"></span> Chưa trả lời</div>
              </div>
              <button onclick="window.timoApp.confirmSubmitExam()" class="btn-submit w-full justify-center py-3"><i class="fa-solid fa-check-double"></i> Nộp bài thi</button>
            </div>
          </div>
        </div>
      </div>`;
  }

  startExam() {
    const mins = this.examMinutes();
    Object.assign(this.examState, { active: true, submitted: false, currentQuestionIndex: 0, answers: {}, flags: {}, timeRemaining: mins * 60, startTime: Date.now() });
    if (this.examState.timerInterval) clearInterval(this.examState.timerInterval);
    this.examState.timerInterval = setInterval(() => {
      this.examState.timeRemaining--;
      const d = document.getElementById('exam-timer-display');
      if (d) d.textContent = this.formatTime(this.examState.timeRemaining);
      if (d && this.examState.timeRemaining <= 300) { const t = d.closest('.exam-timer'); if (t) t.classList.add('is-low'); }
      if (this.examState.timeRemaining <= 0) {
        clearInterval(this.examState.timerInterval);
        alert(`Đã hết ${mins} phút thi quy định! Hệ thống đang tự động nộp bài.`);
        this.submitExam();
      }
    }, 1000);
    this.renderCurrentView();
    window.scrollTo({ top: 0 });
  }

  formatTime(s) { s = Math.max(0, s); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }
  fmt(x) { return (Math.round(x * 100) / 100).toString().replace('.', ','); }

  saveExamAnswer(qId, val) {
    if (val) this.examState.answers[qId] = val; else delete this.examState.answers[qId];
    this.renderCurrentView();
  }
  toggleExamFlag(qId) { this.examState.flags[qId] = !this.examState.flags[qId]; this.renderCurrentView(); }
  jumpToQuestion(i) { this.examState.currentQuestionIndex = i; this.renderCurrentView(); }
  prevExamQuestion() { if (this.examState.currentQuestionIndex > 0) { this.examState.currentQuestionIndex--; this.renderCurrentView(); } }
  nextExamQuestion() { if (this.examState.currentQuestionIndex < this.data.questions.length - 1) { this.examState.currentQuestionIndex++; this.renderCurrentView(); } }

  confirmSubmitExam() {
    const N = this.data.questions.length;
    const answered = Object.keys(this.examState.answers).filter(k => !!this.examState.answers[k]).length;
    const left = N - answered;
    const msg = left > 0 ? `Bạn còn ${left} câu chưa chọn đáp án (câu bỏ trống không bị trừ điểm). Bạn có chắc chắn muốn nộp bài ngay bây giờ?`
                         : `Bạn đã hoàn thành cả ${N} câu hỏi. Bạn có chắc chắn muốn nộp bài để xem điểm số?`;
    if (confirm(msg)) this.submitExam();
  }

  medalFor(pct) {
    if (pct >= 90) return { name: 'Kim Cương (Diamond)', color: 'cyan', icon: 'fa-gem' };
    if (pct >= 80) return { name: 'Huy chương Vàng (Gold Medal)', color: 'amber', icon: 'fa-medal' };
    if (pct >= 60) return { name: 'Huy chương Bạc (Silver Medal)', color: 'slate', icon: 'fa-medal' };
    if (pct >= 40) return { name: 'Huy chương Đồng (Bronze Medal)', color: 'orange', icon: 'fa-medal' };
    return { name: 'Chứng nhận hoàn thành (Merit)', color: 'slate', icon: 'fa-certificate' };
  }

  submitExam() {
    if (this.examState.timerInterval) clearInterval(this.examState.timerInterval);
    this.examState.active = false;
    this.examState.submitted = true;
    const ex = this.data, qs = ex.questions;
    let score = qs.length, correctCount = 0, wrongCount = 0, blankCount = 0;
    const categoryScores = {};
    ex.categories.forEach(c => { categoryScores[c.id] = { correct: 0, total: 0, name: c.name }; });
    const details = qs.map(q => {
      const a = this.examState.answers[q.id] || '';
      if (q.skip) return { q, userAns: a || '(Bỏ trống)', status: 'void' };
      categoryScores[q.categoryId].total++;
      let status;
      if (!a) { blankCount++; status = 'blank'; this.addMistake(q.id, '(Bỏ trống)'); }
      else if (a === q.answer) { correctCount++; score += q.points; categoryScores[q.categoryId].correct++; status = 'ok'; }
      else { wrongCount++; score -= q.points / 4; status = 'bad'; this.addMistake(q.id, a); }
      return { q, userAns: a || '(Bỏ trống)', status, isCorrect: status === 'ok' };
    });
    const maxScore = ex.maxScore;
    const pct = 100 * score / maxScore;
    const timeSpent = this.examMinutes() * 60 - this.examState.timeRemaining;
    const medal = this.medalFor(pct);
    this.examState.results = {
      title: ex.title, examId: ex.id, score, maxScore, correctCount, wrongCount, blankCount,
      totalQuestions: qs.length, timeSpent: this.formatTime(timeSpent), medal, categoryScores, details
    };
    this.storage.saveExamResult(this.examState.results);
    const user = this.storage.getCurrentUser();
    this.sendLead({ action: 'exam', username: user ? user.username : '', name: user ? user.fullName : '', phone: user ? (user.phone || '') : '',
      exam: ex.title, score, max: maxScore, right: correctCount, wrong: wrongCount, blank: blankCount, time: this.formatTime(timeSpent),
      answers: qs.map(q => this.examState.answers[q.id] || '-').join('') });
    if (pct >= 60) { this.playSound('fanfare'); this.triggerConfetti(); } else this.playSound('correct');
    this.renderCurrentView();
    window.scrollTo({ top: 0 });
  }

  triggerConfetti() { if (window.confetti) window.confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } }); }

  renderExamResult(container) {
    const res = this.examState.results;
    if (!res) return;
    const catList = Object.entries(res.categoryScores).filter(([, c]) => c.total);
    const catCards = catList.map(([id, c]) => `
      <div class="res-cat" style="${catVars(id)}">
        <div class="flex items-center justify-between gap-2 text-xs font-bold text-slate-700"><span>${c.name}</span><span class="res-cat-n whitespace-nowrap">${c.correct}/${c.total} câu</span></div>
        <div class="res-bar"><div style="width:${(c.correct / c.total) * 100}%"></div></div>
      </div>`).join('');
    const badge = { ok: ['rv-b-ok', 'fa-check', 'Đúng'], bad: ['rv-b-bad', 'fa-xmark', 'Sai'], blank: ['rv-b-blank', 'fa-minus', 'Bỏ trống'], void: ['rv-b-blank', 'fa-minus', 'Không tính điểm'] };
    const review = res.details.map(d => {
      const q = d.q, b = badge[d.status];
      const pts = d.status === 'ok' ? ` (+${q.points}đ)` : (d.status === 'bad' ? ` (−${this.fmt(q.points / 4)}đ)` : '');
      return `
        <div class="rv-card rv-${d.status === 'ok' ? 'ok' : (d.status === 'bad' ? 'bad' : 'blank')}">
          <div class="flex items-center justify-between gap-2">
            <span class="font-bold text-sm text-navy-950 flex items-center gap-2"><span>Câu ${q.qNum}: ${q.category}</span></span>
            <span class="rv-badge ${b[0]}"><i class="fa-solid ${b[1]} mr-1"></i> ${b[2]}${pts}</span>
          </div>
          <div class="text-xs text-slate-600 line-clamp-3">${this.currentLang === 'en' && q.questionEn ? q.questionEn : q.questionVi}</div>
          <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs pt-2 border-t border-dashed border-slate-200">
            <div>Bạn chọn: <strong class="${d.status === 'ok' ? 'text-emerald-700' : 'text-rose-700'}">${d.userAns}</strong></div>
            <div>Đáp án đúng: <strong class="text-navy-900">${this.answerLabel(q)}</strong></div>
            <button onclick="window.timoApp.toggleSolution(${q.id})" class="chip-btn chip-teal ml-auto"><i class="fa-solid fa-book-open"></i> Xem đề & lời giải chi tiết</button>
          </div>
          <div id="solution-box-${q.id}" class="hidden mt-3 p-4 bg-white rounded-xl border border-slate-200">
            ${this.questionTextHtml(q)}${this.figuresHtml(q)}
            ${q.options ? `<div class="text-sm text-slate-700 my-3 flex flex-wrap gap-x-5 gap-y-1">${q.options.map((o, i) => `<span><b>(${LETTERS[i]})</b> ${o}</span>`).join('')}</div>` : ''}
            ${this.solutionHtml(q, true)}
          </div>
        </div>`;
    }).join('');
    const pct = Math.max(0, Math.min(100, 100 * res.score / res.maxScore));
    container.innerHTML = `
      <div class="max-w-4xl mx-auto space-y-6 animate-pop">
        <div class="res-hero">
          ${DOODLES}
          <div class="relative res-grid">
            <div class="res-ring mx-auto" style="--p:${pct}">
              <div class="res-ring-in">${KANGAROO_SVG('w-16 h-16 md:w-20 md:h-20 kangaroo-hop')}</div>
            </div>
            <div class="text-center md:text-left space-y-3">
              <div class="res-medal"><i class="fa-solid ${res.medal.icon}"></i> ${res.medal.name}</div>
              <div>
                <div class="text-slate-500 text-sm font-bold uppercase tracking-wider">${res.title}</div>
                <div class="res-score">${this.fmt(res.score)} <span>/ ${res.maxScore}</span></div>
                <p class="text-slate-600 text-sm mt-1">Đúng <strong class="text-emerald-700">${res.correctCount}</strong>, sai <strong class="text-rose-600">${res.wrongCount}</strong>, bỏ trống <strong>${res.blankCount}</strong> / ${res.totalQuestions} câu · Thời gian <strong>${res.timeSpent}</strong></p>
                <p class="text-slate-400 text-xs mt-1">Cách tính IKMC: ${res.totalQuestions} điểm tặng sẵn + điểm câu đúng − 1/4 điểm mỗi câu sai.</p>
              </div>
            </div>
          </div>
          <div class="relative grid grid-cols-1 sm:grid-cols-2 md:grid-cols-${Math.min(5, catList.length)} gap-3 pt-5 mt-5 border-t border-dashed border-teal-100 text-left">${catCards}</div>
          <div class="relative pt-5 flex flex-wrap items-center justify-center gap-3">
            <button onclick="window.timoApp.startExam()" class="btn-nav btn-nav-green"><i class="fa-solid fa-rotate-right"></i> Thi lại đề này</button>
            <button onclick="window.timoApp.backToExamList()" class="btn-nav btn-nav-ghost"><i class="fa-solid fa-layer-group"></i> Đổi đề thi khác</button>
            <button onclick="window.timoApp.switchTab('journal')" class="btn-nav btn-nav-orange"><i class="fa-solid fa-chart-line"></i> Xem nhật ký thi</button>
          </div>
        </div>
        ${this.cfg.HOTLINE ? `<div class="zalo-note">
          <div class="flex items-start gap-3"><span class="zalo-ic"><i class="fa-solid fa-comment-dots"></i></span><div><strong>CLB Toán M32</strong> mở lớp luyện thi IKMC online (10 – 15 bạn/lớp). Phụ huynh nhắn Zalo <strong>${this.cfg.HOTLINE}</strong> để được tư vấn lộ trình theo kết quả của con.</div></div>
          <a href="https://zalo.me/${this.cfg.HOTLINE}" target="_blank" rel="noopener" class="btn-nav btn-nav-green"><i class="fa-solid fa-comment-dots"></i> Nhắn Zalo</a></div>` : ''}
        <div class="panel space-y-4">
          <h3 class="text-lg font-black text-navy-950 flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-slate-200 pb-3">
            <span class="flex items-center gap-2"><span class="sec-ic"><i class="fa-solid fa-clipboard-check"></i></span>Chi tiết đối chiếu kết quả ${res.totalQuestions} câu hỏi</span><span class="text-xs text-slate-400 font-medium">Bấm "Xem đề & lời giải chi tiết" dưới mỗi câu</span></h3>
          <div class="space-y-3">${review}</div>
        </div>
      </div>`;
  }

  // ==========================================
  // CHẾ ĐỘ 3: SỔ TAY CÂU SAI
  // ==========================================
  renderMistakesView(container) {
    const user = this.storage.getCurrentUser();
    const mistakes = this.storage.getMistakes();
    const qsM = Object.keys(mistakes).map(Number).map(id => this.findQuestionById(id)).filter(Boolean);
    const name = user ? user.fullName : 'Bạn';
    if (!qsM.length) {
      container.innerHTML = `
        <div class="max-w-2xl mx-auto page-hero text-center space-y-4 animate-pop">
          ${DOODLES}
          <div class="relative hero-mascot mx-auto">${KANGAROO_SVG('w-20 h-20 kangaroo-hop')}<span class="hero-badge" style="background:#10B981"><i class="fa-solid fa-shield-heart"></i></span></div>
          <h2 class="relative text-xl font-extrabold text-navy-950">Tuyệt vời, ${name}! Sổ tay câu sai đang trống</h2>
          <p class="relative text-slate-500 text-sm">Bạn chưa có câu hỏi nào bị làm sai, hoặc bạn đã ôn lại và làm đúng tất cả các câu trước đó!</p>
          <button onclick="window.timoApp.switchTab('practice')" class="relative btn-nav btn-nav-orange">Luyện tập các câu hỏi khác</button>
        </div>`;
      return;
    }
    const cards = qsM.map(q => {
      const m = mistakes[q.id];
      const st = catStyle(q.categoryId);
      return `
        <div id="mistake-card-${q.id}" class="qcard qcard-mistake" style="${catVars(q.categoryId)}">
          <div class="qcard-head">
            <div class="flex flex-wrap items-center gap-2">
              <span class="qnum" style="background:#E11D48;box-shadow:0 6px 14px -6px #E11D48">${q.qNum}</span>
              <span class="cat-pill"><i class="fa-solid ${(this.topicsData.categories.find(c => c.id === q.categoryId) || {}).icon || 'fa-tag'}"></i>${q.category}</span>
              <span class="src-pill"><i class="fa-solid fa-bookmark"></i>${q.source}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="chip-btn chip-rose"><i class="fa-solid fa-rotate-left"></i> Đã sai ${m.count} lần</span>
              <button onclick="window.timoApp.openScratchpadForQuestion(${q.id})" class="chip-btn chip-teal"><i class="fa-solid fa-pen-to-square"></i> Nháp</button>
            </div>
          </div>
          <div class="space-y-4">
            ${this.questionTextHtml(q)}
            ${this.figuresHtml(q)}
            <div class="fix-box">
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-600">
                <span>Lần làm trước bạn chọn: <strong class="fix-old">${m.wrongAnswer || '(Bỏ trống)'}</strong></span>
                <span class="text-[11px] text-slate-400"><i class="fa-regular fa-calendar mr-1"></i>Ghi nhận: ${m.lastDate || ''}</span>
              </div>
              <div class="opt-label"><i class="fa-solid fa-fire-flame-curved" style="color:#E11D48"></i> Phục thù: chọn lại đáp án đúng</div>
              ${this.optionsHtml(q, `window.timoApp.retryMistakeAnswer(${q.id}, `)}
              <div class="text-right"><button onclick="window.timoApp.toggleSolution(${q.id})" class="chip-btn chip-navy"><i class="fa-solid fa-book-open"></i> Xem giải</button></div>
            </div>
            <div id="solution-box-${q.id}" class="hidden">${this.solutionHtml(q, true)}</div>
          </div>
        </div>`;
    }).join('');
    container.innerHTML = `
      <div class="space-y-6">
        <div class="page-hero hero-rose">
          ${DOODLES}
          <div class="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div class="flex items-center gap-4">
              <div class="hero-mascot hidden sm:flex">${KANGAROO_SVG('w-16 h-16')}<span class="hero-badge" style="background:#E11D48"><i class="fa-solid fa-book-medical"></i></span></div>
              <div>
                <span class="eyebrow"><i class="fa-solid fa-cloud-arrow-up"></i> Sổ tay đám mây của ${name}</span>
                <h2 class="text-xl md:text-2xl font-black text-navy-950 mt-2">Sổ tay câu sai (<span class="text-rose-600">${qsM.length}</span> câu cần phục thù)</h2>
                <p class="text-slate-500 text-xs md:text-sm mt-1">Gồm các câu bạn làm sai hoặc bỏ trống. Khi chọn đúng đáp án ở ô "Phục thù", câu hỏi sẽ tự động được xóa khỏi sổ tay!</p>
              </div>
            </div>
            <button onclick="if(confirm('Bạn có chắc chắn muốn xóa toàn bộ câu sai trong sổ tay của bạn?')) { window.timoApp.storage.clearAllMistakes(); window.timoApp.renderCurrentView(); window.timoApp.renderHeaderStats(); }"
              class="chip-btn chip-rose"><i class="fa-solid fa-trash-can"></i> Xóa sổ tay</button>
          </div>
        </div>
        <div class="space-y-6">${cards}</div>
      </div>`;
  }

  retryMistakeAnswer(qId, letter) {
    const q = this.findQuestionById(qId);
    if (!q) return;
    if (letter === q.answer) {
      this.playSound('correct');
      this.removeMistake(qId);
      alert(`Chính xác tuyệt đối! Câu ${q.qNum} (${q.source}) đã được xóa khỏi Sổ tay câu sai của bạn.`);
    } else {
      this.playSound('incorrect');
      this.addMistake(qId, letter);
      alert('Vẫn chưa chính xác! Bạn hãy bấm "Xem giải" hoặc mở Bảng nháp để làm lại nhé.');
      this.renderMistakesView(document.getElementById('main-content'));
    }
  }

  // ==========================================
  // CHẾ ĐỘ 4: NHẬT KÝ
  // ==========================================
  renderJournalView(container) {
    const user = this.storage.getCurrentUser();
    const history = this.storage.getExamHistory();
    const mistakes = this.storage.getMistakes();
    const name = user ? user.fullName : 'Học viên M32';
    const pctOf = h => 100 * h.score / (h.maxScore || 120);
    const total = history.length;
    const best = total ? Math.max(...history.map(pctOf)) : 0;
    const avg = total ? Math.round(history.reduce((a, h) => a + pctOf(h), 0) / total) : 0;
    const pending = Object.keys(mistakes).length;
    const scoreCls = p => p >= 80 ? 'text-amber-600' : (p >= 60 ? 'text-teal-700' : 'text-slate-700');
    const medalPill = (h, p) => `<span class="medal-pill ${p >= 80 ? 'm-gold' : (p >= 60 ? 'm-silver' : 'm-bronze')}"><i class="fa-solid ${h.medal ? h.medal.icon : 'fa-award'}"></i> ${h.medal ? h.medal.name.split('(')[0] : 'Hoàn thành'}</span>`;
    const rows = history.map((h, idx) => {
      const p = pctOf(h);
      return `
      <tr>
        <td class="font-bold text-slate-400 text-xs">#${total - idx}</td>
        <td class="text-xs font-semibold text-slate-700"><div>${h.date}</div><div class="text-[11px] text-slate-400">${h.time}</div></td>
        <td class="text-sm font-bold text-navy-950">${h.title}</td>
        <td class="font-mono font-black text-base ${scoreCls(p)}">${this.fmt(h.score)}/${h.maxScore || 120}</td>
        <td class="text-xs font-semibold text-slate-600">${h.correctCount}/${h.totalQuestions} câu</td>
        <td class="text-xs font-mono text-slate-500">${h.timeSpent}</td>
        <td>${medalPill(h, p)}</td>
      </tr>`;
    }).join('');
    const mobRows = history.map((h, idx) => {
      const p = pctOf(h);
      return `
      <div class="jr-item">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0"><div class="text-[11px] font-bold text-slate-400">#${total - idx} · ${h.date} ${h.time}</div><div class="text-sm font-bold text-navy-950">${h.title}</div></div>
          <div class="font-mono font-black text-lg whitespace-nowrap ${scoreCls(p)}">${this.fmt(h.score)}/${h.maxScore || 120}</div>
        </div>
        <div class="jr-bar"><div style="width:${Math.max(0, Math.min(100, p))}%"></div></div>
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600"><span>${h.correctCount}/${h.totalQuestions} câu · <span class="font-mono">${h.timeSpent}</span></span>${medalPill(h, p)}</div>
      </div>`;
    }).join('');
    const tile = (c, bg, ic, k, v, s) => `<div class="stat-tile" style="--tc:${c};--tb:${bg}"><div class="stat-ic"><i class="fa-solid ${ic}"></i></div><div class="stat-k">${k}</div><div class="stat-v font-mono">${v}</div><div class="stat-s">${s}</div></div>`;
    container.innerHTML = `
      <div class="space-y-6">
        <div class="page-hero">
          ${DOODLES}
          <div class="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div class="flex items-center gap-4">
              <div class="hero-mascot hidden sm:flex">${KANGAROO_SVG('w-16 h-16')}<span class="hero-badge"><i class="fa-solid fa-chart-line"></i></span></div>
              <div>
                <span class="eyebrow">Nhật ký học tập cá nhân</span>
                <h2 class="text-xl md:text-3xl font-black tracking-tight text-navy-950 mt-2">Hồ sơ tiến bộ của ${name}</h2>
                <p class="text-slate-500 text-xs md:text-sm">Theo dõi điểm số qua các lần thi thử IKMC và mức độ khắc phục lỗ hổng kiến thức.</p>
              </div>
            </div>
            <button onclick="window.timoApp.switchTab('exam')" class="btn-nav btn-nav-green"><i class="fa-solid fa-play"></i> Làm bài thi mới</button>
          </div>
        </div>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          ${tile('#0F7A6E', '#E6FAF6', 'fa-file-pen', 'Bài thi đã làm', total, 'Lượt thi thử 75 phút')}
          ${tile('#D95F12', '#FFF1E6', 'fa-trophy', 'Tỉ lệ điểm cao nhất', `${Math.round(best)}<span class="text-base text-slate-400">%</span>`, 'So với điểm tối đa của đề')}
          ${tile('#7C3AED', '#F3E8FF', 'fa-gauge-high', 'Tỉ lệ trung bình', `${avg}<span class="text-base text-slate-400">%</span>`, 'Phong độ luyện thi')}
          ${tile('#E11D48', '#FFF1F2', 'fa-bullseye', 'Câu sai cần khắc phục', pending, 'Đang chờ phục thù')}
        </div>
        <div class="panel !p-0 overflow-hidden">
          <div class="p-5 border-b border-dashed border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <h3 class="font-black text-navy-950 text-base flex items-center gap-2"><span class="sec-ic"><i class="fa-solid fa-list-ol"></i></span><span>Lịch sử các lần thi thử IKMC</span></h3>
            <span class="text-xs text-slate-400 font-medium"><i class="fa-solid fa-cloud mr-1"></i>Lưu tự động trên Đám mây M32</span>
          </div>
          ${total === 0 ? `<div class="p-10 text-center text-slate-400 text-sm"><div class="mx-auto mb-3 w-16 opacity-60">${KANGAROO_SVG('w-16 h-16')}</div>Bạn chưa làm bài thi thử nào. Hãy nhấn "Thi thử 75 phút" để bắt đầu nhé!</div>` : `
          <div class="hidden md:block overflow-x-auto"><table class="jr-table w-full text-left text-sm">
            <thead><tr>
              <th>Lần</th><th>Ngày thi</th><th>Tên bài thi</th><th>Điểm số</th><th>Đúng</th><th>Thời gian</th><th>Huy chương</th></tr></thead>
            <tbody>${rows}</tbody></table></div>
          <div class="md:hidden p-3 space-y-3">${mobRows}</div>`}
        </div>
      </div>`;
  }

  // ==========================================
  // CHẾ ĐỘ 5: BÍ KÍP IKMC
  // ==========================================
  renderFormulasView(container) {
    const tips = window.IKMC_TIPS || [];
    const palette = [['#0F7A6E', '#E6FAF6', '#A8EADD'], ['#D95F12', '#FFF1E6', '#FFD1A8'], ['#7C3AED', '#F3E8FF', '#DDD6FE'], ['#B45309', '#FEF9C3', '#FDE68A'], ['#DB2777', '#FCE7F3', '#FBCFE8'], ['#0284C7', '#E0F2FE', '#BAE6FD']];
    const catIdx = {};
    tips.forEach(f => { if (!(f.category in catIdx)) catIdx[f.category] = Object.keys(catIdx).length; });
    const cards = tips.map((f, idx) => {
      const p = palette[catIdx[f.category] % palette.length];
      return `
      <div class="tip-card" style="--cat:${p[0]};--cat-bg:${p[1]};--cat-bd:${p[2]}">
        <div class="flex items-center justify-between pb-3 border-b border-dashed border-slate-200">
          <span class="cat-pill">${f.category}</span>
          <span class="tip-no">Bí kíp #${idx + 1}</span>
        </div>
        <h3 class="text-lg font-extrabold text-navy-950 flex items-start gap-2"><i class="fa-solid fa-lightbulb mt-1" style="color:var(--cat)"></i><span>${f.title}</span></h3>
        <p class="text-sm text-slate-600 leading-relaxed">${f.summary}</p>
        <div class="tip-formula"><div class="text-sm md:text-base font-bold leading-relaxed">${f.formula}</div></div>
        <div class="tip-example"><strong class="text-navy-900 block mb-1 font-bold"><i class="fa-solid fa-pencil mr-1" style="color:#F7943F"></i>Ví dụ áp dụng:</strong>${f.example}</div>
      </div>`;
    }).join('');
    container.innerHTML = `
      <div class="space-y-6">
        <div class="page-hero hero-violet">
          ${DOODLES}
          <div class="relative flex items-center gap-4">
            <div class="hero-mascot hidden sm:flex">${KANGAROO_SVG('w-16 h-16')}<span class="hero-badge" style="background:#7C3AED"><i class="fa-solid fa-key"></i></span></div>
            <div>
              <span class="eyebrow"><i class="fa-solid fa-key"></i> Cheat Sheet IKMC ${this.cfg.LEVEL_NAME}</span>
              <h2 class="text-xl md:text-2xl font-black text-navy-950 mt-2">Cẩm nang luật thi & bí kíp làm bài IKMC ${this.cfg.GRADES}</h2>
              <p class="text-slate-500 text-xs md:text-sm mt-1">Luật tính điểm, chiến thuật làm bài và mẹo giải nhanh các dạng bài hay gặp trong đề Kangaroo.</p>
            </div>
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6">${cards}</div>
      </div>`;
  }

  // ==========================================
  // BẢNG NHÁP ĐIỆN TỬ (giống TIMO 6)
  // ==========================================
  setupScratchpad() {
    const canvas = document.getElementById('scratchpad-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const pos = (e) => { const r = canvas.getBoundingClientRect(); const x = e.clientX || (e.touches && e.touches[0].clientX); const y = e.clientY || (e.touches && e.touches[0].clientY); return [x - r.left, y - r.top]; };
    const start = (e) => { this.isDrawing = true; ctx.beginPath(); ctx.moveTo(...pos(e)); };
    const draw = (e) => {
      if (!this.isDrawing) return;
      ctx.lineWidth = this.isEraser ? this.scratchpadSize * 3 : this.scratchpadSize;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = this.isEraser ? '#ffffff' : this.scratchpadColor;
      ctx.lineTo(...pos(e)); ctx.stroke();
    };
    const stop = () => { this.isDrawing = false; ctx.closePath(); };
    canvas.addEventListener('mousedown', start); canvas.addEventListener('mousemove', draw); window.addEventListener('mouseup', stop);
    canvas.addEventListener('touchstart', (e) => { e.preventDefault(); start(e); }, { passive: false });
    canvas.addEventListener('touchmove', (e) => { e.preventDefault(); draw(e); }, { passive: false });
    canvas.addEventListener('touchend', stop);
    document.querySelectorAll('[data-color]').forEach(btn => btn.addEventListener('click', (e) => {
      this.isEraser = false; this.scratchpadColor = e.currentTarget.getAttribute('data-color');
      document.querySelectorAll('[data-color]').forEach(b => b.classList.remove('ring-2', 'ring-navy-900', 'scale-110'));
      e.currentTarget.classList.add('ring-2', 'ring-navy-900', 'scale-110');
    }));
    const er = document.getElementById('btn-tool-eraser');
    if (er) er.addEventListener('click', () => { this.isEraser = true; document.querySelectorAll('[data-color]').forEach(b => b.classList.remove('ring-2', 'ring-navy-900', 'scale-110')); });
    const cl = document.getElementById('btn-tool-clear');
    if (cl) cl.addEventListener('click', () => ctx.clearRect(0, 0, canvas.width, canvas.height));
  }

  resizeCanvas() { const c = document.getElementById('scratchpad-canvas'); if (c) { c.width = c.parentElement.clientWidth; c.height = c.parentElement.clientHeight; } }

  openScratchpadForQuestion() { const m = document.getElementById('scratchpad-modal'); if (m) { m.classList.remove('hidden'); this.resizeCanvas(); } }
}

document.addEventListener('DOMContentLoaded', () => { window.timoApp = new IkmcApp(); });
