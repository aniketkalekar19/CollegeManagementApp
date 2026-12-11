const baseUrl = process.env.SUPABASE_URL?.replace(/\/$/, "");
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

async function databaseRequest(table, { method = "GET", query = "", body, prefer = "return=representation" } = {}) {
  if (!baseUrl || !serviceKey) throw new Error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the environment");
  const response = await fetch(`${baseUrl}/rest/v1/${table}${query ? `?${query}` : ""}`, {
    method,
    headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, "Content-Type": "application/json", Prefer: prefer },
    ...(body === undefined ? {} : { body: JSON.stringify(body) })
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(data?.message || data?.hint || `Supabase request failed (${response.status})`);
    error.statusCode = response.status === 409 ? 409 : 500;
    error.code = data?.code;
    throw error;
  }
  return data;
}

module.exports = { databaseRequest };
