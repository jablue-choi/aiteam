// 두레이 웹훅 중계: 웹훅이 오면 "대기" 표시만 KV에 저장하고, 로컬 PC가 주기적으로 조회해 가져간다.
// POST /webhook?k=TOKEN  → 대기 표시 저장 (두레이가 호출)
// GET  /pending?k=TOKEN  → {ts} (로컬 PC가 호출)
// POST /ack?k=TOKEN&ts=N → ts 까지 처리했음을 기록 (로컬 PC가 호출)
function ok(k, env) {
  const a = new TextEncoder().encode(k || ""), b = new TextEncoder().encode(env.HOOK_TOKEN || "");
  if (!b.length || a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a[i] ^ b[i];
  return d === 0;
}
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });
export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (!ok(u.searchParams.get("k"), env)) return json({ error: "unauthorized" }, 401);
    if (u.pathname === "/webhook" && req.method === "POST") {
      const ts = Date.now();
      await env.RELAY.put("pending", String(ts));
      return json({ ok: true, ts });
    }
    if (u.pathname === "/pending" && req.method === "GET") {
      return json({ ts: Number(await env.RELAY.get("pending")) || 0, ack: Number(await env.RELAY.get("ack")) || 0 });
    }
    if (u.pathname === "/ack" && req.method === "POST") {
      await env.RELAY.put("ack", String(Number(u.searchParams.get("ts")) || 0));
      return json({ ok: true });
    }
    return json({ error: "not found" }, 404);
  },
};
