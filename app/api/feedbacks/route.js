import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { query } from "@/lib/dbConnection";
import isAuthenticatedAdminManager from "@/middlewear/admin_managerAuth";
import saveImage from "@/middlewear/SaveImage";
import isAuthenticated from "@/middlewear/adminAuth";
const UPLOAD_DIR = path.join(process.cwd(), 'uploads');
// ✅ Helper function: validate feedback data
function validateFeedbackData(data, isUpdate = false) {
  const errors = [];

  if (!isUpdate || data.name !== undefined) {
    if (!data.name || data.name.trim().length < 2) {
      errors.push("Name is required and must be at least 2 characters.");
    }
  }

  if (!isUpdate || data.position !== undefined) {
    if (!data.position || data.position.trim().length < 2) {
      errors.push("Position is required.");
    }
  }

  if (!isUpdate || data.company !== undefined) {
    if (!data.company || data.company.trim().length < 2) {
      errors.push("Company is required.");
    }
  }

  if (!isUpdate || data.feedback !== undefined) {
    if (!data.feedback || data.feedback.trim().length < 10) {
      errors.push("Feedback is required and must be at least 10 characters.");
    }
  }

  return errors;
}

// ✅ GET all feedbacks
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

// ✅ POST (create feedback)
export const POST = async (req) => {
  try {
    // Optional: Add authentication if needed
    const userId = await isAuthenticated();
    if (!userId) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const formData = await req.formData();
    const feedbackData = {};
    formData.forEach((value, key) => (feedbackData[key] = value));

    const validationErrors = validateFeedbackData(feedbackData);
    if (validationErrors.length > 0) {
      return NextResponse.json({ message: "Validation failed", errors: validationErrors }, { status: 400 });
    }

    const imageFile = formData.get("image") || false;
    // if (!imageFile || imageFile.size === 0) {
    //   return NextResponse.json({ message: "Image is required" }, { status: 400 });
    // }

    const imagePath = imageFile ?await saveImage(imageFile):"";

    const result = await query(
      `INSERT INTO feedbacks 
      (name, position, image, company, feedback)
      VALUES (?, ?, ?, ?, ?)`,
      [
        feedbackData.name.trim(),
        feedbackData.position.trim(),
        imagePath,
        feedbackData.company.trim(),
        feedbackData.feedback.trim()
      ]
    );

    return NextResponse.json({ success: true, message: "Feedback added successfully" });
  } catch (error) {
    console.error("POST feedback error:", error);
    return NextResponse.json(
      { message: "Failed to create feedback", error: process.env.NODE_ENV === "development" ? error.message : undefined },
      { status: 500 }
    );
  }
};

// ✅ PUT (update feedback)
export const PUT = async (req) => {
  try {
    const userId = await isAuthenticated();
    if (!userId) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const formData = await req.formData();
    const data = {};
    formData.forEach((value, key) => (data[key] = value));

    if (!data.id) return NextResponse.json({ message: "Feedback ID is required" }, { status: 400 });

    const validationErrors = validateFeedbackData(data, true);
    if (validationErrors.length > 0) {
      return NextResponse.json({ message: "Validation failed", errors: validationErrors }, { status: 400 });
    }

    const [existingFeedback] = await query("SELECT * FROM feedbacks WHERE id = ?", [data.id]);
    if (!existingFeedback) return NextResponse.json({ message: "Feedback not found" }, { status: 404 });

    // Handle image update
    const newImageFile = formData.get("image");
    let newImagePath = existingFeedback.image || null;
    if (newImageFile && newImageFile.size > 0) {
      // Delete old image if exists
        if (existingFeedback.image) {
        const oldFileName = existingFeedback.image.split('/').pop();
        const oldFilePath = path.join(UPLOAD_DIR, oldFileName);
        try { await fs.promises.unlink(oldFilePath); } catch (err) { if (err.code !== 'ENOENT') console.error(err); }
      }
    
      newImagePath = await saveImage(newImageFile);
    }

    const updateFields = [];
    const updateValues = [];

    ["name", "position", "company", "feedback"].forEach((field) => {
      if (data[field] !== undefined) {
        updateFields.push(`${field} = ?`);
        updateValues.push(data[field].trim());
      }
    });

    if (newImagePath !== existingFeedback.image) {
      updateFields.push("image = ?");
      updateValues.push(newImagePath);
    }

    if (updateFields.length === 0) return NextResponse.json({ message: "No fields to update" }, { status: 400 });

    updateValues.push(data.id);
    await query(`UPDATE feedbacks SET ${updateFields.join(", ")} WHERE id = ?`, updateValues);

    return NextResponse.json({ success: true, message: "Feedback updated successfully" });
  } catch (error) {
    console.error("PUT feedback error:", error);
    return NextResponse.json(
      { message: "Failed to update feedback", error: process.env.NODE_ENV === "development" ? error.message : undefined },
      { status: 500 }
    );
  }
};

// ✅ DELETE (remove feedback)
export const DELETE = async (req) => {
  try {
    const userId = await isAuthenticated();
    if (!userId) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { id } = await req.json();
    if (!id) return NextResponse.json({ message: "Feedback ID is required" }, { status: 400 });

    const [existingFeedback] = await query("SELECT * FROM feedbacks WHERE id = ?", [id]);
    if (!existingFeedback) return NextResponse.json({ message: "Feedback not found" }, { status: 404 });

    // Delete old image if exists
        if (existingFeedback.image) {
        const oldFileName = existingFeedback.image.split('/').pop();
        const oldFilePath = path.join(UPLOAD_DIR, oldFileName);
        try { await fs.promises.unlink(oldFilePath); } catch (err) { if (err.code !== 'ENOENT') console.error(err); }
      }
    

    await query("DELETE FROM feedbacks WHERE id = ?", [id]);

    return NextResponse.json({ success: true, message: "Feedback deleted successfully" });
  } catch (error) {
    console.error("DELETE feedback error:", error);
    return NextResponse.json(
      { message: "Failed to delete feedback", error: process.env.NODE_ENV === "development" ? error.message : undefined },
      { status: 500 }
    );
  }
};