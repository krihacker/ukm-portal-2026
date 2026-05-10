// student.js - Student dashboard + i18n

const I18N = {
  ar: {
    dir:'rtl', locale:'ar-DZ',
    'sb-univName':'جامعة قاصدي مرباح', 'sb-univSub':'ورقلة - بوابة الطالب',
    sideUserRole:'طالب', navTitle:'القائمة الرئيسية',
    navFormal:'الحصص الرسمية', navMakeup:'الحصص التعويضية',
    navOnline:'الحصص الإلكترونية', navAssign:'الواجبات',
    navSupport:'حصص التدعيم', navExams:'مواعيد الامتحانات',
    logout:'تسجيل الخروج', welcomeHi:'أهلاً بك،',
    loading:'جاري تحميل البيانات...',
    formalSub:'جدول الحصص الأسبوعي الرسمي', makeupSub:'الحصص الإضافية لتعويض الغيابات',
    onlineSub:'الدروس عبر الإنترنت', assignSub:'المهام والتمارين المطلوبة',
    supportSub:'جلسات الدعم الإضافية', examsSub:'جدول الاختبارات والامتحانات',
    thSubject:'المادة', thType:'نوع الحصة', thDay:'اليوم', thTime:'الوقت',
    thRoom:'القاعة', thGroup:'المجموعة', thTeacher:'الأستاذ',
    emptyFormal:'لا توجد حصص رسمية', emptyMakeup:'لا توجد حصص تعويضية',
    emptyOnline:'لا توجد حصص إلكترونية', emptyAssign:'لا توجد واجبات',
    emptySupport:'لا توجد حصص تدعيم', emptyExams:'لا توجد امتحانات',
    joinClass:'انضمام للحصة', deadline:'الموعد:', daysLeft:'بعد $d يوم', today:'اليوم!', ended:'انتهى',
  },
  fr: {
    dir:'ltr', locale:'fr-FR',
    'sb-univName':'Univ. Kasdi Merbah', 'sb-univSub':'Ouargla - Portail Étudiant',
    sideUserRole:'Étudiant', navTitle:'Menu Principal',
    navFormal:'Cours Officiels', navMakeup:'Cours de Rattrapage',
    navOnline:'Cours en Ligne', navAssign:'Devoirs',
    navSupport:'Séances de Soutien', navExams:'Examens',
    logout:'Déconnexion', welcomeHi:'Bienvenue,',
    loading:'Chargement en cours...',
    formalSub:"Emploi du temps officiel", makeupSub:"Séances de rattrapage",
    onlineSub:"Cours à distance", assignSub:"Tâches et exercices",
    supportSub:"Séances de soutien", examsSub:"Calendrier des examens",
    thSubject:'Matière', thType:'Type', thDay:'Jour', thTime:'Horaire',
    thRoom:'Salle', thGroup:'Groupe', thTeacher:'Enseignant',
    emptyFormal:'Aucun cours officiel', emptyMakeup:'Aucun cours de rattrapage',
    emptyOnline:'Aucun cours en ligne', emptyAssign:'Aucun devoir',
    emptySupport:'Aucune séance de soutien', emptyExams:'Aucun examen',
    joinClass:'Rejoindre', deadline:'Échéance:', daysLeft:'Dans $d jours', today:"Aujourd'hui!", ended:'Terminé',
  },
  en: {
    dir:'ltr', locale:'en-US',
    'sb-univName':'Kasdi Merbah Univ.', 'sb-univSub':'Ouargla - Student Portal',
    sideUserRole:'Student', navTitle:'Main Menu',
    navFormal:'Official Sessions', navMakeup:'Makeup Sessions',
    navOnline:'Online Sessions', navAssign:'Assignments',
    navSupport:'Support Sessions', navExams:'Exam Schedule',
    logout:'Logout', welcomeHi:'Welcome,',
    loading:'Loading data...',
    formalSub:'Official weekly timetable', makeupSub:'Extra makeup sessions',
    onlineSub:'Online & remote lessons', assignSub:'Tasks and homework',
    supportSub:'Additional support sessions', examsSub:'Exam and test schedule',
    thSubject:'Subject', thType:'Type', thDay:'Day', thTime:'Time',
    thRoom:'Room', thGroup:'Group', thTeacher:'Instructor',
    emptyFormal:'No official sessions', emptyMakeup:'No makeup sessions',
    emptyOnline:'No online sessions', emptyAssign:'No assignments',
    emptySupport:'No support sessions', emptyExams:'No exams scheduled',
    joinClass:'Join Session', deadline:'Due:', daysLeft:'In $d days', today:'Today!', ended:'Ended',
  }
};

