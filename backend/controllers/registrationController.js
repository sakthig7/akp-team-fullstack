const asyncHandler = require('../middleware/asyncHandler');
const ErrorResponse = require('../utils/errorResponse');
const Registration = require('../models/Registration');
const Player = require('../models/Player');
const { notifyUser } = require('../utils/notify');

// Registration.battingStyle uses "Right Hand"/"Left Hand" (matches the join-form
// spec); Player.battingStyle uses "Right-Handed"/"Left-Handed" (matches the
// admin roster form). Translate on approval so creating the linked Player
// doesn't fail Mongoose's enum validation.
const BATTING_STYLE_MAP = {
  'Right Hand': 'Right-Handed',
  'Left Hand': 'Left-Handed'
};
const toPlayerBattingStyle = (style) => BATTING_STYLE_MAP[style] || 'N/A';

// @desc    Submit a club-join application (must be logged in)
// @route   POST /api/registrations
// @access  Private
exports.createRegistration = asyncHandler(async (req, res, next) => {
  const existingPending = await Registration.findOne({ user: req.user.id, status: 'Pending' });
  if (existingPending) {
    return next(new ErrorResponse('You already have a pending application', 400));
  }

  if (req.file) req.body.photo = `/uploads/registrations/${req.file.filename}`;
  const registration = await Registration.create({ ...req.body, user: req.user.id });
  res.status(201).json({ success: true, data: registration });
});

// @desc    Get the logged-in user's own applications
// @route   GET /api/registrations/me
// @access  Private
exports.getMyRegistrations = asyncHandler(async (req, res) => {
  const registrations = await Registration.find({ user: req.user.id }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: registrations });
});

// @desc    Get all registrations (?status=Pending|Approved|Rejected)
// @route   GET /api/registrations
// @access  Private/Admin
exports.getRegistrations = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const query = {};
  if (status) query.status = status;

  const skip = (Number(page) - 1) * Number(limit);
  const [regs, total] = await Promise.all([
    Registration.find(query).populate('user', 'name email').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    Registration.countDocuments(query)
  ]);

  res.status(200).json({ success: true, count: regs.length, total, data: regs });
});

// @desc    Get single registration
// @route   GET /api/registrations/:id
// @access  Private/Admin
exports.getRegistration = asyncHandler(async (req, res, next) => {
  const reg = await Registration.findById(req.params.id).populate('user', 'name email');
  if (!reg) return next(new ErrorResponse('Registration not found', 404));
  res.status(200).json({ success: true, data: reg });
});

// @desc    Approve or reject a registration. Approving automatically creates
//          (or reuses) a Player roster entry linked to the applicant's account.
// @route   PUT /api/registrations/:id/status
// @access  Private/Admin
exports.updateRegistrationStatus = asyncHandler(async (req, res, next) => {
  const { status, reviewNote } = req.body;
  if (!['Approved', 'Rejected', 'Pending'].includes(status)) {
    return next(new ErrorResponse('Invalid status value', 400));
  }

  const reg = await Registration.findById(req.params.id);
  if (!reg) return next(new ErrorResponse('Registration not found', 404));

  reg.status = status;
  reg.reviewNote = reviewNote || '';
  reg.reviewedBy = req.user.id;

  if (status === 'Approved' && !reg.linkedPlayer) {
    // Reuse an existing player already linked to this user, if any; otherwise create one
    let player = await Player.findOne({ user: reg.user });

    if (!player) {
      // Auto-assign the next free jersey number if the requested one is taken
      let jerseyNumber = reg.jerseyNumber;
      if (jerseyNumber) {
        const taken = await Player.findOne({ jerseyNumber });
        if (taken) jerseyNumber = null; // fall through to auto-assign below
      }
      if (!jerseyNumber) {
        const highest = await Player.findOne().sort({ jerseyNumber: -1 }).select('jerseyNumber');
        jerseyNumber = (highest?.jerseyNumber || 0) + 1;
      }

      player = await Player.create({
        fullName: reg.fullName,
        photo: reg.photo,
        jerseyNumber,
        user: reg.user,
        role: reg.playingRole,
        battingStyle: toPlayerBattingStyle(reg.battingStyle),
        bowlingStyle: reg.bowlingStyle
      });
    } else if (!player.user) {
      player.user = reg.user;
      await player.save();
    }

    reg.linkedPlayer = player._id;

    await notifyUser(reg.user, {
      title: 'Welcome to AKP THUNDERz!',
      message: `Your club membership has been approved. You're now on the roster as ${player.fullName} (#${player.jerseyNumber}) — check your player profile.`,
      type: 'registration_approved'
    });
  } else if (status === 'Rejected') {
    await notifyUser(reg.user, {
      title: 'Application update',
      message: reviewNote
        ? `Your club membership application wasn't approved. Note from admin: ${reviewNote}`
        : `Your club membership application wasn't approved this time.`,
      type: 'registration_rejected'
    });
  }

  await reg.save();
  res.status(200).json({ success: true, data: reg });
});

// @desc    Delete registration
// @route   DELETE /api/registrations/:id
// @access  Private/Admin
exports.deleteRegistration = asyncHandler(async (req, res, next) => {
  const reg = await Registration.findByIdAndDelete(req.params.id);
  if (!reg) return next(new ErrorResponse('Registration not found', 404));
  res.status(200).json({ success: true, data: {} });
});
