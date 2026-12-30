

const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getDollarPrice,
  updateDollarPrice,
} = require('../controllers/admin.Controller');


router.get('/stats', getDashboardStats);
router.get('/dollar-price', getDollarPrice);
router.put('/dollar-price', updateDollarPrice);

module.exports = router;
