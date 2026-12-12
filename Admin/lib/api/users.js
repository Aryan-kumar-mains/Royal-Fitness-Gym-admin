import { apiGet, apiPost, USE_SAMPLE_DATA } from "./client";
import { normalizeUser, normalizeUsers } from "./normalizeUser";
import { sampleUsers } from "./sampleUsers";

/** Change this if your Lambda exposes the Users table under a different path. */
export const USERS_ENDPOINT = "/admin/members";

export const ROLE = {
  USER: "user",
  ADMIN: "admin",
};

/** The Lambda may return a bare array, or wrap it in Items/data/users/members. */
function extractList(payload) {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== "object") return [];
  return (
    payload.Items ??
    payload.items ??
    payload.members ??
    payload.users ??
    payload.data ??
    []
  );
}

export async function fetchUsersByRole(role, { signal } = {}) {
  if (USE_SAMPLE_DATA) {
    await new Promise((resolve) => setTimeout(resolve, 250));
    return normalizeUsers(sampleUsers).filter((user) => user.role === role);
  }

  const payload = await apiGet(USERS_ENDPOINT, { params: { role }, signal });
  console.log("payload :: ", payload)

  // Filter again client-side so a Lambda that ignores ?role= still shows the right rows.
  return normalizeUsers(extractList(payload)).filter((user) => user.role === role);
}

export async function createMember(payload, { signal } = {}) {
  const response = await apiPost(USERS_ENDPOINT, payload, { signal });
  return {
    message: response?.message ?? "Member created",
    member: response?.member ? normalizeUser(response.member) : null,
  };
}
