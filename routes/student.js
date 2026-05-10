const express = require('express');
const router = express.Router();
const db = require('../database/db');

function requireStudent(req, res, next) {
  if (!req.session.user || req.session.user.role !== 'student') {
    return res.status(401).json({ success: false, message: 'غير مصرح' });
  }
  next();
}

// Get all dashboard data for student
router.get('/dashboard', requireStudent, (req, res) => {
  const { department, year } = req.session.user;

  const formal = db.prepare('SELECT fs.*, u.name as teacher_name FROM formal_sessions fs JOIN users u ON fs.teacher_id = u.id WHERE fs.department = ? AND fs.year = ?').all(department, year);
  const makeup = db.prepare('SELECT ms.*, u.name as teacher_name FROM makeup_sessions ms JOIN users u ON ms.teacher_id = u.id WHERE ms.department = ? AND ms.year = ?').all(department, year);
  const online = db.prepare('SELECT os.*, u.name as teacher_name FROM online_sessions os JOIN users u ON os.teacher_id = u.id WHERE os.department = ? AND os.year = ?').all(department, year);
  const assignments = db.prepare('SELECT a.*, u.name as teacher_name FROM assignments a JOIN users u ON a.teacher_id = u.id WHERE a.department = ? AND a.year = ?').all(department, year);
  const support = db.prepare('SELECT ss.*, u.name as teacher_name FROM support_sessions ss JOIN users u ON ss.teacher_id = u.id WHERE ss.department = ? AND ss.year = ?').all(department, year);
  const exams = db.prepare('SELECT e.*, u.name as teacher_name FROM exams e JOIN users u ON e.teacher_id = u.id WHERE e.department = ? AND e.year = ?').all(department, year);
  const guidelines = db.prepare('SELECT g.*, u.name as teacher_name FROM guidelines g JOIN users u ON g.teacher_id = u.id WHERE g.department = ? AND g.year = ?').all(department, year);
  const rules = db.prepare('SELECT cr.*, u.name as teacher_name FROM class_rules cr JOIN users u ON cr.teacher_id = u.id WHERE cr.department = ? AND cr.year = ?').all(department, year);

  res.json({
    success: true,
    data: { formal, makeup, online, assignments, support, exams, guidelines, rules }
  });
});

module.exports = router;
