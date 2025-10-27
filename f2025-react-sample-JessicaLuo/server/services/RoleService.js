const { getConnection } = require('../database/init_db');

class RoleService {
  /**
  * Get a list of all roles available in the system. Each role includes its ID, title, and company.
  *
  * @returns List
  * */
  async getAllRoles() {
    const db = getConnection();
    return new Promise((resolve, reject) => {
      db.all('SELECT * FROM roles', [], (err, rows) => {
        db.close();
        if (err) reject({ status: 500, message: 'Database error' });
        resolve(rows || []);
      });
    });
  }

  /**
  * Get details for a specific role by its ID. If the role does not exist, a 404 error is returned.
  *
  * @param id Integer ID of the role to retrieve
  * @returns Role
  * */
  async getRoleById(id) {
    const db = getConnection();
    return new Promise((resolve, reject) => {
      if (isNaN(id)) {
        db.close();
        return reject({status: 400, 
          response: {
            code: 400,
            message: 'Invalid id'
          }});
      }

      db.get(
        'SELECT * FROM roles WHERE id = ?',
        [id],
        (err, row) => {
          db.close();
          if (err) return reject({ status: 500, message: 'Database error' });
          if (!row) return reject({status: 404, 
            response: {
              code: 404,
              message: 'role not found'
            }});
          resolve(row);
        }
      );
    });
  }

  /**
  * Get salary trend data for a specific role, aggregating all review data for a role and 
  * calculates key salary metrics including percentiles (50th, 75th, 90th) grouped by year 
  * and progression across co-op levels (1, 2, 3).
  *
  * @param id Integer ID of the role to get trends for
  * @returns salary trend for role
  * */
  async getSalaryTrendByRoleId(roleId) {
    const db = getConnection();
    return new Promise((resolve, reject) => {
      db.get('SELECT id, title AS roleTitle FROM roles WHERE id = ?', [roleId], (err, role) => {
        
        if (err) return reject({ status: 500, message: 'Database error1' });
        if (!role) return reject({status: 404, 
          response: {
            code: "ROLE_NOT_FOUND",
            message: `Role id not found`
          }});

        // salary percentiles grouped by year
        db.all(`
          SELECT year,
                (SELECT pay FROM reviews r2 WHERE r2.year = r1.year AND r2.roleId = r1.roleId 
                  ORDER BY pay LIMIT 1 OFFSET (SELECT COUNT(*) FROM reviews r3 WHERE r3.year = r1.year AND r3.roleId = r1.roleId) * 50 / 100) AS p50,

                (SELECT pay FROM reviews r2 WHERE r2.year = r1.year AND r2.roleId = r1.roleId 
                  ORDER BY pay LIMIT 1 OFFSET (SELECT COUNT(*) FROM reviews r3 WHERE r3.year = r1.year AND r3.roleId = r1.roleId) * 75 / 100) AS p75,

                (SELECT pay FROM reviews r2 WHERE r2.year = r1.year AND r2.roleId = r1.roleId 
                  ORDER BY pay LIMIT 1 OFFSET (SELECT COUNT(*) FROM reviews r3 WHERE r3.year = r1.year AND r3.roleId = r1.roleId) * 90 / 100) AS p90
          FROM reviews r1
          WHERE roleId = ?
          GROUP BY year;
        `, [roleId], (err, salaryPercentiles) => {
          if (err) return reject({ status: 500, message: 'Database error2' });
          //         SELECT year, 
          //         percentile_cont(0.50) OVER (ORDER BY pay) AS p50, 
          //         percentile_cont(0.75) OVER (ORDER BY pay) AS p75, 
          //         percentile_cont(0.90) OVER (ORDER BY pay) AS p90
          // FROM reviews
          // WHERE roleId = ?
          // GROUP BY year

          // progression across co-op levels (1, 2, 3)
          db.all(`
            SELECT coop AS coopLevel, 
                    AVG(pay) AS medianSalary,
                    MIN(pay) AS minSalary,
                    MAX(pay) AS maxSalary
            FROM reviews
            WHERE roleId = ?
            GROUP BY coop
          `, [roleId], (err, levelProgression) => {
            if (err) return reject({ status: 500, message: 'Database error3' });

            db.get('SELECT COUNT(*) AS sampleSize FROM reviews WHERE roleId = ?', [roleId], (err, countRow) => {
              if (err) return reject({ status: 500, message: 'Database error4' });
              resolve({
                roleId: role.id,
                roleTitle: role.roleTitle,
                salaryPercentiles: salaryPercentiles || [],
                levelProgression: Array.isArray(levelProgression) ? levelProgression.map(lp => ({
                  coopLevel: lp.coopLevel,
                  medianSalary: lp.medianSalary,
                  salaryRange: { min: lp.minSalary, max: lp.maxSalary }
                })) : [], 
                sampleSize: countRow.sampleSize || 0
              });
              
            });
          });
        });
      });
    });
  }
  
}

module.exports = new RoleService();