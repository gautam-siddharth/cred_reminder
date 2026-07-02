const router = require('express').Router();
const requireAuth = require('../middleware/auth');
const policyService = require('../services/policyService');

router.get('/', requireAuth, async (req, res) => {
  try {
    res.json(await policyService.getAll(req.session.userId));
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || 'Failed to load policies.' });
  }
});

router.post('/', requireAuth, async (req, res) => {
  const { name, company, due } = req.body;
  if (!name || !company || !due) return res.status(400).json({ error: 'Name, company and due date are required.' });
  try {
    res.status(201).json(await policyService.create(req.session.userId, req.body));
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || 'Failed to save policy.' });
  }
});

router.put('/:id', requireAuth, async (req, res) => {
  const { name, company, due } = req.body;
  if (!name || !company || !due) return res.status(400).json({ error: 'Name, company and due date are required.' });
  try {
    res.json(await policyService.update(req.params.id, req.session.userId, req.body));
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || 'Failed to update policy.' });
  }
});

router.delete('/:id', requireAuth, async (req, res) => {
  try {
    await policyService.remove(req.params.id, req.session.userId);
    res.json({ ok: true });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || 'Failed to delete policy.' });
  }
});

module.exports = router;
