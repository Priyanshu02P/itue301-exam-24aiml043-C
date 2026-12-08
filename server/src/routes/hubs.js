const router = require('express').Router();
const asyncHandler = require('../utils/asyncHandler');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const { listHubs, toggleHub } = require('../controllers/hubController');

router.get('/', asyncHandler(listHubs));
router.patch('/:id', authGuard, authorize('agent', 'admin'), asyncHandler(toggleHub));

module.exports = router;
