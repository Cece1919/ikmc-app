// CLB TOÁN M32 - IKMC Practice App Engine (dựng theo khung app TIMO 6)
// Phiên bản 1.0: Luyện chuyên đề, Thi thử 75 phút, Sổ tay câu sai, Nhật ký, Bí kíp IKMC
// Khác TIMO: câu hỏi trắc nghiệm 5 phương án A – E, chấm điểm theo luật IKMC (3/4/5 điểm, câu sai trừ 1/4).

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

class IkmcApp {
  constructor() {
    this.cfg = window.IKMC_APP_CONFIG || {};
    this.mockExams = (typeof IKMC_MOCK_EXAMS !== 'undefined' && Array.isArray(IKMC_MOCK_EXAMS)) ? IKMC_MOCK_EXAMS : [];
    this.currentExamIndex = 0;
    this.data = this.mockExams[0];
    this.topicsData = (typeof IKMC_TOPICAL_PRACTICE !== 'undefined') ? IKMC_TOPICAL_PRACTICE : null;
    this.storage = window.m32Storage;
    this.currentMode = 'practice'; // 'practice' | 'exam' | 'mistakes' | 'journal' | 'formulas'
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
      btn.classList.toggle('text-navy-900', active); btn.classList.toggle('border-navy-900', active); btn.classList.toggle('font-bold', active);
      btn.classList.toggle('text-slate-500', !active); btn.classList.toggle('border-transparent', !active); btn.classList.toggle('font-medium', !active);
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
    return `<div class="text-slate-800 ${big ? 'text-base md:text-lg' : 'text-base'} leading-relaxed p-4 bg-slate-50 rounded-xl border border-slate-200">${vi}</div>`;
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
    return `<div class="grid ${lettersOnly ? 'grid-cols-5' : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3'} gap-2.5">` + LETTERS.slice(0, n).map((L, i) => {
      let cls = 'bg-white border-slate-200 text-slate-800 hover:border-navy-700 hover:bg-blue-50/50';
      let dot = 'bg-slate-100 text-navy-900';
      if (state.picked === L) { cls = 'bg-blue-50 border-navy-900 ring-2 ring-navy-900/20 text-navy-950'; dot = 'bg-navy-900 text-white'; }
      if (state.correct) {
        if (L === state.correct) { cls = 'bg-emerald-50 border-emerald-500 text-emerald-900'; dot = 'bg-emerald-600 text-white'; }
        else if (state.picked === L) { cls = 'bg-rose-50 border-rose-400 text-rose-900'; dot = 'bg-rose-600 text-white'; }
      }
      return `
        <button type="button" ${state.locked ? 'disabled' : `onclick="${handler}'${L}')"`}
          class="opt-btn w-full text-left px-3 py-2.5 rounded-xl border-2 font-semibold text-sm md:text-base transition-all flex items-center gap-2.5 ${lettersOnly ? 'justify-center' : ''} ${cls} ${state.locked ? 'cursor-default' : 'active:scale-[0.98]'}">
          <span class="w-8 h-8 flex-shrink-0 rounded-full flex items-center justify-center font-black text-sm ${dot}">${L}</span>
          ${lettersOnly ? '' : `<span>${this.optionText(q, i)}</span>`}
        </button>`;
    }).join('') + `</div>`;
  }

  answerLabel(q) {
    if (!q.answer) return 'chờ bổ sung';
    return q.options ? `${q.answer} – ${q.options[LETTERS.indexOf(q.answer)]}` : q.answer;
  }

