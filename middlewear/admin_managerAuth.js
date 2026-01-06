import { verifyToken } from '@/lib/authAdmin';
import { cookies } from 'next/headers';

// Auth middleware for both admin and manager
const isAuthenticatedAdminManager = async (requiredRole = null) => {
  const cookieStore = await cookies();
  
  // Check for both tokens
  const adminToken = cookieStore.get('adminToken')?.value;
  const managerToken = cookieStore.get('managerToken')?.value;
  const token = adminToken || managerToken;
  
  if (!token) return null;
  
  try {
    const decoded = verifyToken(token); // Returns decoded token or throws
    
    // If a specific role is required, check if user has that role
    if (requiredRole && decoded.role !== requiredRole) {
      return null;
    }
    
    return {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
      tokenType: adminToken ? 'adminToken' : 'managerToken'
    };
  } catch (err) {
    return null;
  }
};

// Convenience functions for specific roles
export const isAdmin = async () => {
  return await isAuthenticatedAdminManager('admin');
};

export const isManager = async () => {
  return await isAuthenticatedAdminManager('manager');
};

export const isAdminOrManager = async () => {
  return await isAuthenticatedAdminManager();
};

export default isAuthenticatedAdminManager;