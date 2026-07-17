const express = require("express");
const router = express.Router();
const {
  getCart,
  addToCart,
  updateItem,
  removeItem,
  clearCart,
} = require("../controllers/cartController");
const { protect } = require("../middleware/auth");

// 모든 장바구니 API는 로그인(JWT) 필요 — 계정별 장바구니
router.route("/").get(protect, getCart).post(protect, addToCart).delete(protect, clearCart);
router
  .route("/:productId")
  .put(protect, updateItem)
  .delete(protect, removeItem);

module.exports = router;
