"use client"
import "./../globals.css";
import { useState } from "react";
import AdminTopBar from "@/component/common/admin/TopBar";
import ManagerSidebar from "@/component/common/manager/ManagerSideBar";


export default function RootLayout({ children }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
  
    const toggleSidebar = () => {
      setSidebarOpen(!sidebarOpen);
    };
  
  return (
    <html lang="en">
      <body
    
      suppressHydrationWarning={true}
      >
       <div className="flex h-screen bg-gray-50">
      <ManagerSidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <AdminTopBar toggleSidebar={toggleSidebar} />
        
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <div className="max-w-7xl mx-auto">
          
            {/* Main Content */}
              {children}
          </div>
        </main>
      </div>
    </div>
      </body>
    </html>
  );
}
