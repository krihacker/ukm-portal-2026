// teacher.js - Teacher dashboard + i18n

const I18N_T = {
  ar: {
    dir:'rtl', locale:'ar-DZ',
    'sb-univName':'جامعة قاصدي مرباح', 'sb-univSub':'ورقلة - بوابة الأستاذ',
    sideUserRole:'أستاذ', navTitle:'القائمة الرئيسية',
    navFormal:'الحصص الرسمية', navMakeup:'الحصص التعويضية', navOnline:'الحصص الإلكترونية',
    navAssign:'الواجبات', navSupport:'حصص التدعيم', navExams:'الامتحانات',
    navGuide:'الإرشادات', navRules:'قواعد الحصة', navProfile:'معلوماتي',
    logout:'تسجيل الخروج', welcomeHi:'مرحباً،', loading:'جاري تحميل البيانات...',
  },
  fr: {
    dir:'ltr', locale:'fr-FR',
    'sb-univName':'Univ. Kasdi Merbah', 'sb-univSub':'Ouargla - Portail Enseignant',
    sideUserRole:'Enseignant', navTitle:'Menu Principal',
    navFormal:'Cours Officiels', navMakeup:'Cours de Rattrapage', navOnline:'Cours en Ligne',
    navAssign:'Devoirs', navSupport:'Séances de Soutien', navExams:'Examens',
    navGuide:'Instructions', navRules:"Règles de Conduite", navProfile:'Mon Profil',
    logout:'Déconnexion', welcomeHi:'Bienvenue,', loading:'Chargement...',
  },
  en: {
    dir:'ltr', locale:'en-US',
    'sb-univName':'Kasdi Merbah Univ.', 'sb-univSub':'Ouargla - Teacher Portal',
    sideUserRole:'Teacher', navTitle:'Main Menu',
    navFormal:'Official Sessions', navMakeup:'Makeup Sessions', navOnline:'Online Sessions',
    navAssign:'Assignments', navSupport:'Support Sessions', navExams:'Exams',
    navGuide:'Guidelines', navRules:'Class Rules', navProfile:'My Profile',
    logout:'Logout', welcomeHi:'Welcome,', loading:'Loading...',
  }
};

let currentLang = localStorage.getItem('ukm_lang') || 'ar';

function setLang(lang) {
  currentLang = lang;
  localStorage.setItem('ukm_lang', lang);
  const t = I18N_T[lang];
  document.documentElement.lang = lang;
  document.documentElement.dir = t.dir;
  document.body.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const k = el.getAttribute('data-i18n');
    if (t[k]) el.textContent = t[k];
  });
  ['sb-univName','sb-univSub','sideUserRole','navTitle'].forEach(id => {
    const el = document.getElementById(id); if (el && t[id]) el.textContent = t[id];
  });
  ['slAr','slFr','slEn'].forEach(b => { const el = document.getElementById(b); if(el) el.classList.remove('active'); });
  const map = {ar:'slAr', fr:'slFr', en:'slEn'};
  const btn = document.getElementById(map[lang]); if (btn) btn.classList.add('active');
}

let dashData = {};
let userData = {};

async function init() {
  const me = await fetch('/api/auth/me').then(r => r.json());
  if (!me.success || me.user.role !== 'teacher') { window.location.href = '/'; return; }
  userData = me.user;

  document.getElementById('sideUserName').textContent = userData.name;
  document.getElementById('sideUserAvatar').textContent = userData.name[0];
  document.getElementById('welcomeName').textContent = userData.name;
  document.getElementById('welcomeInfo').textContent = `${userData.department || ''} - ${userData.specialty || ''}`;
  const t = I18N_T[currentLang];
  document.getElementById('currentDate').textContent = new Date().toLocaleDateString(t.locale, { weekday:'long', year:'numeric', month:'long', day:'numeric' });
  setLang(currentLang);

  await loadDashboard();
}

async function loadDashboard() {
  const res = await fetch('/api/teacher/dashboard');
  const json = await res.json();
  if (!json.success) { window.location.href = '/'; return; }
  dashData = json.data;

  document.getElementById('loadingOverlay').style.display = 'none';
  document.getElementById('dashContent').style.display = 'block';

  renderAll();
}

function renderAll() {
  renderFormal();
  renderMakeup();
  renderOnline();
  renderAssign();
  renderSupport();
  renderExams();
  renderGuides();
  renderRules();
  renderProfile();
}

const dayOrder = ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس'];

