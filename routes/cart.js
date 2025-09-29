const express = require("express");
const router = express.Router();
const db = require("../config/db"); 

// Add to Cart API
router.post("/add", (req, res) => {
  const { userId, productId, quantity } = req.body;

  if (!userId || !productId) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const sql = "INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)";
  db.query(sql, [userId, productId, quantity || 1], (err, result) => {
    if (err) {
      console.error("Cart Insert Error:", err);  
      return res.status(500).json({ error: "Database error", details: err });
    }
    res.json({ message: "Product added to cart", cartItemId: result.insertId });
  });
});

module.exports = router;
