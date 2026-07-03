require('dotenv').config();
const express = require('express');
const session = require('express-session');
const path = require('path');
const { connect } = require('./config/db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'frontend')));

app.use(session({
  secret: process.env.SESSION_SECRET || 'cred-reminder-dev-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000 },
}));

app.use('/auth',         require('./routes/auth'));
app.use('/api/cards',    require('./routes/cards'));
app.use('/api/policies', require('./routes/policies'));
app.use('/api/mobiles',  require('./routes/mobiles'));

connect()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`RemindMe server running → http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error('Failed to connect to database:', err.message);
    console.error('Make sure MySQL is running and credentials in config/db.js are correct.');
    process.exit(1);
  });
