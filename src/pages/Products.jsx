import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import API from '../utils/axiosConfig';
import ProductCard from '../components/Product/ProductCard';
import LoadingSpinner from '../components/UI/LoadingSpinner';

export default function Products() {
  const { category } = useParams();
  const navigate = useNavigate();
  const [filters, setFilters] = useState({
    search: '',
    category: category || 'all',
    condition: 'all',
    minPrice: '',
    maxPrice: '',
    sortBy: 'newest'
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const categories = [
    { value: 'all', label: 'All Categories', icon: '🛍️', color: 'from-purple-500 to-pink-500' },
    { value: 'electronics', label: 'Electronics', icon: '📱', color: 'from-blue-500 to-cyan-500' },
    { value: 'furniture', label: 'Furniture', icon: '🛋️', color: 'from-amber-500 to-orange-500' },
    { value: 'vehicles', label: 'Vehicles', icon: '🚗', color: 'from-green-500 to-emerald-500' },
    { value: 'property', label: 'Property', icon: '🏠', color: 'from-red-500 to-pink-500' },
    { value: 'fashion', label: 'Fashion', icon: '👕', color: 'from-indigo-500 to-purple-500' },
    { value: 'sports', label: 'Sports', icon: '⚽', color: 'from-teal-500 to-blue-500' }
  ];

  const conditions = [
    { value: 'all', label: 'Any Condition', color: 'gray' },
    { value: 'excellent', label: 'Excellent', color: 'green' },
    { value: 'good', label: 'Good', color: 'blue' },
    { value: 'fair', label: 'Fair', color: 'yellow' },
    { value: 'poor', label: 'Poor', color: 'red' }
  ];

  const sortOptions = [
    { value: 'newest', label: 'Newest First', icon: '🆕' },
    { value: 'oldest', label: 'Oldest First', icon: '📅' },
    { value: 'price-low', label: 'Price: Low to High', icon: '⬆️' },
    { value: 'price-high', label: 'Price: High to Low', icon: '⬇️' }
  ];

  const buildQueryParams = useMemo(() => {
    const params = { 
      page: currentPage, 
      limit: 12 
    };
    if (filters.search) params.search = filters.search;
    if (filters.category !== 'all') params.category = filters.category;
    if (filters.condition !== 'all') params.condition = filters.condition;
    if (filters.minPrice) params.minPrice = filters.minPrice;
    if (filters.maxPrice) params.maxPrice = filters.maxPrice;
    if (filters.sortBy) params.sort = filters.sortBy;
    return params;
  }, [filters, currentPage]);

  const { 
    data: productsData, 
    isLoading, 
    error, 
    refetch,
    isFetching 
  } = useQuery({
    queryKey: ['products', buildQueryParams],
    queryFn: async () => {
      const queryParams = new URLSearchParams(buildQueryParams).toString();
      const { data } = await API.get(`/products?${queryParams}`);
      return data;
    },
    keepPreviousData: true,
    staleTime: 5 * 60 * 1000,
  });

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filters.search, filters.category, filters.condition, filters.minPrice, filters.maxPrice, filters.sortBy]);

  // Update category when URL param changes
  useEffect(() => {
    if (category) {
      setFilters(prev => ({ ...prev, category }));
    }
  }, [category]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    refetch();
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      category: 'all',
      condition: 'all',
      minPrice: '',
      maxPrice: '',
      sortBy: 'newest'
    });
    setCurrentPage(1);
  };

  const currentCategory = categories.find(c => c.value === filters.category);
  const totalPages = productsData?.totalPages || 1;
  const totalProducts = productsData?.total || 0;

  // Generate pagination range
  const getPaginationRange = () => {
    const delta = 2;
    const range = [];
    const rangeWithDots = [];

    for (let i = Math.max(2, currentPage - delta); i <= Math.min(totalPages - 1, currentPage + delta); i++) {
      range.push(i);
    }

    if (currentPage - delta > 2) {
      rangeWithDots.push(1, '...');
    } else {
      rangeWithDots.push(1);
    }

    rangeWithDots.push(...range);

    if (currentPage + delta < totalPages - 1) {
      rangeWithDots.push('...', totalPages);
    } else {
      rangeWithDots.push(totalPages);
    }

    return rangeWithDots;
  };

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-gray-50 to-gray-100">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-12 h-12 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Failed to Load Products</h2>
          <p className="text-gray-600 mb-6">
            We're having trouble loading the products. Please check your connection and try again.
          </p>
          <div className="flex gap-4 justify-center">
            <button 
              onClick={() => refetch()} 
              className="px-6 py-3 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition-colors duration-200"
            >
              Try Again
            </button>
            <button 
              onClick={() => navigate('/')} 
              className="px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-colors duration-200"
            >
              Go Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100">
      {/* Header Section */}
      <section className={`relative bg-linear-to-r ${currentCategory?.color || 'from-green-500 to-emerald-600'} text-white py-16 lg:py-20 overflow-hidden`}>
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute top-0 left-0 w-32 h-32 bg-white/10 rounded-full -translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 right-0 w-48 h-48 bg-white/10 rounded-full translate-x-1/3 translate-y-1/3"></div>
        
        <div className="relative container mx-auto px-4 text-center">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl lg:text-6xl font-black mb-6">
              {currentCategory?.icon} {currentCategory?.label || 'All Products'}
            </h1>
            <p className="text-xl lg:text-2xl opacity-90 mb-8 leading-relaxed">
              Discover amazing pre-loved items at incredible prices. Quality products, sustainable shopping.
            </p>
            
            {/* Quick Stats */}
            <div className="flex flex-wrap justify-center gap-6 text-sm lg:text-base">
              <div className="bg-white/20 backdrop-blur-sm rounded-2xl px-4 py-2">
                <span className="font-semibold">{totalProducts}+</span> Products
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-2xl px-4 py-2">
                <span className="font-semibold">100%</span> Verified Sellers
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-2xl px-4 py-2">
                <span className="font-semibold">⭐ 4.8</span> Average Rating
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Desktop Sidebar Filters */}
          <aside className="lg:w-80 shrink-0 hidden lg:block">
            <div className="sticky top-24 space-y-6">
              
              {/* Filters Card */}
              <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-gray-900">Filters</h3>
                    <button 
                      onClick={clearFilters}
                      className="text-green-600 hover:text-green-700 font-medium text-sm transition-colors duration-200"
                    >
                      Clear All
                    </button>
                  </div>

                  {/* Search */}
                  <div className="space-y-2">
                    <label className="font-semibold text-gray-700">Search Products</label>
                    <form onSubmit={handleSearchSubmit} className="relative">
                      <input
                        type="text"
                        placeholder="What are you looking for?"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                        value={filters.search}
                        onChange={e => handleFilterChange('search', e.target.value)}
                      />
                      <button 
                        type="submit" 
                        className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-green-600 text-white p-2 rounded-lg hover:bg-green-700 transition-colors duration-200"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                      </button>
                    </form>
                  </div>

                  {/* Category Filter */}
                  <div className="space-y-2">
                    <label className="font-semibold text-gray-700">Category</label>
                    <select 
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                      value={filters.category}
                      onChange={e => handleFilterChange('category', e.target.value)}
                    >
                      {categories.map(c => (
                        <option key={c.value} value={c.value}>
                          {c.icon} {c.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Condition Filter */}
                  <div className="space-y-2">
                    <label className="font-semibold text-gray-700">Condition</label>
                    <select 
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                      value={filters.condition}
                      onChange={e => handleFilterChange('condition', e.target.value)}
                    >
                      {conditions.map(cond => (
                        <option key={cond.value} value={cond.value}>
                          {cond.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Price Range */}
                  <div className="space-y-2">
                    <label className="font-semibold text-gray-700">Price Range (৳)</label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        placeholder="Min"
                        className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                        value={filters.minPrice}
                        onChange={e => handleFilterChange('minPrice', e.target.value)}
                      />
                      <input
                        type="number"
                        placeholder="Max"
                        className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                        value={filters.maxPrice}
                        onChange={e => handleFilterChange('maxPrice', e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Sort By */}
                  <div className="space-y-2">
                    <label className="font-semibold text-gray-700">Sort By</label>
                    <select 
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                      value={filters.sortBy}
                      onChange={e => handleFilterChange('sortBy', e.target.value)}
                    >
                      {sortOptions.map(opt => (
                        <option key={opt.value} value={opt.value}>
                          {opt.icon} {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Quick Categories */}
              <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Quick Categories</h3>
                <div className="space-y-3">
                  {categories.slice(1).map(cat => (
                    <Link
                      key={cat.value}
                      to={`/products/category/${cat.value}`}
                      className={`flex items-center gap-4 p-4 rounded-xl transition-all duration-300 group ${
                        filters.category === cat.value 
                          ? `bg-linear-to-r ${cat.color} text-white shadow-lg` 
                          : 'bg-gray-50 hover:bg-white hover:shadow-md'
                      }`}
                    >
                      <span className="text-2xl group-hover:scale-110 transition-transform">
                        {cat.icon}
                      </span>
                      <span className="font-semibold flex-1">{cat.label}</span>
                      <svg className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                      </svg>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 min-w-0">
            
            {/* Mobile Filter Bar */}
            <div className="lg:hidden mb-6">
              <div className="flex items-center justify-between bg-white rounded-2xl p-4 shadow-lg border border-gray-200">
                <button 
                  onClick={() => setIsFilterOpen(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 transition-colors duration-200"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                  </svg>
                  Filters
                </button>
                
                <div className="text-sm text-gray-600">
                  {totalProducts} products
                </div>
                
                <select 
                  className="px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  value={filters.sortBy}
                  onChange={e => handleFilterChange('sortBy', e.target.value)}
                >
                  {sortOptions.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Results Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
              <div>
                <h2 className="text-2xl lg:text-3xl font-bold text-gray-900">
                  {totalProducts} Product{totalProducts !== 1 ? 's' : ''} Found
                </h2>
                {filters.search && (
                  <p className="text-gray-600 mt-1">
                    Search results for: "<span className="font-semibold">{filters.search}</span>"
                  </p>
                )}
              </div>
              
              {/* Active Filters */}
              <div className="flex flex-wrap gap-2">
                {filters.search && (
                  <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                    Search: {filters.search}
                  </span>
                )}
                {filters.category !== 'all' && (
                  <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium">
                    {categories.find(c => c.value === filters.category)?.label}
                  </span>
                )}
                {filters.condition !== 'all' && (
                  <span className="px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-sm font-medium capitalize">
                    {filters.condition}
                  </span>
                )}
              </div>
            </div>

            {/* Products Grid */}
            {isLoading || isFetching ? (
              <div className="flex justify-center items-center py-20">
                <LoadingSpinner size="lg" text="Loading products..." />
              </div>
            ) : productsData?.products?.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
                  {productsData.products.map((product, index) => (
                    <div 
                      key={product._id}
                      className="animate-fade-in"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <ProductCard product={product} />
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-center items-center space-x-2 mb-8">
                    <button
                      className="px-4 py-2 border border-gray-300 rounded-xl hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 font-medium"
                      onClick={() => setCurrentPage(1)}
                      disabled={currentPage === 1}
                    >
                      « First
                    </button>
                    
                    <button
                      className="px-4 py-2 border border-gray-300 rounded-xl hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 font-medium"
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                    >
                      ‹ Prev
                    </button>

                    {getPaginationRange().map((page, index) => (
                      page === '...' ? (
                        <span key={`dots-${index}`} className="px-4 py-2 text-gray-500">...</span>
                      ) : (
                        <button
                          key={page}
                          className={`px-4 py-2 rounded-xl font-medium transition-colors duration-200 ${
                            currentPage === page 
                              ? 'bg-green-600 text-white shadow-lg' 
                              : 'border border-gray-300 hover:bg-gray-50'
                          }`}
                          onClick={() => setCurrentPage(page)}
                        >
                          {page}
                        </button>
                      )
                    ))}

                    <button
                      className="px-4 py-2 border border-gray-300 rounded-xl hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 font-medium"
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                      disabled={currentPage === totalPages}
                    >
                      Next ›
                    </button>
                    
                    <button
                      className="px-4 py-2 border border-gray-300 rounded-xl hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 font-medium"
                      onClick={() => setCurrentPage(totalPages)}
                      disabled={currentPage === totalPages}
                    >
                      Last »
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-20">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">No Products Found</h3>
                <p className="text-gray-600 mb-8 max-w-md mx-auto">
                  {filters.search || filters.category !== 'all' 
                    ? "We couldn't find any products matching your criteria. Try adjusting your filters."
                    : "No products are available at the moment. Please check back later for amazing deals!"
                  }
                </p>
                {(filters.search || filters.category !== 'all') && (
                  <button 
                    onClick={clearFilters}
                    className="px-8 py-3 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition-colors duration-200"
                  >
                    Clear All Filters
                  </button>
                )}
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {isFilterOpen && (
        <div className="lg:hidden">
          <div className="fixed inset-0 bg-black bg-opacity-50 z-40" onClick={() => setIsFilterOpen(false)}></div>
          <div className="fixed top-0 left-0 h-full w-80 bg-white shadow-2xl z-50 animate-slide-in overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold">Filters</h3>
                <button 
                  onClick={() => setIsFilterOpen(false)}
                  className="p-2 hover:bg-gray-100 rounded-xl transition-colors duration-200"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              {/* Mobile Filter Content - Same as desktop but adapted */}
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="font-semibold text-gray-700">Search Products</label>
                  <form onSubmit={handleSearchSubmit} className="relative">
                    <input
                      type="text"
                      placeholder="What are you looking for?"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      value={filters.search}
                      onChange={e => handleFilterChange('search', e.target.value)}
                    />
                    <button 
                      type="submit" 
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-green-600 text-white p-2 rounded-lg"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </button>
                  </form>
                </div>

                {/* Add other filter sections as needed */}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Custom Animations */}
      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes slide-in {
          from {
            transform: translateX(-100%);
          }
          to {
            transform: translateX(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.6s ease-out forwards;
        }
        .animate-slide-in {
          animation: slide-in 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
}