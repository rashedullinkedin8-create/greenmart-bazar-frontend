import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const dropdownRef = useRef(null);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      localStorage.removeItem('token');
      setProfileOpen(false);
      navigate('/');
    } catch (error) {
      console.error('Failed to log out', error);
    }
  };

  const navItems = [
    { path: '/', label: 'Home', icon: '🏠' },
    { path: '/products', label: 'Products', icon: '🛍️' },
    { path: '/blog', label: 'Blog', icon: '📚' },
  ];

  const isActiveRoute = (path) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  const getUserInitials = () => {
    if (currentUser?.displayName) {
      return currentUser.displayName.split(' ').map(n => n[0]).join('').toUpperCase();
    }
    return currentUser?.email?.[0]?.toUpperCase() || 'U';
  };

  return (
    <>
      <nav 
        className={`fixed top-0 w-full z-50 transition-all duration-500 ${
          isScrolled 
            ? 'bg-white/95 backdrop-blur-xl shadow-2xl border-b border-gray-100' 
            : 'bg-white/90 backdrop-blur-lg shadow-lg'
        }`}
      >
        <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 lg:h-20">
            
            {/* Logo Section */}
            <div className="flex items-center space-x-3">
              <Link 
                to="/" 
                className="flex items-center space-x-3 group"
                onClick={() => setIsOpen(false)}
              >
                <div className="relative">
                  <div className="w-10 h-10 lg:w-12 lg:h-12 bg-linear-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <span className="text-white text-lg lg:text-xl font-bold">🌿</span>
                  </div>
                  <div className="absolute -inset-1 bg-green-500/20 rounded-2xl blur-sm group-hover:blur-md transition-all duration-300"></div>
                </div>
                <div className="flex flex-col">
                  <span className="text-xl lg:text-2xl font-black bg-linear-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                    GreenMarket
                  </span>
                  <span className="text-xs text-gray-500 font-medium -mt-1">BD</span>
                </div>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex lg:items-center lg:space-x-1">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`relative px-6 py-3 rounded-xl font-semibold transition-all duration-300 group ${
                    isActiveRoute(item.path)
                      ? 'text-green-600 bg-green-50'
                      : 'text-gray-700 hover:text-green-600 hover:bg-gray-50'
                  }`}
                >
                  <span className="flex items-center space-x-2">
                    <span className="text-lg">{item.icon}</span>
                    <span>{item.label}</span>
                  </span>
                  
                  {/* Active indicator */}
                  {isActiveRoute(item.path) && (
                    <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-1/2 h-1 bg-green-500 rounded-full"></div>
                  )}
                  
                  {/* Hover effect */}
                  <div className="absolute inset-0 bg-linear-to-r from-green-500/10 to-emerald-500/10 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </Link>
              ))}
              
              {currentUser && (
                <Link
                  to="/dashboard"
                  className={`relative px-6 py-3 rounded-xl font-semibold transition-all duration-300 group ${
                    isActiveRoute('/dashboard')
                      ? 'text-blue-600 bg-blue-50'
                      : 'text-gray-700 hover:text-blue-600 hover:bg-gray-50'
                  }`}
                >
                  <span className="flex items-center space-x-2">
                    <span className="text-lg">📊</span>
                    <span>Dashboard</span>
                  </span>
                  {isActiveRoute('/dashboard') && (
                    <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-1/2 h-1 bg-blue-500 rounded-full"></div>
                  )}
                </Link>
              )}
            </div>

            {/* Right Section */}
            <div className="flex items-center space-x-3">
              {currentUser ? (
                <div className="relative" ref={dropdownRef}>
                  {/* Profile Avatar */}
                  <button
                    onClick={() => setProfileOpen(!profileOpen)}
                    className={`flex items-center space-x-3 p-2 rounded-2xl transition-all duration-300 group ${
                      profileOpen 
                        ? 'bg-green-50 ring-2 ring-green-500/20' 
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className="relative">
                      <div className="w-10 h-10 lg:w-12 lg:h-12 bg-linear-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center text-white font-semibold text-sm lg:text-base shadow-lg group-hover:scale-110 transition-transform duration-300">
                        {currentUser.photoURL ? (
                          <img
                            src={currentUser.photoURL}
                            alt={currentUser.displayName || 'User'}
                            className="w-full h-full rounded-2xl object-cover"
                          />
                        ) : (
                          getUserInitials()
                        )}
                      </div>
                      <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${
                        currentUser.email ? 'bg-green-500' : 'bg-gray-400'
                      }`}></div>
                    </div>
                    
                    {/* User info - hidden on mobile */}
                    <div className="hidden lg:block text-left">
                      <div className="font-semibold text-gray-900 text-sm">
                        {currentUser.displayName || 'User'}
                      </div>
                      <div className="text-xs text-gray-500 capitalize">
                        {currentUser.role || 'Buyer'}
                      </div>
                    </div>
                    
                    {/* Chevron icon */}
                    <svg 
                      className={`w-4 h-4 text-gray-400 transition-transform duration-300 ${
                        profileOpen ? 'rotate-180' : ''
                      }`} 
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {/* Dropdown Menu */}
                  {profileOpen && (
                    <div className="absolute right-0 mt-3 w-80 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-200/50 overflow-hidden animate-dropdown">
                      {/* Header */}
                      <div className="p-6 bg-linear-to-r from-green-50 to-emerald-50 border-b border-gray-200/50">
                        <div className="flex items-center space-x-4">
                          <div className="w-16 h-16 bg-linear-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center text-white font-bold text-lg shadow-lg">
                            {currentUser.photoURL ? (
                              <img
                                src={currentUser.photoURL}
                                alt={currentUser.displayName || 'User'}
                                className="w-full h-full rounded-2xl object-cover"
                              />
                            ) : (
                              getUserInitials()
                            )}
                          </div>
                          <div className="flex-1">
                            <h3 className="font-bold text-gray-900 text-lg">
                              {currentUser.displayName || 'User'}
                            </h3>
                            <p className="text-gray-600 text-sm">{currentUser.email}</p>
                            <div className="flex items-center space-x-2 mt-1">
                              <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full capitalize">
                                {currentUser.role || 'Buyer'}
                              </span>
                              {currentUser.role === 'seller' && currentUser.isVerified && (
                                <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                                  Verified ✓
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Menu Items */}
                      <div className="p-4 space-y-2">
                        <Link
                          to="/dashboard"
                          className="flex items-center space-x-4 p-4 rounded-xl hover:bg-green-50 transition-all duration-300 group"
                          onClick={() => setProfileOpen(false)}
                        >
                          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                            <span className="text-blue-600 text-lg">📊</span>
                          </div>
                          <div className="flex-1">
                            <div className="font-semibold text-gray-900">Dashboard</div>
                            <div className="text-sm text-gray-500">Manage your account</div>
                          </div>
                        </Link>

                        <Link
                          to="/profile"
                          className="flex items-center space-x-4 p-4 rounded-xl hover:bg-purple-50 transition-all duration-300 group"
                          onClick={() => setProfileOpen(false)}
                        >
                          <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                            <span className="text-purple-600 text-lg">👤</span>
                          </div>
                          <div className="flex-1">
                            <div className="font-semibold text-gray-900">Profile</div>
                            <div className="text-sm text-gray-500">Edit your information</div>
                          </div>
                        </Link>

                        <Link
                          to="/settings"
                          className="flex items-center space-x-4 p-4 rounded-xl hover:bg-yellow-50 transition-all duration-300 group"
                          onClick={() => setProfileOpen(false)}
                        >
                          <div className="w-10 h-10 bg-yellow-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                            <span className="text-yellow-600 text-lg">⚙️</span>
                          </div>
                          <div className="flex-1">
                            <div className="font-semibold text-gray-900">Settings</div>
                            <div className="text-sm text-gray-500">Preferences & privacy</div>
                          </div>
                        </Link>
                      </div>

                      {/* Footer */}
                      <div className="p-4 border-t border-gray-200/50">
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center justify-center space-x-3 p-4 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 font-semibold transition-all duration-300 group"
                        >
                          <span className="text-lg">🚪</span>
                          <span>Sign Out</span>
                          <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center space-x-3">
                  <Link
                    to="/login"
                    className="px-6 py-3 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-all duration-300 hidden sm:block"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="px-6 py-3 bg-linear-to-r from-green-500 to-emerald-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
                  >
                    Get Started
                  </Link>
                </div>
              )}

              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="lg:hidden p-3 rounded-2xl hover:bg-gray-50 transition-all duration-300"
              >
                <div className="w-6 h-6 relative">
                  <span className={`absolute left-0 w-6 h-0.5 bg-gray-700 transition-all duration-300 ${
                    isOpen ? 'rotate-45 top-3' : 'top-1'
                  }`}></span>
                  <span className={`absolute left-0 w-6 h-0.5 bg-gray-700 transition-all duration-300 ${
                    isOpen ? 'opacity-0' : 'top-3'
                  }`}></span>
                  <span className={`absolute left-0 w-6 h-0.5 bg-gray-700 transition-all duration-300 ${
                    isOpen ? '-rotate-45 top-3' : 'top-5'
                  }`}></span>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="lg:hidden bg-white/95 backdrop-blur-xl border-t border-gray-200 animate-slideDown">
            <div className="px-4 py-6 space-y-2">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-4 p-4 rounded-2xl transition-all duration-300 ${
                    isActiveRoute(item.path)
                      ? 'bg-green-50 text-green-600'
                      : 'hover:bg-gray-50 text-gray-700'
                  }`}
                  onClick={() => setIsOpen(false)}
                >
                  <span className="text-xl">{item.icon}</span>
                  <span className="font-semibold">{item.label}</span>
                </Link>
              ))}
              
              {currentUser ? (
                <Link
                  to="/dashboard"
                  className="flex items-center space-x-4 p-4 rounded-2xl hover:bg-blue-50 transition-all duration-300"
                  onClick={() => setIsOpen(false)}
                >
                  <span className="text-xl">📊</span>
                  <span className="font-semibold">Dashboard</span>
                </Link>
              ) : (
                <div className="pt-4 border-t border-gray-200 space-y-2">
                  <Link
                    to="/login"
                    className="block p-4 text-center font-semibold rounded-2xl hover:bg-gray-50 transition-all duration-300"
                    onClick={() => setIsOpen(false)}
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="block p-4 text-center bg-linear-to-r from-green-500 to-emerald-600 text-white font-semibold rounded-2xl shadow-lg transition-all duration-300"
                    onClick={() => setIsOpen(false)}
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Spacer for fixed navbar */}
      <div className="h-16 lg:h-20"></div>

      {/* Custom Animations */}
      <style jsx>{`
        @keyframes dropdown {
          0% {
            opacity: 0;
            transform: translateY(-10px) scale(0.95);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        
        @keyframes slideDown {
          0% {
            opacity: 0;
            transform: translateY(-20px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-dropdown {
          animation: dropdown 0.3s ease-out forwards;
        }
        
        .animate-slideDown {
          animation: slideDown 0.3s ease-out forwards;
        }
      `}</style>
    </>
  );
}