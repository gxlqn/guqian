"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { env } from "cloudflare:workers";
import { isAdmin } from "@/lib/auth";
import { createPost, deletePost, parseTags } from "@/lib/posts";

const COOKIE = "admin";

export async function login(formData: FormData) {
  const token = String(formData.get("token") ?? "");
  if (!env.ADMIN_TOKEN || token !== env.ADMIN_TOKEN) redirect("/admin?error=bad-token");
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete(COOKIE);
  redirect("/admin");
}

export async function publish(formData: FormData) {
  if (!(await isAdmin())) redirect("/admin");
  const title = String(formData.get("title") ?? "").trim().slice(0, 120);
  const body = String(formData.get("body") ?? "").trim().slice(0, 20000);
  const tags = parseTags(String(formData.get("tags") ?? "")).slice(0, 3);
  if (!title || !body) redirect("/admin?error=empty");
  await createPost(title, body, tags.join(","));
  redirect("/admin");
}

export async function remove(formData: FormData) {
  if (!(await isAdmin())) redirect("/admin");
  await deletePost(Number(formData.get("id")));
  redirect("/admin");
}
