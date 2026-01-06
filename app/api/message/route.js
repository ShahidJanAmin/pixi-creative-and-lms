// app/api/messages/route.js
import { NextResponse } from "next/server";
import { query } from "@/lib/dbConnection";
import isAuthenticated from "@/middlewear/adminAuth";

// ================= VALIDATION =================
function validateMessageData(data) {
  const errors = [];

  if (!data.name || data.name.trim().length < 2) {
    errors.push("Name is required and should be at least 2 characters");
  }

  if (!data.email || !isValidEmail(data.email)) {
    errors.push("Valid email is required");
  }

  if (!data.message || data.message.trim().length < 10) {
    errors.push("Message is required and should be at least 10 characters");
  }

  return errors;
}

function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// ================= GET (optional, if you want to retrieve messages) =================
export async function GET() {
  try {
    // This endpoint could be protected if you want to view messages
      const userId =await isAuthenticated();
    if (!userId) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    const messages = await query(`
      SELECT * FROM messages 
      ORDER BY created_at DESC
    `);

    return NextResponse.json({ success: true, data: messages });
  } catch (error) {
    return NextResponse.json(
      {
        message: "Failed to fetch messages",
        error: process.env.NODE_ENV === "development" ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}

// ================= POST (public - no authentication required) =================
export async function POST(req) {
  try {
    const data = await req.json();

    const validationErrors = validateMessageData(data);
    if (validationErrors.length > 0) {
      return NextResponse.json(
        { message: "Validation failed", errors: validationErrors },
        { status: 400 }
      );
    }

    

    // Insert the new message
    const result = await query(
      `INSERT INTO messages (name, email, message) 
       VALUES (?, ?, ?)`,
      [
        data.name.trim(),
        data.email.trim().toLowerCase(),
        data.message.trim()
      ]
    );

    const [newMessage] = await query("SELECT * FROM messages WHERE id = ?", [result.insertId]);

    return NextResponse.json(
      { 
        success: true, 
        data: newMessage, 
        message: "Thank you for your message! We'll get back to you soon." 
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("POST message error:", error);
    return NextResponse.json(
      { 
        message: "Failed to send message", 
        error: process.env.NODE_ENV === "development" ? error.message : undefined 
      },
      { status: 500 }
    );
  }
}

// ================= DELETE (protected - optional, if you want to delete messages) =================
export async function DELETE(req) {
  try {
      const userId =await isAuthenticatedAdminManager();
    if (!userId) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    // This would typically be protected
    const { id } = await req.json();
    
    if (!id) {
      return NextResponse.json(
        { message: "Message ID is required for delete" },
        { status: 400 }
      );
    }

    const [existingMessage] = await query("SELECT * FROM messages WHERE id = ?", [id]);
    
    if (!existingMessage) {
      return NextResponse.json(
        { message: "Message not found" },
        { status: 404 }
      );
    }

    await query("DELETE FROM messages WHERE id = ?", [id]);

    return NextResponse.json(
      { success: true, message: "Message deleted successfully" }
    );

  } catch (error) {
    console.error("DELETE message error:", error);
    return NextResponse.json(
      { 
        message: "Failed to delete message", 
        error: process.env.NODE_ENV === "development" ? error.message : undefined 
      },
      { status: 500 }
    );
  }
}