const { getDb } = require('../config/db');

function fmt(row) {
  return {
    id:     String(row.id),
    name:   row.name,
    bank:   row.bank,
    limit:  row.credit_limit,
    due:    row.due ? row.due.toISOString().split('T')[0] : null,
    remind: row.remind,
    notes:  row.notes || '',
    color:  row.color,
  };
}

async function getAll(userId) {
  const [rows] = await getDb().execute(
    'SELECT * FROM cards WHERE user_id = ? ORDER BY due ASC',
    [userId]
  );
  return rows.map(fmt);
}

async function create(userId, { name, bank, limit, due, remind, notes, color }) {
  const [result] = await getDb().execute(
    'INSERT INTO cards (user_id, name, bank, credit_limit, due, remind, notes, color) VALUES (?,?,?,?,?,?,?,?)',
    [userId, name, bank, limit || 0, due, remind || 3, notes || '', color || '#6366f1']
  );
  const [rows] = await getDb().execute('SELECT * FROM cards WHERE id = ?', [result.insertId]);
  return fmt(rows[0]);
}

async function update(id, userId, { name, bank, limit, due, remind, notes, color }) {
  const [result] = await getDb().execute(
    'UPDATE cards SET name=?, bank=?, credit_limit=?, due=?, remind=?, notes=?, color=? WHERE id=? AND user_id=?',
    [name, bank, limit || 0, due, remind || 3, notes || '', color || '#6366f1', id, userId]
  );
  if (!result.affectedRows) throw { status: 404, message: 'Card not found.' };
  const [rows] = await getDb().execute('SELECT * FROM cards WHERE id = ?', [id]);
  return fmt(rows[0]);
}

async function remove(id, userId) {
  const [result] = await getDb().execute(
    'DELETE FROM cards WHERE id=? AND user_id=?',
    [id, userId]
  );
  if (!result.affectedRows) throw { status: 404, message: 'Card not found.' };
}

module.exports = { getAll, create, update, remove };
