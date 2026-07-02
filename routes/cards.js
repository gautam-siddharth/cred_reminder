const router = require('express').Router();
const requireAuth = require('../middleware/auth');
const cardService = require('../services/cardService');

router.get('/', requireAuth, async (req, res) => {
  try {
    res.json(await cardService.getAll(req.session.userId));
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || 'Failed to load cards.' });
  }
});

router.post('/', requireAuth, async (req, res) => {
  const { name, bank, due } = req.body;
  if (!name || !bank || !due) return res.status(400).json({ error: 'Name, bank and due date are required.' });
  try {
    res.status(201).json(await cardService.create(req.session.userId, req.body));
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || 'Failed to save card.' });
  }
});

router.put('/:id', requireAuth, async (req, res) => {
  const { name, bank, due } = req.body;
  if (!name || !bank || !due) return res.status(400).json({ error: 'Name, bank and due date are required.' });
  try {
    res.json(await cardService.update(req.params.id, req.session.userId, req.body));
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || 'Failed to update card.' });
  }
});

router.delete('/:id', requireAuth, async (req, res) => {
  try {
    await cardService.remove(req.params.id, req.session.userId);
    res.json({ ok: true });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || 'Failed to delete card.' });
  }
});

module.exports = router;
