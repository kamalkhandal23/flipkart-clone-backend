const db = require('../config/db');
const sendEmail = require('../utils/sendEmail');
const bcrypt = require('bcrypt');

// Send OTP to email
const sendOtp = (req, res) => {
  const { email } = req.body;

  if (!email) return res.status(400).json({ message: "Email is required" });

  db.query('SELECT * FROM users WHERE email = ?', [email], (err, results) => {
    if (err) return res.status(500).json({ error: err });
    if (results.length === 0) return res.status(404).json({ message: "User not found" });

    const user = results[0];
    const otp = Math.floor(100000 + Math.random() * 900000).toString(); // 6 digit OTP
    const expiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes validity

    db.query(
      'INSERT INTO password_reset_otps (user_id, otp, expires_at) VALUES (?, ?, ?)',
      [user.id, otp, expiry],
      (err) => {
        if (err) return res.status(500).json({ error: err });

        sendEmail(email, "Your OTP for Password Reset", `Your OTP is: ${otp}`)
          .then(() => res.json({ message: "OTP sent to email" }))
          .catch((err) =>
            res.status(500).json({ error: "Email sending failed", details: err })
          );
      }
    );
  });
};

// Reset Password using OTP
const resetPassword = (req, res) => {
  const { email, otp, newPassword } = req.body;

  if (!email || !otp || !newPassword)
    return res.status(400).json({ message: "All fields are required" });

  db.query('SELECT * FROM users WHERE email = ?', [email], (err, results) => {
    if (err) return res.status(500).json({ error: err });
    if (results.length === 0) return res.status(404).json({ message: "User not found" });

    const user = results[0];

    db.query(
      'SELECT * FROM password_reset_otps WHERE user_id = ? ORDER BY id DESC LIMIT 1',
      [user.id],
      async (err, otpResults) => {
        if (err) return res.status(500).json({ error: err });
        if (otpResults.length === 0)
          return res.status(400).json({ message: "No OTP found" });

        const latestOtp = otpResults[0];
        const now = new Date();

        if (latestOtp.otp !== otp || new Date(latestOtp.expires_at) < now) {
          return res.status(400).json({ message: "Invalid or expired OTP" });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        db.query(
          'UPDATE users SET password = ? WHERE id = ?',
          [hashedPassword, user.id],
          (err) => {
            if (err) return res.status(500).json({ error: err });
            res.json({ message: "Password reset successfully" });
          }
        );
      }
    );
  });
};

module.exports = { sendOtp, resetPassword };
