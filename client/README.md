# snackmall - client

스낵몰 프론트엔드 (React + Vite)

## 실행

```bash
npm install
npm run dev     # 개발 서버 (http://localhost:3000)
npm run build   # 프로덕션 빌드
npm run lint    # 린트
```

개발 서버는 `/api` 요청을 백엔드(`http://localhost:5000`)로 프록시합니다 ([vite.config.js](vite.config.js)).

## 환경변수

`.env.example`을 복사해 `.env`를 만들고 값을 채우세요.

| 변수 | 설명 |
|---|---|
| `VITE_CLOUDINARY_CLOUD_NAME` | Cloudinary 클라우드 이름 (이미지 업로드) |
| `VITE_CLOUDINARY_UPLOAD_PRESET` | Cloudinary unsigned upload preset |
| `VITE_PORTONE_STORE_ID` | 포트원 V2 Store ID (결제) |
| `VITE_PORTONE_CHANNEL_KEY` | 포트원 V2 채널 키 |

> `VITE_` 변수는 브라우저 번들에 포함되는 공개값입니다. 비밀키는 절대 넣지 마세요.

## 구조

```
src/
  api/         API 호출 (axios)
  components/  Navbar, ProductCard, ProductForm
  context/     CartContext (장바구니)
  hooks/       useAuth, useCloudinaryUpload
  lib/         auth (토큰 관리)
  pages/       Home, ProductDetail, Cart, Checkout,
               OrderComplete, OrderFail, Orders,
               Login, Signup, Admin, ProductNew, ProductEdit
```

## 주요 기능

- 상품 목록/상세, 장바구니, 주문/결제(포트원 V2), 주문내역·취소
- 회원가입·로그인 (JWT)
- 관리자: 상품 CRUD, 회원 관리, 주문 관리(상태 변경·상태별 필터)
