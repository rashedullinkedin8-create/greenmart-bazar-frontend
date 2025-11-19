import React from 'react';
import { Link } from 'react-router-dom';
import { FaFacebookF, FaTwitter, FaInstagram, FaLinkedinIn } from 'react-icons/fa';

export default function Footer() {
  return (
    <footer className="bg-linear-to-r from-green-600 to-emerald-500 text-white pt-12 pb-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">

          {/* About */}
          <div>
            <Link to="/" className="text-2xl font-bold text-white flex items-center gap-2">
              🌿 GreenMarket-BD
            </Link>
            <p className="mt-2 text-gray-200">
              Bangladesh's trusted marketplace for buying and selling pre-loved items. Sustainable shopping made easy.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xl font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link to="/" className="hover:text-gray-200 transition">Home</Link></li>
              <li><Link to="/products" className="hover:text-gray-200 transition">Products</Link></li>
              <li><Link to="/blog" className="hover:text-gray-200 transition">Blog</Link></li>
              <li><Link to="/dashboard" className="hover:text-gray-200 transition">Dashboard</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-xl font-semibold mb-4">Legal</h3>
            <ul className="space-y-2">
              <li><Link to="/terms" className="hover:text-gray-200 transition">Terms of Use</Link></li>
              <li><Link to="/privacy" className="hover:text-gray-200 transition">Privacy Policy</Link></li>
              <li><Link to="/contact" className="hover:text-gray-200 transition">Contact Us</Link></li>
            </ul>
          </div>

          {/* Newsletter & Socials */}
          <div>
            <h3 className="text-xl font-semibold mb-4">Stay Connected</h3>
            <p className="text-gray-200 mb-3">Subscribe for latest updates & offers.</p>
            <div className="flex gap-2 mb-4">
              <input 
                type="email" 
                placeholder="Your email" 
                className="input input-sm w-full rounded-md text-black" 
              />
              <button className="btn btn-sm btn-primary">Subscribe</button>
            </div>
            <div className="flex gap-3 mt-2 text-white">
              <a href="#" className="hover:text-gray-200 transition"><FaFacebookF /></a>
              <a href="#" className="hover:text-gray-200 transition"><FaTwitter /></a>
              <a href="#" className="hover:text-gray-200 transition"><FaInstagram /></a>
              <a href="#" className="hover:text-gray-200 transition"><FaLinkedinIn /></a>
            </div>
          </div>

        </div>

        {/* Bottom */}
        <div className="mt-8 text-center text-gray-200 border-t border-white/20 pt-4">
          <p>© {new Date().getFullYear()} GreenMarket-BD — All Rights Reserved</p>
        </div>
      </div>
    </footer>
  );
}
