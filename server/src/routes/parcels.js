const router = require('express').Router();
const asyncHandler = require('../utils/asyncHandler');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const c = require('../controllers/parcelController');

router.post('/', authGuard, authorize('customer'), validateParcel, asyncHandler(c.createParcel));
router.get('/my', authGuard, authorize('customer'), asyncHandler(c.listMine));
router.patch('/:id/cancel', authGuard, asyncHandler(c.cancelParcel)); // owner check inside
router.patch('/:id/status', authGuard, authorize('agent'), asyncHandler(c.advanceStatus));

module.exports = router;
