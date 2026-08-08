const mongoose = require('mongoose');

const RegistrationSchema = new mongoose.Schema(
  {
    // The logged-in user submitting this club-join application. Required so
    // approval can automatically create and link a Player profile to them.
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    fullName: { type: String, required: true, trim: true },
    dob: { type: Date, required: true },
    photo: { type: String, default: '' },
    phone: { type: String, required: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    playingRole: {
      type: String,
      enum: ['Batsman', 'Bowler', 'All-Rounder', 'Wicket-Keeper'],
      required: true
    },
    battingStyle: { type: String, enum: ['Right Hand', 'Left Hand', 'N/A'], default: 'N/A' },
    bowlingStyle: {
      type: String,
      enum: ['Right-arm Fast', 'Right-arm Medium', 'Left-arm Fast', 'Off Spin', 'Leg Spin', 'Other', 'N/A'],
      default: 'N/A'
    },
    jerseyNumber: { type: Number },
    status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewNote: { type: String, default: '' },
    // Set once approval auto-creates the linked Player roster entry
    linkedPlayer: { type: mongoose.Schema.Types.ObjectId, ref: 'Player', default: null }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Registration', RegistrationSchema);
