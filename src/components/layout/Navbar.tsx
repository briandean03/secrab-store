import { Link, useSearchParams } from 'react-router-dom';
import { LuShoppingCart, LuUser, LuLayoutDashboard, LuHouse } from 'react-icons/lu';
import { useState, useEffect } from 'react';
import { useCart } from '../../hooks/useCart';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../context/LanguageContext';
import ThemeToggle from '../ThemeToggle';
import LanguageSelector from '../LanguageSelector';
import CurrencySelector from '../CurrencySelector';
import Logo from '../Logo';
import AuthModal from '../auth/AuthModal';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'signup'>('signup');
  const { items } = useCart();
  const { user, signOut, isAuthModalOpen:isAuthModalOpenSign, authModalMode:authModalModeSign,setIsAuthModalOpen:setIsAuthModalOpenSign } = useAuth();
  const { t } = useLanguage();
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const authParam = searchParams.get('auth');
    if (authParam === 'signin' || authParam === 'signup') {
      setAuthModalMode(authParam);
      setIsAuthModalOpen(true);
    }
  }, [searchParams]);

  const handleAuthClick = (mode: 'signin' | 'signup') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  return (
    <>
      <nav className="fixed w-full bg-white/70 dark:bg-gray-900/70 backdrop-blur-md shadow-sm z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link to="/" className="flex items-center space-x-2">
                <div className="hidden sm:block">
                  <Logo />
                </div>
                <span className="text-xl sm:text-2xl font-bold text-[#40E0D0]">SECRAB</span>
              </Link>
            </div>

            {/* Desktop menu */}
            <div className="hidden md:flex items-center space-x-8">
              <Link to="/" className="flex items-center space-x-2 text-gray-700 dark:text-gray-300 hover:text-[#40E0D0] dark:hover:text-[#40E0D0] transition-colors"><LuHouse className="h-5 w-5" /><span>{t('nav.home')}</span></Link>
              <LanguageSelector />
              <CurrencySelector />
              <ThemeToggle />
              <Link to="/cart" className="relative p-2">
                <LuShoppingCart className="h-6 w-6 text-gray-700 dark:text-gray-300 hover:text-[#40E0D0] dark:hover:text-[#40E0D0] transition-colors" />
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#40E0D0] text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
                    {itemCount}
                  </span>
                )}
              </Link>
              {user ? (
                <div className="relative group">
                  <button className="flex items-center space-x-2 text-gray-700 dark:text-gray-300 hover:text-[#40E0D0] dark:hover:text-[#40E0D0]">
                    <LuUser className="h-5 w-5" />
                    <span>{user.name}</span>
                  </button>
                  <div className="absolute right-0 w-48 mt-2 py-2 bg-white dark:bg-gray-800 rounded-md shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                    <Link
                      to="/profile"
                      className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      {t('nav.profile')}
                    </Link>
                    <Link
                      to="/orders"
                      className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      {t('nav.orders')}
                    </Link>
                    <button
                      onClick={signOut}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      {t('nav.signout')}
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => handleAuthClick('signup')}
                  className="bg-[#40E0D0] text-white px-4 py-2 rounded-md hover:bg-[#20B2AA] transition-colors"
                >
                  {t('nav.signup')}
                </button>
              )}
            </div>

            {/* Mobile menu */}
            <div className="md:hidden flex items-center space-x-2">
              <Link
                to="/"
                className="text-gray-700 dark:text-gray-300 hover:text-[#40E0D0] dark:hover:text-[#40E0D0] p-1"
              >
                <LuLayoutDashboard className="h-5 w-5" />
              </Link>
              <ThemeToggle />
              <Link to="/cart" className="relative p-1">
                <LuShoppingCart className="h-5 w-5 text-gray-700 dark:text-gray-300" />
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#40E0D0] text-white text-xs rounded-full h-4 w-4 flex items-center justify-center font-medium">
                    {itemCount}
                  </span>
                )}
              </Link>
              {!user && (
                <button
                  onClick={() => handleAuthClick('signup')}
                  className="px-3 py-1.5 text-sm font-medium bg-[#40E0D0] text-white rounded-md hover:bg-[#20B2AA] transition-colors"
                >
                  {t('nav.signup')}
                </button>
              )}
              {/* Hamburger menu button */}
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-2 text-gray-700 dark:text-gray-300 hover:text-[#40E0D0] dark:hover:text-[#40E0D0]"
              >
                <div className="w-5 h-5 flex flex-col justify-center space-y-1">
                  <div className="h-0.5 bg-current transition-all duration-300"></div>
                  <div className="h-0.5 bg-current transition-all duration-300"></div>
                  <div className="h-0.5 bg-current transition-all duration-300"></div>
                </div>
              </button>
            </div>
          </div>

          {/* Mobile dropdown menu */}
          {isOpen && (
            <div className="md:hidden">
              <div className="fixed left-0 right-0 top-16 z-50 max-h-[calc(100vh-4rem)] overflow-y-auto px-2 pt-2 pb-4 space-y-1 sm:px-3 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md shadow-lg">
                <div className="flex items-center justify-between px-3 py-2">
                  <span className="text-sm text-gray-700 dark:text-gray-300">Language</span>
                  <LanguageSelector />
                </div>
                <div className="flex items-center justify-between px-3 py-2">
                  <span className="text-sm text-gray-700 dark:text-gray-300">Currency</span>
                  <CurrencySelector />
                </div>

                {user ? (
                  <>
                    <div className="border-t border-gray-200 dark:border-gray-700 my-2"></div>
                    <Link
                      to="/profile"
                      className="block px-3 py-2 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-[#40E0D0] dark:hover:text-[#40E0D0] transition-colors"
                      onClick={() => setIsOpen(false)}
                    >
                      {t('nav.profile')}
                    </Link>
                    <Link
                      to="/orders"
                      className="block px-3 py-2 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-[#40E0D0] dark:hover:text-[#40E0D0] transition-colors"
                      onClick={() => setIsOpen(false)}
                    >
                      {t('nav.orders')}
                    </Link>
                    <button
                      onClick={() => { signOut(); setIsOpen(false); }}
                      className="block w-full text-left px-3 py-2 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-[#40E0D0] dark:hover:text-[#40E0D0] transition-colors"
                    >
                      {t('nav.signout')}
                    </button>
                  </>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </nav>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authModalMode}
      />
      {
        isAuthModalOpenSign && (
          <AuthModal
            isOpen={isAuthModalOpenSign}
            onClose={() => setIsAuthModalOpenSign(false)}
            initialMode={authModalModeSign}
          />
        )
      }
    </>
  );
}