  solutionHtml(q, compact = false) {
    return `
      <div class="font-black text-navy-900 flex flex-wrap items-center justify-between gap-2 border-b border-blue-100 pb-2 mb-3">
        <span class="flex items-center gap-2"><i class="fa-solid fa-graduation-cap text-blue-700"></i> Lời giải chi tiết (CLB Toán M32)</span>
        <span class="text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">Đáp án: ${this.answerLabel(q)}</span>
      </div>
      <div class="text-slate-700 ${compact ? 'text-xs md:text-sm' : 'text-sm md:text-base'} leading-relaxed font-serif space-y-2">
        <div><strong class="font-sans text-navy-900">Phương pháp:</strong> <em>${q.hint}</em></div>
        <ol class="list-decimal pl-5 space-y-1">${q.steps.map(s => `<li>${s}</li>`).join('')}</ol>
        <div class="font-sans font-bold text-emerald-700">Đáp án chính xác: ${this.answerLabel(q)}</div>
        ${q.vocab && this.currentLang !== 'vi' ? `<div class="text-xs text-slate-500 italic font-sans"><i class="fa-solid fa-book-open mr-1"></i> Từ vựng: ${q.vocab}</div>` : ''}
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
          class="px-3.5 py-1.5 rounded-full text-xs md:text-sm font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap ${active ? 'bg-navy-900 text-white shadow-md ring-2 ring-navy-900/20' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'}">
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
              ${user ? `<div class="inline-flex items-center gap-2 mb-3 pl-1 pr-3.5 py-1 rounded-full bg-white/10 ring-1 ring-white/20 text-sm"><span class="w-7 h-7 rounded-full bg-white text-navy-900 flex items-center justify-center text-xs"><i class="fa-solid fa-user-graduate"></i></span><span class="text-teal-50/90">Học viên:</span><strong class="text-white">${user.fullName}</strong></div>` : ''}
              <p class="text-white/85 text-sm md:text-base leading-relaxed max-w-3xl">
                ${allQs.length} câu hỏi trắc nghiệm từ ${this.mockExams.length} đề (đề thật IKMC 2021 – 2026 và 2 đề tự luyện), chia theo 5 dạng bài đặc trưng, có phương pháp và lời giải chi tiết từng câu.
              </p>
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
            <select onchange="window.timoApp.setSource(this.value)" class="px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white text-navy-900 font-bold text-xs">${srcOptions}</select>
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
        <div class="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 flex flex-wrap items-center justify-between gap-2 text-sm animate-fade-in">
          <div class="flex items-center gap-2 font-bold"><i class="fa-solid fa-circle-check text-emerald-600 text-lg"></i>
            <span>Xuất sắc! Đáp án chính xác: <span class="underline font-black text-emerald-900">${this.answerLabel(q)}</span></span></div>
          <button onclick="window.timoApp.toggleSolution(${q.id})" class="text-xs font-semibold text-emerald-700 hover:text-emerald-900 underline">Xem lời giải chi tiết</button>
        </div>` : `
        <div class="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 flex flex-wrap items-center justify-between gap-2 text-sm animate-fade-in">
          <div class="flex items-center gap-2 font-semibold"><i class="fa-solid fa-circle-xmark text-rose-600 text-lg"></i>
            <span>Chưa chính xác! Câu này đã được lưu vào Sổ tay câu sai của bạn.</span></div>
          <div class="flex gap-2">
            <button onclick="window.timoApp.retryPractice(${q.id})" class="text-xs font-bold text-navy-900 bg-white border border-slate-200 hover:bg-slate-50 px-3 py-1 rounded-lg"><i class="fa-solid fa-rotate-left mr-1"></i> Làm lại</button>
            <button onclick="window.timoApp.toggleHint(${q.id})" class="text-xs font-bold text-amber-700 bg-amber-100 hover:bg-amber-200 px-3 py-1 rounded-lg"><i class="fa-solid fa-lightbulb mr-1"></i> Xem gợi ý</button>
          </div>
        </div>`;
    }
    const optState = st.checked ? { picked: st.answer, correct: st.isCorrect ? st.answer : null, locked: st.isCorrect } : {};
    return `
      <div id="q-card-${q.id}" class="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all p-5 md:p-6 relative">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-4 border-b border-slate-100 pb-3">
          <div class="flex flex-wrap items-center gap-2.5">
            <span class="w-8 h-8 rounded-xl bg-navy-900 text-white font-extrabold flex items-center justify-center text-sm shadow">${q.topicIndex || q.qNum}</span>
            <span class="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-slate-100 text-slate-700">${q.category}</span>
            <span class="inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200"><i class="fa-solid fa-bookmark mr-1 text-blue-500"></i>${q.source} · ${q.points} điểm</span>
          </div>
          <div class="flex items-center gap-2">
            ${m ? `<span class="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-full flex items-center gap-1"><i class="fa-solid fa-triangle-exclamation"></i> Sai ${m.count} lần</span>` : ''}
            <button onclick="window.timoApp.toggleHint(${q.id})" class="text-xs font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1"><i class="fa-regular fa-lightbulb"></i> Gợi ý</button>
            <button onclick="window.timoApp.openScratchpadForQuestion(${q.id})" class="text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1"><i class="fa-solid fa-pen-to-square"></i> Nháp</button>
          </div>
        </div>
        ${this.questionTextHtml(q)}
        ${this.figuresHtml(q)}
        <div class="mt-4 pt-4 border-t border-slate-100 space-y-3">
          <div class="flex items-center justify-between gap-3">
            <span class="text-xs font-bold text-slate-500 uppercase tracking-wider">Chọn đáp án:</span>
            <button onclick="window.timoApp.toggleSolution(${q.id})" class="text-xs md:text-sm font-semibold text-slate-600 hover:text-navy-900 flex items-center gap-1">
              <span>Lời giải chi tiết</span><i class="fa-solid fa-chevron-down text-[10px] transition-transform" id="sol-icon-${q.id}"></i>
            </button>
          </div>
          ${this.optionsHtml(q, `window.timoApp.checkPracticeAnswer(${q.id}, `, optState)}
        </div>
        <div class="mt-3">${feedback}</div>
        <div id="hint-box-${q.id}" class="hidden mt-3 p-4 bg-amber-50/80 border border-amber-200 rounded-xl text-slate-800 text-sm">
          <div class="font-bold text-amber-900 flex items-center gap-1.5 mb-1"><i class="fa-solid fa-lightbulb text-amber-500"></i> Gợi ý tư duy:</div>
          <div class="text-slate-700 leading-relaxed font-serif">${q.hint}</div>
        </div>
        <div id="solution-box-${q.id}" class="hidden mt-4 p-5 bg-gradient-to-br from-slate-50 to-blue-50/30 border border-blue-200 rounded-2xl">${this.solutionHtml(q)}</div>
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
          <div onclick="window.timoApp.selectExam(${idx})"
            class="cursor-pointer p-3.5 md:p-4 rounded-2xl border-2 transition-all flex items-center justify-between text-left ${sel ? 'border-navy-900 bg-blue-50/70 shadow-md ring-2 ring-navy-900/10' : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'}">
            <div class="flex items-center gap-3">
              <div class="w-11 h-11 rounded-xl ${sel ? 'bg-navy-900 text-white' : (ex.isPractice ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700')} font-black flex items-center justify-center text-xs shadow-sm flex-shrink-0">Đề ${idx + 1}</div>
              <div>
                <div class="font-extrabold text-navy-950 text-sm md:text-base">${ex.title.replace(/^Đề số \d+: /, '')}</div>
                <div class="text-xs text-slate-500 font-medium">${ex.totalQuestions} câu trắc nghiệm • ${ex.timeMinutes} phút • tối đa ${ex.maxScore} điểm${b ? ` • <span class="text-emerald-700 font-bold">Điểm cao nhất: ${this.fmt(b.score)}</span>` : ''}</div>
              </div>
            </div>
            <div class="flex-shrink-0 ml-2">
              ${sel ? '<span class="px-3 py-1.5 rounded-xl text-xs font-bold bg-navy-900 text-white flex items-center gap-1 shadow-sm"><i class="fa-solid fa-check"></i><span class="hidden sm:inline"> Đang chọn</span></span>'
                    : '<span class="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 text-slate-600 hover:bg-slate-200 whitespace-nowrap">Chọn<span class="hidden sm:inline"> đề này</span></span>'}
            </div>
          </div>`;
      }).join('');
      const ex = this.data;
      container.innerHTML = `
        <div class="max-w-3xl mx-auto bg-white rounded-3xl border border-slate-200 shadow-xl p-6 md:p-10 text-center space-y-6">
          <div class="w-20 h-20 mx-auto rounded-3xl bg-navy-900 text-white flex items-center justify-center text-3xl shadow-lg shadow-navy-950/20"><i class="fa-solid fa-stopwatch"></i></div>
          <div>
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-blue-100 text-navy-900 mb-2">Phòng thi giả lập IKMC</span>
            <h2 class="text-2xl md:text-3xl font-black text-navy-950 tracking-tight">Thi thử Kangaroo IKMC ${this.cfg.LEVEL_NAME} (${this.cfg.GRADES})</h2>
            <p class="text-slate-500 text-sm md:text-base mt-2">${this.mockExams.length} đề: đề thật IKMC 2021 – 2026 (song ngữ) và 2 đề tự luyện | Bản quyền biên soạn CLB Toán M32</p>
          </div>
          <div class="text-left space-y-2.5">
            <label class="text-xs font-extrabold uppercase tracking-wider text-slate-500 block"><i class="fa-solid fa-layer-group text-blue-600 mr-1"></i> Chọn đề thi:</label>
            <div class="space-y-2">${selector}</div>
          </div>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4 py-2 text-left">
            <div class="p-4 bg-slate-50 rounded-2xl border border-slate-200"><div class="text-slate-400 text-xs font-bold uppercase">Thời gian</div><div class="text-xl font-black text-navy-900 mt-1">${ex.timeMinutes} Phút</div><div class="text-[11px] text-slate-500">Đếm ngược liên tục</div></div>
            <div class="p-4 bg-slate-50 rounded-2xl border border-slate-200"><div class="text-slate-400 text-xs font-bold uppercase">Số lượng câu</div><div class="text-xl font-black text-navy-900 mt-1">${ex.totalQuestions} Câu</div><div class="text-[11px] text-slate-500">3 phần 3 – 4 – 5 điểm</div></div>
            <div class="p-4 bg-slate-50 rounded-2xl border border-slate-200"><div class="text-slate-400 text-xs font-bold uppercase">Thang điểm</div><div class="text-xl font-black text-navy-900 mt-1">${ex.maxScore} Điểm</div><div class="text-[11px] text-slate-500">Tặng sẵn ${ex.totalQuestions} điểm</div></div>
            <div class="p-4 bg-slate-50 rounded-2xl border border-slate-200"><div class="text-slate-400 text-xs font-bold uppercase">Hình thức</div><div class="text-xl font-black text-navy-900 mt-1">Trắc nghiệm</div><div class="text-[11px] text-slate-500">5 phương án A – E</div></div>
          </div>
          <div class="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-left text-xs md:text-sm text-amber-900 space-y-1.5">
            <div class="font-bold flex items-center gap-1.5 text-amber-950"><i class="fa-solid fa-circle-info text-amber-600"></i> Quy chế phòng thi IKMC:</div>
            <ul class="list-disc list-inside space-y-1 text-slate-700 font-serif">
              <li>Không dùng máy tính bỏ túi. Mỗi câu chỉ chọn 1 đáp án A, B, C, D hoặc E.</li>
              <li>Câu đúng được 3, 4 hoặc 5 điểm theo phần. Câu sai bị trừ 1/4 số điểm của câu đó.</li>
              <li>Câu bỏ trống không được điểm và không bị trừ. Không chắc chắn thì nên bỏ trống.</li>
              <li>Dùng nút "Bảng nháp" ở góc trên nếu cần tính toán hoặc vẽ hình.</li>
            </ul>
          </div>
          <button onclick="window.timoApp.startExam()" class="w-full md:w-auto px-10 py-4 bg-gradient-to-r from-navy-900 to-blue-800 hover:from-navy-800 hover:to-blue-700 text-white font-extrabold text-base md:text-lg rounded-2xl shadow-xl shadow-navy-900/25 transition-all transform hover:-translate-y-0.5 active:translate-y-0">
            <i class="fa-solid fa-play mr-2"></i> Bắt đầu làm ${ex.title.replace(/^Đề số \d+: /, '')} ngay
          </button>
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
      let c = 'bg-slate-100 text-slate-700 border-slate-200';
      if (fl) c = 'bg-amber-400 text-navy-950 font-bold border-amber-500 shadow-sm';
      else if (isAns) c = 'bg-emerald-600 text-white font-bold border-emerald-700';
      if (isCur) c += ' ring-2 ring-navy-900 ring-offset-2';
      return `<button onclick="window.timoApp.jumpToQuestion(${idx})" class="w-9 h-9 rounded-xl border text-xs font-bold transition-all flex items-center justify-center relative ${c}">${idx + 1}${fl ? '<span class="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-600 rounded-full"></span>' : ''}</button>`;
    }).join('');

    container.innerHTML = `
      <div class="space-y-6">
        <div class="bg-navy-900 text-white rounded-2xl p-4 md:p-5 shadow-xl flex items-center justify-between sticky top-4 z-20">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-lg"><i class="fa-solid fa-clock-rotate-left"></i></div>
            <div>
              <div class="text-xs text-slate-300 uppercase tracking-wider font-semibold">Thời gian còn lại</div>
              <div id="exam-timer-display" class="text-xl md:text-2xl font-black font-mono tracking-tight text-amber-400">${this.formatTime(this.examState.timeRemaining)}</div>
            </div>
          </div>
          <div class="hidden sm:flex items-center gap-4">
            <div class="text-right"><div class="text-xs text-slate-300 font-semibold">Tiến độ làm bài</div><div class="text-base font-bold">${answered} / ${N} câu</div></div>
            <div class="w-24 bg-white/20 rounded-full h-2 overflow-hidden"><div class="bg-emerald-400 h-full rounded-full transition-all" style="width:${(answered / N) * 100}%"></div></div>
          </div>
          <button onclick="window.timoApp.confirmSubmitExam()" class="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-navy-950 font-black text-xs md:text-sm rounded-xl shadow-lg transition-all active:scale-95 flex items-center gap-1.5"><i class="fa-solid fa-paper-plane"></i><span>Nộp bài</span></button>
        </div>
        <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div class="lg:col-span-3 space-y-6 min-w-0">
            <div class="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 md:p-8 relative">
              <div class="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100">
                <div class="flex items-center gap-3">
                  <span class="px-3.5 h-8 rounded-xl bg-navy-900 text-white font-black flex items-center justify-center text-sm shadow whitespace-nowrap">Câu ${cur.qNum}</span>
                  <div>
                    <div class="text-xs font-bold text-slate-700 uppercase tracking-wider">${cur.skip ? 'Không tính điểm' : cur.points + ' điểm'}</div>
                    <div class="text-[11px] text-slate-400">${cur.category}</div>
                  </div>
                </div>
                <div class="flex items-center gap-2">
                  <button onclick="window.timoApp.toggleExamFlag(${cur.id})" class="px-3 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 ${flagged ? 'bg-amber-400 text-navy-950 border-amber-500 shadow' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}">
                    <i class="fa-${flagged ? 'solid' : 'regular'} fa-flag text-sm"></i><span>${flagged ? 'Đã đánh dấu' : 'Xem lại sau'}</span></button>
                  <button onclick="window.timoApp.openScratchpadForQuestion(${cur.id})" class="px-3 py-1.5 rounded-xl text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition-colors flex items-center gap-1.5"><i class="fa-solid fa-pen-nib"></i><span>Nháp</span></button>
                </div>
              </div>
              ${this.questionTextHtml(cur, true)}
              ${this.figuresHtml(cur)}
              <div class="mt-6 pt-6 border-t border-slate-100">
                <div class="flex items-center justify-between mb-2">
                  <label class="block text-xs font-bold text-slate-600 uppercase tracking-wider">Đáp án của bạn:</label>
                  ${this.examState.answers[cur.id] ? `<button onclick="window.timoApp.saveExamAnswer(${cur.id}, '')" class="text-xs font-semibold text-slate-500 hover:text-rose-600"><i class="fa-solid fa-eraser mr-1"></i> Bỏ chọn</button>` : ''}
                </div>
                ${this.optionsHtml(cur, `window.timoApp.saveExamAnswer(${cur.id}, `, { picked: this.examState.answers[cur.id] })}
              </div>
              <div class="mt-8 pt-4 border-t border-slate-100 flex items-center justify-between">
                <button onclick="window.timoApp.prevExamQuestion()" ${this.examState.currentQuestionIndex === 0 ? 'disabled' : ''} class="px-4 md:px-5 py-2.5 rounded-xl text-sm font-bold border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center gap-2"><i class="fa-solid fa-arrow-left"></i> Câu trước</button>
                <span class="text-xs font-semibold text-slate-400">Câu ${this.examState.currentQuestionIndex + 1} / ${N}</span>
                ${this.examState.currentQuestionIndex === N - 1
                  ? `<button onclick="window.timoApp.confirmSubmitExam()" class="px-4 md:px-5 py-2.5 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md transition-all flex items-center gap-2">Nộp bài <i class="fa-solid fa-check-double"></i></button>`
                  : `<button onclick="window.timoApp.nextExamQuestion()" class="px-4 md:px-5 py-2.5 rounded-xl text-sm font-bold bg-navy-900 hover:bg-navy-800 text-white shadow-md transition-all flex items-center gap-2">Câu tiếp <i class="fa-solid fa-arrow-right"></i></button>`}
              </div>
            </div>
          </div>
          <div class="space-y-4">
            <div class="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 space-y-4">
              <h3 class="font-extrabold text-navy-950 text-sm flex items-center justify-between"><span>Danh sách câu hỏi</span><span class="text-xs font-semibold text-slate-400">${answered}/${N} đã làm</span></h3>
              <div class="grid grid-cols-6 sm:grid-cols-8 lg:grid-cols-5 gap-2">${chips}</div>
              <div class="pt-3 border-t border-slate-100 space-y-2 text-xs text-slate-500 font-medium">
                <div class="flex items-center gap-2"><span class="w-3.5 h-3.5 rounded-md bg-emerald-600"></span> Đã chọn đáp án</div>
                <div class="flex items-center gap-2"><span class="w-3.5 h-3.5 rounded-md bg-amber-400"></span> Đã đánh dấu xem lại</div>
                <div class="flex items-center gap-2"><span class="w-3.5 h-3.5 rounded-md bg-slate-100 border border-slate-200"></span> Chưa trả lời</div>
              </div>
              <button onclick="window.timoApp.confirmSubmitExam()" class="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm rounded-xl shadow-md transition-all active:scale-95 flex items-center justify-center gap-2"><i class="fa-solid fa-check-double"></i> Nộp bài thi</button>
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
    const catCards = Object.values(res.categoryScores).filter(c => c.total).map(c => `
      <div class="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-1.5">
        <div class="flex items-center justify-between gap-2 text-xs font-bold text-slate-700"><span>${c.name}</span><span class="text-navy-900 whitespace-nowrap">${c.correct}/${c.total} câu</span></div>
        <div class="w-full bg-slate-200 h-2 rounded-full overflow-hidden"><div class="bg-navy-900 h-full rounded-full transition-all" style="width:${(c.correct / c.total) * 100}%"></div></div>
      </div>`).join('');
    const badge = { ok: ['bg-emerald-100 text-emerald-800', 'fa-check', 'Đúng'], bad: ['bg-rose-100 text-rose-800', 'fa-xmark', 'Sai'], blank: ['bg-slate-100 text-slate-600', 'fa-minus', 'Bỏ trống'], void: ['bg-slate-100 text-slate-600', 'fa-minus', 'Không tính điểm'] };
    const review = res.details.map(d => {
      const q = d.q, b = badge[d.status];
      const pts = d.status === 'ok' ? ` (+${q.points}đ)` : (d.status === 'bad' ? ` (−${this.fmt(q.points / 4)}đ)` : '');
      return `
        <div class="p-4 rounded-2xl border ${d.status === 'ok' ? 'bg-emerald-50/40 border-emerald-200' : (d.status === 'bad' ? 'bg-rose-50/40 border-rose-200' : 'bg-slate-50 border-slate-200')} space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="font-bold text-sm text-navy-950">Câu ${q.qNum}: ${q.category}</span>
            <span class="text-xs font-extrabold px-2.5 py-1 rounded-full whitespace-nowrap ${b[0]}"><i class="fa-solid ${b[1]} mr-1"></i> ${b[2]}${pts}</span>
          </div>
          <div class="text-xs text-slate-600 font-serif line-clamp-3">${this.currentLang === 'en' && q.questionEn ? q.questionEn : q.questionVi}</div>
          <div class="flex flex-wrap items-center gap-4 text-xs pt-2 border-t border-slate-200/60">
            <div>Bạn chọn: <strong class="${d.status === 'ok' ? 'text-emerald-700' : 'text-rose-700'}">${d.userAns}</strong></div>
            <div>Đáp án đúng: <strong class="text-navy-900">${this.answerLabel(q)}</strong></div>
            <button onclick="window.timoApp.toggleSolution(${q.id})" class="text-blue-700 font-bold hover:underline ml-auto">Xem đề & lời giải chi tiết</button>
          </div>
          <div id="solution-box-${q.id}" class="hidden mt-3 p-4 bg-white rounded-xl border border-slate-200">
            ${this.questionTextHtml(q)}${this.figuresHtml(q)}
            ${q.options ? `<div class="text-sm text-slate-700 mb-3 flex flex-wrap gap-x-5 gap-y-1">${q.options.map((o, i) => `<span><b>(${LETTERS[i]})</b> ${o}</span>`).join('')}</div>` : ''}
            ${this.solutionHtml(q, true)}
          </div>
        </div>`;
    }).join('');
    container.innerHTML = `
      <div class="max-w-4xl mx-auto space-y-8 animate-fade-in">
        <div class="bg-gradient-to-br from-navy-900 via-navy-800 to-blue-900 rounded-3xl p-6 md:p-10 text-white shadow-2xl text-center space-y-6 relative overflow-hidden">
          <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-400 text-navy-950 shadow"><i class="fa-solid ${res.medal.icon}"></i> ${res.medal.name}</div>
          <div>
            <div class="text-slate-300 text-sm font-semibold uppercase tracking-wider">${res.title}</div>
            <div class="text-5xl md:text-7xl font-black text-amber-400 tracking-tight mt-1 font-mono">${this.fmt(res.score)} <span class="text-2xl md:text-3xl font-bold text-white">/ ${res.maxScore}</span></div>
            <p class="text-slate-300 text-sm mt-2">Đúng <strong>${res.correctCount}</strong>, sai <strong>${res.wrongCount}</strong>, bỏ trống <strong>${res.blankCount}</strong> / ${res.totalQuestions} câu · Thời gian <strong>${res.timeSpent}</strong></p>
            <p class="text-slate-400 text-xs mt-1">Cách tính IKMC: ${res.totalQuestions} điểm tặng sẵn + điểm câu đúng − 1/4 điểm mỗi câu sai.</p>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-${Math.min(5, Object.values(res.categoryScores).filter(c => c.total).length)} gap-3 pt-4 border-t border-white/10 text-left text-slate-900">${catCards}</div>
          <div class="pt-4 flex flex-wrap items-center justify-center gap-3">
            <button onclick="window.timoApp.startExam()" class="px-6 py-3 bg-white text-navy-900 hover:bg-slate-100 font-extrabold text-sm rounded-xl shadow-lg transition-all"><i class="fa-solid fa-rotate-right mr-1.5"></i> Thi lại đề này</button>
            <button onclick="window.timoApp.backToExamList()" class="px-6 py-3 bg-white/20 hover:bg-white/30 text-white font-extrabold text-sm rounded-xl shadow-lg transition-all"><i class="fa-solid fa-layer-group mr-1.5"></i> Đổi đề thi khác</button>
            <button onclick="window.timoApp.switchTab('journal')" class="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white font-extrabold text-sm rounded-xl shadow-lg transition-all"><i class="fa-solid fa-chart-line mr-1.5"></i> Xem nhật ký thi</button>
          </div>
        </div>
        ${this.cfg.HOTLINE ? `<div class="p-4 md:p-5 bg-amber-50 border border-amber-200 rounded-2xl text-sm text-amber-950 flex flex-wrap items-center justify-between gap-3">
          <div><strong>CLB Toán M32</strong> mở lớp luyện thi IKMC online (10 – 15 bạn/lớp). Phụ huynh nhắn Zalo <strong>${this.cfg.HOTLINE}</strong> để được tư vấn lộ trình theo kết quả của con.</div>
          <a href="https://zalo.me/${this.cfg.HOTLINE}" target="_blank" rel="noopener" class="px-4 py-2 bg-navy-900 hover:bg-navy-800 text-white font-bold text-sm rounded-xl whitespace-nowrap"><i class="fa-solid fa-comment-dots mr-1"></i> Nhắn Zalo</a></div>` : ''}
        <div class="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 md:p-8 space-y-4">
          <h3 class="text-lg font-black text-navy-950 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <span>Chi tiết đối chiếu kết quả ${res.totalQuestions} câu hỏi</span><span class="text-xs text-slate-400 font-medium">Bấm "Xem đề & lời giải chi tiết" dưới mỗi câu</span></h3>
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
        <div class="max-w-2xl mx-auto bg-white rounded-3xl border border-slate-200 shadow-sm p-10 text-center space-y-4">
          <div class="w-16 h-16 mx-auto rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-3xl"><i class="fa-solid fa-shield-heart"></i></div>
          <h2 class="text-xl font-extrabold text-navy-950">Tuyệt vời, ${name}! Sổ tay câu sai đang trống</h2>
          <p class="text-slate-500 text-sm">Bạn chưa có câu hỏi nào bị làm sai, hoặc bạn đã ôn lại và làm đúng tất cả các câu trước đó!</p>
          <button onclick="window.timoApp.switchTab('practice')" class="px-6 py-2.5 bg-navy-900 text-white font-bold text-sm rounded-xl shadow hover:bg-navy-800 transition-all">Luyện tập các câu hỏi khác</button>
        </div>`;
      return;
    }
    const cards = qsM.map(q => {
      const m = mistakes[q.id];
      return `
        <div id="mistake-card-${q.id}" class="bg-white rounded-2xl border-2 border-rose-100 shadow-sm hover:shadow-md transition-all p-5 md:p-6 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div class="flex flex-wrap items-center gap-2.5">
              <span class="w-8 h-8 rounded-xl bg-rose-600 text-white font-black flex items-center justify-center text-sm shadow">${q.qNum}</span>
              <span class="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-rose-50 text-rose-700 border border-rose-200">${q.category}</span>
              <span class="inline-flex px-2 py-0.5 rounded text-[11px] font-semibold bg-rose-100/50 text-rose-800 border border-rose-200">${q.source}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-xs font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-xl"><i class="fa-solid fa-rotate-left mr-1"></i> Đã sai ${m.count} lần</span>
              <button onclick="window.timoApp.openScratchpadForQuestion(${q.id})" class="px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold rounded-lg"><i class="fa-solid fa-pen-to-square"></i> Nháp</button>
            </div>
          </div>
          ${this.questionTextHtml(q)}
          ${this.figuresHtml(q)}
          <div class="p-4 bg-rose-50/60 rounded-xl border border-rose-200 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-600">
              <span>Lần làm trước bạn chọn: <strong class="text-rose-700">${m.wrongAnswer || '(Bỏ trống)'}</strong></span>
              <span class="text-[11px] text-slate-400">Ghi nhận: ${m.lastDate || ''}</span>
            </div>
            <div class="text-xs font-bold text-slate-600">Phục thù: chọn lại đáp án đúng</div>
            ${this.optionsHtml(q, `window.timoApp.retryMistakeAnswer(${q.id}, `)}
            <div class="text-right"><button onclick="window.timoApp.toggleSolution(${q.id})" class="px-3 py-2 bg-white text-slate-600 border border-slate-200 text-xs font-bold rounded-xl hover:bg-slate-50">Xem giải</button></div>
          </div>
          <div id="solution-box-${q.id}" class="hidden p-4 bg-slate-50 border border-slate-200 rounded-xl">${this.solutionHtml(q, true)}</div>
        </div>`;
    }).join('');
    container.innerHTML = `
      <div class="space-y-6">
        <div class="bg-gradient-to-r from-rose-900 to-red-800 rounded-2xl p-6 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/20 text-white mb-2"><i class="fa-solid fa-cloud-arrow-up"></i> Sổ tay đám mây của ${name}</span>
            <h2 class="text-xl md:text-2xl font-black">Sổ tay câu sai (${qsM.length} câu cần phục thù)</h2>
            <p class="text-rose-100 text-xs md:text-sm mt-1">Gồm các câu bạn làm sai hoặc bỏ trống. Khi chọn đúng đáp án ở ô "Phục thù", câu hỏi sẽ tự động được xóa khỏi sổ tay!</p>
          </div>
          <button onclick="if(confirm('Bạn có chắc chắn muốn xóa toàn bộ câu sai trong sổ tay của bạn?')) { window.timoApp.storage.clearAllMistakes(); window.timoApp.renderCurrentView(); window.timoApp.renderHeaderStats(); }"
            class="text-xs font-bold bg-white/10 hover:bg-white/20 text-white px-3.5 py-2 rounded-xl transition-colors whitespace-nowrap border border-white/20"><i class="fa-solid fa-trash-can mr-1"></i> Xóa sổ tay</button>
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
    const rows = history.map((h, idx) => {
      const p = pctOf(h);
      return `
      <tr class="border-b border-slate-100 hover:bg-slate-50/80 transition-colors">
        <td class="py-3.5 px-4 font-bold text-slate-400 text-xs">#${total - idx}</td>
        <td class="py-3.5 px-4 text-xs font-semibold text-slate-700"><div>${h.date}</div><div class="text-[11px] text-slate-400">${h.time}</div></td>
        <td class="py-3.5 px-4 text-sm font-bold text-navy-950">${h.title}</td>
        <td class="py-3.5 px-4 font-mono font-black text-base ${p >= 80 ? 'text-amber-600' : (p >= 60 ? 'text-blue-700' : 'text-slate-700')}">${this.fmt(h.score)}/${h.maxScore || 120}</td>
        <td class="py-3.5 px-4 text-xs font-semibold text-slate-600">${h.correctCount}/${h.totalQuestions} câu</td>
        <td class="py-3.5 px-4 text-xs font-mono text-slate-500">${h.timeSpent}</td>
        <td class="py-3.5 px-4"><span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap ${p >= 80 ? 'bg-amber-100 text-amber-800' : (p >= 60 ? 'bg-slate-100 text-slate-800' : 'bg-orange-100 text-orange-800')}">
          <i class="fa-solid ${h.medal ? h.medal.icon : 'fa-award'}"></i> ${h.medal ? h.medal.name.split('(')[0] : 'Hoàn thành'}</span></td>
      </tr>`;
    }).join('');
    container.innerHTML = `
      <div class="space-y-6">
        <div class="bg-gradient-to-r from-navy-950 via-navy-900 to-blue-900 rounded-3xl p-6 md:p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-2xl font-bold"><i class="fa-solid fa-chart-line text-amber-400"></i></div>
            <div>
              <span class="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-blue-500/30 text-blue-200 border border-blue-400/30 mb-1">Nhật ký học tập cá nhân</span>
              <h2 class="text-xl md:text-3xl font-black tracking-tight">Hồ sơ tiến bộ của ${name}</h2>
              <p class="text-slate-300 text-xs md:text-sm">Theo dõi điểm số qua các lần thi thử IKMC và mức độ khắc phục lỗ hổng kiến thức.</p>
            </div>
          </div>
          <button onclick="window.timoApp.switchTab('exam')" class="px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-navy-950 font-black text-xs md:text-sm rounded-xl shadow-lg transition-all active:scale-95 whitespace-nowrap"><i class="fa-solid fa-play mr-1.5"></i> Làm bài thi mới</button>
        </div>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm"><div class="text-slate-400 text-xs font-bold uppercase tracking-wider">Bài thi đã làm</div><div class="text-3xl font-black text-navy-950 mt-1 font-mono">${total}</div><div class="text-[11px] text-slate-500 mt-0.5">Lượt thi thử 75 phút</div></div>
          <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm"><div class="text-slate-400 text-xs font-bold uppercase tracking-wider">Tỉ lệ điểm cao nhất</div><div class="text-3xl font-black text-amber-500 mt-1 font-mono">${Math.round(best)}<span class="text-base text-slate-400">%</span></div><div class="text-[11px] text-slate-500 mt-0.5">So với điểm tối đa của đề</div></div>
          <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm"><div class="text-slate-400 text-xs font-bold uppercase tracking-wider">Tỉ lệ trung bình</div><div class="text-3xl font-black text-blue-700 mt-1 font-mono">${avg}<span class="text-base text-slate-400">%</span></div><div class="text-[11px] text-slate-500 mt-0.5">Phong độ luyện thi</div></div>
          <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm"><div class="text-slate-400 text-xs font-bold uppercase tracking-wider">Câu sai cần khắc phục</div><div class="text-3xl font-black text-rose-600 mt-1 font-mono">${pending}</div><div class="text-[11px] text-slate-500 mt-0.5">Đang chờ phục thù</div></div>
        </div>
        <div class="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div class="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <h3 class="font-black text-navy-950 text-base flex items-center gap-2"><i class="fa-solid fa-list-ol text-blue-600"></i><span>Lịch sử các lần thi thử IKMC</span></h3>
            <span class="text-xs text-slate-400 font-medium">Lưu tự động trên Đám mây M32</span>
          </div>
          ${total === 0 ? `<div class="p-10 text-center text-slate-400 text-sm"><i class="fa-solid fa-clock-rotate-left text-3xl mb-2 block text-slate-300"></i>Bạn chưa làm bài thi thử nào. Hãy nhấn "Thi thử 75 phút" để bắt đầu nhé!</div>` : `
          <div class="overflow-x-auto"><table class="w-full text-left text-sm">
            <thead class="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200"><tr>
              <th class="py-3 px-4">Lần</th><th class="py-3 px-4">Ngày thi</th><th class="py-3 px-4">Tên bài thi</th><th class="py-3 px-4">Điểm số</th><th class="py-3 px-4">Đúng</th><th class="py-3 px-4">Thời gian</th><th class="py-3 px-4">Huy chương</th></tr></thead>
            <tbody>${rows}</tbody></table></div>`}
        </div>
      </div>`;
  }

  // ==========================================
  // CHẾ ĐỘ 5: BÍ KÍP IKMC
  // ==========================================
  renderFormulasView(container) {
    const tips = window.IKMC_TIPS || [];
    const cards = tips.map((f, idx) => `
      <div class="bg-white rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-all p-6 space-y-4">
        <div class="flex items-center justify-between border-b border-slate-100 pb-3">
          <span class="px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-navy-900 uppercase tracking-wider">${f.category}</span>
          <span class="text-xs text-slate-400 font-semibold">Bí kíp #${idx + 1}</span>
        </div>
        <h3 class="text-lg font-extrabold text-navy-950 font-serif">${f.title}</h3>
        <p class="text-sm text-slate-600 leading-relaxed font-serif">${f.summary}</p>
        <div class="p-4 bg-gradient-to-r from-blue-900 to-navy-900 text-white rounded-2xl text-center shadow-inner"><div class="text-sm md:text-base font-bold leading-relaxed">${f.formula}</div></div>
        <div class="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-700 leading-relaxed font-serif"><strong class="text-navy-900 block font-sans mb-1 font-bold">Ví dụ áp dụng:</strong>${f.example}</div>
      </div>`).join('');
    container.innerHTML = `
      <div class="space-y-6">
        <div class="bg-gradient-to-r from-navy-900 via-blue-900 to-indigo-900 rounded-2xl p-6 text-white shadow-xl">
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-400 text-navy-950 mb-2 shadow"><i class="fa-solid fa-key"></i> Cheat Sheet IKMC ${this.cfg.LEVEL_NAME}</span>
          <h2 class="text-xl md:text-2xl font-black">Cẩm nang luật thi & bí kíp làm bài IKMC ${this.cfg.GRADES}</h2>
          <p class="text-slate-200 text-xs md:text-sm mt-1">Luật tính điểm, chiến thuật làm bài và mẹo giải nhanh các dạng bài hay gặp trong đề Kangaroo.</p>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">${cards}</div>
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
