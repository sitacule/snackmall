# snackmall - server

스낵몰 백엔드 (Node.js + Express + MongoDB)

## 실행

```bash
npm install
npm run dev     # 개발 (nodemon)
npm start       # 프로덕션
```

## 환경변수

`.env.example`을 복사해 `.env`를 만들고 값을 채우세요.

| 변수 | 설명 |
|---|---|
| `PORT` | 서버 포트 (기본 5000) |
| `MONGODB_URI` | MongoDB 연결 문자열 |
| `JWT_SECRET` | JWT 서명 키 — **배포 시 반드시 강한 랜덤값으로 교체** |
| `JWT_EXPIRES_IN` | 토큰 만료 (기본 7d) |
| `PORTONE_API_SECRET` | 포트원 V2 API Secret (결제 검증용) |

> ⚠️ `.env`는 절대 커밋하지 마세요. 서버 비밀값이 들어갑니다.

## 초기 데이터

```bash
node scripts/seed.js   # 기본 상품 upsert (기존 데이터 보존)
```

## API

| 메서드 | 경로 | 권한 |
|---|---|---|
| POST | `/api/auth/login` | 공개 |
| GET | `/api/auth/me` | 로그인 |
| POST | `/api/users` | 공개 (회원가입) |
| GET/PUT/DELETE | `/api/users/:id` | 관리자 |
| GET | `/api/products` | 공개 |
| POST/PUT/DELETE | `/api/products/:id` | 관리자 |
| GET/POST/PUT/DELETE | `/api/cart` | 로그인 |
| POST | `/api/orders` | 로그인 (결제 검증 후 생성) |
| GET | `/api/orders` | 로그인 (내 주문) |
| GET | `/api/orders/admin` | 관리자 (전체 주문) |
| PUT | `/api/orders/:id/status` | 관리자 |
| PATCH | `/api/orders/:id/cancel` | 본인/관리자 |

## 결제 검증

주문 생성 시 클라이언트가 보낸 `paymentId`로 포트원 REST API를 조회해
**결제 상태(PAID)와 금액**을 서버가 직접 대조한 뒤 주문을 확정합니다.
같은 `paymentId`로는 중복 주문이 생성되지 않습니다 (409).
