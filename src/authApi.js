async function request(path, body) {
  let response;
  try {
    response = await fetch(
      `/api/auth/${path}`,
      body && {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      },
    );
  } catch {
    throw new Error("Could not reach the server. Please check your connection and try again.");
  }

  if (response.status === 204) return null;
  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      response.status < 500 && result?.message
        ? result.message
        : "Something went wrong on the server. Please try again.",
    );
  }
  return result;
}

export async function fetchCurrentUser() {
  const result = await request("me");
  return result?.user ?? null;
}

export async function login(values) {
  return (await request("login", values)).user;
}

export async function register(values) {
  return (await request("register", values)).user;
}

export function requestPasswordReset(email) {
  return request("forgot-password", { email });
}

export function resetPassword(token, password) {
  return request("reset-password", { token, password });
}

export function logout() {
  return request("logout", {});
}
