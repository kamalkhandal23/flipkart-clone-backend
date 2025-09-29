const sendEmail = require("./utils/sendEmail");
require("dotenv").config();

sendEmail("statusbykamal@gmail.com", "Test Subject", "Test email from Node.js")
  .then(() => {
    console.log("✅ Email sent successfully");
  })
  .catch((err) => {
    console.error("❌ Error Sending Email:", err);
  });
