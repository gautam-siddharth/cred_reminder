const router = require('express').Router();
const authService = require('../services/authService');

router.get('/me', (req, res) => {
  if (req.session && req.session.userId) {
    res.json({ loggedIn: true, email: req.session.email });
  } else {
    res.json({ loggedIn: false });
  }
});

router.post('/signup', async (req, res) => {
  try {
    await authService.signup(req.body.email, req.body.password);
    res.json({ ok: true, message: 'Account created. Please log in.' });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || 'Server error.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const user = await authService.login(req.body.email, req.body.password);
    req.session.userId = user.id;
    req.session.email  = user.email;
    res.json({ ok: true, email: user.email });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || 'Server error.' });
  }
});

router.post('/reset-password', async (req, res) => {
  try {
    await authService.resetPassword(req.body.email, req.body.newPassword);
    res.json({ ok: true, message: 'Password reset. You can now sign in.' });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || 'Server error.' });
  }
});

router.post('/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) return res.status(500).json({ error: 'Logout failed.' });
    res.clearCookie('connect.sid');
    res.json({ ok: true });
  });
});

module.exports = router;
