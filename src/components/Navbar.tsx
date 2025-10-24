import { LuMenu, LuX } from "react-icons/lu";
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const handleHomeClick = (e) => {
    if (location.pathname === '/') {
      e.preventDefault();
      scrollToTop();
    }
  };

  return (
    <nav className="fixed w-full bg-white/30 dark:bg-gray-900/30 backdrop-blur-sm z-50 border-b border-gray-100/20">
      <div className="max-w-7xl mx-auto px-2 xs:px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-14 items-center">
          <div className="flex items-center flex-shrink-0">
            <Link to="/" className="flex items-center">
              <Logo />
              <span className="ml-1 text-lg xs:text-xl sm:text-2xl logo-text text-indigo-600 dark:text-indigo-400">neuraia</span>
            </Link>
          </div>

          <div className="hidden md:flex items-center space-x-4 lg:space-x-6">
            <Link
              to="/"
              onClick={handleHomeClick}
              className="text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors text-sm lg:text-base"
            >
              Home
            </Link>
            <a href="#features" className="text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors text-sm lg:text-base">Features</a>
            <a href="#process" className="text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors text-sm lg:text-base">Process</a>
            <ThemeToggle />
            <Link
              to="/join"
              className="bg-indigo-600 dark:bg-indigo-500 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-700 dark:hover:bg-indigo-600 transition-colors text-sm"
            >
              Get Started
            </Link>
          </div>

          <div className="flex items-center space-x-1 xs:space-x-2 sm:space-x-3 md:hidden">
            <Link
              to="/join"
              className="bg-indigo-600 dark:bg-indigo-500 text-white px-2 py-1 rounded-lg hover:bg-indigo-700 dark:hover:bg-indigo-600 transition-colors text-xs xs:text-sm flex-shrink-0"
            >
              Get Started
            </Link>
            <ThemeToggle />
            <button onClick={() => setIsOpen(!isOpen)} className="text-gray-700 dark:text-gray-300 flex-shrink-0">
              {isOpen ? <LuX className="h-5 w-5 xs:h-6 xs:w-6" /> : <LuMenu className="h-5 w-5 xs:h-6 xs:w-6" />}
            </button>
          </div>
        </div>
      </div>

      {isOpen && (
        <div className="md:hidden">
          <div className="px-2 pt-2 pb-3 space-y-1 xs:px-3 bg-white/30 dark:bg-gray-900/30 backdrop-blur-sm border-b border-gray-100/20">
            <Link
              to="/"
              onClick={handleHomeClick}
              className="block px-3 py-2 text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 text-sm xs:text-base"
            >
              Home
            </Link>
            <a href="#features" className="block px-3 py-2 text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 text-sm xs:text-base">Features</a>
            <a href="#process" className="block px-3 py-2 text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 text-sm xs:text-base">Process</a>
          </div>
        </div>
      )}
    </nav>
  );
}