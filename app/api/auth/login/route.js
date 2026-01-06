import { NextResponse } from "next/server";
import { query } from "@/lib/dbConnection";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

const JWT_SECRET = process.env.JWT_SECRET || "supersecret";
const TOKEN_EXPIRATION = "10h";

// Helper function to format errors for public display
function getPublicErrorDetails(error, context) {
  const isDev = process.env.NODE_ENV === "development";
  
  if (!isDev) {
    return {
      publicMessage: "Login failed. Please try again later.",
      showToUser: true
    };
  }

  // Development mode - show detailed errors
  let publicDetails = {
    publicMessage: "Login failed. Check console for details.",
    errorType: error.name,
    timestamp: new Date().toISOString(),
    context: context,
    showToUser: true,
    debug: true
  };

  // Add specific hints based on error type
  if (error.code === 'ECONNREFUSED') {
    publicDetails.hint = "Database connection refused. Check if MySQL is running.";
  } else if (error.code === 'ER_NO_SUCH_TABLE') {
    publicDetails.hint = "Table doesn't exist. Check table name.";
  } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
    publicDetails.hint = "Database access denied. Check username/password.";
  } else if (error.name === 'JsonWebTokenError') {
    publicDetails.hint = "JWT secret mismatch or invalid.";
  }

  return publicDetails;
}

export async function POST(req) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { 
          success: false,
          message: "Email and password are required",
          publicError: {
            showToUser: true,
            message: "Please enter both email and password"
          }
        },
        { status: 400 }
      );
    }

    // Fetch admin by email
    const [admin] = await query("SELECT * FROM admin_auth WHERE email = ?", [email]);
    
    if (!admin) {
      return NextResponse.json({ 
        success: false,
        message: "Invalid credentials",
        publicError: {
          showToUser: true,
          message: "Invalid email or password"
        }
      }, { status: 401 });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return NextResponse.json({ 
        success: false,
        message: "Invalid credentials",
        publicError: {
          showToUser: true,
          message: "Invalid email or password"
        }
      }, { status: 401 });
    }

    // Generate JWT
    const token = jwt.sign(
      { id: admin.id, email: admin.email , role: admin.role },
      JWT_SECRET,
      { expiresIn: TOKEN_EXPIRATION }
    );

    const cookieName = admin.role === "manager" ? "managerToken" : "adminToken";
    const cookieStore = await cookies();
    
    cookieStore.set({
      name: cookieName,
      value: token,
      httpOnly: true,
      path: "/",
      maxAge: 10 * 60 * 60,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict"
    });

    const isAdmin = admin.role !== "manager";
    const roleMessage = isAdmin ? "admin panel" : "Pixi Creative as a manager";
    
    return NextResponse.json({ 
      success: true, 
      isAdmin,
      message: `Welcome to Pixi Creative ${roleMessage}`,
      user: {
        id: admin.id,
        email: admin.email,
        role: admin.role
      }
    });

  } catch (error) {
    console.error("🔴 API Error Details:", {
      message: error.message,
      code: error.code,
      sqlMessage: error.sqlMessage,
      stack: error.stack,
      timestamp: new Date().toISOString()
    });

    const publicError = getPublicErrorDetails(error, "login");
    
    return NextResponse.json(
      { 
        success: false,
        message: "Login failed",
        publicError: publicError,
        // Only include debug info in development
        ...(process.env.NODE_ENV === "development" && {
          debug: {
            error: error.message,
            code: error.code,
            hint: publicError.hint || "Check server logs for more details"
          }
        })
      },
      { status: 500 }
    );
  }
}