import { NextResponse } from "next/server";
import axios from "axios";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const res = await axios.post("http://localhost:5000/auth/login", body);

    const token = res.data.token;

    const response = NextResponse.json({
      message: "Login successful",
      token: token,
    });

    response.cookies.set("accessToken", token, {
      httpOnly: true,
      secure: false, // true in production
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 24,
    });

    return response;
  } catch (error: any) {
    const errorMessage = error.response?.data?.error || "Invalid credentials";
    return NextResponse.json(
      { error: errorMessage },
      { status: error.response?.status || 401 }
    );
  }
}
