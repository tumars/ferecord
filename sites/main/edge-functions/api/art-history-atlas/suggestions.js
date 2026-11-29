// EdgeOne Makers / Pages Edge Function：画海 iOS 端搜索无结果「建议收录」收集与导出接口。
// 同步到 ferecord 仓库的 sites/main/edge-functions/api/art-history-atlas/suggestions.js 后，
// 线上路径为：https://www.ferecord.com/api/art-history-atlas/suggestions
//
// 环境变量与服务绑定（EdgeOne 控制台配置）：
// - KV 绑定变量名：HUAHAI_SUGGESTIONS
// - 环境变量（仅 GET 导出用）：ADMIN_TOKEN

const MAX_QUERY_LEN = 80;
const RATE_LIMIT_WINDOW_SEC = 60;
const RATE_LIMIT_MAX = 5;
// Makers KV 没有 put TTL 参数；短期计数只保留在当前边缘实例内存中。
const rateLimits = new Map();
const CJK_RE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;
const LETTER_OR_CJK_RE = /[\p{L}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;

const ALLOWED_ORIGINS = new Set([
  "capacitor://localhost",
  "https://www.ferecord.com",
  "https://artclue.ferecord.com",
]);

function corsHeaders(request) {
  const origin = request.headers.get("origin") || "";
  const allowed =
    ALLOWED_ORIGINS.has(origin) ||
    /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  return {
    "Access-Control-Allow-Origin": allowed ? origin : "capacitor://localhost",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function jsonResponse(request, payload, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=UTF-8",
      "Cache-Control": "no-store",
      ...corsHeaders(request),
      ...extraHeaders,
    },
  });
}

export function normalizeSuggestionQuery(raw) {
  return String(raw ?? "")
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[\p{P}\p{Z}\s]/gu, "");
}

