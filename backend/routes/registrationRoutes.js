const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const uploadFactory = require('../middleware/upload');
const upload = uploadFactory('registrations');
const {
  createRegistration,
  getMyRegistrations,
  getRegistrations,
  getRegistration,
  updateRegistrationStatus,
  deleteRegistration
} = require('../controllers/registrationController');

router.post('/', protect, upload.single('photo'), createRegistration);
router.get('/me', protect, getMyRegistrations);
router.get('/', protect, authorize('admin'), getRegistrations);
router.get('/:id', protect, authorize('admin'), getRegistration);
router.put('/:id/status', protect, authorize('admin'), updateRegistrationStatus);
router.delete('/:id', protect, authorize('admin'), deleteRegistration);

module.exports = router;
