const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'root',
  database: process.env.DB_NAME || 'biblioteca_db',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  // Fechas como texto ("2026-11-10") en vez de objetos Date con hora y zona horaria
  dateStrings: true,
  // Los BOOLEAN de MySQL (TINYINT(1)) se devuelven como true/false en vez de 1/0
  typeCast: (field, next) => {
    if (field.type === 'TINY' && field.length === 1) {
      const valor = field.string();
      return valor === null ? null : valor === '1';
    }
    return next();
  }
});

module.exports = pool;
