import React from 'react';
import { Dumbbell, ShoppingCart, User as UserIcon, LogOut, Search, Package } from 'lucide-react';
import { User } from '../types';

interface NavbarProps {
  user: User | null;
  cartCount: number;
  onLoginClick: () => void;
  onLogoutClick: () => void;
  onCartClick: () => void;
  onSearch: (term: string) => void;
  onOrdersClick: () => void;
  onShopClick: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ user, cartCount, onLoginClick, onLogoutClick, onCartClick, onSearch, onOrdersClick, onShopClick }) => {
  const getDisplayName = () => {
    if (!user) return '';
    if (user.name) return user.name;
    return user.email;
  };

  const navItems: { label: string; action: () => void }[] = [
    { label: 'Home', action: () => window.scrollTo({ top: 0, behavior: 'smooth' }) },
    { label: 'Products', action: onShopClick },
    { label: 'Reviews', action: onShopClick },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-black/80 backdrop-blur-md border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          {/* Logo */}
          <div className="flex items-center space-x-3 group cursor-pointer flex-shrink-0">
            <div className="relative">
              <Dumbbell className="h-10 w-10 text-red-600 transform group-hover:rotate-45 transition-transform duration-500" />
              <div className="absolute inset-0 bg-red-600 blur-xl opacity-20 group-hover:opacity-40 transition-opacity duration-500"></div>
            </div>
            <div className="hidden sm:block">
              <h1 className="text-2xl font-black text-white tracking-tight leading-none">DYNAMIC</h1>
              <p className="text-[10px] text-red-500 font-bold tracking-[0.2em] uppercase">Gym Store</p>
            </div>
          </div>

          {/* Search Bar */}
          <div className="flex-1 max-w-md relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-red-500 transition-colors" />
            <input
              type="text"
              placeholder="Search equipment..."
              onChange={(e) => onSearch(e.target.value)}
              className="w-full bg-zinc-900/50 border border-zinc-800 rounded-full py-2.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-red-500 focus:bg-zinc-900 transition-all placeholder-zinc-600"
            />
          </div>

          {/* Navigation (Desktop) */}
          <nav className="hidden lg:flex items-center space-x-6">
            {navItems.map((item) => (
              <button key={item.label} onClick={item.action} className="text-gray-400 hover:text-white font-medium transition-colors text-sm uppercase tracking-wide">
                {item.label}
              </button>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center space-x-3 flex-shrink-0">
            {user ? (
              <div className="flex items-center space-x-3">
                {user.role === 'admin' && (
                  <span className="hidden md:inline-block bg-purple-600/20 text-purple-400 border border-purple-500/30 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
                    Admin
                  </span>
                )}
                <div className="text-right hidden md:block">
                  <p className="text-xs text-gray-500 uppercase tracking-wider">Logged in</p>
                  <p className="text-sm font-bold text-white max-w-[100px] truncate" title={user.email}>{getDisplayName()}</p>
                </div>
                <button 
                  onClick={onOrdersClick}
                  className="p-2 text-gray-400 hover:text-white bg-zinc-900 hover:bg-zinc-800 rounded-lg transition-colors"
                  title="My Orders"
                >
                   <Package className="w-5 h-5" />
                </button>
                <button 
                  onClick={onLogoutClick}
                  className="p-2 text-gray-400 hover:text-white bg-zinc-900 hover:bg-zinc-800 rounded-lg transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <button 
                onClick={onLoginClick}
                className="flex items-center space-x-2 bg-zinc-900 hover:bg-zinc-800 text-white px-4 py-2 rounded-lg transition-all font-medium border border-zinc-800 hover:border-zinc-700 text-sm"
              >
                <UserIcon className="w-4 h-4" />
                <span className="hidden sm:inline">Login</span>
              </button>
            )}

            <button 
              onClick={onCartClick}
              className="relative p-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-all shadow-lg shadow-red-900/20 group"
            >
              <ShoppingCart className="w-5 h-5 group-hover:scale-110 transition-transform" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-white text-red-600 text-[10px] font-bold h-5 w-5 flex items-center justify-center rounded-full shadow-md">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;