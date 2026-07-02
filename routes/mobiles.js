const router = require('express').Router();
const requireAuth = require('../middleware/auth');
const mobileService = require('../services/mobileService');

router.get('/', requireAuth, async (req, res) => {
  try {
    res.json(await mobileService.getAll(req.session.userId));
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || 'Failed to load mobiles.' });
  }
});

router.post('/', requireAuth, async (req, res) => {
  const { name, number, next } = req.body;
  if (!name || !number || !next) return res.status(400).json({ error: 'Name, number and next recharge date are required.' });
  try {
    res.status(201).json(await mobileService.create(req.session.userId, req.body));
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || 'Failed to save mobile.' });
  }
});

router.put('/:id', requireAuth, async (req, res) => {
  const { name, number, next } = req.body;
  if (!name || !number || !next) return res.status(400).json({ error: 'Name, number and next recharge date are required.' });
  try {
    res.json(await mobileService.update(req.params.id, req.session.userId, req.body));
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || 'Failed to update mobile.' });
  }
});

router.delete('/:id', requireAuth, async (req, res) => {
  try {
    await mobileService.remove(req.params.id, req.session.userId);
    res.json({ ok: true });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || 'Failed to delete mobile.' });
  }
});

module.exports = router;
