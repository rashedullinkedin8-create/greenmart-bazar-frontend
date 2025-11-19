import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../utils/axiosConfig';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/UI/LoadingSpinner';

export default function Login() {
  const [formData, setFormData] = useState({ 
    email: '', 
    password: '' 
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [isLocked, setIsLocked] = useState(false);
  const [lockTime, setLockTime] = useState(0);
  
  const { login, googleSignIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Get intended destination or default to dashboard
  const from = location.state?.from?.pathname || '/dashboard';

  // Check for existing lock on component mount
  useEffect(() => {
    const storedLock = localStorage.getItem('accountLock');
    if (storedLock) {
      const lockData = JSON.parse(storedLock);
      const now = Date.now();
      if (now < lockData.until) {
        setIsLocked(true);
        setLockTime(Math.ceil((lockData.until - now) / 1000 / 60)); // minutes remaining
      } else {
        localStorage.removeItem('accountLock');
      }
    }
  }, []);

  // Countdown timer for lock
  useEffect(() => {
    let interval;
    if (isLocked && lockTime > 0) {
      interval = setInterval(() => {
        setLockTime(prev => {
          if (prev <= 1) {
            setIsLocked(false);
            localStorage.removeItem('accountLock');
            return 0;
          }
          return prev - 1;
        });
      }, 60000); // Update every minute
    }
    return () => clearInterval(interval);
  }, [isLocked, lockTime]);

  const handleChange = (e) => {
    setFormData(prev => ({ 
      ...prev, 
      [e.target.name]: e.target.value 
    }));
  };

  const handleFocus = (field) => {
    setFocusedField(field);
  };

  const handleBlur = () => {
    setFocusedField(null);
  };

  const setAccountLock = (minutes = 15) => {
    const lockUntil = Date.now() + (minutes * 60 * 1000);
    localStorage.setItem('accountLock', JSON.stringify({ until: lockUntil }));
    setIsLocked(true);
    setLockTime(minutes);
  };

  const validateForm = () => {
    if (isLocked) {
      toast.error(`Account temporarily locked. Please try again in ${lockTime} minutes.`);
      return false;
    }

    if (!formData.email || !formData.password) {
      toast.error('Please fill in all fields');
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error('Please enter a valid email address');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    
    try {
      console.log('🔐 Attempting login...');
      
      // Try backend authentication first
      const { data } = await API.post('/users/login', {
        email: formData.email,
        password: formData.password
      });

      // Store backend token
      localStorage.setItem('token', data.token);
      
      // Then try Firebase authentication
      try {
        const userCredential = await login(formData.email, formData.password);
        console.log('✅ Firebase login successful');
      } catch (firebaseError) {
        console.log('⚠️ Firebase login failed, but backend auth succeeded:', firebaseError.message);
        // Continue with backend auth only
      }
      
      // Clear any existing locks on successful login
      localStorage.removeItem('accountLock');
      setIsLocked(false);
      
      toast.success('Login successful! 🎉', {
        duration: 4000,
        position: 'top-center',
        style: {
          background: '#10b981',
          color: 'white',
          fontSize: '16px',
          padding: '16px',
          borderRadius: '12px'
        }
      });
      
      console.log('🔄 Redirecting to dashboard...');
      navigate(from, { replace: true });
      
    } catch (error) {
      console.error('❌ Login error:', error);
      
      // Handle specific error cases
      if (error.response?.status === 429 || error.code === 'auth/too-many-requests') {
        setAccountLock(15); // Lock for 15 minutes
        toast.error(
          `Too many failed attempts. Account temporarily locked. Please try again in 15 minutes or reset your password.`,
          { duration: 8000 }
        );
        return;
      }

      const errorMessages = {
        'auth/user-not-found': 'No account found with this email address',
        'auth/wrong-password': 'Incorrect password. Please try again',
        'auth/invalid-email': 'Please enter a valid email address',
        'auth/network-request-failed': 'Network error. Please check your internet connection',
        'auth/user-disabled': 'This account has been disabled. Please contact support',
        'INVALID_CREDENTIALS': 'Invalid email or password',
        'USER_NOT_FOUND': 'No account found with this email address',
        'default': 'Failed to login. Please check your credentials and try again'
      };

      const message = errorMessages[error.code] || 
                     errorMessages[error.response?.data?.code] || 
                     error.response?.data?.message || 
                     errorMessages.default;
      
      toast.error(message, {
        duration: 5000,
        position: 'top-center'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (isLocked) {
      toast.error(`Account temporarily locked. Please try again in ${lockTime} minutes.`);
      return;
    }

    setLoading(true);
    
    try {
      console.log('🔐 Attempting Google login...');
      const result = await googleSignIn();
      const user = result.user;

      console.log('✅ Google login successful:', user.email);

      // Register/login with backend
      const { data } = await API.post('/users/google-auth', {
        email: user.email,
        name: user.displayName,
        googleId: user.uid,
        photoURL: user.photoURL
      });

      localStorage.setItem('token', data.token);
      console.log('✅ Backend authentication successful');
      
      // Clear any existing locks
      localStorage.removeItem('accountLock');
      setIsLocked(false);
      
      toast.success('Google login successful! 🎉', {
        duration: 4000,
        position: 'top-center'
      });
      
      navigate(from, { replace: true });
      
    } catch (error) {
      console.error('❌ Google login error:', error);
      
      if (error.response?.status === 429) {
        setAccountLock(15);
        toast.error('Too many attempts. Account temporarily locked. Please wait 15 minutes.');
        return;
      }

      const errorMessages = {
        'auth/popup-closed-by-user': 'Google login was cancelled',
        'auth/popup-blocked': 'Popup blocked by browser. Please allow popups for this site',
        'auth/network-request-failed': 'Network error. Please check your internet connection',
        'auth/operation-not-allowed': 'Google login is not enabled. Please contact support',
        'default': 'Failed to login with Google. Please try again'
      };

      const message = errorMessages[error.code] || errorMessages.default;
      toast.error(message, {
        duration: 5000,
        position: 'top-center'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = (role) => {
    if (isLocked) {
      toast.error(`Account temporarily locked. Please try again in ${lockTime} minutes.`);
      return;
    }

    const demoAccounts = {
      admin: { email: 'admin@greenmarket.com', password: 'admin123' },
      seller: { email: 'seller@greenmarket.com', password: 'seller123' },
      buyer: { email: 'buyer@greenmarket.com', password: 'buyer123' }
    };

    setFormData(demoAccounts[role]);
    toast.success(`Demo ${role} credentials filled! Click Login to continue`, {
      duration: 3000,
      position: 'top-center'
    });
  };

  const handleResetLock = () => {
    localStorage.removeItem('accountLock');
    setIsLocked(false);
    setLockTime(0);
    toast.success('Account lock reset. You can try logging in again.');
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center bg-linear-to-br from-slate-50 via-white to-emerald-50/30 overflow-hidden py-8 px-4">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-linear-to-br from-green-100 to-emerald-200 rounded-full blur-3xl opacity-60 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-linear-to-br from-blue-100 to-cyan-200 rounded-full blur-3xl opacity-60 animate-pulse delay-1000"></div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Main Card */}
        <div className="bg-white/80 backdrop-blur-xl shadow-2xl rounded-3xl border border-white/50 overflow-hidden">
          {/* Header Gradient Bar */}
          <div className="h-2 bg-linear-to-r from-green-500 via-emerald-500 to-teal-500"></div>
          
          <div className="p-8">
            {/* Header */}
            <div className="text-center mb-8">
              <Link to="/" className="inline-block mb-4">
                <div className="flex items-center justify-center space-x-3">
                  <div className="w-12 h-12 bg-linear-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg">
                    <span className="text-white text-2xl font-bold">🌿</span>
                  </div>
                  <div className="text-left">
                    <h1 className="text-2xl font-black bg-linear-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                      GreenMarket
                    </h1>
                    <p className="text-xs text-gray-500 font-medium -mt-1">BD</p>
                  </div>
                </div>
              </Link>
              <h2 className="text-3xl font-black text-gray-900 mb-2">Welcome Back</h2>
              <p className="text-gray-600">Sign in to access your account</p>
            </div>

            {/* Account Lock Warning */}
            {isLocked && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-red-600 text-sm">🔒</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-red-800 font-medium">
                      Account Temporarily Locked
                    </p>
                    <p className="text-xs text-red-600 mt-1">
                      Too many failed attempts. Please try again in {lockTime} minutes or{' '}
                      <button 
                        onClick={handleResetLock}
                        className="underline font-medium hover:text-red-800"
                      >
                        reset lock
                      </button>
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Demo Accounts */}
            <div className="mb-8">
              <p className="text-sm text-gray-600 text-center mb-4 font-medium">Quick Access Demo Accounts:</p>
              <div className="flex gap-3 justify-center">
                {[
                  { role: 'admin', label: 'Admin', color: 'bg-red-500 hover:bg-red-600' },
                  { role: 'seller', label: 'Seller', color: 'bg-blue-500 hover:bg-blue-600' },
                  { role: 'buyer', label: 'Buyer', color: 'bg-green-500 hover:bg-green-600' }
                ].map(({ role, label, color }) => (
                  <button 
                    key={role}
                    onClick={() => handleDemoLogin(role)}
                    disabled={loading || isLocked}
                    className={`px-4 py-2 text-white text-sm font-semibold rounded-xl transition-all duration-300 transform hover:scale-105 hover:shadow-lg ${color} disabled:opacity-50 disabled:transform-none disabled:hover:shadow-none`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Email Field */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700 block">
                  Email Address
                </label>
                <div className={`relative transition-all duration-300 ${
                  focusedField === 'email' ? 'transform scale-105' : ''
                }`}>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    onFocus={() => handleFocus('email')}
                    onBlur={handleBlur}
                    placeholder="Enter your email address"
                    className="w-full px-4 py-4 bg-gray-50/50 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-green-500 focus:bg-white focus:shadow-lg transition-all duration-300 placeholder-gray-400 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                    required
                    disabled={loading || isLocked}
                  />
                  <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                    ✉️
                  </div>
                </div>
              </div>
              
              {/* Password Field */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700 block">
                  Password
                </label>
                <div className={`relative transition-all duration-300 ${
                  focusedField === 'password' ? 'transform scale-105' : ''
                }`}>
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    onFocus={() => handleFocus('password')}
                    onBlur={handleBlur}
                    placeholder="Enter your password"
                    className="w-full px-4 py-4 bg-gray-50/50 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-green-500 focus:bg-white focus:shadow-lg transition-all duration-300 placeholder-gray-400 font-medium pr-12 disabled:opacity-50 disabled:cursor-not-allowed"
                    required
                    disabled={loading || isLocked}
                  />
                  <button
                    type="button"
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors duration-200 disabled:opacity-50"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={loading || isLocked}
                  >
                    {showPassword ? '🙈' : '👁️'}
                  </button>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <Link 
                    to="/forgot-password" 
                    className="text-green-600 hover:text-green-700 font-medium transition-colors"
                  >
                    Forgot password?
                  </Link>
                  <span className="text-gray-500">
                    {formData.password.length > 0 && `${formData.password.length} characters`}
                  </span>
                </div>
              </div>
              
              {/* Submit Button */}
              <button 
                type="submit" 
                className="w-full py-4 bg-linear-to-r from-green-500 to-emerald-600 text-white font-bold rounded-2xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:transform-none disabled:hover:shadow-lg disabled:cursor-not-allowed"
                disabled={loading || isLocked}
              >
                {loading ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Signing In...</span>
                  </div>
                ) : isLocked ? (
                  `Locked (${lockTime}m)`
                ) : (
                  <div className="flex items-center justify-center space-x-2">
                    <span>🔐</span>
                    <span>Sign In to Account</span>
                  </div>
                )}
              </button>
            </form>
            
            {/* Divider */}
            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-gray-500 font-medium">Or continue with</span>
              </div>
            </div>
            
            {/* Google Login */}
            <button 
              onClick={handleGoogleLogin}
              className="w-full py-4 bg-white border-2 border-gray-300 text-gray-700 font-semibold rounded-2xl shadow-md hover:shadow-lg transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:transform-none disabled:hover:shadow-md flex items-center justify-center space-x-3 disabled:cursor-not-allowed"
              disabled={loading || isLocked}
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              <span>Continue with Google</span>
            </button>
            
            {/* Sign Up Link */}
            <div className="text-center mt-8 pt-6 border-t border-gray-200">
              <p className="text-gray-600">
                Don't have an account?{' '}
                <Link 
                  to="/register" 
                  className="text-green-600 hover:text-green-700 font-bold transition-colors"
                >
                  Create account
                </Link>
              </p>
            </div>

            {/* Security Notice */}
            <div className="mt-6 p-4 bg-blue-50/80 border border-blue-200 rounded-2xl">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-blue-600 text-sm">🔒</span>
                </div>
                <div>
                  <p className="text-sm text-blue-800 font-medium">
                    Your data is securely encrypted and protected
                  </p>
                  <p className="text-xs text-blue-600 mt-1">
                    We use industry-standard encryption to keep your information safe
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl p-8 shadow-2xl transform scale-105 transition-transform duration-300">
            <LoadingSpinner size="lg" text="Authenticating your account..." />
          </div>
        </div>
      )}
    </div>
  );
}