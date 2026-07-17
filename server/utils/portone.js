// 포트원 V2 REST API로 결제 단건 조회
// 문서: https://developers.portone.io/api/rest-v2/payment
const API_BASE = "https://api.portone.io";

async function getPayment(paymentId) {
  const secret = process.env.PORTONE_API_SECRET;
  if (!secret) {
    const err = new Error("PORTONE_API_SECRET 미설정");
    err.code = "NO_SECRET";
    throw err;
  }

  const res = await fetch(
    `${API_BASE}/payments/${encodeURIComponent(paymentId)}`,
    { headers: { Authorization: `PortOne ${secret}` } }
  );

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`포트원 결제 조회 실패 (${res.status}): ${body}`);
  }

  return res.json();
}

module.exports = { getPayment };
