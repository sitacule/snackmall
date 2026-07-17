const Cart = require("../models/Cart");
const Product = require("../models/Product");
const asyncHandler = require("../middleware/asyncHandler");

// 장바구니를 프론트가 쓰기 좋은 평탄한 형태로 변환 (상품 정보 포함)
const normalize = (cart) => {
  if (!cart) return [];
  return cart.items
    .filter((i) => i.product) // 삭제된 상품은 제외
    .map((i) => ({
      _id: i.product._id,
      sku: i.product.sku,
      name: i.product.name,
      price: i.product.price,
      image: i.product.image,
      stock: i.product.stock,
      quantity: i.quantity,
    }));
};

const getUserCart = (userId) =>
  Cart.findOne({ user: userId }).populate("items.product");

exports.getCart = asyncHandler(async (req, res) => {
  const cart = await getUserCart(req.user.id);
  res.json(normalize(cart));
});

exports.addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body;
  const qty = Math.max(1, Number(quantity) || 1);

  const product = await Product.findById(productId);
  if (!product) return res.status(404).json({ message: "상품을 찾을 수 없습니다." });

  let cart = await Cart.findOne({ user: req.user.id });
  if (!cart) cart = new Cart({ user: req.user.id, items: [] });

  const existing = cart.items.find((i) => i.product.toString() === productId);
  if (existing) existing.quantity += qty;
  else cart.items.push({ product: productId, quantity: qty });

  await cart.save();
  await cart.populate("items.product");
  res.status(201).json(normalize(cart));
});

exports.updateItem = asyncHandler(async (req, res) => {
  const qty = Math.max(1, Number(req.body.quantity) || 1);
  const cart = await Cart.findOne({ user: req.user.id });
  if (!cart) return res.json([]);

  const item = cart.items.find((i) => i.product.toString() === req.params.productId);
  if (item) item.quantity = qty;

  await cart.save();
  await cart.populate("items.product");
  res.json(normalize(cart));
});

exports.removeItem = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user.id });
  if (!cart) return res.json([]);

  cart.items = cart.items.filter((i) => i.product.toString() !== req.params.productId);

  await cart.save();
  await cart.populate("items.product");
  res.json(normalize(cart));
});

exports.clearCart = asyncHandler(async (req, res) => {
  await Cart.findOneAndUpdate(
    { user: req.user.id },
    { $set: { items: [] } },
    { upsert: true }
  );
  res.json([]);
});
