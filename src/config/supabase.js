// Accept the project URL, and also tolerate users pasting its REST URL.
const configuredUrl = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "").replace(/\/rest\/v1$/i, "");
let baseUrl = "";
try {
  const parsed = new URL(configuredUrl);
  const allowedProjectPath = parsed.pathname === "/" || /^\/rest\/v1\/?$/i.test(parsed.pathname);
  const dashboardProject = parsed.hostname === "supabase.com" && parsed.pathname.match(/^\/dashboard\/project\/([a-z0-9-]+)/i);
  if (parsed.protocol === "https:" && !parsed.username && !parsed.password && dashboardProject) {
    baseUrl = `https://${dashboardProject[1]}.supabase.co`;
  } else if (parsed.protocol === "https:" && !parsed.username && !parsed.password && allowedProjectPath) {
    baseUrl = parsed.origin;
  }
} catch {}
const serviceKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

async function databaseRequest(table, { method = "GET", query = "", body, prefer = "return=representation" } = {}) {
  if (!baseUrl) throw new Error("SUPABASE_URL must be the project URL, such as https://abc123.supabase.co (not the dashboard URL)");
  if (!serviceKey) throw new Error("Set SUPABASE_SECRET_KEY in the server environment (or legacy SUPABASE_SERVICE_ROLE_KEY)");
  let response;
  const headers = { apikey: serviceKey, "Content-Type": "application/json", Prefer: prefer };
  // New sb_secret keys authenticate through apikey only; legacy JWT service_role
  // keys still need Authorization: Bearer for PostgREST.
  if (!serviceKey.startsWith("sb_secret_")) headers.Authorization = `Bearer ${serviceKey}`;
  try {
    response = await fetch(`${baseUrl}/rest/v1/${table}${query ? `?${query}` : ""}`, {
      method,
      headers,
      ...(body === undefined ? {} : { body: JSON.stringify(body) })
    });
  } catch (cause) {
    throw new Error(`Cannot reach Supabase project at ${baseUrl}: ${cause.message}`);
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(data?.message || data?.hint || `Supabase request failed (${response.status})`);
    error.statusCode = response.status >= 400 && response.status < 500 ? response.status : 502;
    error.code = data?.code;
    throw error;
  }
  return data;
}

module.exports = { databaseRequest };
