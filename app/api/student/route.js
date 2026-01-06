// app/api/students/route.js
import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { query } from "@/lib/dbConnection";
import isAuthenticated from "@/middlewear/adminAuth";
import saveImage from "@/middlewear/SaveImage";
import isAuthenticatedAdminManager from "@/middlewear/admin_managerAuth";
import deleteImageNow from "@/middlewear/DeleteImage";

// ================= VALIDATION =================
function validateStudentData(data, isUpdate = false) {
  const errors = [];

  if (!isUpdate || data.first_name) {
    if (!data.first_name || data.first_name.trim().length < 2) {
      errors.push("First name is required and should be at least 2 characters");
    }
  }

  if (!isUpdate || data.last_name) {
    if (!data.last_name || data.last_name.trim().length < 2) {
      errors.push("Last name is required and should be at least 2 characters");
    }
  }

  if (!isUpdate || data.course_title) {
    if (!data.course_title) {
      errors.push("Course title is required");
    }
  }

  if (!isUpdate || data.teacher_id) {
    if (!data.teacher_id || isNaN(data.teacher_id)) {
      errors.push("Teacher ID must be a valid number");
    }
  }

  if (!isUpdate || data.course_start_date) {
    if (!data.course_start_date) {
      errors.push("Course start date is required");
    }
  }

  // Validate graduate_status if provided
  if (data.graduate_status && !['inprogress', 'completed', 'dropped'].includes(data.graduate_status)) {
    errors.push("Graduate status must be one of: inprogress, completed, or dropped");
  }

  return errors;
}

// ================= HELPER: SAVE IMAGE =================
// async function saveImage(file) {
//   if (!file || file.size === 0) return null;

//   const arrayBuffer = await file.arrayBuffer();
//   const buffer = Buffer.from(arrayBuffer);
//   const uploadDir = path.join(process.cwd(), "uploads");
//   if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

//   const fileName = `${Date.now()}_${file.name}`;
//   const filePath = path.join(uploadDir, fileName);
//   fs.writeFileSync(filePath, buffer);

//   return `/uploads/${fileName}`;
// }

