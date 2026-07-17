const Order = require("../models/Order");

// ORD-YYYYMMDD-0001 형식의 사람이 읽기 쉬운 주문번호 생성
async function generateOrderNo(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const ymd = `${y}${m}${d}`;

  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const todayCount = await Order.countDocuments({ createdAt: { $gte: start } });

  return `ORD-${ymd}-${String(todayCount + 1).padStart(4, "0")}`;
}

module.exports = generateOrderNo;
