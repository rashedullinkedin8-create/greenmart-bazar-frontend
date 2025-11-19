import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import API from '../utils/axiosConfig';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import BookingModal from '../components/Product/BookingModal';
import toast from 'react-hot-toast';

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  // Fix the API call - try different endpoints
  const { data: product, isLoading, error } = useQuery({
    queryKey: ['product', id],
    queryFn: async () => {
      try {
        // First try: Direct product endpoint
        try {
          const { data } = await API.get(`/products/${id}`);
          console.log('Direct product response:', data);
          return data;
        } catch (directError) {
          console.log('Direct endpoint failed, trying products list...');
        }

        // Second try: Get all products and find the one
        const { data } = await API.get('/products');
        console.log('All products response:', data);
        
        // Handle different response structures
        const productsArray = data.products || data || [];
        const foundProduct = productsArray.find(p => p._id === id);
        
        if (!foundProduct) {
          throw new Error('Product not found');
        }
        return foundProduct;
      } catch (error) {
        console.error('Error fetching product:', error);
        throw error;
      }
    },
    enabled: !!id,
    retry: 1
  });

  const { data: similarProducts } = useQuery({
    queryKey: ['similar-products', product?.category],
    queryFn: async () => {
      try {
        const { data } = await API.get(`/products/category/${product?.category}`);
        return data.filter(p => p._id !== id).slice(0, 4);
      } catch (error) {
        console.error('Error fetching similar products:', error);
        return [];
      }
    },
    enabled: !!product?.category
  });

  // Debug: Log the product data
  React.useEffect(() => {
    if (product) {
      console.log('Product data loaded:', product);
    }
  }, [product]);

  React.useEffect(() => {
    if (error) {
      console.error('Error in product query:', error);
    }
  }, [error]);

  const handleBookNow = () => {
    if (!currentUser) {
      toast.error('Please login to book this product');
      navigate('/login');
      return;
    }
    setShowBookingModal(true);
  };

  const calculateDiscount = (original, resale) => {
    if (!original || !resale) return 0;
    return Math.round(((original - resale) / original) * 100);
  };

  const formatTime = (date) => {
    if (!date) return 'Recently';
    const now = new Date();
    const posted = new Date(date);
    const diff = now - posted;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  const getConditionBadge = (condition) => {
    if (!condition) return null;

    const conditionStyles = {
      excellent: 'bg-green-100 text-green-800 border border-green-200',
      good: 'bg-blue-100 text-blue-800 border border-blue-200',
      fair: 'bg-yellow-100 text-yellow-800 border border-yellow-200',
      poor: 'bg-red-100 text-red-800 border border-red-200'
    };

    const conditionLabels = {
      excellent: 'Excellent',
      good: 'Good',
      fair: 'Fair',
      poor: 'Poor'
    };

    return (
      <span className={`px-3 py-1 rounded-full text-sm font-medium ${conditionStyles[condition] || conditionStyles.good}`}>
        {conditionLabels[condition] || 'Good'}
      </span>
    );
  };

  // Mock multiple images for demonstration
  const productImages = product ? [
    product.image,
    'https://images.unsplash.com/photo-1560769629-975ec94e6a86?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80'
  ] : [];

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <LoadingSpinner />
          <p className="mt-4 text-gray-600">Loading product details...</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="w-24 h-24 mx-auto mb-6 bg-gray-200 rounded-full flex items-center justify-center">
            <span className="text-3xl">😞</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Product Not Found</h2>
          <p className="text-gray-600 mb-4 leading-relaxed">
            The product you're looking for doesn't exist or has been removed.
          </p>
          <div className="space-y-3">
            <Link 
              to="/products" 
              className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors duration-200"
            >
              Browse Products
            </Link>
            <button 
              onClick={() => window.location.reload()}
              className="block mx-auto text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center space-x-2 text-sm text-gray-600 mb-8">
          <Link to="/" className="hover:text-blue-600 transition-colors">Home</Link>
          <span className="text-gray-400">›</span>
          <Link to="/products" className="hover:text-blue-600 transition-colors">Products</Link>
          <span className="text-gray-400">›</span>
          <Link 
            to={`/products/category/${product.category}`} 
            className="hover:text-blue-600 transition-colors capitalize"
          >
            {product.category}
          </Link>
          <span className="text-gray-400">›</span>
          <span className="text-gray-900 font-medium truncate max-w-xs">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Images */}
          <div className="space-y-4">
            {/* Main Image */}
            <div className="aspect-square rounded-2xl overflow-hidden bg-white shadow-sm border border-gray-200">
              <img
                src={productImages[activeImage]}
                alt={product.name}
                className="w-full h-full object-cover transition-opacity duration-300"
              />
            </div>

            {/* Thumbnail Images */}
            {productImages.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {productImages.map((img, index) => (
                  <button
                    key={index}
                    className={`aspect-square rounded-xl overflow-hidden border-2 transition-all duration-200 ${
                      activeImage === index 
                        ? 'border-blue-500 ring-2 ring-blue-200' 
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setActiveImage(index)}
                  >
                    <img
                      src={img}
                      alt={`${product.name} view ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            {/* Header Section */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full capitalize">
                  {product.category}
                </span>
                {getConditionBadge(product.condition)}
                {product.isSold && (
                  <span className="px-3 py-1 bg-red-100 text-red-800 text-sm font-medium rounded-full border border-red-200">
                    SOLD
                  </span>
                )}
              </div>

              <h1 className="text-3xl font-bold text-gray-900 leading-tight">
                {product.name}
              </h1>

              <div className="flex items-center space-x-4">
                <div className="flex items-baseline space-x-2">
                  <span className="text-3xl font-bold text-gray-900">
                    ৳{product.resalePrice?.toLocaleString() || 'N/A'}
                  </span>
                  {product.originalPrice && (
                    <span className="text-xl text-gray-500 line-through">
                      ৳{product.originalPrice.toLocaleString()}
                    </span>
                  )}
                </div>
                {product.originalPrice && product.resalePrice && (
                  <span className="px-2 py-1 bg-green-100 text-green-800 text-sm font-medium rounded">
                    {calculateDiscount(product.originalPrice, product.resalePrice)}% OFF
                  </span>
                )}
              </div>
              {product.originalPrice && product.resalePrice && (
                <p className="text-green-600 font-medium">
                  You save ৳{(product.originalPrice - product.resalePrice).toLocaleString()}
                </p>
              )}
            </div>

            {/* Key Details Grid */}
            <div className="grid grid-cols-2 gap-6 py-6 border-y border-gray-200">
              <div className="space-y-1">
                <span className="text-sm text-gray-600 font-medium">Years Used</span>
                <p className="text-lg font-semibold text-gray-900">{product.yearsOfUse || 'N/A'} years</p>
              </div>
              <div className="space-y-1">
                <span className="text-sm text-gray-600 font-medium">Location</span>
                <p className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <span className="text-gray-500">📍</span>
                  {product.location || 'Location not specified'}
                </p>
              </div>
              <div className="space-y-1">
                <span className="text-sm text-gray-600 font-medium">Posted</span>
                <p className="text-lg font-semibold text-gray-900">{formatTime(product.postedTime)}</p>
              </div>
              <div className="space-y-1">
                <span className="text-sm text-gray-600 font-medium">Condition</span>
                <p className="text-lg font-semibold text-gray-900 capitalize">{product.condition || 'Good'}</p>
              </div>
            </div>

            {/* Seller Information */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Seller Information</h3>
              <div className="flex items-center space-x-4">
                <div className="w-14 h-14 bg-linear-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-lg">
                  {product.seller?.name?.charAt(0) || 'U'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    <span className="font-semibold text-gray-900 truncate">
                      {product.seller?.name || 'Unknown Seller'}
                    </span>
                    {product.seller?.isVerified && (
                      <span 
                        className="flex items-center space-x-1 px-2 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded-full"
                        title="Verified Seller"
                      >
                        <span>✓</span>
                        <span>Verified</span>
                      </span>
                    )}
                  </div>
                  <p className="text-gray-600 text-sm">Active Seller</p>
                </div>
                <button className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors duration-200">
                  Contact
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-4">
              {!product.isSold ? (
                <>
                  <button
                    onClick={handleBookNow}
                    className="w-full bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-4 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={!product.seller?.isVerified}
                  >
                    {!product.seller?.isVerified ? (
                      'Seller Not Verified'
                    ) : (
                      'Book Now - Secure Your Item'
                    )}
                  </button>
                  {!product.seller?.isVerified && (
                    <p className="text-amber-600 text-sm text-center font-medium">
                      This seller is not verified yet. Booking is temporarily disabled for your safety.
                    </p>
                  )}
                </>
              ) : (
                <button 
                  className="w-full bg-gray-400 text-white font-semibold py-4 px-6 rounded-xl cursor-not-allowed"
                  disabled
                >
                  Product Sold
                </button>
              )}
              
              <div className="flex space-x-3">
                <button className="flex-1 flex items-center justify-center space-x-2 py-3 px-4 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors duration-200">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                  <span>Save</span>
                </button>
                <button className="flex-1 flex items-center justify-center space-x-2 py-3 px-4 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors duration-200">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                  </svg>
                  <span>Share</span>
                </button>
              </div>
            </div>

            {/* Safety Tips */}
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                  <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <h4 className="font-semibold text-blue-900 mb-2">Safety Tips</h4>
                  <ul className="text-blue-800 text-sm space-y-1">
                    <li className="flex items-center space-x-2">
                      <span>•</span>
                      <span>Meet in a safe, public location</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <span>•</span>
                      <span>Inspect the product thoroughly before payment</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <span>•</span>
                      <span>Avoid advance payments and wire transfers</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Rest of the component remains the same... */}
      </div>

      {/* Booking Modal */}
      {showBookingModal && (
        <BookingModal
          product={product}
          onClose={() => setShowBookingModal(false)}
          onSuccess={() => {
            setShowBookingModal(false);
            toast.success('Booking request sent successfully!');
          }}
        />
      )}
    </div>
  );
}