import { query } from "@/lib/dbConnection";
import { NextResponse } from "next/server";

export async function GET(req) {
  try {

    const url = new URL(req.url);
    const student_id = url.searchParams.get("student_id");
    if (!student_id) {
      return NextResponse.json({ message: "Student ID is required" }, { status: 400 });
    }

    const [student] = await query(
      `
      SELECT 
        s.*, 
        t.id AS teacher_id, 
        t.first_name AS teacher_first_name, 
        t.last_name AS teacher_last_name, 
        t.qualification AS teacher_qualification,
        t.specialization AS teacher_specialization,
        t.image AS teacher_image
      FROM student s
      JOIN teacher t ON s.teacher_id = t.id
      WHERE s.id = ? OR s.student_id = ?
      `,
      [student_id, student_id]
    );

    if (!student) {
      return NextResponse.json({ message: "Student not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: student,
    });
  } catch (error) {
    return NextResponse.json(
      {
        message: "Failed to fetch student",
        error: process.env.NODE_ENV === "development" ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}
