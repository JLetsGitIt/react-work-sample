const ReviewsService = require('../services/ReviewsService');
const { v4: uuidv4 } = require('uuid'); // For ID generation

exports.createReview = async (req, res) => {
  try {
    const reviewData = {
      ...req.body,
      id: uuidv4(),
      date: new Date().toISOString()
    };
    
    const createdReview = await ReviewsService.createReview(reviewData);
    
    res.status(201).json(createdReview);
  } catch (err) {
    res.status(500).json({ 
      error: err.message,
    });
  }
};

exports.getReviewsByRoleId = async (req, res) => {
  try {
    const roleId = parseInt(req.params.roleId, 10);
    const reviews = await ReviewsService.getReviewsByRoleId(roleId);
    res.status(200).json(reviews);
  } catch (err) {
    res.status(err.status || 500).json({ 
      message: err.message || "Internal server error"
    });
  }
};

exports.getPaginatedReviews = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const result = await ReviewsService.getPaginatedReviews(page, limit);
    res.status(200).json(result);
  } catch (err) {
    res.status(err.status || 500).json({ 
      message: err.message || "Internal server error"
    });
  }
};