export function cleanSuggestionQuery(raw) {
  return String(raw ?? "")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function validateSuggestionQuery(raw) {
  const query = cleanSuggestionQuery(raw);
  if (!query || query.length > MAX_QUERY_LEN) return { ok: false, reason: "length" };
  if (!LETTER_OR_CJK_RE.test(query)) return { ok: false, reason: "content" };
  const minLen = CJK_RE.test(query) ? 2 : 3;
  const normalized = normalizeSuggestionQuery(query);
  if (normalized.length < minLen) return { ok: false, reason: "too_short" };
  return { ok: true, query, normalized };
}

function cleanShortString(value, maxLen = 32) {
  return String(value ?? "")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .trim()
    .slice(0, maxLen);
}

function clientIp(request) {
  const header =
    request.headers.get("eo-connecting-ip") ||
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for") ||
    request.headers.get("x-real-ip") ||
    "unknown";
  return header.split(",")[0].trim();
}

async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function timingSafeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function randomHex(bytes = 3) {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return [...arr].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function csvCell(value) {
  let text = String(value ?? "");
  if (/^[=+\-@＝＋－＠]/u.test(text.trimStart())) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export async function onRequestOptions(context) {
  return new Response(null, { status: 204, headers: corsHeaders(context.request) });
}

export async function onRequestPost(context) {
  const { request } = context;
  const kv = typeof HUAHAI_SUGGESTIONS === "undefined" ? null : HUAHAI_SUGGESTIONS;
  if (!kv) {
    return jsonResponse(request, { ok: false, error: "storage_unconfigured" }, 503);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse(request, { ok: false, error: "invalid_json" }, 400);
  }

  const check = validateSuggestionQuery(body?.query);
  if (!check.ok) {
    return jsonResponse(request, { ok: false, error: check.reason }, 400);
  }

  // 单实例尽力限流，不承诺跨边缘节点或并发实例的全局精确限额。
  const now = Date.now();
  for (const [key, entry] of rateLimits) {
    if (entry.expiresAt <= now) rateLimits.delete(key);
  }
  const ipHash = (await sha256Hex(`rl:${clientIp(request)}`)).slice(0, 24);
  const rate = rateLimits.get(ipHash) || { count: 0, expiresAt: now + RATE_LIMIT_WINDOW_SEC * 1000 };
  if (rate.count >= RATE_LIMIT_MAX) {
    return jsonResponse(request, { ok: false, error: "rate_limited" }, 429);
  }
  rate.count += 1;
  rateLimits.set(ipHash, rate);

  const day = new Date(now).toISOString().slice(0, 10).replaceAll("-", "");
  const id = `s_${day}_${now}_${randomHex(3)}`;
  const record = {
    q: check.query,
    normalized: check.normalized,
    locale: cleanShortString(body?.locale, 16) || "unknown",
    contentVersion: cleanShortString(body?.contentVersion, 32),
    appVersion: cleanShortString(body?.appVersion, 24),
    platform: cleanShortString(body?.platform, 16) || "ios",
    ts: now,
  };

  try {
    await kv.put(id, JSON.stringify(record));
  } catch {
    return jsonResponse(request, { ok: false, error: "storage_write_failed" }, 500);
  }

  return jsonResponse(request, { ok: true, id }, 201);
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const token = env?.ADMIN_TOKEN;
  const auth = request.headers.get("authorization") || "";
  const provided = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";

  if (!token || !timingSafeEqual(provided, token)) {
    return jsonResponse(request, { ok: false, error: "unauthorized" }, 401);
  }

  const kv = typeof HUAHAI_SUGGESTIONS === "undefined" ? null : HUAHAI_SUGGESTIONS;
  if (!kv) {
    return jsonResponse(request, { ok: false, error: "storage_unconfigured" }, 503);
  }

  const url = new URL(request.url);
  const rawPrefix = url.searchParams.get("prefix") || "s_";
  const prefix = rawPrefix.startsWith("s_") ? rawPrefix : `s_${rawPrefix}`;
  if (!/^s_[A-Za-z0-9_]*$/.test(prefix)) {
    return jsonResponse(request, { ok: false, error: "invalid_prefix" }, 400);
  }
  const limit = Math.min(Math.max(Number(url.searchParams.get("limit")) || 500, 1), 2000);
  const format = url.searchParams.get("format") || "json";

  const keys = [];
  let cursor;
  try {
    while (keys.length < limit) {
      const options = { prefix, limit: Math.min(256, limit - keys.length) };
      if (cursor) options.cursor = cursor;
      const page = await kv.list(options);
      for (const entry of page.keys || []) keys.push(entry.key);
      if (page.complete || !page.cursor) break;
      cursor = page.cursor;
    }
  } catch (error) {
    console.error("Suggestion KV list failed", error instanceof Error ? error.message : String(error));
    return jsonResponse(request, { ok: false, error: "storage_list_failed" }, 500);
  }

  const items = [];
  for (const key of keys) {
    let raw;
    try {
      raw = await kv.get(key);
    } catch (error) {
      console.error("Suggestion KV read failed", error instanceof Error ? error.message : String(error));
      return jsonResponse(request, { ok: false, error: "storage_read_failed" }, 500);
    }
    if (!raw) continue;
    try {
      items.push({ id: key, ...JSON.parse(raw) });
    } catch {
      // 忽略损坏条目
    }
  }
  items.sort((a, b) => (b.ts || 0) - (a.ts || 0));

  const grouped = new Map();
  for (const item of items) {
    const norm = item.normalized || normalizeSuggestionQuery(item.q);
    const existing = grouped.get(norm);
    if (!existing) {
      grouped.set(norm, {
        query: item.q,
        normalized: norm,
        count: 1,
        locales: item.locale ? [item.locale] : [],
        lastAt: item.ts || 0,
      });
    } else {
      existing.count += 1;
      if (item.locale && !existing.locales.includes(item.locale)) existing.locales.push(item.locale);
      if ((item.ts || 0) > existing.lastAt) existing.lastAt = item.ts;
    }
  }
  const ranked = [...grouped.values()].sort((a, b) => b.count - a.count || b.lastAt - a.lastAt);

  if (format === "csv") {
    const header = ["query", "count", "locales", "lastAt"].join(",");
    const rows = ranked.map((r) =>
      [csvCell(r.query), r.count, csvCell(r.locales.join("|")), r.lastAt ? new Date(r.lastAt).toISOString() : ""].join(",")
    );
    return new Response("\uFEFF" + [header, ...rows].join("\n"), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=UTF-8",
        "Content-Disposition": `attachment; filename="huahai-suggestions.csv"`,
        "Cache-Control": "no-store",
        ...corsHeaders(request),
      },
    });
  }

  return jsonResponse(request, { ok: true, prefix, total: items.length, ranked, items }, 200);
}
