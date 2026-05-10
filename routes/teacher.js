const express = require('express');
const router = express.Router();
const db = require('../database/db');

function requireTeacher(req, res, next) {
  if (!req.session.user || req.session.user.role !== 'teacher') {
    return res.status(401).json({ success: false, message: 'غير مصرح' });
  }
  next();
}

// Get teacher dashboard
router.get('/dashboard', requireTeacher, (req, res) => {
  const tid = req.session.user.id;
  const formal = db.prepare('SELECT * FROM formal_sessions WHERE teacher_id = ?').all(tid);
  const makeup = db.prepare('SELECT * FROM makeup_sessions WHERE teacher_id = ?').all(tid);
  const online = db.prepare('SELECT * FROM online_sessions WHERE teacher_id = ?').all(tid);
  const assignments = db.prepare('SELECT * FROM assignments WHERE teacher_id = ?').all(tid);
  const support = db.prepare('SELECT * FROM support_sessions WHERE teacher_id = ?').all(tid);
  const exams = db.prepare('SELECT * FROM exams WHERE teacher_id = ?').all(tid);
  const guidelines = db.prepare('SELECT * FROM guidelines WHERE teacher_id = ?').all(tid);
  const rules = db.prepare('SELECT * FROM class_rules WHERE teacher_id = ?').all(tid);
  res.json({ success: true, data: { formal, makeup, online, assignments, support, exams, guidelines, rules } });
});

// Add formal session
router.post('/formal', requireTeacher, (req, res) => {
  const tid = req.session.user.id;
  const { subject, session_type, day, start_time, end_time, room, groupe, department, year } = req.body;
  const result = db.prepare(`INSERT INTO formal_sessions (teacher_id,subject,session_type,day,start_time,end_time,room,groupe,department,year) VALUES (?,?,?,?,?,?,?,?,?,?)`).run(tid, subject, session_type, day, start_time, end_time, room, groupe, department, year);
  res.json({ success: true, id: result.lastInsertRowid });
});

// Add makeup session
router.post('/makeup', requireTeacher, (req, res) => {
  const tid = req.session.user.id;
  const { subject, date, start_time, end_time, room, groupe, reason, department, year } = req.body;
  const result = db.prepare(`INSERT INTO makeup_sessions (teacher_id,subject,date,start_time,end_time,room,groupe,reason,department,year) VALUES (?,?,?,?,?,?,?,?,?,?)`).run(tid, subject, date, start_time, end_time, room, groupe, reason, department, year);
  res.json({ success: true, id: result.lastInsertRowid });
});

// Add online session
router.post('/online', requireTeacher, (req, res) => {
  const tid = req.session.user.id;
  const { subject, date, start_time, link, platform, description, department, year } = req.body;
  const result = db.prepare(`INSERT INTO online_sessions (teacher_id,subject,date,start_time,link,platform,description,department,year) VALUES (?,?,?,?,?,?,?,?,?)`).run(tid, subject, date, start_time, link, platform, description, department, year);
  res.json({ success: true, id: result.lastInsertRowid });
});

// Add assignment
router.post('/assignment', requireTeacher, (req, res) => {
  const tid = req.session.user.id;
  const { title, subject, description, due_date, department, year } = req.body;
  const result = db.prepare(`INSERT INTO assignments (teacher_id,title,subject,description,due_date,department,year) VALUES (?,?,?,?,?,?,?)`).run(tid, title, subject, description, due_date, department, year);
  res.json({ success: true, id: result.lastInsertRowid });
});

// Add support session
router.post('/support', requireTeacher, (req, res) => {
  const tid = req.session.user.id;
  const { subject, day, start_time, end_time, room, groupe, department, year } = req.body;
  const result = db.prepare(`INSERT INTO support_sessions (teacher_id,subject,day,start_time,end_time,room,groupe,department,year) VALUES (?,?,?,?,?,?,?,?,?)`).run(tid, subject, day, start_time, end_time, room, groupe, department, year);
  res.json({ success: true, id: result.lastInsertRowid });
});

// Add exam
router.post('/exam', requireTeacher, (req, res) => {
  const tid = req.session.user.id;
  const { subject, exam_type, date, start_time, end_time, room, duration, department, year } = req.body;
  const result = db.prepare(`INSERT INTO exams (teacher_id,subject,exam_type,date,start_time,end_time,room,duration,department,year) VALUES (?,?,?,?,?,?,?,?,?,?)`).run(tid, subject, exam_type, date, start_time, end_time, room, duration, department, year);
  res.json({ success: true, id: result.lastInsertRowid });
});

// Add guideline
router.post('/guideline', requireTeacher, (req, res) => {
  const tid = req.session.user.id;
  const { title, content, department, year } = req.body;
  const result = db.prepare(`INSERT INTO guidelines (teacher_id,title,content,department,year) VALUES (?,?,?,?,?)`).run(tid, title, content, department, year);
  res.json({ success: true, id: result.lastInsertRowid });
});

// Add class rule
router.post('/rule', requireTeacher, (req, res) => {
  const tid = req.session.user.id;
  const { title, content, subject, department, year } = req.body;
  const result = db.prepare(`INSERT INTO class_rules (teacher_id,title,content,subject,department,year) VALUES (?,?,?,?,?,?)`).run(tid, title, content, subject, department, year);
  res.json({ success: true, id: result.lastInsertRowid });
});

// Delete any item
router.delete('/:table/:id', requireTeacher, (req, res) => {
  const allowed = ['formal_sessions','makeup_sessions','online_sessions','assignments','support_sessions','exams','guidelines','class_rules'];
  const { table, id } = req.params;
  if (!allowed.includes(table)) return res.status(400).json({ success: false });
  db.prepare(`DELETE FROM ${table} WHERE id = ? AND teacher_id = ?`).run(id, req.session.user.id);
  res.json({ success: true });
});

module.exports = router;
