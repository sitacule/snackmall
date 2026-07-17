const express = require("express");
const router = express.Router();
const {
  getUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
} = require("../controllers/userController");
const { protect, adminOnly } = require("../middleware/auth");

// 회원가입(POST)은 공개, 목록/상세/수정/삭제는 관리자 전용
router.route("/").get(protect, adminOnly, getUsers).post(createUser);
router
  .route("/:id")
  .get(protect, adminOnly, getUser)
  .put(protect, adminOnly, updateUser)
  .delete(protect, adminOnly, deleteUser);

module.exports = router;
