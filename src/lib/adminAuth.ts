import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "portfolio_admin_session";

export async function isAdminAuthenticated(): Promise<boolean> {
  const secret = process.env.ADMIN_SECRET_KEY;
  if (!secret) return false;

  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return token === secret;
}