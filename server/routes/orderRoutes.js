const express = require("express");
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getAllOrders,
  getOrder,
  updateOrderStatus,
  cancelOrder,
  deleteOrder,
} = require("../controllers/orderController");
const { protect, adminOnly } = require("../middleware/auth");

// 생성 / 내 주문 목록 (로그인 필요)
router.route("/").post(protect, createOrder).get(protect, getMyOrders);

// 전체 주문 (관리자) — '/:id'보다 먼저 선언해야 'admin'이 id로 잡히지 않음
router.get("/admin", protect, adminOnly, getAllOrders);

// 단건 조회 (본인/관리자)
router.get("/:id", protect, getOrder);

// 상태 변경 (관리자)
router.put("/:id/status", protect, adminOnly, updateOrderStatus);

// 취소 (본인/관리자, 재고 복원)
router.patch("/:id/cancel", protect, cancelOrder);

// 삭제 (관리자)
router.delete("/:id", protect, adminOnly, deleteOrder);

module.exports = router;
