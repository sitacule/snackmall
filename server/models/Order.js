const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
    sku: String,
    name: String,
    price: Number,
    image: String,
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const shippingAddressSchema = new mongoose.Schema(
  {
    recipient: { type: String, required: true },
    phone: { type: String, required: true },
    zipcode: String,
    address: { type: String, required: true },
    addressDetail: String,
    memo: String,
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNo: { type: String, required: true, unique: true },
    // 포트원 결제 식별자 — 같은 결제로 주문이 중복 생성되지 않도록 unique (없는 경우 허용: sparse)
    paymentId: { type: String, unique: true, sparse: true },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    items: { type: [orderItemSchema], required: true },
    itemsPrice: { type: Number, required: true },
    shippingFee: { type: Number, required: true, default: 0 },
    totalPrice: { type: Number, required: true },
    shippingAddress: { type: shippingAddressSchema, required: true },
    status: {
      type: String,
      enum: ["pending", "paid", "preparing", "shipped", "delivered", "cancelled"],
      default: "pending",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