// ================= GET =================
export async function GET() {
  try {
   const userId =await isAuthenticatedAdminManager();
    if (!userId) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    const students = await query(`
      SELECT 
        s.*, 
        t.id AS teacher_id, 
        CONCAT(t.first_name, ' ', t.last_name) AS teacher_name
      FROM student s
      JOIN teacher t ON s.teacher_id = t.id
      ORDER BY s.created_at DESC
    `);

    const teachers = await query(`SELECT id, first_name, last_name FROM teacher`)

    return NextResponse.json({ success: true, data: students, teachers: teachers });
  } catch (error) {
    return NextResponse.json(
      {
        message: "Failed to fetch students",
        error: process.env.NODE_ENV === "development" ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}

// ================= POST =================
export async function POST(req) {
  try {
    const userId =await isAuthenticatedAdminManager();
    if (!userId) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const formData = await req.formData();
    const data = {};
    formData.forEach((value, key) => (data[key] = value));

    const validationErrors = validateStudentData(data);
    if (validationErrors.length > 0) return NextResponse.json({ message: "Validation failed", errors: validationErrors }, { status: 400 });

    const imageFile = formData.get("image");
    const imagePath = await saveImage(imageFile);

    // Generate student_id if not provided
    const studentId = data.student_id || `STU_${Date.now()}`;

    // Handle boolean fields
    const studentActive = data.student_active === 'true' || data.student_active === true;
    const studentEnrolled = data.student_enrolled === 'true' || data.student_enrolled === true;

    const result = await query(
      `INSERT INTO student 
       (student_id, first_name, last_name, course_title, teacher_id, course_start_date, completed_date, graduate_status, image, student_active, student_enrolled)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        studentId,
        data.first_name.trim(),
        data.last_name.trim(),
        data.course_title.trim(),
        data.teacher_id,
        data.course_start_date,
        data.completed_date || null,
        data.graduate_status || "inprogress",
        imagePath || null,
        studentActive,
        studentEnrolled
      ]
    );

    const [newStudent] = await query("SELECT * FROM student WHERE id = ?", [result.insertId]);

    return NextResponse.json({ success: true, data: newStudent, message: "Student added successfully" });
  } catch (error) {
    console.error("POST student error:", error);
    return NextResponse.json(
      { message: "Failed to create student", error: process.env.NODE_ENV === "development" ? error.message : undefined },
      { status: 500 }
    );
  }
}

// ================= PUT =================
export async function PUT(req) {
  try {
    const userId =await isAuthenticatedAdminManager();
    if (!userId) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const formData = await req.formData();
    const data = {};
    formData.forEach((value, key) => (data[key] = value));

    if (!data.id) return NextResponse.json({ message: "Student ID is required for update" }, { status: 400 });

    const validationErrors = validateStudentData(data, true);
    if (validationErrors.length > 0) return NextResponse.json({ message: "Validation failed", errors: validationErrors }, { status: 400 });

    const [existingStudent] = await query("SELECT * FROM student WHERE id = ?", [data.id]);
    if (!existingStudent) return NextResponse.json({ message: "Student not found" }, { status: 404 });

    // Handle image replacement
    const newImageFile = formData.get("image");
    let newImagePath = existingStudent.image || null;
    if (newImageFile && newImageFile.size > 0) {
      // Delete old image
      if (existingStudent.image) {
        await deleteImageNow(existingStudent.image)
      }
      newImagePath = await saveImage(newImageFile);
    }

    const updateFields = [];
    const updateValues = [];

    // Handle all fields including new ones
    const fieldsToUpdate = [
      "student_id", "first_name", "last_name", "course_title", "teacher_id", 
      "course_start_date", "completed_date", "graduate_status", "student_active", "student_enrolled"
    ];
    
    fieldsToUpdate.forEach((field) => {
      if (data[field] !== undefined) {
        // Handle boolean fields
        if (field === "student_active" || field === "student_enrolled") {
          updateFields.push(`${field} = ?`);
          updateValues.push(data[field] === 'true' || data[field] === true);
        } else {
          updateFields.push(`${field} = ?`);
          updateValues.push(data[field]);
        }
      }
    });

    if (newImagePath !== existingStudent.image) {
      updateFields.push("image = ?");
      updateValues.push(newImagePath);
    }

    if (updateFields.length === 0) return NextResponse.json({ message: "No valid fields to update" }, { status: 400 });

    updateValues.push(data.id);
    await query(`UPDATE student SET ${updateFields.join(", ")} WHERE id = ?`, updateValues);

    const [updatedStudent] = await query("SELECT * FROM student WHERE id = ?", [data.id]);

    return NextResponse.json({ success: true, data: updatedStudent, message: "Student updated successfully" });
  } catch (error) {
    console.error("PUT student error:", error);
    return NextResponse.json(
      { message: "Failed to update student", error: process.env.NODE_ENV === "development" ? error.message : undefined },
      { status: 500 }
    );
  }
}

// ================= DELETE =================
export async function DELETE(req) {
  try {
    const userId =await isAuthenticatedAdminManager();
    if (!userId) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { id } = await req.json();
    if (!id) return NextResponse.json({ message: "Student ID is required for delete" }, { status: 400 });

    const [existingStudent] = await query("SELECT * FROM student WHERE id = ?", [id]);
    if (!existingStudent) return NextResponse.json({ message: "Student not found" }, { status: 404 });

    // Delete student image if exists
    if (existingStudent.image) {
      await deleteImageNow(existingStudent.image)
    }

    await query("DELETE FROM student WHERE id = ?", [id]);

    return NextResponse.json({ success: true, message: "Student deleted successfully" });
  } catch (error) {
    console.error("DELETE student error:", error);
    return NextResponse.json(
      { message: "Failed to delete student", error: process.env.NODE_ENV === "development" ? error.message : undefined },
      { status: 500 }
    );
  }
}