const express = require('express');
const router = express.Router();
const { getAdminStatistics } = require('../controllers/analysisController.js');
const { protect } = require('../middleware/authMiddleware.js');
const { admin } = require('../middleware/adminMiddleware.js');

router.get('/',protect, admin, getAdminStatistics);

module.exports = router;