// Calls the server and returns its JSON. Throws an Error with a readable message on failure.
export async function api(path, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Can't reach the server.");
  }

  const data = await res.json().catch(() => null);
  if (!res.ok || !data) {
    const error = new Error(data?.error ?? "Can't reach the server. Is it running?");
    error.status = res.status; // lets pages check for 401 (logged out)
    throw error;
  }
  return data;
}
