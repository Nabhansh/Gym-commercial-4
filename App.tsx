import React, { useState, useEffect, useRef } from 'react';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import CartModal from './components/CartModal';
import OrderHistoryModal from './components/OrderHistoryModal';
import ProductReviews from './components/ProductReviews';
import ChatBot from './components/ChatBot';
import { PRODUCTS, ADMIN_EMAIL } from './constants';
import { EXTENDED_PRODUCTS } from './data';
import { User, CartItem, Product } from './types';
import { supabase, isSupabaseConfigured } from './services/supabase';
import { ShoppingCart, Star, Zap, ChevronRight, TrendingUp, ShieldCheck, MessageSquare, Heart } from 'lucide-react';

// Merge both product lists, avoiding duplicates by id
const ALL_PRODUCTS: Product[] = [
  ...PRODUCTS,
  ...EXTENDED_PRODUCTS.filter(ep => !PRODUCTS.find(p => p.id === ep.id))
];

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [showLogin, setShowLogin] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [showOrders, setShowOrders] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [reviewProduct, setReviewProduct] = useState<Product | null>(null);
  const [animatingIds, setAnimatingIds] = useState<number[]>([]);
  const productsRef = useRef<HTMLElement>(null);
  
  // Loading state for products to simulate fetch
  const [productsLoading, setProductsLoading] = useState(true);

  const scrollToProducts = () => {
    productsRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    // Only attempt to connect if configured
    if (!isSupabaseConfigured()) {
      return; 
    }

    // 1. Check for initial session safely
    supabase.auth.getSession().then(({ data, error }) => {
      if (!error && data?.session?.user) {
        mapSupabaseUserToAppUser(data.session.user);
      }
    }).catch(err => {
      console.warn("Failed to fetch initial session:", err);
    });

    // 2. Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        mapSupabaseUserToAppUser(session.user);
        setShowLogin(false); // Close modal on successful auth event
      } else {
        setUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Simulate loading on category change
  useEffect(() => {
    setProductsLoading(true);
    const timer = setTimeout(() => {
      setProductsLoading(false);
    }, 600);
    return () => clearTimeout(timer);
  }, [activeCategory]);

  const mapSupabaseUserToAppUser = (supabaseUser: any) => {
    const email = supabaseUser.email || '';
    const role = email.toLowerCase() === ADMIN_EMAIL.toLowerCase() ? 'admin' : 'customer';
    const displayName = supabaseUser.user_metadata?.full_name || email.split('@')[0];

    setUser({
      email,
      name: displayName,
      role,
      isLoggedIn: true
    });
  };

  const handleLogin = (loggedInUser: User) => {
    // Called by AuthModal upon successful login
    setUser(loggedInUser);
  };

  const handleLogout = async () => {
    if (isSupabaseConfigured()) {
      try {
        await supabase.auth.signOut();
      } catch (e) {
        console.warn("Logout failed:", e);
      }
    }
    setUser(null);
    setWishlist([]);
  };

  // Keep Local Storage for Wishlist only (not User, which is handled by Supabase)
  useEffect(() => {
    try {
      const savedWishlist = localStorage.getItem('gym_wishlist');
      if (savedWishlist) {
        setWishlist(JSON.parse(savedWishlist));
      }
    } catch (e) {
      console.error("Failed to parse data from local storage", e);
    }
  }, []);

  const toggleWishlist = (productId: number) => {
    setWishlist(prev => {
      const newWishlist = prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId];
      localStorage.setItem('gym_wishlist', JSON.stringify(newWishlist));
      return newWishlist;
    });
  };

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(p => p.id === product.id);
      if (existing) {
        return prev.map(p => p.id === product.id ? { ...p, quantity: p.quantity + 1 } : p);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    // Removed setShowCart(true) to allow user to see the button animation and continue shopping
    
    // Trigger animation
    setAnimatingIds(prev => [...prev, product.id]);
    setTimeout(() => {
      setAnimatingIds(prev => prev.filter(id => id !== product.id));
    }, 300);
  };

  const updateCartQuantity = (id: number, qty: number) => {
    if (qty < 1) {
      removeFromCart(id);
      return;
    }
    setCart(prev => prev.map(item => item.id === id ? { ...item, quantity: qty } : item));
  };

  const removeFromCart = (id: number) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const clearCart = () => {
    setCart([]);
  };

  // Filter products based on Category and Search Term
  const filteredProducts = ALL_PRODUCTS.filter(product => {
    const matchesCategory = activeCategory === "All" || product.category === activeCategory;
    const matchesSearch = searchTerm === "" || 
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      product.category.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesCategory && matchesSearch;
  });

  const categories = ["All", ...Array.from(new Set(ALL_PRODUCTS.map(p => p.category)))];

  return (
    <div className="min-h-screen bg-black text-slate-100 font-sans selection:bg-red-500/30">
      <Navbar 
        user={user} 
        cartCount={cart.reduce((a, b) => a + b.quantity, 0)} 
        onLoginClick={() => setShowLogin(true)}
        onLogoutClick={handleLogout}
        onCartClick={() => setShowCart(true)}
        onSearch={setSearchTerm}
        onOrdersClick={() => setShowOrders(true)}
        onShopClick={scrollToProducts}
      />

      {showLogin && (
        <AuthModal 
          onClose={() => setShowLogin(false)} 
          onLogin={handleLogin} 
        />
      )}

      <CartModal 
        isOpen={showCart} 
        onClose={() => setShowCart(false)} 
        cart={cart}
        updateQuantity={updateCartQuantity}
        removeItem={removeFromCart}
        clearCart={clearCart}
      />

      <OrderHistoryModal 
        isOpen={showOrders}
        onClose={() => setShowOrders(false)}
      />

      {reviewProduct && (
        <ProductReviews
          productId={reviewProduct.id}
          productName={reviewProduct.name}
          user={user}
          onClose={() => setReviewProduct(null)}
        />
      )}
      
      <ChatBot />

      {/* Hero Section - Only show if no search term active to allow focus on results */}
      {!searchTerm && (
        <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden pt-20">
          <div className="absolute inset-0 bg-gradient-to-br from-black via-zinc-900 to-black z-0"></div>
          <div className="absolute inset-0 opacity-20 z-0" style={{ backgroundImage: "url('https://images.pexels.com/photos/3076511/pexels-photo-3076511.jpeg?auto=compress&cs=tinysrgb&h=1080&w=1920')", backgroundSize: 'cover', backgroundPosition: 'center', filter: 'grayscale(100%)' }}></div>
          
          <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
            <div className="inline-flex items-center space-x-2 px-4 py-2 bg-red-500/10 border border-red-500/20 rounded-full mb-8 backdrop-blur-md">
              <Zap className="w-4 h-4 text-red-500 fill-current" />
              <span className="text-red-500 text-xs font-bold tracking-widest uppercase">Transform Your Body</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl lg:text-9xl font-black text-white mb-8 leading-tight tracking-tight">
              UNLEASH <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 via-red-500 to-orange-500">YOUR POWER</span>
            </h1>
            
            <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-12 font-light leading-relaxed">
              Premium gym equipment and supplements to fuel your fitness journey. 
              <span className="text-white font-medium"> No excuses, just results.</span>
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <button onClick={scrollToProducts} className="px-10 py-5 bg-red-600 hover:bg-red-700 text-white font-bold text-lg rounded-full transition-all transform hover:scale-105 shadow-xl shadow-red-900/30 flex items-center gap-2 group">
                Shop Now <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button onClick={scrollToProducts} className="px-10 py-5 bg-zinc-900/80 hover:bg-zinc-800 text-white font-bold text-lg rounded-full transition-all border border-zinc-800 backdrop-blur-md">
                View Catalog
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Features Grid - Hide on search */}
      {!searchTerm && (
        <section className="py-20 bg-zinc-950 border-y border-zinc-900">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { icon: ShieldCheck, title: "Premium Quality", desc: "Certified authentic equipment built to last." },
                { icon: TrendingUp, title: "Expert Results", desc: "Gear designed to maximize your performance." },
                { icon: Zap, title: "Fast Shipping", desc: "Get your gear within 24-48 hours." },
              ].map((f, i) => (
                <div key={i} className="bg-black border border-zinc-900 p-8 rounded-2xl hover:border-red-900/30 transition-colors group">
                  <f.icon className="w-12 h-12 text-zinc-700 group-hover:text-red-600 transition-colors mb-4" />
                  <h3 className="text-xl font-bold text-white mb-2">{f.title}</h3>
                  <p className="text-gray-500">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Products Section */}
      <section ref={productsRef} className={`py-24 bg-black relative ${searchTerm ? 'pt-32 min-h-screen' : ''}`}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black text-white mb-6 uppercase italic">
              {searchTerm ? `Results for "${searchTerm}"` : 'Featured Gear'}
            </h2>
            
            {/* Category Filter */}
            <div className="flex flex-wrap justify-center gap-4">
              {categories.map(cat => (
                <button 
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-6 py-2 rounded-full text-sm font-bold uppercase tracking-wide transition-all ${
                    activeCategory === cat 
                      ? 'bg-red-600 text-white shadow-lg shadow-red-900/20' 
                      : 'bg-zinc-900 text-gray-400 hover:bg-zinc-800 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {productsLoading ? (
            // Skeleton Loading State
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-zinc-900/30 border border-zinc-800 rounded-2xl overflow-hidden animate-pulse">
                  <div className="h-64 bg-zinc-800/50" />
                  <div className="p-6 space-y-4">
                    <div className="h-3 w-20 bg-zinc-800/50 rounded" />
                    <div className="h-6 w-3/4 bg-zinc-800/50 rounded" />
                    <div className="flex justify-between items-end mt-4">
                       <div className="h-8 w-24 bg-zinc-800/50 rounded" />
                       <div className="h-10 w-10 rounded-full bg-zinc-800/50" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-20 animate-fade-in">
              <p className="text-gray-500 text-lg">No products found matching your criteria.</p>
              <button 
                onClick={() => { setSearchTerm(''); setActiveCategory('All'); }}
                className="mt-4 text-red-500 hover:text-red-400 font-bold"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 animate-fade-in">
              {filteredProducts.map((product) => {
                const isWishlisted = wishlist.includes(product.id);
                return (
                  <div key={product.id} className="group bg-zinc-900/30 border border-zinc-800 rounded-2xl overflow-hidden hover:border-red-900/50 transition-all hover:-translate-y-1">
                    <div className="relative h-64 overflow-hidden bg-zinc-800">
                      <img 
                        src={product.imageUrl} 
                        alt={product.name} 
                        className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700" 
                      />
                      
                      {/* Wishlist Button */}
                      <button 
                        onClick={() => toggleWishlist(product.id)}
                        className={`absolute top-4 left-4 p-2 rounded-full transition-all z-10 ${
                          isWishlisted
                            ? 'bg-red-600 text-white shadow-lg shadow-red-900/40 transform scale-105'
                            : 'bg-black/40 text-white hover:bg-black/60 backdrop-blur-md'
                        }`}
                        title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
                      >
                        <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
                      </button>

                      {product.featured && (
                        <div className="absolute top-4 right-4 bg-yellow-500 text-black text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                          <Star className="w-3 h-3 fill-current" /> HOT
                        </div>
                      )}
                      <div className="absolute bottom-4 right-4 flex gap-2 translate-y-20 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                        <button 
                          onClick={() => setReviewProduct(product)}
                          className="bg-white text-black p-3 rounded-full shadow-xl hover:bg-zinc-200 transition-colors"
                          title="View Reviews"
                        >
                          <MessageSquare className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => addToCart(product)}
                          className={`p-3 rounded-full shadow-xl transition-all duration-200 ${
                            animatingIds.includes(product.id) 
                              ? 'bg-red-600 text-white scale-125' 
                              : 'bg-white text-black hover:bg-red-600 hover:text-white'
                          }`}
                          title="Add to Cart"
                        >
                          <ShoppingCart className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                    <div className="p-6">
                      <p className="text-xs font-bold text-red-500 uppercase tracking-widest mb-2">{product.category}</p>
                      <h3 className="text-lg font-bold text-white mb-2 leading-tight group-hover:text-red-500 transition-colors">{product.name}</h3>
                      <div className="flex items-end gap-3 mt-4">
                        <span className="text-2xl font-bold text-white">₹{product.price}</span>
                        {product.originalPrice && (
                          <span className="text-sm text-gray-600 line-through mb-1">₹{product.originalPrice}</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-zinc-950 border-t border-zinc-900 py-12">
        <div className="max-w-7xl mx-auto px-6 text-center text-gray-600">
          <p className="mb-4 text-sm">© 2024 Dynamic Gym Store. All rights reserved.</p>
          <p className="text-xs uppercase tracking-widest opacity-50">Built for champions</p>
        </div>
      </footer>
    </div>
  );
};

export default App;