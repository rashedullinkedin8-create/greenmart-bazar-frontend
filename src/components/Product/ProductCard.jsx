import React from 'react';
import { Link } from 'react-router-dom';

export default function ProductCard({ product }) {
  const calculateDiscount = (original, resale) => {
    return Math.round(((original - resale) / original) * 100);
  };

  const formatTime = (date) => {
    const now = new Date();
    const posted = new Date(date);
    const diff = now - posted;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  const getConditionColor = (years) => {
    if (years < 1) return 'bg-green-100 text-green-800 border-green-200';
    if (years < 3) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    return 'bg-orange-100 text-orange-800 border-orange-200';
  };

  const getConditionText = (years) => {
    if (years < 1) return 'Like New';
    if (years < 3) return 'Good';
    return 'Well Used';
  };

  return (
    <div className="group bg-white rounded-2xl shadow-sm hover:shadow-2xl border border-gray-100 transition-all duration-300 hover:scale-105 hover:border-green-200 overflow-hidden">
      {/* Image Section */}
      <div className="relative overflow-hidden">
        <img 
          src={product.image} 
          alt={product.name}
          className="w-full h-48 sm:h-56 object-cover group-hover:scale-110 transition-transform duration-500"
        />
        
        {/* Discount Badge */}
        <div className="absolute top-3 left-3">
          <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg">
            {calculateDiscount(product.originalPrice, product.resalePrice)}% OFF
          </span>
        </div>

        {/* Category Badge */}
        <div className="absolute top-3 right-3">
          <span className="bg-black bg-opacity-70 text-white px-3 py-1 rounded-full text-xs font-medium backdrop-blur-sm">
            {product.category}
          </span>
        </div>

        {/* Condition Badge */}
        <div className="absolute bottom-3 left-3">
          <span className={`px-2 py-1 rounded-lg text-xs font-medium border ${getConditionColor(product.yearsOfUse)}`}>
            {getConditionText(product.yearsOfUse)}
          </span>
        </div>

        {/* Quick View Overlay */}
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300 flex items-center justify-center">
          <Link 
            to={`/product/${product._id}`}
            className="bg-white text-gray-900 px-6 py-3 rounded-xl font-semibold opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 hover:bg-green-500 hover:text-white shadow-lg"
          >
            Quick View
          </Link>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-4 sm:p-6">
        {/* Product Name */}
        <h3 className="font-bold text-gray-900 text-lg sm:text-xl mb-2 line-clamp-2 group-hover:text-green-600 transition-colors duration-200">
          {product.name}
        </h3>

        {/* Price Section */}
        <div className="flex items-center gap-3 mb-3">
          <span className="text-2xl sm:text-3xl font-bold text-green-600">
            ৳{product.resalePrice}
          </span>
          <span className="text-lg text-gray-500 line-through">
            ৳{product.originalPrice}
          </span>
          <span className="text-sm text-red-500 font-semibold bg-red-50 px-2 py-1 rounded-lg">
            Save ৳{product.originalPrice - product.resalePrice}
          </span>
        </div>

        {/* Product Details */}
        <div className="space-y-3 mb-4">
          {/* Location */}
          <div className="flex items-center gap-2 text-gray-600">
            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="text-sm">{product.location}</span>
          </div>

          {/* Usage Time */}
          <div className="flex items-center gap-2 text-gray-600">
            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-sm">{product.yearsOfUse} years used</span>
          </div>

          {/* Seller Info */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-linear-to-br from-green-400 to-green-600 flex items-center justify-center text-white text-sm font-bold">
                {product.seller?.name?.charAt(0) || 'S'}
              </div>
              <div>
                <span className="text-sm font-medium text-gray-900 flex items-center gap-1">
                  {product.seller?.name || 'Seller'}
                  {product.seller?.isVerified && (
                    <span className="text-blue-500" title="Verified Seller">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </span>
                  )}
                </span>
                <span className="text-xs text-gray-500">
                  Posted {formatTime(product.postedTime)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Link 
            to={`/product/${product._id}`}
            className="flex-1 bg-linear-to-r from-green-500 to-green-600 text-white py-3 px-4 rounded-xl font-semibold text-center hover:from-green-600 hover:to-green-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            View Details
          </Link>
          
          <button className="bg-gray-100 text-gray-700 p-3 rounded-xl hover:bg-gray-200 transition-all duration-200 hover:scale-105 group/wishlist">
            <svg className="w-5 h-5 group-hover/wishlist:text-red-500 transition-colors duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
        </div>

        {/* Additional Features */}
        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="flex justify-between text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
              Free Shipping
            </span>
            <span className="flex items-center gap-1">
              <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
              7-Day Return
            </span>
            <span className="flex items-center gap-1">
              <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
              Verified
            </span>
          </div>
        </div>
      </div>

      {/* Hover Effect Border */}
      <div className="absolute inset-0 border-2 border-transparent group-hover:border-green-300 rounded-2xl pointer-events-none transition-all duration-300"></div>
    </div>
  );
}