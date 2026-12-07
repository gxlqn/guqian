import { cookies } from "next/headers";
import { env } from "cloudflare:workers";

const COOKIE = "admin";

export function adminConfigured() {
  return Boolean(env.ADMIN_TOKEN);
}

export async function isAdmin() {
  if (!adminConfigured()) return false;
  const token = (await cookies()).get(COOKIE)?.value;
  return token === env.ADMIN_TOKEN;
}
