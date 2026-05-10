const Database = require('better-sqlite3');
const path = require('path');
const bcrypt = require('bcryptjs');

// Use /tmp on Render (writable), local database path in development
const dbPath = process.env.NODE_ENV === 'production'
  ? path.join('/tmp', 'ukm.db')
  : path.join(__dirname, '..', 'database', 'ukm.db');
const db = new Database(dbPath);

// Enable WAL mode for performance
db.pragma('journal_mode = WAL');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('student', 'teacher')),
    department TEXT,
    specialty TEXT,
    year TEXT,
    photo TEXT,
    phone TEXT,
    office TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS formal_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    teacher_id INTEGER NOT NULL,
    subject TEXT NOT NULL,
    session_type TEXT DEFAULT 'cours',
    day TEXT NOT NULL,
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL,
    room TEXT NOT NULL,
    groupe TEXT NOT NULL,
    department TEXT NOT NULL,
    year TEXT NOT NULL,
    FOREIGN KEY (teacher_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS makeup_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    teacher_id INTEGER NOT NULL,
    subject TEXT NOT NULL,
    date TEXT NOT NULL,
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL,
    room TEXT NOT NULL,
    groupe TEXT NOT NULL,
    reason TEXT,
    department TEXT NOT NULL,
    year TEXT NOT NULL,
    FOREIGN KEY (teacher_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS online_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    teacher_id INTEGER NOT NULL,
    subject TEXT NOT NULL,
    date TEXT NOT NULL,
    start_time TEXT NOT NULL,
    link TEXT NOT NULL,
    platform TEXT DEFAULT 'Google Meet',
    description TEXT,
    department TEXT NOT NULL,
    year TEXT NOT NULL,
    FOREIGN KEY (teacher_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS assignments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    teacher_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    subject TEXT NOT NULL,
    description TEXT,
    due_date TEXT NOT NULL,
    department TEXT NOT NULL,
    year TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (teacher_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS support_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    teacher_id INTEGER NOT NULL,
    subject TEXT NOT NULL,
    day TEXT NOT NULL,
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL,
    room TEXT NOT NULL,
    groupe TEXT NOT NULL,
    department TEXT NOT NULL,
    year TEXT NOT NULL,
    FOREIGN KEY (teacher_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS exams (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    teacher_id INTEGER NOT NULL,
    subject TEXT NOT NULL,
    exam_type TEXT DEFAULT 'امتحان',
    date TEXT NOT NULL,
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL,
    room TEXT NOT NULL,
    duration TEXT,
    department TEXT NOT NULL,
    year TEXT NOT NULL,
    FOREIGN KEY (teacher_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS guidelines (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    teacher_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    department TEXT NOT NULL,
    year TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (teacher_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS class_rules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    teacher_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    subject TEXT,
    department TEXT NOT NULL,
    year TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (teacher_id) REFERENCES users(id)
  );
`);

// Seed demo data
function seedDB() {
  const count = db.prepare('SELECT COUNT(*) as c FROM users').get();
  if (count.c > 0) return;

  const teacherPassword = bcrypt.hashSync('prof123', 10);
  const studentPassword = bcrypt.hashSync('student123', 10);

  // Insert teacher
  const teacher = db.prepare(`
    INSERT INTO users (name, email, password, role, department, specialty, phone, office)
    VALUES (?, ?, ?, 'teacher', ?, ?, ?, ?)
  `).run(
    'د. أحمد بن عيسى',
    'prof@ukm.dz',
    teacherPassword,
    'علوم وتقنيات',
    'إعلام آلي',
    '0555123456',
    'مكتب رقم 12، المبنى أ'
  );

  // Insert students
  const student1 = db.prepare(`
    INSERT INTO users (name, email, password, role, department, specialty, year)
    VALUES (?, ?, ?, 'student', ?, ?, ?)
  `).run(
    'محمد أمين بلعباس',
    'student@ukm.dz',
    studentPassword,
    'علوم وتقنيات',
    'إعلام آلي',
    'السنة الثانية'
  );

  const tid = teacher.lastInsertRowid;

  // Formal sessions
  const insertFormal = db.prepare(`
    INSERT INTO formal_sessions (teacher_id, subject, session_type, day, start_time, end_time, room, groupe, department, year)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertFormal.run(tid, 'قواعد البيانات', 'محاضرة', 'الأحد', '08:00', '10:00', 'القاعة 5', 'مجموعة 1', 'علوم وتقنيات', 'السنة الثانية');
  insertFormal.run(tid, 'قواعد البيانات', 'أعمال موجهة', 'الثلاثاء', '10:00', '12:00', 'مخبر 3', 'مجموعة 1', 'علوم وتقنيات', 'السنة الثانية');
  insertFormal.run(tid, 'برمجة الويب', 'محاضرة', 'الاثنين', '14:00', '16:00', 'القاعة 2', 'مجموعة 1', 'علوم وتقنيات', 'السنة الثانية');
  insertFormal.run(tid, 'هياكل البيانات', 'أعمال تطبيقية', 'الأربعاء', '08:00', '10:00', 'مخبر 1', 'مجموعة 1', 'علوم وتقنيات', 'السنة الثانية');

  // Makeup sessions
  const insertMakeup = db.prepare(`
    INSERT INTO makeup_sessions (teacher_id, subject, date, start_time, end_time, room, groupe, reason, department, year)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertMakeup.run(tid, 'قواعد البيانات', '2026-05-15', '14:00', '16:00', 'القاعة 7', 'مجموعة 1', 'تعويض حصة 20 أبريل', 'علوم وتقنيات', 'السنة الثانية');
  insertMakeup.run(tid, 'برمجة الويب', '2026-05-20', '08:00', '10:00', 'مخبر 2', 'مجموعة 1', 'تعويض حصة الأسبوع الفائت', 'علوم وتقنيات', 'السنة الثانية');

  // Online sessions
  const insertOnline = db.prepare(`
    INSERT INTO online_sessions (teacher_id, subject, date, start_time, link, platform, description, department, year)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertOnline.run(tid, 'قواعد البيانات', '2026-05-12', '10:00', 'https://meet.google.com/abc-defg-hij', 'Google Meet', 'مراجعة الفصل الثالث - العلاقات والاستعلامات', 'علوم وتقنيات', 'السنة الثانية');
  insertOnline.run(tid, 'برمجة الويب', '2026-05-14', '14:00', 'https://zoom.us/j/123456789', 'Zoom', 'شرح JavaScript المتقدم', 'علوم وتقنيات', 'السنة الثانية');

  // Assignments
  const insertAssign = db.prepare(`
    INSERT INTO assignments (teacher_id, title, subject, description, due_date, department, year)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  insertAssign.run(tid, 'تمرين SQL الأول', 'قواعد البيانات', 'أنشئ قاعدة بيانات لإدارة مكتبة تحتوي على جداول الكتب والأعضاء والإعارة مع كتابة 10 استعلامات SQL', '2026-05-22', 'علوم وتقنيات', 'السنة الثانية');
  insertAssign.run(tid, 'مشروع موقع شخصي', 'برمجة الويب', 'أنشئ موقعاً شخصياً باستخدام HTML وCSS وJavaScript يتضمن صفحة رئيسية ومعرض أعمال وصفحة تواصل', '2026-05-28', 'علوم وتقنيات', 'السنة الثانية');

  // Support sessions
  const insertSupport = db.prepare(`
    INSERT INTO support_sessions (teacher_id, subject, day, start_time, end_time, room, groupe, department, year)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertSupport.run(tid, 'قواعد البيانات', 'الخميس', '14:00', '16:00', 'القاعة 3', 'مجموعة 1', 'علوم وتقنيات', 'السنة الثانية');
  insertSupport.run(tid, 'برمجة الويب', 'الأحد', '10:00', '12:00', 'مخبر 2', 'مجموعة 1', 'علوم وتقنيات', 'السنة الثانية');

  // Exams
  const insertExam = db.prepare(`
    INSERT INTO exams (teacher_id, subject, exam_type, date, start_time, end_time, room, duration, department, year)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertExam.run(tid, 'قواعد البيانات', 'امتحان تجريبي', '2026-05-25', '08:00', '10:00', 'القاعة الكبرى أ', 'ساعتان', 'علوم وتقنيات', 'السنة الثانية');
  insertExam.run(tid, 'برمجة الويب', 'امتحان تجريبي', '2026-05-27', '10:00', '12:00', 'القاعة الكبرى ب', 'ساعتان', 'علوم وتقنيات', 'السنة الثانية');
  insertExam.run(tid, 'هياكل البيانات', 'الامتحان النهائي', '2026-06-10', '14:00', '17:00', 'القاعة الكبرى أ', 'ثلاث ساعات', 'علوم وتقنيات', 'السنة الثانية');

  // Guidelines
  const insertGuideline = db.prepare(`
    INSERT INTO guidelines (teacher_id, title, content, department, year)
    VALUES (?, ?, ?, ?, ?)
  `);
  insertGuideline.run(tid,
    'إرشادات الفصل الدراسي',
    'عزيزي الطالب،\n\nيجب الحضور بانتظام إلى جميع الحصص. في حال الغياب، يجب إخطار الأستاذ مسبقاً.\n\nيُنصح بمراجعة الدروس يومياً وإنجاز التمارين المنزلية في وقتها.\n\nللتواصل مع الأستاذ يرجى استخدام البريد الإلكتروني الرسمي فقط.',
    'علوم وتقنيات',
    'السنة الثانية'
  );

  // Class rules
  const insertRules = db.prepare(`
    INSERT INTO class_rules (teacher_id, title, content, subject, department, year)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  insertRules.run(tid,
    'قواعد تسيير الحصة',
    '1. الالتزام بالمواعيد: الدخول قبل 5 دقائق من بدء الحصة\n2. إطفاء الهواتف أو وضعها على الصامت\n3. عدم التغيب عن أي حصة إلا لضرورة قصوى مع تقديم عذر\n4. احترام زملائك والأستاذ\n5. المشاركة الفعالة في الحصة\n6. إنجاز الواجبات في مواعيدها\n7. عدم الغش أو النقل في الامتحانات والاختبارات',
    'عام',
    'علوم وتقنيات',
    'السنة الثانية'
  );

  console.log('✅ قاعدة البيانات جاهزة بالبيانات التجريبية');
}

seedDB();

module.exports = db;
