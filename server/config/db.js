const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const path = require('path');

const connectDB = async () => {
  try {
    const dbPath = process.env.DB_PATH || './aquawatch.db';
    const db = await open({
      filename: path.resolve(__dirname, '..', dbPath),
      driver: sqlite3.Database
    });
    
    console.log(`🌊 SQLite connected: ${dbPath}`);
    return db;
  } catch (error) {
    console.error(`❌ SQLite connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
