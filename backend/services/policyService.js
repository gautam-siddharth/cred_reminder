const { getDb } = require('../config/db');

function fmt(row) {
  return {
    id:      String(row.id),
    name:    row.name,
    company: row.company,
    number:  row.number || '',
    premium: row.premium,
    freq:    row.freq,
    due:     row.due ? row.due.toISOString().split('T')[0] : null,
    remind:  row.remind,
    notes:   row.notes || '',
    color:   row.color,
  };
}

async function getAll(userId) {
  const [rows] = await getDb().execute(
    'SELECT * FROM policies WHERE user_id = ? ORDER BY due ASC',
    [userId]
  );
  return rows.map(fmt);
}

async function create(userId, { name, company, number, premium, freq, due, remind, notes, color }) {
  const [result] = await getDb().execute(
    'INSERT INTO policies (user_id, name, company, number, premium, freq, due, remind, notes, color) VALUES (?,?,?,?,?,?,?,?,?,?)',
    [userId, name, company, number || '', premium || 0, freq || 'yearly', due, remind || 7, notes || '', color || '#f59e0b']
  );
  const [rows] = await getDb().execute('SELECT * FROM policies WHERE id = ?', [result.insertId]);
  return fmt(rows[0]);
}

async function update(id, userId, { name, company, number, premium, freq, due, remind, notes, color }) {
  const [result] = await getDb().execute(
    'UPDATE policies SET name=?, company=?, number=?, premium=?, freq=?, due=?, remind=?, notes=?, color=? WHERE id=? AND user_id=?',
    [name, company, number || '', premium || 0, freq || 'yearly', due, remind || 7, notes || '', color || '#f59e0b', id, userId]
  );
  if (!result.affectedRows) throw { status: 404, message: 'Policy not found.' };
  const [rows] = await getDb().execute('SELECT * FROM policies WHERE id = ?', [id]);
  return fmt(rows[0]);
}

async function remove(id, userId) {
  const [result] = await getDb().execute(
    'DELETE FROM policies WHERE id=? AND user_id=?',
    [id, userId]
  );
  if (!result.affectedRows) throw { status: 404, message: 'Policy not found.' };
}

module.exports = { getAll, create, update, remove };
