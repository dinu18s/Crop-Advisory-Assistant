const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_DIR = path.join(__dirname, '../../data');
const DB_PATH = path.join(DB_DIR, 'nexusops.sqlite');

let dbInstance = null;
let SQL = null;

async function initDatabase() {
  if (dbInstance) return dbInstance;

  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    try {
      const fileBuffer = fs.readFileSync(DB_PATH);
      dbInstance = new SQL.Database(fileBuffer);
    } catch (err) {
      console.warn('[DB] Could not load existing DB file, creating a fresh one:', err.message);
      dbInstance = new SQL.Database();
    }
  } else {
    dbInstance = new SQL.Database();
  }

  // Set PRAGMA for foreign keys
  dbInstance.run('PRAGMA foreign_keys = ON;');
  saveDatabase();

  return dbInstance;
}

function getDatabase() {
  if (!dbInstance) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return dbInstance;
}

function saveDatabase() {
  if (!dbInstance) return;
  try {
    const data = dbInstance.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
  } catch (err) {
    console.error('[DB] Failed to save database to disk:', err.message);
  }
}

// Helper: Query all matching rows as array of objects
function queryAll(sql, params = []) {
  const db = getDatabase();
  const stmt = db.prepare(sql);
  try {
    if (params && params.length > 0) {
      stmt.bind(params);
    }
    const results = [];
    while (stmt.step()) {
      results.push(stmt.getAsObject());
    }
    return results;
  } finally {
    stmt.free();
  }
}

// Helper: Query single row as object
function queryGet(sql, params = []) {
  const rows = queryAll(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

// Helper: Run an INSERT/UPDATE/DELETE statement with params and auto-save
function runExec(sql, params = []) {
  const db = getDatabase();
  if (params && params.length > 0) {
    db.run(sql, params);
  } else {
    db.run(sql);
  }
  saveDatabase();
  return { changes: db.getRowsModified() };
}

// Helper: Execute batch raw SQL
function execBatch(sql) {
  const db = getDatabase();
  db.exec(sql);
  saveDatabase();
}

module.exports = {
  initDatabase,
  getDatabase,
  saveDatabase,
  queryAll,
  queryGet,
  runExec,
  execBatch,
  DB_PATH
};
