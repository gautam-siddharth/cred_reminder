const mysql = require('mysql2/promise');

let db;

async function connect() {
  const { DB_HOST, DB_USER, DB_PASS, DB_NAME } = process.env;
  const dbName = DB_NAME;

  // Connect without a database first so we can create it if it doesn't exist
  const tmp = await mysql.createConnection({ host: DB_HOST, user: DB_USER, password: DB_PASS });
  await tmp.execute(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
  await tmp.end();

  db = await mysql.createConnection({ host: DB_HOST, user: DB_USER, password: DB_PASS, database: dbName });

  await db.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id            INT AUTO_INCREMENT PRIMARY KEY,
      email         VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS cards (
      id           INT AUTO_INCREMENT PRIMARY KEY,
      user_id      INT NOT NULL,
      name         VARCHAR(255) NOT NULL,
      bank         VARCHAR(255) NOT NULL,
      credit_limit BIGINT DEFAULT 0,
      due          DATE NOT NULL,
      remind       INT DEFAULT 3,
      notes        TEXT,
      color        VARCHAR(20) DEFAULT '#6366f1',
      created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS policies (
      id         INT AUTO_INCREMENT PRIMARY KEY,
      user_id    INT NOT NULL,
      name       VARCHAR(255) NOT NULL,
      company    VARCHAR(255) NOT NULL,
      number     VARCHAR(100),
      premium    BIGINT DEFAULT 0,
      freq       ENUM('monthly','quarterly','half-yearly','yearly') DEFAULT 'yearly',
      due        DATE NOT NULL,
      remind     INT DEFAULT 7,
      notes      TEXT,
      color      VARCHAR(20) DEFAULT '#f59e0b',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS mobiles (
      id             INT AUTO_INCREMENT PRIMARY KEY,
      user_id        INT NOT NULL,
      name           VARCHAR(255) NOT NULL,
      number         VARCHAR(20) NOT NULL,
      operator       VARCHAR(100),
      last_recharge  DATE,
      next_recharge  DATE NOT NULL,
      amount         INT DEFAULT 0,
      remind         INT DEFAULT 3,
      notes          TEXT,
      color          VARCHAR(20) DEFAULT '#10b981',
      created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  console.log('Database connected and tables ready');
  return db;
}

function getDb() {
  return db;
}

module.exports = { connect, getDb };
