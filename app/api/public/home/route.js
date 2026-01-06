import { query } from "@/lib/dbConnection";
import isAuthenticated from "@/middlewear/adminAuth";
import { NextResponse } from "next/server";

export const GET = async () => {
  try {
    // Optional: Add authentication if needed
    const userId = await isAuthenticated();
    if (!userId) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const feedbacks = await query("SELECT * FROM feedbacks ORDER BY created_at DESC");

    return NextResponse.json({ success: true, data: feedbacks });
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to fetch feedbacks", error: process.env.NODE_ENV === "development" ? error.message : undefined },
      { status: 500 }
    );
  }
};