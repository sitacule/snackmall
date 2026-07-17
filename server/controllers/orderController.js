const Order = require("../models/Order");
const Product = require("../models/Product");
const asyncHandler = require("../middleware/asyncHandler");
const generateOrderNo = require("../utils/orderNo");
const { getPayment } = require("../utils/portone");

const SHIPPING_FEE = 0; // 무료배송 (추후 정책 변경 시 이 값만 수정)

// 배송지 필수 필드 검증
const validateShipping = (s) => {
  if (!s) return "배송지 정보가 없습니다.";
  if (!s.recipient?.trim()) return "받는 사람을 입력해 주세요.";
  if (!s.phone?.trim()) return "연락처를 입력해 주세요.";
  if (!s.address?.trim()) return "주소를 입력해 주세요.";
  return null;
};

// 주문 생성 — 클라이언트가 보낸 { items: [{ productId, quantity }], shippingAddress } 를 받아
// 서버가 상품을 다시 조회해 가격·재고를 검증한 뒤 주문을 만든다. (클라이언트 가격 불신)
exports.createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentId } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "주문할 상품이 없습니다." });
  }

  const shippingError = validateShipping(shippingAddress);
  if (shippingError) {
    return res.status(400).json({ message: shippingError });
  }

  // 중복 주문 방지 — 같은 결제(paymentId)로 이미 주문이 있으면 새로 만들지 않는다.
  // (결제 성공 후 새로고침·중복 요청·재시도 시 이중 주문/이중 재고차감 차단)
  if (paymentId) {
    const existing = await Order.findOne({ paymentId });
    if (existing) {
      return res
        .status(409)
        .json({ message: "이미 처리된 결제입니다.", orderNo: existing.orderNo });
    }
  }

  const orderItems = [];
  let itemsPrice = 0;

  for (const it of items) {
    const product = await Product.findById(it.productId);
    if (!product) {
      return res.status(404).json({ message: "존재하지 않는 상품이 포함되어 있습니다." });
    }

    const qty = Number(it.quantity) || 1;
    if (product.stock < qty) {
      return res
        .status(400)
        .json({ message: `${product.name}의 재고가 부족합니다. (남은 수량: ${product.stock})` });
    }

    orderItems.push({
      product: product._id,
      sku: product.sku,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: qty,
    });
    itemsPrice += product.price * qty;
  }

  const shippingFee = SHIPPING_FEE;
  const totalPrice = itemsPrice + shippingFee;

  // 결제 검증 — 프론트가 보낸 paymentId를 포트원에서 직접 조회해 금액·상태를 대조한다.
  // 클라이언트 응답을 신뢰하지 않고 서버가 포트원 원장으로 확인 (위변조 방지).
  let paymentVerified = false;
  if (paymentId) {
    try {
      const payment = await getPayment(paymentId);
      if (payment.status !== "PAID") {
        return res
          .status(400)
          .json({ message: `결제가 완료되지 않았습니다. (상태: ${payment.status})` });
      }
      if (payment.amount?.total !== totalPrice) {
        return res.status(400).json({
          message: `결제 금액이 주문 금액과 일치하지 않습니다. (결제: ${payment.amount?.total}, 주문: ${totalPrice})`,
        });
      }
      paymentVerified = true;
    } catch (err) {
      if (err.code === "NO_SECRET") {
        // 개발 편의: 시크릿 미설정 시 검증을 건너뛴다. (운영에서는 반드시 설정)
        console.warn("[경고] PORTONE_API_SECRET 미설정 → 결제 검증 생략됨");
      } else {
        return res.status(400).json({ message: `결제 검증 실패: ${err.message}` });
      }
    }
  }

  // 재고 차감
  for (const oi of orderItems) {
    await Product.updateOne({ _id: oi.product }, { $inc: { stock: -oi.quantity } });
  }

  const order = await Order.create({
    orderNo: await generateOrderNo(),
    paymentId,
    user: req.user.id,
    items: orderItems,
    itemsPrice,
    shippingFee,
    totalPrice,
    shippingAddress: {
      recipient: shippingAddress.recipient,
      phone: shippingAddress.phone,
      zipcode: shippingAddress.zipcode,
      address: shippingAddress.address,
      addressDetail: shippingAddress.addressDetail,
      memo: shippingAddress.memo,
    },
    status: paymentVerified ? "paid" : "pending",
  });

  res.status(201).json(order);
});

// 내 주문 목록
exports.getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user.id }).sort("-createdAt");
  res.json(orders);
});

// 전체 주문 목록 (관리자)
exports.getAllOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find()
    .populate("user", "name email")
    .sort("-createdAt");
  res.json(orders);
});

// 단건 조회 (본인 또는 관리자)
exports.getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate("user", "name email");
  if (!order) return res.status(404).json({ message: "주문을 찾을 수 없습니다." });

  const isOwner = order.user._id.toString() === req.user.id;
  if (!isOwner && req.user.user_type !== "admin") {
    return res.status(403).json({ message: "이 주문을 조회할 권한이 없습니다." });
  }

  res.json(order);
});

// 주문 상태 변경 (관리자)
exports.updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const allowed = ["pending", "paid", "preparing", "shipped", "delivered", "cancelled"];
  if (!allowed.includes(status)) {
    return res.status(400).json({ message: "유효하지 않은 주문 상태입니다." });
  }

  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: "주문을 찾을 수 없습니다." });

  order.status = status;
  await order.save();
  res.json(order);
});

// 주문 취소 (본인 또는 관리자) — 배송 전까지만, 재고 복원
exports.cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: "주문을 찾을 수 없습니다." });

  const isOwner = order.user.toString() === req.user.id;
  if (!isOwner && req.user.user_type !== "admin") {
    return res.status(403).json({ message: "이 주문을 취소할 권한이 없습니다." });
  }

  if (order.status === "cancelled") {
    return res.status(400).json({ message: "이미 취소된 주문입니다." });
  }
  if (["shipped", "delivered"].includes(order.status)) {
    return res.status(400).json({ message: "배송이 시작되어 취소할 수 없습니다." });
  }

  // 재고 복원
  for (const item of order.items) {
    if (item.product) {
      await Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } });
    }
  }

  order.status = "cancelled";
  await order.save();
  res.json(order);
});

// 주문 삭제 (관리자)
exports.deleteOrder = asyncHandler(async (req, res) => {
  const order = await Order.findByIdAndDelete(req.params.id);
  if (!order) return res.status(404).json({ message: "주문을 찾을 수 없습니다." });
  res.json({ message: "주문이 삭제되었습니다." });
});
