require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("../models/Product");
const User = require("../models/User");

const products = [
  {
    sku: "SNK-NUT-001",
    name: "스낵24 데일리견과 2종(퍼플/핑크) 30개입",
    price: 18900,
    category: "건강간식",
  },
  {
    sku: "SNK-CHP-001",
    name: "스낵24 프로틴 피자칩 35g 12개입 1박스",
    price: 19900,
    category: "사무실간식",
  },
  {
    sku: "SNK-PRZ-001",
    name: "스낵24 미니프레첼 40g 24개입 1박스 (스파이시맛, 체다치즈맛)",
    price: 19900,
    category: "사무실간식",
  },
  {
    sku: "SNK-TEA-001",
    name: "그로아 오뉴 헛개차 500ml 20개",
    price: 16900,
    category: "건강간식",
  },
];

// curl 시딩으로 깨진 테스트 계정 이름 교정 (이메일 기준)
const userNameFixes = {
  "newuser@snackmall.com": "홍길동",
  "signup-test@snackmall.com": "가입테스트",
  "login@snackmall.com": "로그인테스트",
  "admin@snackmall.com": "관리자",
};

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  await Product.syncIndexes();

  // 비파괴적 upsert: SKU 기준으로 없으면 추가, 있으면 갱신.
  // 다른(사용자가 만든) 상품은 절대 건드리지 않는다.
  for (const p of products) {
    await Product.updateOne({ sku: p.sku }, { $set: p }, { upsert: true });
  }
  console.log(`기본 상품 ${products.length}개 upsert 완료 (기존 상품 보존)`);

  for (const [email, name] of Object.entries(userNameFixes)) {
    const res = await User.updateOne({ email }, { $set: { name } });
    if (res.matchedCount) console.log(`이름 교정: ${email} -> ${name}`);
  }

  await mongoose.disconnect();
  console.log("완료");
})();
