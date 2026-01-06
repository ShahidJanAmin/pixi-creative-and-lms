// app/api/teacher/route.js
import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { query } from "@/lib/dbConnection";
import isAuthenticated from "@/middlewear/adminAuth";
import saveImage from "@/middlewear/SaveImage";
import isAuthenticatedAdminManager from "@/middlewear/admin_managerAuth";
import deleteImageNow from "@/middlewear/DeleteImage";

// ✅ Helper function: validate teacher data
function validateTeacherData(data, isUpdate = false) {
  const errors = [];

  if (!isUpdate || data.first_name !== undefined) {
    if (!data.first_name || data.first_name.trim().length < 2) {
      errors.push("First name is required and must be at least 2 characters.");
    }
  }

  if (!isUpdate || data.last_name !== undefined) {
    if (!data.last_name || data.last_name.trim().length < 2) {
      errors.push("Last name is required and must be at least 2 characters.");
    }
  }

  if (!isUpdate || data.qualification !== undefined) {
    if (!data.qualification || data.qualification.trim().length < 2) {
      errors.push("Qualification is required.");
    }
  }

  if (!isUpdate || data.specialization !== undefined) {
    if (!data.specialization || data.specialization.trim().length < 2) {
      errors.push("Specialization is required.");
    }
  }

  if (!isUpdate || data.join_date !== undefined) {
    if (!data.join_date) {
      errors.push("Join date is required.");
    }
  }

  return errors;
}


// Upload folder outside public
const UPLOAD_DIR = path.join(process.cwd(), 'uploads');

// Ensure upload directory exists
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}


// ✅ GET all teachers
export const GET = async () => {
  try {
       const userId =await isAuthenticatedAdminManager();
    if (!userId) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const teachers = await query("SELECT * FROM teacher ORDER BY created_at DESC");

    return NextResponse.json({ success: true, data: teachers });
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to fetch teachers", error: process.env.NODE_ENV === "development" ? error.message : undefined },
      { status: 500 }
    );
  }
};

// ✅ POST (create teacher)
export const POST = async (req) => {
  try {
       const userId =await isAuthenticatedAdminManager();
    if (!userId) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const formData = await req.formData();
    const teacherData = {};
    formData.forEach((value, key) => (teacherData[key] = value));

    const validationErrors = validateTeacherData(teacherData);
    if (validationErrors.length > 0) {
      return NextResponse.json({ message: "Validation failed", errors: validationErrors }, { status: 400 });
    }

    const imageFile = formData.get("image");
    const imagePath = await saveImage(imageFile)|| "";

    const result = await query(
      `INSERT INTO teacher 
      (first_name, last_name, qualification, specialization, join_date, resign_date, status, created_at, image)
      VALUES (?, ?, ?, ?, ?, ?, ?, NOW(),?)`,
      [
        teacherData.first_name.trim(),
        teacherData.last_name.trim(),
        teacherData.qualification.trim(),
        teacherData.specialization.trim(),
        teacherData.join_date,
        teacherData.resign_date || null,
        teacherData.status || "active",
        imagePath || ""
      ]
    );

    // const [newTeacher] = await query("SELECT * FROM teacher WHERE id = ?", [result.insertId]);
    // if (imagePath) newTeacher.image = imagePath;

    return NextResponse.json({ success: true,  message: "Teacher added successfully" });
  } catch (error) {
    console.error("POST teacher error:", error);
    return NextResponse.json(
      { message: "Failed to create teacher", error: process.env.NODE_ENV === "development" ? error.message : undefined },
      { status: 500 }
    );
  }
};

// ✅ PUT (update teacher)
export const PUT = async (req) => {
  try {
    const userId =await isAuthenticatedAdminManager();
    if (!userId) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const formData = await req.formData();
    const data = {};
    formData.forEach((value, key) => (data[key] = value));

    if (!data.id) return NextResponse.json({ message: "Teacher ID is required" }, { status: 400 });

    const validationErrors = validateTeacherData(data, true);
    if (validationErrors.length > 0) {
      return NextResponse.json({ message: "Validation failed", errors: validationErrors }, { status: 400 });
    }

    const [existingTeacher] = await query("SELECT * FROM teacher WHERE id = ?", [data.id]);
    if (!existingTeacher) return NextResponse.json({ message: "Teacher not found" }, { status: 404 });

    // Handle image update
    const newImageFile = formData.get("image");
    let newImagePath = existingTeacher.image || null;
    if (newImageFile && newImageFile.size > 0) {
      // Delete old image if exists
      if (existingTeacher.image) {
        await deleteImageNow(existingTeacher.image)

       
      }
      newImagePath = await saveImage(newImageFile);
    }

    const updateFields = [];
    const updateValues = [];

    ["first_name", "last_name", "qualification", "specialization", "join_date", "resign_date", "status"].forEach((field) => {
      if (data[field] !== undefined) {
        updateFields.push(`${field} = ?`);
        updateValues.push(data[field]);
      }
    });

    if (newImagePath !== existingTeacher.image) {
      updateFields.push("image = ?");
      updateValues.push(newImagePath);
    }

    if (updateFields.length === 0) return NextResponse.json({ message: "No fields to update" }, { status: 400 });

    updateValues.push(data.id);
    await query(`UPDATE teacher SET ${updateFields.join(", ")} WHERE id = ?`, updateValues);

    const [updatedTeacher] = await query("SELECT * FROM teacher WHERE id = ?", [data.id]);

    return NextResponse.json({ success: true, data: updatedTeacher, message: "Teacher updated successfully" });
  } catch (error) {
    console.error("PUT teacher error:", error);
    return NextResponse.json(
      { message: "Failed to update teacher", error: process.env.NODE_ENV === "development" ? error.message : undefined },
      { status: 500 }
    );
  }
};

// ✅ DELETE (remove teacher)
export const DELETE = async (req) => {
  try {
     const userId =await isAuthenticatedAdminManager();
    if (!userId) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { id } = await req.json();
    if (!id) return NextResponse.json({ message: "Teacher ID is required" }, { status: 400 });

    const [existingTeacher] = await query("SELECT * FROM teacher WHERE id = ?", [id]);
    if (!existingTeacher) return NextResponse.json({ message: "Teacher not found" }, { status: 404 });

    // Delete image if exists
    if (existingTeacher.image) {
      await deleteImageNow(existingTeacher.image)
    }

    await query("DELETE FROM teacher WHERE id = ?", [id]);

    return NextResponse.json({ success: true, message: "Teacher deleted successfully" });
  } catch (error) {
    console.error("DELETE teacher error:", error);
    return NextResponse.json(
      { message: "Failed to delete teacher", error: process.env.NODE_ENV === "development" ? error.message : undefined },
      { status: 500 }
    );
  }
};