function renderFormal() {
  const body = document.getElementById('formalBody');
  const items = dashData.formal || [];
  document.getElementById('formalEmpty').style.display = items.length ? 'none' : 'block';
  body.innerHTML = items.map(s => `
    <tr>
      <td><strong>${s.subject}</strong></td>
      <td><span class="badge ${s.session_type === 'محاضرة' ? 'badge-lecture' : s.session_type === 'أعمال موجهة' ? 'badge-td' : 'badge-tp'}">${s.session_type}</span></td>
      <td>${s.day}</td>
      <td>${s.start_time} - ${s.end_time}</td>
      <td>${s.room}</td>
      <td>${s.groupe}</td>
      <td>${s.department}</td>
      <td>${s.year}</td>
      <td><button class="btn-delete" onclick="deleteItem('formal_sessions',${s.id},'formal')">🗑</button></td>
    </tr>
  `).join('');
}

function renderMakeup() {
  const grid = document.getElementById('makeupGrid');
  const items = dashData.makeup || [];
  document.getElementById('makeupEmpty').style.display = items.length ? 'none' : 'block';
  grid.innerHTML = items.map(s => `
    <div class="info-card card-makeup">
      <div class="card-subject">🔄 ${s.subject}</div>
      <div class="card-meta">
        <div class="card-row"><span>📅</span> ${formatDate(s.date)}</div>
        <div class="card-row"><span>🕐</span> ${s.start_time} - ${s.end_time}</div>
        <div class="card-row"><span>📍</span> ${s.room} - ${s.groupe}</div>
        ${s.reason ? `<div class="card-row"><span>💬</span> ${s.reason}</div>` : ''}
        <div class="card-row"><span>🏫</span> ${s.department} - ${s.year}</div>
      </div>
      <div class="card-delete-wrap"><button class="btn-delete" onclick="deleteItem('makeup_sessions',${s.id},'makeup')">🗑 حذف</button></div>
    </div>
  `).join('');
}

function renderOnline() {
  const grid = document.getElementById('onlineGrid');
  const items = dashData.online || [];
  document.getElementById('onlineEmpty').style.display = items.length ? 'none' : 'block';
  grid.innerHTML = items.map(s => `
    <div class="info-card card-online">
      <div class="card-subject">💻 ${s.subject}</div>
      <span class="badge badge-online">${s.platform}</span>
      <div class="card-meta" style="margin-top:10px;">
        <div class="card-row"><span>📅</span> ${formatDate(s.date)} - ${s.start_time}</div>
        ${s.description ? `<div class="card-row"><span>📝</span> ${s.description}</div>` : ''}
        <div class="card-row"><span>🏫</span> ${s.department} - ${s.year}</div>
      </div>
      <a href="${s.link}" target="_blank" class="card-link">🔗 رابط الحصة</a>
      <div class="card-delete-wrap"><button class="btn-delete" onclick="deleteItem('online_sessions',${s.id},'online')">🗑 حذف</button></div>
    </div>
  `).join('');
}

function renderAssign() {
  const grid = document.getElementById('assignGrid');
  const items = dashData.assignments || [];
  document.getElementById('assignEmpty').style.display = items.length ? 'none' : 'block';
  grid.innerHTML = items.map(s => `
    <div class="info-card card-assign">
      <div class="card-subject">📝 ${s.title}</div>
      <span class="badge badge-td">${s.subject}</span>
      <div class="card-content">${s.description || ''}</div>
      <div class="card-meta" style="margin-top:10px;">
        <div class="card-row"><span>🏫</span> ${s.department} - ${s.year}</div>
      </div>
      <div class="card-due">⏰ ${formatDate(s.due_date)}</div>
      <div class="card-delete-wrap"><button class="btn-delete" onclick="deleteItem('assignments',${s.id},'assignments')">🗑 حذف</button></div>
    </div>
  `).join('');
}

function renderSupport() {
  const body = document.getElementById('supportBody');
  const items = dashData.support || [];
  document.getElementById('supportEmpty').style.display = items.length ? 'none' : 'block';
  body.innerHTML = items.map(s => `
    <tr>
      <td><strong>${s.subject}</strong></td>
      <td>${s.day}</td>
      <td>${s.start_time} - ${s.end_time}</td>
      <td>${s.room}</td>
      <td>${s.groupe}</td>
      <td>${s.department}</td>
      <td>${s.year}</td>
      <td><button class="btn-delete" onclick="deleteItem('support_sessions',${s.id},'support')">🗑</button></td>
    </tr>
  `).join('');
}

