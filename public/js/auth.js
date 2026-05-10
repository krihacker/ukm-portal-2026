// auth.js — Login page logic + multilingual support

const TRANSLATIONS = {
  ar: {
    dir: 'rtl', lang: 'ar',
    infoTitle: 'جامعة قاصدي مرباح',
    infoSubtitle: 'ورقلة — الجزائر',
    infoDesc: 'البوابة الإلكترونية الأكاديمية\nللأساتذة والطلبة',
    statSpec: 'تخصص', statStudent: 'طالب', statTeacher: 'أستاذ',
    formTitle: 'تسجيل الدخول',
    formSub: 'مرحباً بك في البوابة الأكاديمية',
    roleLabel: 'اختر نوع المستخدم',
    labelStudent: 'طالب', labelTeacher: 'أستاذ',
    labelEmail: 'البريد الإلكتروني',
    labelPassword: 'كلمة المرور',
    btnText: 'دخول',
    demoLabel: '⬤ حسابات تجريبية للاختبار:',
    demoStudent: 'طالب تجريبي', demoTeacher: 'أستاذ تجريبي',
    emailPlaceholder: 'example@ukm.dz',
  },
  fr: {
    dir: 'ltr', lang: 'fr',
    infoTitle: 'Université Kasdi Merbah',
    infoSubtitle: 'Ouargla — Algérie',
    infoDesc: 'Portail Électronique Académique\npour Enseignants & Étudiants',
    statSpec: 'Spécialités', statStudent: 'Étudiants', statTeacher: 'Enseignants',
    formTitle: 'Connexion',
    formSub: 'Bienvenue sur le portail académique',
    roleLabel: 'Sélectionner le type d\'utilisateur',
    labelStudent: 'Étudiant', labelTeacher: 'Enseignant',
    labelEmail: 'Adresse e-mail',
    labelPassword: 'Mot de passe',
    btnText: 'Se connecter',
    demoLabel: '⬤ Comptes de démonstration:',
    demoStudent: 'Étudiant démo', demoTeacher: 'Enseignant démo',
    emailPlaceholder: 'example@ukm.dz',
  },
  en: {
    dir: 'ltr', lang: 'en',
    infoTitle: 'Kasdi Merbah University',
    infoSubtitle: 'Ouargla — Algeria',
    infoDesc: 'Academic Electronic Portal\nfor Teachers & Students',
    statSpec: 'Specialties', statStudent: 'Students', statTeacher: 'Teachers',
    formTitle: 'Sign In',
    formSub: 'Welcome to the Academic Portal',
    roleLabel: 'Select user type',
    labelStudent: 'Student', labelTeacher: 'Teacher',
    labelEmail: 'Email address',
    labelPassword: 'Password',
    btnText: 'Login',
    demoLabel: '⬤ Demo accounts:',
    demoStudent: 'Demo Student', demoTeacher: 'Demo Teacher',
    emailPlaceholder: 'example@ukm.dz',
  }
};

let currentLang = localStorage.getItem('ukm_lang') || 'ar';
let currentRole = 'student';

function setLang(lang) {
  currentLang = lang;
  localStorage.setItem('ukm_lang', lang);
  const t = TRANSLATIONS[lang];

  // Update html lang + dir
  document.documentElement.lang = lang;
  document.documentElement.dir = t.dir;
  document.body.lang = lang;

  // Update all text elements
  const ids = ['infoTitle','infoSubtitle','infoDesc','statSpec','statStudent','statTeacher',
                'formTitle','formSub','roleLabel','labelStudent','labelTeacher',
                'labelEmail','labelPassword','btnText','demoLabel','demoStudent','demoTeacher'];
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = t[id];
  });
  document.getElementById('email').placeholder = t.emailPlaceholder;

  // Active lang button
  ['langAr','langFr','langEn'].forEach(b => document.getElementById(b).classList.remove('active'));
  document.getElementById('lang' + lang.charAt(0).toUpperCase() + lang.slice(1)).classList.add('active');
}

function setRole(role) {
  currentRole = role;
  document.getElementById('roleInput').value = role;
  document.getElementById('roleStudent').classList.toggle('selected', role === 'student');
  document.getElementById('roleTeacher').classList.toggle('selected', role === 'teacher');
}

function togglePass() {
  const p = document.getElementById('password');
  p.type = p.type === 'password' ? 'text' : 'password';
}

function fillDemo(role) {
  setRole(role);
  if (role === 'student') {
    document.getElementById('email').value = 'student@ukm.dz';
    document.getElementById('password').value = 'student123';
  } else {
    document.getElementById('email').value = 'prof@ukm.dz';
    document.getElementById('password').value = 'prof123';
  }
}

async function doLogin(e) {
  e.preventDefault();
  const errEl  = document.getElementById('loginError');
  const btn    = document.getElementById('loginBtn');
  const t      = TRANSLATIONS[currentLang];
  errEl.style.display = 'none';
  btn.disabled = true;
  btn.style.opacity = '0.7';

  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email:    document.getElementById('email').value,
        password: document.getElementById('password').value,
        role:     document.getElementById('roleInput').value
      })
    });
    const data = await res.json();
    if (data.success) {
      window.location.href = data.role === 'teacher' ? '/teacher.html' : '/student.html';
    } else {
      errEl.textContent = data.message;
      errEl.style.display = 'block';
    }
  } catch (err) {
    const msgs = { ar:'خطأ في الاتصال بالخادم', fr:"Erreur de connexion au serveur", en:'Server connection error' };
    errEl.textContent = msgs[currentLang];
    errEl.style.display = 'block';
  } finally {
    btn.disabled = false;
    btn.style.opacity = '1';
  }
}

// Init
setLang(currentLang);
