const mongoose = require('mongoose');

const OtpSchema = new mongoose.Schema({
    email: { type: String, required: true, index: true },
    codeHash: { type: String, required: true },
    used: { type: Boolean, default: false },
    expiresAt: { type: Date, required: true, index: true },
    createdAt: { type: Date, default: Date.now, index: true },
});

// TTL index to auto-remove expired OTP documents
OtpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Otp', OtpSchema);
