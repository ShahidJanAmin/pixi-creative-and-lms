// app/api/admin/logout/route.js
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function POST() {
  try {
    // Get the cookie
    const cookieStore = await cookies();
    const tokenCookie = cookieStore.get('adminToken') || cookieStore.get("managerToken");
    
    // If no token exists, consider it already logged out
    if (!tokenCookie) {
      return NextResponse.json({
        success: true,
        message: 'Already logged out'
      });
    }

    // Clear the HTTP-only cookie
    cookieStore.delete('adminToken');
    cookieStore.delete('managerToken')
    return NextResponse.json({
      success: true,
      message: 'Logout successful'
    });

  } catch (error) {
    return NextResponse.json(
      {
        message: 'Logout failed',
        error: error
      },
      { status: 500 }
    );
  }
}