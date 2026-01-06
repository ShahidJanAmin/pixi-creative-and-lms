import { verifyToken } from '@/lib/authAdmin';
import { cookies } from 'next/headers'; // for reading cookies in Next.js App Router (server handlers)

// Auth middleware
const isAuthenticated = async() => {
 const cookieStore = await cookies(); // Await the cookies function
    const token = cookieStore.get('adminToken')?.value;
  if (!token) return null;
  
  try {
    const userId = verifyToken(token); // Returns user ID or throws
    return userId;
  } catch (err) {
    return null;
  }
};
export default isAuthenticated