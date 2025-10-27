const express = require('express');
const ReviewsController = require('./controllers/ReviewsController');
const RoleController = require('./controllers/RoleController');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());
const API = 'https://recruitment.sandboxnu.com/cooper';
app.use(express.json());

// cors middleware
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', 'http://localhost:3000');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  next();
});

// routes
app.post('/reviews', ReviewsController.createReview);
app.get('/reviews/:roleId', ReviewsController.getReviewsByRoleId);
app.get('/reviews/list', ReviewsController.getPaginatedReviews);
app.get('/role', RoleController.getAllRoles);
app.get('/role/:id', RoleController.getRoleById);
app.get('/role/trend/:id', RoleController.getSalaryTrendByRoleId);

const PORT = 8080;
app.listen(PORT, () => {
  console.log(`Backend - http://localhost:${PORT} - ${API}`);
});