let currentLang = localStorage.getItem('ukm_lang') || 'ar';

function setLang(lang) {
  currentLang = lang;
  localStorage.setItem('ukm_lang', lang);
  const t = I18N[lang];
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
  const btn = document.getElementById(map[lang]); if(btn) btn.classList.add('active');
  if (Object.keys(dashData).length) renderAll();
}

let dashData = {};
let currentSection = 'formal';

const dayOrder = ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'];

async function init() {
  // Check session
  const me = await fetch('/api/auth/me').then(r => r.json());
  if (!me.success) { window.location.href = '/'; return; }

  const u = me.user;
  document.getElementById('sideUserName').textContent = u.name;
  document.getElementById('sideUserAvatar').textContent = u.name[0];
  document.getElementById('welcomeName').textContent = u.name;
  document.getElementById('welcomeInfo').textContent = `${u.department} — ${u.specialty} — ${u.year}`;
  const t = I18N[currentLang];
  document.getElementById('currentDate').textContent = new Date().toLocaleDateString(t.locale, { weekday:'long', year:'numeric', month:'long', day:'numeric' });
  setLang(currentLang);

  // Load data
  const res = await fetch('/api/student/dashboard');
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
  renderAssignments();
  renderSupport();
  renderExams();
}

function renderFormal() {
  const body = document.getElementById('formalBody');
  const items = dashData.formal || [];
  if (items.length === 0) {
    document.getElementById('formalEmpty').style.display = 'block';
    return;
  }
  const sorted = [...items].sort((a,b) => dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day));
  body.innerHTML = sorted.map(s => `
    <tr>
      <td><strong>${s.subject}</strong></td>
      <td><span class="badge ${s.session_type === 'محاضرة' ? 'badge-lecture' : s.session_type === 'أعمال موجهة' ? 'badge-td' : 'badge-tp'}">${s.session_type}</span></td>
      <td><span style="color:${dayColors[s.day]||'#333'};font-weight:700;">${s.day}</span></td>
      <td>🕐 ${s.start_time} - ${s.end_time}</td>
      <td>📍 ${s.room}</td>
      <td>${s.groupe}</td>
      <td class="card-teacher">${s.teacher_name}</td>
    </tr>
  `).join('');
}

function renderMakeup() {
  const grid = document.getElementById('makeupGrid');
  const items = dashData.makeup || [];
  if (items.length === 0) { document.getElementById('makeupEmpty').style.display = 'block'; return; }
  grid.innerHTML = items.map(s => `
    <div class="info-card card-makeup">
      <div class="card-subject">🔄 ${s.subject}</div>
      <div class="card-meta">
        <div class="card-row"><span>📅</span> ${formatDate(s.date)}</div>
        <div class="card-row"><span>🕐</span> ${s.start_time} - ${s.end_time}</div>
        <div class="card-row"><span>📍</span> ${s.room} - ${s.groupe}</div>
        ${s.reason ? `<div class="card-row"><span>💬</span> ${s.reason}</div>` : ''}
        <div class="card-row"><span>👨‍🏫</span> <span class="card-teacher">${s.teacher_name}</span></div>
      </div>
    </div>
  `).join('');
}

function renderOnline() {
  const grid = document.getElementById('onlineGrid');
  const items = dashData.online || [];
  if (items.length === 0) { document.getElementById('onlineEmpty').style.display = 'block'; return; }
  grid.innerHTML = items.map(s => `
    <div class="info-card card-online">
      <div class="card-subject">💻 ${s.subject}</div>
      <span class="badge badge-online">${s.platform}</span>
      <div class="card-meta" style="margin-top:10px;">
        <div class="card-row"><span>📅</span> ${formatDate(s.date)} - ${s.start_time}</div>
        ${s.description ? `<div class="card-row"><span>📝</span> ${s.description}</div>` : ''}
        <div class="card-row"><span>👨‍🏫</span> <span class="card-teacher">${s.teacher_name}</span></div>
      </div>
      <a href="${s.link}" target="_blank" class="card-link">🔗 انضمام للحصة</a>
    </div>
  `).join('');
}

