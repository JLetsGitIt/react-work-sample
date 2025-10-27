const { getConnection } = require('../database/init_db');


class ReviewsService {
  /**
  * Create a new review for a role including compensation data, rating, and description.
  *
  * @param reviewRequest ReviewRequest 
  * @returns ReviewResponse
  * @throws Error
  */
  static async createReview(reviewRequest) {
    if (!reviewRequest) {
      throw { error: 'Review data is required', status: 400 };
    }

    const { rating, pay, coop, description, roleId } = reviewRequest;

    // rating (required, number between 1-5)
    if (typeof rating !== 'number' || !Number.isInteger(rating)) {
      throw { error: 'Rating must be an integer', status: 400 };
    }
    if (rating < 1 || rating > 5) {
      throw { error: 'Rating must be between 1 and 5', status: 400 };
    }

    // pay (required, number >= 0)
    if (typeof pay !== 'number') {
      throw { error: 'Pay must be a number', status: 400 };
    }
    if (pay < 0) {
      throw { error: 'Pay cannot be negative', status: 400 };
    }

    // coop (required, integer 1-3)
    if (typeof coop !== 'number' || !Number.isInteger(coop)) {
      throw { error: 'Co-op level must be an integer', status: 400 };
    }
    if (coop < 1 || coop > 3) {
      throw { error: 'Co-op level must be 1, 2, or 3', status: 400 };
    }

    // required
    if (!description || typeof description !== 'string') {
      throw { error: 'Description is required and must be a string', status: 400 };
    }
    if (!roleId) {
      throw { error: 'Role ID is required', status: 400 };
    }

    try {
      const db = getConnection();
      const reviewData = {
        ...reviewRequest,
        date: new Date().toISOString()
      };

      const rowId = await new Promise((resolve, reject) => {
        db.run(
          `INSERT INTO reviews (rating, pay, coop, description, roleId, date)
            VALUES (?, ?, ?, ?, ?, ?)`,
          [
            reviewData.rating,
            reviewData.pay,
            reviewData.coop,
            reviewData.description,
            reviewData.roleId,
            reviewData.date
          ],
          function(err) {
            if (err) reject(err);
            resolve(this.lastID);
          }
        );
      });

      return {
        id: rowId,
        ...reviewData,
      };

    } catch (error) {
      throw { //fail:)
        message: error.message || 'Database fail',
        status: error.status || 500
      };
    }
  }
  
  /**
  * Retrieves all reviews for a specific role ID.
  *
  * @param roleId Integer ID of the role to get reviews for
  * @returns List of reviews
  * */
  async getReviewsByRoleId(roleId) {
    const db = getConnection();
    return new Promise((resolve, reject) => {

      db.all(
        'SELECT * FROM reviews WHERE roleId = ?',
        [roleId],
        (err, rows) => {
          db.close();
          if (err) return reject({ status: 500, message: 'Database error' });
          resolve(rows || []);
        }
      );
    });
  }

  /**
  * Get a paginated list of all reviews with optional page and limit parameters
  *
  * @param page Integer Page number (optional)
  * @param limit Integer Number of items per page (optional)
  * @returns List of all reviews
  * */
  async getPaginatedReviews(page = 1, limit = 10) {
    return new Promise((resolve, reject) => {
      if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1) {
        return reject({
          status: 400, 
          response: {
            code: 400,
            message: 'Invalid for pagination, need positive ints'
          }});
      }

      const offset = (page - 1) * limit;

      this.db.all(
        'SELECT * FROM reviews LIMIT ? OFFSET ?',
        [limit, offset],
        (err, rows) => {
          // if (err) return reject({ status: 500, message: 'Database error' });

          this.db.get('SELECT COUNT(*) AS total FROM reviews', [], (countErr, countRow) => {
            if (countErr) return reject({ status: 500, message: 'Database error' });

            const totalItems = countRow.total;
            const totalPages = Math.ceil(totalItems / limit);
            resolve({
              reviews: rows || [],
              pagination: {
                total_items: totalItems,
                current_items: rows.length,
                total_pages: totalPages,
                current_page: page,
                prev_page: page > 1 ? `/reviews/list?page=${page - 1}&limit=${limit}` : null,
                next_page: page < totalPages ? `/reviews/list?page=${page + 1}&limit=${limit}` : null,
              },
            });
          });
        }
      );
    });
  }
}

module.exports = new ReviewsService();