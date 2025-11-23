import { verify } from "jsonwebtoken";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// Secret key for JWT - in production, use environment variable
const JWT_SECRET =
  process.env.JWT_SECRET || "bizup-secret-key-change-in-production";

export type AuthUser = {
  id: string;
  email: string;
  name?: string;
  role?: string;
};

/**
 * Get the currently authenticated user from the session
 * Returns null if no user is authenticated
 */
export async function getAuthUser(): Promise<AuthUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("authToken")?.value;

    if (!token) {
      return null;
    }

    // Verify the JWT token
    const decoded = verify(token, JWT_SECRET) as AuthUser;
    return decoded;
  } catch (error) {
    console.error("Auth error:", error);
    return null;
  }
}

/**
 * Middleware to check if user is authenticated
 * If not, redirects to login page
 */
export function requireAuth() {
  const user = getAuthUser();

  if (!user) {
    redirect("/crm/login");
  }

  return user;
}

/**
 * Middleware to check if user has required role
 * If not, redirects to unauthorized page
 */
// export function requireRole(_allowedRoles: string[]) {
//   const user = requireAuth();

//   // if (!user.role || !allowedRoles.includes(user.role)) {
//   //   redirect("/unauthorized");
//   // }

//   return user;
// }

/**
 * Logout user by removing the auth cookie
 */
export async function logoutUser() {
  const cookiesStore = await cookies();
  cookiesStore.delete("authToken");
}
