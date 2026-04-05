import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import { AppError } from "./errors";

export async function requireAuth() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    throw new AppError("UNAUTHORIZED", "Authentication required", 401);
  }
  return session.user;
}

export async function requireAdmin() {
  const user = await requireAuth();
  if (user.role !== "ADMIN") {
    throw new AppError("FORBIDDEN", "Admin access required", 403);
  }
  return user;
}
