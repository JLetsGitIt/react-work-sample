const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const DB_PATH = path.join(__dirname, 'temp/temp_db.sqlite');
const REVIEW_INPUTS = path.join(__dirname, '../../input/reviews.json');
const ROLE_INPUT = path.join(__dirname, '../../input/roles.json'); 

function initializeDatabase() {
  return new Promise((resolve, reject) => {
    // delete old
    if (fs.existsSync(DB_PATH)) {
      fs.unlinkSync(DB_PATH);
    }

    const db = new sqlite3.Database(DB_PATH);

    db.serialize(() => {
      // reviews table
      db.run(`CREATE TABLE reviews (
        id TEXT PRIMARY KEY,
        rating INTEGER NOT NULL,
        pay INTEGER NOT NULL,
        coop INTEGER NOT NULL,
        description TEXT NOT NULL,
        roleId INTEGER NOT NULL,
        date TEXT NOT NULL
      )`);

      // roles table
      db.run(`CREATE TABLE roles (
        id INTEGER PRIMARY KEY,
        title TEXT NOT NULL,
        company TEXT NOT NULL
      )`);

      // input review
      if (fs.existsSync(REVIEW_INPUTS)) {
        const reviewData = JSON.parse(fs.readFileSync(REVIEW_INPUTS));
        const stmt = db.prepare(`
          INSERT INTO reviews 
          (id, rating, pay, coop, description, roleId, date) 
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `);
        
        reviewData.forEach(item => {
          stmt.run(
            uuidv4(),
            item.rating,
            item.pay,
            item.coop,
            item.description,
            item.roleId,
            new Date().toISOString()
          );
        });
        stmt.finalize();
      }

      // input role
      if (fs.existsSync(ROLE_INPUT)) {
        const roleData = JSON.parse(fs.readFileSync(ROLE_INPUT));
        const stmt = db.prepare(`
          INSERT INTO roles 
          (id, title, company) 
          VALUES (?, ?, ?)
        `);

        roleData.forEach(item => {
          stmt.run(
            item.id,
            item.title,
            item.company
          );
        });
        stmt.finalize();
      }

      db.close(err => {
        if (err) reject(err);
        resolve();
      });
    });
  });
}

initializeDatabase()

module.exports = {
  getConnection: () => new sqlite3.Database(DB_PATH)
};
