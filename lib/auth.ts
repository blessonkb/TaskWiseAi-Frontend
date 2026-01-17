import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import jwt from "jsonwebtoken";

// Data stored inside JWT

export interface UserPayload {
  userId: string;
  email: string;
}

// Verify JWT token

export const verifyToken = (token: string): UserPayload => {
  try {
    return jwt.verify(token, "supersecretkey111") as UserPayload;
  } catch (error) {
    throw new Error("Token verification failed");
  }
};

//Protect server components / pages

export const requireAuth = async () => {
  const cookieStore = await cookies();
  const token = cookieStore.get("accessToken")?.value;

  // If no token, redirect to login
  if (!token) {
    redirect("/login");
  }

  try {
    const user = verifyToken(token);
    return user;
  } catch (error) {
    redirect("/login");
  }
};