function renderExams() {
  const grid = document.getElementById('examGrid');
  const items = dashData.exams || [];
  document.getElementById('examEmpty').style.display = items.length ? 'none' : 'block';
  const sorted = [...items].sort((a,b) => new Date(a.date) - new Date(b.date));
  grid.innerHTML = sorted.map(s => `
    <div class="info-card card-exam">
      <div class="card-subject">📋 ${s.subject}</div>
      <span class="badge badge-exam">${s.exam_type}</span>
      <div class="card-meta" style="margin-top:12px;">
        <div class="card-row"><span>📅</span> ${formatDate(s.date)}</div>
        <div class="card-row"><span>🕐</span> ${s.start_time} - ${s.end_time} ${s.duration?`(${s.duration})`:''}</div>
        <div class="card-row"><span>📍</span> ${s.room}</div>
        <div class="card-row"><span>🏫</span> ${s.department} - ${s.year}</div>
      </div>
      <div class="card-delete-wrap"><button class="btn-delete" onclick="deleteItem('exams',${s.id},'exams')">🗑 حذف</button></div>
    </div>
  `).join('');
}

function renderGuides() {
  const grid = document.getElementById('guideGrid');
  const items = dashData.guidelines || [];
  document.getElementById('guideEmpty').style.display = items.length ? 'none' : 'block';
  grid.innerHTML = items.map(s => `
    <div class="info-card card-guide">
      <div class="card-subject">💡 ${s.title}</div>
      <div class="card-content">${s.content}</div>
      <div class="card-meta" style="margin-top:10px;">
        <div class="card-row"><span>🏫</span> ${s.department} - ${s.year}</div>
        <div class="card-row"><span>📅</span> ${formatDate(s.created_at)}</div>
      </div>
      <div class="card-delete-wrap"><button class="btn-delete" onclick="deleteItem('guidelines',${s.id},'guidelines')">🗑 حذف</button></div>
    </div>
  `).join('');
}

function renderRules() {
  const grid = document.getElementById('rulesGrid');
  const items = dashData.rules || [];
  document.getElementById('rulesEmpty').style.display = items.length ? 'none' : 'block';
  grid.innerHTML = items.map(s => `
    <div class="info-card card-rule">
      <div class="card-subject">📜 ${s.title}</div>
      ${s.subject ? `<span class="badge badge-lecture">${s.subject}</span>` : ''}
      <div class="card-content">${s.content}</div>
      <div class="card-meta" style="margin-top:10px;">
        <div class="card-row"><span>🏫</span> ${s.department} - ${s.year}</div>
      </div>
      <div class="card-delete-wrap"><button class="btn-delete" onclick="deleteItem('class_rules',${s.id},'rules')">🗑 حذف</button></div>
    </div>
  `).join('');
}

function renderProfile() {
  const u = userData;
  document.getElementById('profileCard').innerHTML = `
    <div class="profile-avatar">👨‍🏫</div>
    <div class="profile-name">${u.name}</div>
    <div class="profile-role">أستاذ في جامعة قاصدي مرباح - ورقلة</div>
    <div class="profile-info">
      <div class="profile-row"><span>📧</span><div><div class="profile-row-label">البريد الإلكتروني</div><div class="profile-row-value">${u.email}</div></div></div>
      <div class="profile-row"><span>🏛</span><div><div class="profile-row-label">الكلية / القسم</div><div class="profile-row-value">${u.department || 'غير محدد'}</div></div></div>
      <div class="profile-row"><span>🔬</span><div><div class="profile-row-label">التخصص</div><div class="profile-row-value">${u.specialty || 'غير محدد'}</div></div></div>
      ${u.phone ? `<div class="profile-row"><span>📱</span><div><div class="profile-row-label">الهاتف</div><div class="profile-row-value">${u.phone}</div></div></div>` : ''}
      ${u.office ? `<div class="profile-row"><span>🚪</span><div><div class="profile-row-label">المكتب</div><div class="profile-row-value">${u.office}</div></div></div>` : ''}
    </div>
  `;
}

// === FORM SUBMISSIONS ===

async function submitFormal(e) {
  e.preventDefault();
  await postData('/api/teacher/formal', {
    subject: v('f_subject'), session_type: v('f_type'), day: v('f_day'),
    start_time: v('f_start'), end_time: v('f_end'), room: v('f_room'),
    groupe: v('f_group'), department: v('f_dept'), year: v('f_year')
  });
  closeModal('formalModal'); e.target.reset(); await reload(); showSection('formal');
}

