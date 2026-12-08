const router = require('express').Router();
const asyncHandler = require('../utils/asyncHandler');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const c = require('../controllers/adminController');

router.use(authGuard, authorize('admin'), asyncHandler(c.stillAdmin));
router.get('/stats', asyncHandler(c.stats));
router.get('/parcels', asyncHandler(c.parcels));
router.get('/users', asyncHandler(c.users));
router.patch('/users/:id/role', asyncHandler(c.setRole));
router.post('/hubs', asyncHandler(c.createHub));

module.exports = router;
