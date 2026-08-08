const Notification = require('../models/Notification');
const User = require('../models/User');

// Send one notification to a single user
const notifyUser = async (userId, { title, message, type = 'general', relatedMatch = null }) => {
  if (!userId) return;
  await Notification.create({ user: userId, title, message, type, relatedMatch });
};

// Broadcast a notification to every active user (used for "match is live" alerts)
const notifyAllUsers = async ({ title, message, type = 'general', relatedMatch = null }) => {
  const users = await User.find({ isActive: true }).select('_id');
  if (users.length === 0) return;
  const docs = users.map((u) => ({ user: u._id, title, message, type, relatedMatch }));
  await Notification.insertMany(docs);
};

module.exports = { notifyUser, notifyAllUsers };