async function submitMakeup(e) {
  e.preventDefault();
  await postData('/api/teacher/makeup', {
    subject: v('m_subject'), date: v('m_date'), start_time: v('m_start'),
    end_time: v('m_end'), room: v('m_room'), groupe: v('m_group'),
    reason: v('m_reason'), department: v('m_dept'), year: v('m_year')
  });
  closeModal('makeupModal'); e.target.reset(); await reload(); showSection('makeup');
}

async function submitOnline(e) {
  e.preventDefault();
  await postData('/api/teacher/online', {
    subject: v('o_subject'), date: v('o_date'), start_time: v('o_start'),
    link: v('o_link'), platform: v('o_platform'), description: v('o_desc'),
    department: v('o_dept'), year: v('o_year')
  });
  closeModal('onlineModal'); e.target.reset(); await reload(); showSection('online');
}

async function submitAssign(e) {
  e.preventDefault();
  await postData('/api/teacher/assignment', {
    title: v('a_title'), subject: v('a_subject'), description: v('a_desc'),
    due_date: v('a_due'), department: v('a_dept'), year: v('a_year')
  });
  closeModal('assignModal'); e.target.reset(); await reload(); showSection('assignments');
}

async function submitSupport(e) {
  e.preventDefault();
  await postData('/api/teacher/support', {
    subject: v('sp_subject'), day: v('sp_day'), start_time: v('sp_start'),
    end_time: v('sp_end'), room: v('sp_room'), groupe: v('sp_group'),
    department: v('sp_dept'), year: v('sp_year')
  });
  closeModal('supportModal'); e.target.reset(); await reload(); showSection('support');
}

async function submitExam(e) {
  e.preventDefault();
  await postData('/api/teacher/exam', {
    subject: v('e_subject'), exam_type: v('e_type'), date: v('e_date'),
    start_time: v('e_start'), end_time: v('e_end'), room: v('e_room'),
    duration: v('e_dur'), department: v('e_dept'), year: v('e_year')
  });
  closeModal('examModal'); e.target.reset(); await reload(); showSection('exams');
}

async function submitGuide(e) {
  e.preventDefault();
  await postData('/api/teacher/guideline', {
    title: v('g_title'), content: v('g_content'),
    department: v('g_dept'), year: v('g_year')
  });
  closeModal('guideModal'); e.target.reset(); await reload(); showSection('guidelines');
}

async function submitRules(e) {
  e.preventDefault();
  await postData('/api/teacher/rule', {
    title: v('r_title'), content: v('r_content'), subject: v('r_subject'),
    department: v('r_dept'), year: v('r_year')
  });
  closeModal('rulesModal'); e.target.reset(); await reload(); showSection('rules');
}

async function deleteItem(table, id, section) {
  if (!confirm('هل تريد حذف هذا العنصر؟')) return;
  await fetch(`/api/teacher/${table}/${id}`, { method: 'DELETE' });
  showToast('تم الحذف بنجاح ✓');
  await reload();
  renderAll();
}

async function postData(url, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const json = await res.json();
  if (json.success) showToast('تم الحفظ بنجاح ✓');
  return json;
}

async function reload() {
  const res = await fetch('/api/teacher/dashboard');
  const json = await res.json();
  if (json.success) { dashData = json.data; renderAll(); }
}

function v(id) { return document.getElementById(id)?.value || ''; }

function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

// Close modal on overlay click
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('open');
  }
});

function showSection(name, el) {
  document.querySelectorAll('.section-panel').forEach(s => s.style.display = 'none');
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('section-' + name).style.display = 'block';
  if (el) el.classList.add('active');
  const titles = {
    formal:'الحصص الرسمية', makeup:'الحصص التعويضية', online:'الحصص الإلكترونية',
    assignments:'الواجبات', support:'حصص التدعيم', exams:'الامتحانات',
    guidelines:'الإرشادات', rules:'قواعد الحصة', profile:'معلوماتي'
  };
  document.getElementById('pageTitle').textContent = titles[name] || '';
  if (window.innerWidth <= 768) document.getElementById('sidebar').classList.remove('open');
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}

function formatDate(d) {
  if (!d) return '';
  return new Date(d).toLocaleDateString('ar-DZ', { year:'numeric', month:'long', day:'numeric' });
}

async function logout() {
  await fetch('/api/auth/logout', { method: 'POST' });
  window.location.href = '/';
}

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

init();
