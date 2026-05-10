const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../database/db');

// Login
router.post('/login', (req, res) => {
  const { email, password, role } = req.body;
  if (!email || !password || !role) {
    return res.status(400).json({ success: false, message: 'يرجى ملء جميع الحقول' });
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ? AND role = ?').get(email, role);
  if (!user) {
    return res.status(401).json({ success: false, message: 'البريد الإلكتروني أو الدور غير صحيح' });
  }

  const valid = bcrypt.compareSync(password, user.password);
  if (!valid) {
    return res.status(401).json({ success: false, message: 'كلمة المرور غير صحيحة' });
  }

  req.session.user = {
    id: user.id, name: user.name, email: user.email,
    role: user.role, department: user.department,
    specialty: user.specialty, year: user.year,
    phone: user.phone, office: user.office
  };

  res.json({ success: true, role: user.role, name: user.name });
});

// Logout
router.post('/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true });
});

// Get session info
router.get('/me', (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ success: false, message: 'غير مسجل' });
  }
  res.json({ success: true, user: req.session.user });
});

module.exports = router;
