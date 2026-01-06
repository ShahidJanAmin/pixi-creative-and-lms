'use client';
import { useEffect, useState } from 'react';
import { Mail, Lock, Eye, EyeOff, ChevronRight, Sparkles } from 'lucide-react';
import { toast } from 'react-toastify';
import { useRouter } from 'next/navigation';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter()
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      
      const data = await res.json();
      console.log(res, 'the response');
      if (!res.ok) {
        return toast.error(data.message || 'Login failed');
      }
      if(data.isAdmin){

      sessionStorage.setItem("adminToken", "token")
      toast.success(data.message || 'Welcome, You are now logged into the Pixi Creative admin panel');
     return  router.replace("/admin-dashboard")
      }
      
      sessionStorage.setItem("managerToken", "token")
      toast.success(data.message || 'Welcome, You are now logged into the Pixi Creative as a manager');
      return router.replace("/manager-dashboard")

    } catch (error) {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
U
  useEffect(()=>{
    const isLogined = async()=>{
      let token = sessionStorage.getItem("adminToken")
      if(token) return router.replace("/admin-dashboard")
    }
    isLogined()
  },[])
  
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-100 via-gray-50 to-gray-100 p-4">
      <div className="w-full max-w-5xl flex flex-col md:flex-row bg-white rounded-3xl shadow-2xl overflow-hidden transform transition-all duration-300 hover:shadow-primary/20">
        {/* Left: Brand & Welcome */}
        <div className="md:w-2/5 bg-primary text-white flex flex-col justify-between p-8 relative overflow-hidden">
          <div className="absolute -top-20 -left-20 w-52 h-52 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="relative z-10">
            <div className="flex items-center mb-6">
              <Sparkles className="text-accent" size={28} />
              <h1 className=" ml-3 text-3xl md:text-5xl  text-white tracking-wider lowercase font-virtual">Pixi Group</h1>
            </div>
            <h2 className="text-2xl text-white mb-4">Your Vision, Our Magic!</h2>
            <p className="text-white/80 text-sm">Securely manage your dashboard, analytics, and projects.</p>
          </div>
          
          <div className="relative z-10 mt-8">
            <div className="h-1 w-12 bg-white/30 rounded-full mb-2"></div>
            <div className="h-1 w-8 bg-white/30 rounded-full"></div>
          </div>
        </div>

        {/* Right: Form */}
        <div className="md:w-3/5 p-10 flex flex-col justify-center bg-gradient-to-br from-white to-gray-50">
          <h2 className="text-3xl md:text-5xl  text-primary font-virtual lowercase tracking-wider mb-4">Admin Login</h2>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email */}
            <div className="relative">
              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full py-3 pl-10 pr-4 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-200 outline-none"
              />
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-primary" size={20} />
            </div>

            {/* Password */}
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full py-3 pl-10 pr-10 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-200 outline-none"
              />
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-primary" size={20} />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-primary  duration-200"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-xl font-semibold text-white bg-primary  flex justify-center items-center disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <svg
                  className="animate-spin h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                </svg>
              ) : (
                <>
                  Sign In <ChevronRight className="ml-2" size={18} />
                </>
              )}
            </button>
          </form>
          
          {/* Additional Info */}
          <div className="mt-8 text-center text-sm text-gray-500">
            <p>Contact support if you've forgotten your credentials</p>
          </div>
        </div>
      </div>
    </div>
  );
}