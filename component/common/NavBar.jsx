'use client';

import { Home, Briefcase, Info, Phone, Folders } from 'lucide-react';
import { motion } from 'framer-motion';

// Separate Logo Component
import Image from 'next/image';

const Logo = () => {
  return (
    <div className="fixed top-5 left-5 z-50 ">
      <div className="flex items-center space-x-2 bg-gray-100 rounded-full">
        {/* Logo Image */}
        <Image
          src="/logo.png" // Path to your logo in the public folder
          alt="PIXY Logo"
          width={80}
          height={80}
          className="rounded-full shadow-lg"
        />
       
      </div>
    </div>
  );
};
// Your provided FloatingNavbar component
const FloatingNavbar = () => {
  const navItems = [
    { name: 'Home', icon: Home, href: '/' },
    { name: 'Portfolio', icon: Folders, href: '/portfolio' },
    { name: 'Services', icon: Briefcase, href: '/services' },
    { name: 'About Us', icon: Info, href: '/about-us' },
    { name: 'Contact Us', icon: Phone, href: '/contact-us' },
  ];

  return (
    <>
      {/* Desktop Vertical Nav */}
      <div className="hidden md:flex fixed top-5 right-5 flex-col gap-4 z-50">
        {navItems.map((item, index) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <a
                href={item.href}
                className="group relative w-12 h-12 rounded-full bg-white dark:bg-gray-900 backdrop-blur-lg shadow-sm flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-[#27AAE1]"
              >
                <Icon className="w-6 h-6 text-gray-800 dark:text-white group-hover:text-[#27AAE1] transition-all duration-300" />
                <span className="absolute right-14 bg-white text-gray-800 text-sm font-medium rounded-md px-3 py-1 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 transform translate-x-3 shadow-md whitespace-nowrap dark:bg-gray-100">
                  {item.name}
                </span>
              </a>
            </motion.div>
          );
        })}
      </div>

      {/* Mobile Bottom Nav */}
      <div className="md:hidden fixed bottom-0 left-0 w-full z-50 px-4 pb-4">
        <div className="w-full max-w-md mx-auto bg-white dark:bg-gray-900 backdrop-blur-lg shadow-xl rounded-full px-4 py-2 flex justify-between items-center gap-6">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.name}
                href={item.href}
                className="flex flex-col items-center text-gray-700 dark:text-white hover:text-blue-500 transition-all duration-300 text-xs"
              >
                <Icon className="w-5 h-5 mb-1" />
                {item.name.split(' ')[0]}
              </a>
            );
          })}
        </div>
      </div>
    </>
  );
};

// Main App component to combine everything
export default function App() {
  return (
    <>

      <div className="font-sans antialiased">
        {/* <Logo /> */}
        <FloatingNavbar />
        
      </div>
    </>
  );
}
