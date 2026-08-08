const asyncHandler = require('../middleware/asyncHandler');
const ErrorResponse = require('../utils/errorResponse');
const Notification = require('../models/Notification');

// @desc    Get the logged-in user's notifications (?unreadOnly=true, ?limit=)
// @route   GET /api/notifications
// @access  Private
exports.getMyNotifications = asyncHandler(async (req, res) => {
  const { unreadOnly, limit = 30 } = req.query;
  const query = { user: req.user.id };
  if (unreadOnly === 'true') query.isRead = false;

  const [notifications, unreadCount] = await Promise.all([
    Notification.find(query).sort({ createdAt: -1 }).limit(Number(limit)),
    Notification.countDocuments({ user: req.user.id, isRead: false })
  ]);

  res.status(200).json({ success: true, count: notifications.length, unreadCount, data: notifications });
});

// @desc    Mark one notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
exports.markAsRead = asyncHandler(async (req, res, next) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    { isRead: true },
    { new: true }
  );
  if (!notification) return next(new ErrorResponse('Notification not found', 404));
  res.status(200).json({ success: true, data: notification });
});

// @desc    Mark all of the logged-in user's notifications as read
// @route   PUT /api/notifications/read-all
// @access  Private
exports.markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user.id, isRead: false }, { isRead: true });
  res.status(200).json({ success: true });
});