function renderAssignments() {
  const grid = document.getElementById('assignGrid');
  const items = dashData.assignments || [];
  if (items.length === 0) { document.getElementById('assignEmpty').style.display = 'block'; return; }
  grid.innerHTML = items.map(s => {
    const due = new Date(s.due_date);
    const overdue = due < new Date();
    return `
    <div class="info-card card-assign">
      <div class="card-subject">📝 ${s.title}</div>
      <span class="badge badge-td">${s.subject}</span>
      <div class="card-content">${s.description || ''}</div>
      <div class="card-meta" style="margin-top:12px;">
        <div class="card-row"><span>👨‍🏫</span> <span class="card-teacher">${s.teacher_name}</span></div>
      </div>
      <div class="card-due ${overdue?'overdue':''}">⏰ الموعد: ${formatDate(s.due_date)}</div>
    </div>`;
  }).join('');
}

function renderSupport() {
  const body = document.getElementById('supportBody');
  const items = dashData.support || [];
  if (items.length === 0) { document.getElementById('supportEmpty').style.display = 'block'; return; }
  body.innerHTML = items.map(s => `
    <tr>
      <td><strong>${s.subject}</strong></td>
      <td><span style="color:${dayColors[s.day]||'#333'};font-weight:700;">${s.day}</span></td>
      <td>🕐 ${s.start_time} - ${s.end_time}</td>
      <td>📍 ${s.room}</td>
      <td>${s.groupe}</td>
      <td class="card-teacher">${s.teacher_name}</td>
    </tr>
  `).join('');
}

function renderExams() {
  const grid = document.getElementById('examGrid');
  const items = dashData.exams || [];
  if (items.length === 0) { document.getElementById('examEmpty').style.display = 'block'; return; }
  const sorted = [...items].sort((a,b) => new Date(a.date) - new Date(b.date));
  grid.innerHTML = sorted.map(s => {
    const d = new Date(s.date);
    const days = Math.round((d - new Date()) / 86400000);
    const countdown = days > 0 ? `<span style="color:#059669;font-weight:700;">بعد ${days} يوم</span>` :
                      days === 0 ? `<span style="color:#dc2626;font-weight:700;">اليوم!</span>` :
                      `<span style="color:#64748b;">انتهى</span>`;
    return `
    <div class="info-card card-exam">
      <div class="card-subject">📋 ${s.subject}</div>
      <span class="badge badge-exam">${s.exam_type}</span>
      <div class="card-meta" style="margin-top:12px;">
        <div class="card-row"><span>📅</span> ${formatDate(s.date)} — ${countdown}</div>
        <div class="card-row"><span>🕐</span> ${s.start_time} - ${s.end_time} ${s.duration?`(${s.duration})`:''}</div>
        <div class="card-row"><span>📍</span> ${s.room}</div>
        <div class="card-row"><span>👨‍🏫</span> <span class="card-teacher">${s.teacher_name}</span></div>
      </div>
    </div>`;
  }).join('');
}

function formatDate(d) {
  if (!d) return '';
  return new Date(d).toLocaleDateString('ar-DZ', { weekday:'short', year:'numeric', month:'long', day:'numeric' });
}

function showSection(name, el) {
  document.querySelectorAll('.section-panel').forEach(s => s.style.display = 'none');
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('section-' + name).style.display = 'block';
  if (el) el.classList.add('active');
  const titles = { formal:'الحصص الرسمية', makeup:'الحصص التعويضية', online:'الحصص الإلكترونية', assignments:'الواجبات', support:'حصص التدعيم', exams:'مواعيد الامتحانات' };
  document.getElementById('pageTitle').textContent = titles[name] || '';
  currentSection = name;
  if (window.innerWidth <= 768) document.getElementById('sidebar').classList.remove('open');
}

async function logout() {
  await fetch('/api/auth/logout', { method: 'POST' });
  window.location.href = '/';
}

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

init();
