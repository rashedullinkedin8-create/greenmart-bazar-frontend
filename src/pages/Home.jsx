import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import API from '../utils/axiosConfig';
import ProductCard from '../components/Product/ProductCard';
import LoadingSpinner from '../components/UI/LoadingSpinner';

export default function Home() {
  const { data: featuredProducts, isLoading, error } = useQuery({
    queryKey: ['featured-products'],
    queryFn: async () => {
      const { data } = await API.get('/products?limit=8');
      return data.products;
    },
    retry: 2,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const categories = [
    { 
      id: 'electronics', 
      name: 'Electronics', 
      icon: '📱', 
      description: 'Smartphones, Laptops, Cameras & more',
      gradient: 'from-blue-500 to-cyan-500'
    },
    { 
      id: 'furniture', 
      name: 'Furniture', 
      icon: '🛋️', 
      description: 'Home & Office Furniture',
      gradient: 'from-amber-500 to-orange-500'
    },
    { 
      id: 'vehicles', 
      name: 'Vehicles', 
      icon: '🚗', 
      description: 'Cars, Bikes & Accessories',
      gradient: 'from-green-500 to-emerald-500'
    },
    { 
      id: 'property', 
      name: 'Property', 
      icon: '🏠', 
      description: 'Apartments, Lands & Commercial',
      gradient: 'from-purple-500 to-pink-500'
    },
  ];

  const stats = [
    {
      number: "2,500+",
      label: "Active Listings",
      description: "Quality pre-loved items",
      icon: "🛍️"
    },
    {
      number: "10,000+", 
      label: "Happy Customers",
      description: "Trusted by users",
      icon: "😊"
    },
    {
      number: "500+",
      label: "Verified Sellers",
      description: "Trusted partners",
      icon: "✅"
    },
    {
      number: "98%",
      label: "Success Rate", 
      description: "Satisfied customers",
      icon: "⭐"
    }
  ];

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">😞</div>
          <h2 className="text-2xl font-bold mb-2">Failed to load products</h2>
          <p className="text-gray-600 mb-4">Please check your connection and try again</p>
          <button 
            onClick={() => window.location.reload()} 
            className="btn btn-primary"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Hero Banner */}
      <section className="relative min-h-[70vh] flex items-center justify-center bg-linear-to-r from-green-600 via-emerald-500 to-teal-600 overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="absolute top-10 left-10 w-20 h-20 bg-white/10 rounded-full animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-16 h-16 bg-white/10 rounded-full animate-pulse delay-1000"></div>
        <div className="absolute top-1/3 right-1/4 w-12 h-12 bg-white/10 rounded-full animate-pulse delay-500"></div>
        
        <div className="relative text-center text-white px-4 max-w-4xl mx-auto">
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black mb-6 leading-tight animate-fade-in">
            Welcome to{' '}
            <span className="bg-linear-to-r from-yellow-300 to-green-300 bg-clip-text text-transparent">
              GreenMarket-BD
            </span>
          </h1>
          <p className="text-lg sm:text-xl md:text-2xl mb-8 max-w-3xl mx-auto leading-relaxed opacity-90">
            Bangladesh's trusted marketplace for buying and selling pre-loved items. 
            Join the sustainable shopping revolution! ♻️
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link 
              to="/products" 
              className="btn btn-primary btn-lg px-8 py-4 text-lg font-semibold transition-all duration-300 hover:scale-105 hover:shadow-2xl"
            >
              🛍️ Start Shopping
            </Link>
            <Link 
              to="/register" 
              className="btn btn-outline btn-lg px-8 py-4 text-lg font-semibold border-white text-white hover:bg-white hover:text-green-600 transition-all duration-300"
            >
              🚀 Start Selling
            </Link>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-white rounded-full flex justify-center">
            <div className="w-1 h-3 bg-white rounded-full mt-2 animate-pulse"></div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-20 bg-base-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-black text-gray-900 mb-4">
              Browse <span className="text-green-600">Categories</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Discover amazing deals across various categories. Find exactly what you're looking for!
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {categories.map((category, index) => (
              <Link
                key={category.id}
                to={`/products/category/${category.id}`}
                className="group relative overflow-hidden rounded-2xl bg-linear-to-br from-white to-gray-50 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 border border-gray-100"
              >
                <div className={`absolute top-0 left-0 w-full h-2 bg-linear-to-r ${category.gradient}`}></div>
                <div className="p-6 text-center">
                  <div className="text-6xl mb-4 transform group-hover:scale-110 transition-transform duration-300">
                    {category.icon}
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2 group-hover:text-green-600 transition-colors">
                    {category.name}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">{category.description}</p>
                  <div className="mt-4 text-green-600 font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    Explore Now →
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="py-20 bg-linear-to-b from-base-200 to-base-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-black text-gray-900 mb-4">
              Featured <span className="text-green-600">Products</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Handpicked quality items just for you. Great deals waiting to be discovered!
            </p>
          </div>

          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <LoadingSpinner size="lg" text="Loading featured products..." />
            </div>
          ) : featuredProducts?.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                {featuredProducts.map((product, index) => (
                  <div 
                    key={product._id} 
                    className="transform hover:scale-105 transition-transform duration-300"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
              
              <div className="text-center">
                <Link 
                  to="/products" 
                  className="btn btn-primary btn-lg px-12 py-4 text-lg font-semibold transition-all duration-300 hover:scale-105 hover:shadow-2xl"
                >
                  View All Products
                </Link>
              </div>
            </>
          ) : (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🛍️</div>
              <h3 className="text-2xl font-bold text-gray-700 mb-2">No Products Available</h3>
              <p className="text-gray-600 mb-6">Check back later for amazing deals!</p>
              <Link to="/products" className="btn btn-primary">
                Browse All Categories
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-linear-to-br from-green-600 to-emerald-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-black mb-4">
              Our <span className="text-yellow-300">Impact</span>
            </h2>
            <p className="text-xl opacity-90 max-w-2xl mx-auto">
              Join thousands of Bangladeshis who trust GreenMarket-BD for sustainable shopping
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div 
                key={index}
                className="text-center p-6 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 transition-all duration-300 transform hover:scale-105"
              >
                <div className="text-4xl mb-4">{stat.icon}</div>
                <div className="text-3xl lg:text-4xl font-black text-yellow-300 mb-2">
                  {stat.number}
                </div>
                <div className="text-lg font-semibold mb-1">{stat.label}</div>
                <div className="text-sm opacity-80">{stat.description}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-base-100">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="bg-linear-to-r from-green-500 to-emerald-600 rounded-3xl p-12 text-white shadow-2xl">
            <h2 className="text-3xl sm:text-4xl font-black mb-4">
              Ready to Join the Green Revolution?
            </h2>
            <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
              Start buying and selling sustainably today. Make a difference while saving money!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                to="/register" 
                className="btn btn-lg bg-white text-green-600 border-white hover:bg-gray-100 hover:scale-105 transition-all duration-300 font-semibold px-8"
              >
                Get Started Free
              </Link>
              <Link 
                to="/about" 
                className="btn btn-lg btn-outline border-white text-white hover:bg-white hover:text-green-600 transition-all duration-300 font-semibold px-8"
              >
                Learn More
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Custom Animations */}
      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 1s ease-out;
        }
      `}</style>
    </div>
  );
}