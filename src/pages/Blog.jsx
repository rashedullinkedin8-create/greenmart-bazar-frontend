import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export default function Blog() {
  const [openFaq, setOpenFaq] = useState(null);
  const [email, setEmail] = useState('');

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    // Handle newsletter subscription
    console.log('Newsletter subscription:', email);
    setEmail('');
    // You can add toast notification here
  };

  const faqs = [
    {
      question: "How does the seller verification process work on GreenMarket-BD?",
      answer: `The seller verification process on GreenMarket-BD ensures a safe and trustworthy marketplace for all users. Here's how it works:

1. **Registration**: When you register as a seller, your account is marked as 'Pending Verification'
2. **Document Submission**: We may require valid identification documents (NID, passport, or driver's license)
3. **Background Check**: Our admin team reviews your profile and documents
4. **Verification**: Once approved, you'll receive a blue verification badge
5. **Benefits**: Verified sellers can list products, receive more buyer trust, and access advanced features

The process typically takes 24-48 hours. You'll be notified via email once your verification is complete. During this period, you can still set up your profile but cannot list products for sale.`,
      category: "seller",
      readTime: "3 min read"
    },
    {
      question: "What safety measures should I take when meeting buyers/sellers in person?",
      answer: `Your safety is our top priority. Follow these guidelines for safe transactions:

**Meeting Location:**
• Always choose public places like shopping malls, coffee shops, or bank premises
• Avoid remote or isolated locations
• Consider meeting during daylight hours

**Payment Safety:**
• Use our secure payment system when possible
• For cash transactions, count money carefully in a secure location
• Avoid advance payments without receiving the product

**Product Inspection:**
• Thoroughly inspect the product before payment
• Test electronics and check for any damages
• Verify authenticity of branded items

**Additional Tips:**
• Bring a friend or family member with you
• Inform someone about your meeting details
• Trust your instincts - if something feels wrong, cancel the meeting
• Use our in-app messaging system for communication

Remember: GreenMarket-BD will never ask for your password or banking details outside our secure payment system.`,
      category: "safety",
      readTime: "4 min read"
    },
    {
      question: "How does the payment and booking system work?",
      answer: `Our booking and payment system is designed to be secure and user-friendly:

**Booking Process:**
1. **Find a Product**: Browse listings and click 'Book Now' on your chosen item
2. **Submit Request**: Fill in your contact details and preferred meeting location
3. **Seller Confirmation**: The seller receives your booking request
4. **Meeting Arrangement**: Coordinate meeting details through our messaging system

**Payment Options:**
1. **Stripe Secure Payment** (Recommended):
   - Pay securely through our integrated Stripe system
   - Your payment is held securely until you confirm receipt
   - Protection against fraud and disputes

2. **Cash on Meeting**:
   - Pay in person when you receive the product
   - Count cash carefully in a safe location
   - Get a receipt for your transaction

**Order Status Tracking:**
- Pending: Booking request sent
- Confirmed: Seller accepted your booking
- Paid: Payment completed
- Completed: Transaction successfully finished

All payments through our system are encrypted and secure. We never store your full payment details.`,
      category: "payment",
      readTime: "5 min read"
    },
    {
      question: "What should I do if I encounter a problem with a transaction?",
      answer: `If you face any issues with a transaction, here's our step-by-step resolution process:

**Immediate Actions:**
1. **Contact the Other Party**: First, try to resolve the issue directly through our messaging system
2. **Document Everything**: Keep records of conversations, photos, and transaction details

**Common Issues & Solutions:**

**Product Not as Described:**
- Take clear photos showing the discrepancy
- Contact the seller within 24 hours of receipt
- Use our dispute resolution system if unable to resolve

**Payment Issues:**
- For Stripe payments: Contact our support team with transaction ID
- For cash transactions: Report immediately if you suspect fraud

**No Show or Cancellation:**
- Seller doesn't show up: Report through the app
- Buyer cancels: Follow our cancellation policy

**Report to GreenMarket-BD:**
1. Go to 'Help & Support' in your dashboard
2. Select 'Report an Issue'
3. Provide all relevant details and evidence
4. Our support team will respond within 24 hours

**Our Protection Policies:**
- Money-back guarantee for fraudulent listings
- Account suspension for repeated violations
- Mediation service for dispute resolution

**Contact Support:**
Email: support@greenmarket-bd.com
Phone: +880 96X XXXX XXX (9 AM - 6 PM, Saturday - Thursday)

Remember: Never share personal banking information or make payments outside our official system.`,
      category: "support",
      readTime: "6 min read"
    }
  ];

  const popularArticles = [
    {
      title: "How to Take Great Product Photos",
      description: "Learn professional tips for capturing images that sell",
      readTime: "5 min read",
      icon: "📸",
      category: "selling",
      date: "Nov 15, 2024"
    },
    {
      title: "Pricing Strategies for Second-hand Items",
      description: "Maximize your profits with smart pricing techniques",
      readTime: "7 min read",
      icon: "💰",
      category: "selling",
      date: "Nov 12, 2024"
    },
    {
      title: "Safe Meeting Spots in Dhaka",
      description: "Recommended public places for product exchanges",
      readTime: "4 min read",
      icon: "📍",
      category: "safety",
      date: "Nov 10, 2024"
    },
    {
      title: "Building Trust as a New Seller",
      description: "Establish credibility and get more sales",
      readTime: "6 min read",
      icon: "⭐",
      category: "selling",
      date: "Nov 8, 2024"
    }
  ];

  const stats = [
    { number: "10,000+", label: "Happy Customers", icon: "😊" },
    { number: "2,500+", label: "Active Listings", icon: "🛍️" },
    { number: "500+", label: "Verified Sellers", icon: "✅" },
    { number: "98%", label: "Success Rate", icon: "⭐" }
  ];

  const supportChannels = [
    {
      icon: "📞",
      title: "Phone Support",
      contact: "+880 96X XXXX XXX",
      hours: "9 AM - 6 PM, Sat - Thu",
      color: "from-blue-500 to-cyan-500"
    },
    {
      icon: "✉️",
      title: "Email Support",
      contact: "support@greenmarket-bd.com",
      hours: "24/7 Response",
      color: "from-green-500 to-emerald-500"
    },
    {
      icon: "💬",
      title: "Live Chat",
      contact: "In-app messaging",
      hours: "Real-time support",
      color: "from-purple-500 to-pink-500"
    }
  ];

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100">
      {/* Hero Section */}
      <section className="relative bg-linear-to-r from-green-600 via-emerald-500 to-teal-600 text-white py-20 lg:py-24 overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute top-10 left-10 w-20 h-20 bg-white/10 rounded-full animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-16 h-16 bg-white/10 rounded-full animate-pulse delay-1000"></div>
        
        <div className="relative container mx-auto px-4 text-center">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl lg:text-6xl font-black mb-6 animate-fade-in">
              GreenMarket-BD <span className="text-yellow-300">Blog</span>
            </h1>
            <p className="text-xl lg:text-2xl opacity-90 mb-8 leading-relaxed">
              Your ultimate guide to buying and selling pre-loved items in Bangladesh. 
              Learn tips, safety measures, and best practices for successful transactions.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                to="/products" 
                className="btn btn-lg bg-white text-green-600 border-white hover:bg-gray-100 hover:scale-105 transition-all duration-300 font-semibold px-8"
              >
                🛍️ Start Shopping
              </Link>
              <Link 
                to="/register" 
                className="btn btn-lg btn-outline border-white text-white hover:bg-white hover:text-green-600 transition-all duration-300 font-semibold px-8"
              >
                🚀 Start Selling
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div 
                key={index}
                className="text-center p-6 rounded-2xl bg-linear-to-br from-green-50 to-emerald-50 border border-green-100 hover:shadow-lg transition-all duration-300"
              >
                <div className="text-4xl mb-3">{stat.icon}</div>
                <div className="text-3xl lg:text-4xl font-black text-green-600 mb-2">
                  {stat.number}
                </div>
                <div className="text-gray-600 font-semibold">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-16">
        <div className="flex flex-col lg:flex-row gap-12">
          
          {/* Main Content */}
          <main className="flex-1">
            
            {/* FAQ Section */}
            <section className="mb-20">
              <div className="text-center mb-16">
                <h2 className="text-4xl lg:text-5xl font-black text-gray-900 mb-4">
                  Frequently Asked <span className="text-green-600">Questions</span>
                </h2>
                <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
                  Find answers to common questions about buying, selling, and staying safe on GreenMarket-BD.
                </p>
              </div>

              <div className="space-y-6">
                {faqs.map((faq, index) => (
                  <div 
                    key={index}
                    className="bg-white rounded-2xl shadow-lg border border-gray-200/50 hover:shadow-xl transition-all duration-300 overflow-hidden"
                  >
                    <button
                      onClick={() => toggleFaq(index)}
                      className="flex justify-between items-center w-full text-left p-6 lg:p-8 hover:bg-gray-50 transition-colors duration-200"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="px-3 py-1 bg-green-100 text-green-700 text-sm font-medium rounded-full capitalize">
                            {faq.category}
                          </span>
                          <span className="text-sm text-gray-500">{faq.readTime}</span>
                        </div>
                        <h3 className="text-xl lg:text-2xl font-bold text-gray-900 pr-8">
                          {faq.question}
                        </h3>
                      </div>
                      <span className="text-2xl text-green-600 shrink-0 transform transition-transform duration-300">
                        {openFaq === index ? '−' : '+'}
                      </span>
                    </button>
                    
                    {openFaq === index && (
                      <div className="px-6 lg:px-8 pb-6 lg:pb-8 border-t border-gray-200">
                        <div className="pt-6 prose prose-lg max-w-none">
                          {faq.answer.split('\n\n').map((paragraph, pIndex) => (
                            <div key={pIndex} className="mb-6">
                              {paragraph.split('\n').map((line, lIndex) => (
                                <p key={lIndex} className="text-gray-700 leading-relaxed mb-3">
                                  {line.startsWith('**') && line.endsWith('**') ? (
                                    <strong className="text-gray-900">{line.slice(2, -2)}</strong>
                                  ) : line.startsWith('•') ? (
                                    <span className="flex items-start gap-2">
                                      <span className="text-green-500 mt-1.5">•</span>
                                      <span>{line.slice(1)}</span>
                                    </span>
                                  ) : (
                                    line
                                  )}
                                </p>
                              ))}
                            </div>
                          ))}
                        </div>
                        
                        {/* Additional Resources */}
                        {index === 1 && (
                          <div className="mt-6 p-6 bg-yellow-50 border border-yellow-200 rounded-2xl">
                            <h4 className="font-bold text-yellow-800 mb-3 flex items-center gap-2">
                              <span>⚠️</span> Emergency Contacts
                            </h4>
                            <ul className="text-yellow-700 space-y-2">
                              <li className="flex items-center gap-2">
                                <span className="font-semibold">Police:</span> 999
                              </li>
                              <li className="flex items-center gap-2">
                                <span className="font-semibold">GreenMarket Support:</span> +880 96X XXXX XXX
                              </li>
                              <li className="flex items-center gap-2">
                                <span className="font-semibold">Report Scam:</span> report@greenmarket-bd.com
                              </li>
                            </ul>
                          </div>
                        )}
                        
                        {index === 3 && (
                          <div className="mt-6 flex flex-wrap gap-4">
                            <button className="btn btn-primary px-6">
                              Contact Support
                            </button>
                            <button className="btn btn-outline px-6">
                              Report Issue
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Tips Section */}
            <section className="mb-20">
              <h2 className="text-4xl lg:text-5xl font-black text-gray-900 mb-12">
                Pro Tips for <span className="text-green-600">Success</span>
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-linear-to-br from-blue-50 to-cyan-50 rounded-2xl p-8 border border-blue-200">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                      <span className="text-2xl">📝</span>
                    </div>
                    <h3 className="text-2xl font-black text-gray-900">For Sellers</h3>
                  </div>
                  <ul className="space-y-4">
                    {[
                      "Write detailed, honest descriptions with clear specifications",
                      "Take high-quality photos from multiple angles in good lighting",
                      "Research similar items for competitive and fair pricing",
                      "Respond quickly to buyer inquiries to build trust",
                      "Package items securely for safe delivery"
                    ].map((tip, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <span className="text-blue-500 mt-1">•</span>
                        <span className="text-gray-700 leading-relaxed">{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-linear-to-br from-green-50 to-emerald-50 rounded-2xl p-8 border border-green-200">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                      <span className="text-2xl">🛒</span>
                    </div>
                    <h3 className="text-2xl font-black text-gray-900">For Buyers</h3>
                  </div>
                  <ul className="space-y-4">
                    {[
                      "Always inspect items thoroughly before making payment",
                      "Check seller ratings, reviews, and verification status",
                      "Ask detailed questions about item condition and history",
                      "Negotiate politely and make reasonable offers",
                      "Meet in safe, public locations for transactions"
                    ].map((tip, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <span className="text-green-500 mt-1">•</span>
                        <span className="text-gray-700 leading-relaxed">{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          </main>

          {/* Sidebar */}
          <aside className="lg:w-96 shrink-0">
            <div className="sticky top-24 space-y-8">
              
              {/* Popular Articles */}
              <div className="bg-white rounded-2xl shadow-lg border border-gray-200/50 p-6">
                <h3 className="text-2xl font-black text-gray-900 mb-6">Popular Articles</h3>
                <div className="space-y-4">
                  {popularArticles.map((article, index) => (
                    <Link
                      key={index}
                      to="#"
                      className="flex items-start gap-4 p-4 rounded-xl hover:bg-gray-50 transition-all duration-300 group"
                    >
                      <span className="text-3xl group-hover:scale-110 transition-transform duration-300">
                        {article.icon}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs font-medium rounded">
                            {article.category}
                          </span>
                          <span className="text-xs text-gray-500">{article.date}</span>
                        </div>
                        <h4 className="font-bold text-gray-900 leading-tight mb-1 group-hover:text-green-600 transition-colors">
                          {article.title}
                        </h4>
                        <p className="text-sm text-gray-600 mb-2 leading-relaxed">
                          {article.description}
                        </p>
                        <span className="text-xs text-gray-500">{article.readTime}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Newsletter Signup */}
              <div className="bg-linear-to-r from-green-600 to-emerald-600 rounded-2xl p-6 text-white">
                <h3 className="text-2xl font-black mb-3">Stay Updated</h3>
                <p className="opacity-90 mb-4 leading-relaxed">
                  Get the latest tips, guides, and marketplace updates delivered to your inbox.
                </p>
                <form onSubmit={handleNewsletterSubmit} className="space-y-3">
                  <input 
                    type="email" 
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input input-bordered w-full bg-white/10 border-white/30 text-white placeholder-white/70 focus:bg-white/20"
                    required
                  />
                  <button 
                    type="submit"
                    className="btn btn-lg w-full bg-white text-green-600 border-white hover:bg-gray-100 hover:scale-105 transition-all duration-300 font-semibold"
                  >
                    Subscribe Now
                  </button>
                </form>
                <p className="text-xs opacity-70 mt-3">
                  No spam, unsubscribe at any time
                </p>
              </div>

              {/* Quick Links */}
              <div className="bg-white rounded-2xl shadow-lg border border-gray-200/50 p-6">
                <h3 className="text-2xl font-black text-gray-900 mb-4">Quick Links</h3>
                <div className="space-y-3">
                  {[
                    { name: "Terms of Service", path: "/terms" },
                    { name: "Privacy Policy", path: "/privacy" },
                    { name: "Safety Guidelines", path: "/safety" },
                    { name: "Contact Support", path: "/contact" },
                    { name: "About Us", path: "/about" },
                    { name: "Community Guidelines", path: "/community" }
                  ].map((link, index) => (
                    <Link
                      key={index}
                      to={link.path}
                      className="block p-3 rounded-xl hover:bg-gray-50 transition-all duration-300 group"
                    >
                      <span className="text-gray-700 group-hover:text-green-600 font-medium transition-colors">
                        {link.name}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* CTA Section */}
        <section className="bg-linear-to-r from-green-600 to-emerald-600 rounded-3xl text-white p-12 text-center mt-20">
          <h2 className="text-4xl lg:text-5xl font-black mb-6">
            Ready to Get Started?
          </h2>
          <p className="text-xl lg:text-2xl opacity-90 mb-8 max-w-2xl mx-auto leading-relaxed">
            Join thousands of Bangladeshis who are buying and selling sustainably on GreenMarket-BD.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              to="/register" 
              className="btn btn-lg bg-white text-green-600 border-white hover:bg-gray-100 hover:scale-105 transition-all duration-300 font-semibold px-8"
            >
              Create Account
            </Link>
            <Link 
              to="/products" 
              className="btn btn-lg btn-outline border-white text-white hover:bg-white hover:text-green-600 transition-all duration-300 font-semibold px-8"
            >
              Browse Listings
            </Link>
          </div>
        </section>

        {/* Support Section */}
        <section className="mt-20 text-center">
          <h2 className="text-4xl lg:text-5xl font-black text-gray-900 mb-4">
            Need More <span className="text-green-600">Help?</span>
          </h2>
          <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto leading-relaxed">
            Our dedicated support team is here to assist you with any questions or concerns.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {supportChannels.map((channel, index) => (
              <div 
                key={index}
                className={`bg-linear-to-br ${channel.color} rounded-2xl p-8 text-white text-center hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2`}
              >
                <div className="text-5xl mb-4">{channel.icon}</div>
                <h3 className="text-2xl font-black mb-3">{channel.title}</h3>
                <p className="text-lg font-semibold mb-2">{channel.contact}</p>
                <p className="opacity-90">{channel.hours}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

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