const jwt = require("jsonwebtoken");
const User = require("../models/User");
const asyncHandler = require("../middleware/asyncHandler");

const signToken = (user) =>
  jwt.sign({ id: user._id, user_type: user.user_type }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "이메일과 비밀번호를 모두 입력해 주세요." });
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() });

  // 존재하지 않는 계정과 비밀번호 불일치를 같은 응답으로 처리해 계정 존재 여부가 새지 않게 한다.
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: "이메일 또는 비밀번호가 올바르지 않습니다." });
  }

  const { password: _, ...rest } = user.toObject();
  res.json({ token: signToken(user), user: rest });
});

exports.me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).select("-password");
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json(user);
});
