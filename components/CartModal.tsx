import React, { useState, useEffect, useRef } from 'react';
import { X, Minus, Plus, ShoppingBag, Trash2, CheckCircle, Loader2, ArrowRight, Package, Truck, Check } from 'lucide-react';
import { CartItem, Order } from '../types';

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  updateQuantity: (id: number, qty: number) => void;
  removeItem: (id: number) => void;
  clearCart: () => void;
}

const CartModal: React.FC<CartModalProps> = ({ isOpen, onClose, cart, updateQuantity, removeItem, clearCart }) => {
  const [checkoutState, setCheckoutState] = useState<'cart' | 'processing' | 'success'>('cart');
  const [orderId, setOrderId] = useState('');
  const [purchasedItems, setPurchasedItems] = useState<CartItem[]>([]);
  const [trackingStep, setTrackingStep] = useState(0); // 0: Processing, 1: Shipped, 2: Delivered
  
  // Track which items are currently updating (simulated loading)
  const [updatingItems, setUpdatingItems] = useState<Set<number>>(new Set());
  
  // Refs to manage timeouts preventing state updates on unmounted/closed modal
  const timeoutsRef = useRef<NodeJS.Timeout[]>([]);

  // Reset state when modal opens/closes
  useEffect(() => {
    if (!isOpen) {
      // Clear any active simulation timers
      timeoutsRef.current.forEach(clearTimeout);
      timeoutsRef.current = [];

      const timer = setTimeout(() => {
        setCheckoutState('cart');
        setPurchasedItems([]);
        setOrderId('');
        setTrackingStep(0);
        setUpdatingItems(new Set());
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleUpdateQuantity = (id: number, newQty: number) => {
    // Add item to updating set
    setUpdatingItems(prev => {
        const next = new Set(prev);
        next.add(id);
        return next;
    });

    // Simulate network delay for better UX feel
    const timer = setTimeout(() => {
        updateQuantity(id, newQty);
        setUpdatingItems(prev => {
            const next = new Set(prev);
            next.delete(id);
            return next;
        });
    }, 400);

    timeoutsRef.current.push(timer);
  };

  const handleCheckout = () => {
    setPurchasedItems([...cart]);
    setCheckoutState('processing');

    // Simulate API delay and subsequent tracking updates
    const t1 = setTimeout(() => {
      const newOrderId = `ORD-${Math.floor(Math.random() * 1000000).toString().padStart(6, '0')}`;
      setOrderId(newOrderId);
      
      // Save order to localStorage
      const newOrder: Order = {
        id: newOrderId,
        date: Date.now(),
        items: [...cart],
        total: cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
        status: 'Processing'
      };
      
      try {
        const existingOrders = JSON.parse(localStorage.getItem('gym_orders') || '[]');
        localStorage.setItem('gym_orders', JSON.stringify([newOrder, ...existingOrders]));
      } catch (e) {
        console.error("Failed to save order", e);
      }

      clearCart();
      setCheckoutState('success');
      setTrackingStep(0);

      // Simulate tracking updates
      const t2 = setTimeout(() => setTrackingStep(1), 2500); // Shipped
      const t3 = setTimeout(() => setTrackingStep(2), 5000); // Delivered
      
      timeoutsRef.current.push(t2, t3);
    }, 2000);

    timeoutsRef.current.push(t1);
  };

  const total = (checkoutState === 'success' ? purchasedItems : cart).reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <>
      <div className="fixed inset-0 bg-black/80 z-50 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-y-0 right-0 w-full sm:w-[480px] bg-zinc-950 border-l border-zinc-800 z-50 shadow-2xl flex flex-col animate-slideInRight">
        
        {/* Header */}
        <div className="p-6 border-b border-zinc-800 flex items-center justify-between bg-zinc-950">
          <div className="flex items-center space-x-3">
            {checkoutState === 'success' ? (
              <CheckCircle className="w-6 h-6 text-green-500" />
            ) : (
              <ShoppingBag className="w-6 h-6 text-red-500" />
            )}
            <h2 className="text-xl font-bold text-white">
              {checkoutState === 'success' ? 'Order Confirmed' : 'Your Cart'}
            </h2>
            {checkoutState === 'cart' && (
              <span className="bg-zinc-800 text-gray-400 px-2 py-0.5 rounded-full text-xs font-medium">
                {cart.reduce((acc, item) => acc + item.quantity, 0)} items
              </span>
            )}
          </div>
          <button onClick={onClose} className="p-2 hover:bg-zinc-900 rounded-lg text-gray-400 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto relative">
          {checkoutState === 'processing' && (
            <div className="absolute inset-0 z-10 bg-zinc-950/80 flex flex-col items-center justify-center p-8 backdrop-blur-sm animate-fade-in">
              <Loader2 className="w-12 h-12 text-red-500 animate-spin mb-4" />
              <h3 className="text-xl font-bold text-white">Processing Order...</h3>
              <p className="text-gray-400 text-sm mt-2">Please wait while we confirm your details.</p>
            </div>
          )}

          {checkoutState === 'success' ? (
            <div className="p-8 flex flex-col items-center text-center animate-fade-in space-y-6">
              <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mb-2">
                <CheckCircle className="w-10 h-10 text-green-500" />
              </div>
              
              <div>
                <h3 className="text-2xl font-bold text-white mb-2">Thank You!</h3>
                <p className="text-gray-400">Your order has been placed successfully.</p>
                <div className="mt-4 bg-zinc-900 border border-zinc-800 rounded-lg p-3 inline-block">
                  <span className="text-xs text-gray-500 uppercase tracking-wider block mb-1">Order ID</span>
                  <span className="text-lg font-mono font-bold text-white tracking-widest">{orderId}</span>
                </div>
              </div>

              {/* Order Tracking Simulation */}
              <div className="w-full bg-zinc-900/50 rounded-xl border border-zinc-800 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h4 className="text-sm font-bold text-gray-300">Live Status</h4>
                  {trackingStep < 2 && (
                     <span className="text-[10px] font-bold text-red-500 bg-red-500/10 px-2 py-1 rounded-full animate-pulse">
                       UPDATING
                     </span>
                  )}
                </div>
                
                <div className="relative flex justify-between items-center px-2">
                  {/* Background Line */}
                  <div className="absolute left-2 right-2 h-0.5 bg-zinc-800 top-4 -z-0"></div>
                  {/* Active Line */}
                  <div 
                      className="absolute left-2 h-0.5 bg-gradient-to-r from-red-600 to-red-500 top-4 -z-0 transition-all duration-1000 ease-out" 
                      style={{ width: `calc(${(trackingStep / 2) * 100}% - 16px)` }}
                  ></div>

                  {/* Step 1: Processing */}
                  <div className="flex flex-col items-center gap-3 z-10 relative">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-500 ${trackingStep >= 0 ? 'bg-zinc-950 border-red-500 text-red-500 shadow-[0_0_15px_rgba(220,38,38,0.4)]' : 'bg-zinc-950 border-zinc-700 text-zinc-700'}`}>
                          <Package className="w-4 h-4" />
                      </div>
                      <span className={`text-[10px] uppercase font-bold tracking-wider transition-colors duration-300 ${trackingStep >= 0 ? 'text-white' : 'text-zinc-600'}`}>Processing</span>
                  </div>

                  {/* Step 2: Shipped */}
                  <div className="flex flex-col items-center gap-3 z-10 relative">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-500 ${trackingStep >= 1 ? 'bg-zinc-950 border-red-500 text-red-500 shadow-[0_0_15px_rgba(220,38,38,0.4)]' : 'bg-zinc-950 border-zinc-700 text-zinc-700'}`}>
                          <Truck className="w-4 h-4" />
                      </div>
                      <span className={`text-[10px] uppercase font-bold tracking-wider transition-colors duration-300 ${trackingStep >= 1 ? 'text-white' : 'text-zinc-600'}`}>Shipped</span>
                  </div>

                  {/* Step 3: Delivered */}
                  <div className="flex flex-col items-center gap-3 z-10 relative">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-500 ${trackingStep >= 2 ? 'bg-zinc-950 border-green-500 text-green-500 shadow-[0_0_15px_rgba(34,197,94,0.4)]' : 'bg-zinc-950 border-zinc-700 text-zinc-700'}`}>
                          <Check className="w-4 h-4" />
                      </div>
                      <span className={`text-[10px] uppercase font-bold tracking-wider transition-colors duration-300 ${trackingStep >= 2 ? 'text-white' : 'text-zinc-600'}`}>Delivered</span>
                  </div>
                </div>
              </div>

              <div className="w-full bg-zinc-900/50 rounded-xl border border-zinc-800 overflow-hidden">
                <div className="p-4 border-b border-zinc-800 bg-zinc-900">
                  <h4 className="text-sm font-bold text-gray-300 flex items-center gap-2">
                    <Package className="w-4 h-4" /> Order Summary
                  </h4>
                </div>
                <div className="p-4 max-h-60 overflow-y-auto space-y-3">
                  {purchasedItems.map((item) => (
                    <div key={item.id} className="flex gap-3 text-left">
                      <div className="w-12 h-12 rounded bg-zinc-800 overflow-hidden flex-shrink-0">
                        <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">{item.name}</p>
                        <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                      </div>
                      <span className="text-sm font-bold text-white">₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>
                <div className="p-4 border-t border-zinc-800 bg-zinc-900 flex justify-between items-center">
                  <span className="text-sm text-gray-400">Total Paid</span>
                  <span className="text-lg font-bold text-green-500">₹{total}</span>
                </div>
              </div>
              
              <div className="text-xs text-gray-500 max-w-xs">
                A confirmation email has been sent to your registered email address.
              </div>
            </div>
          ) : (
            // Cart View
            <div className="p-6 space-y-6">
              {cart.length === 0 ? (
                <div className="h-[60vh] flex flex-col items-center justify-center text-center space-y-4 opacity-50">
                  <ShoppingBag className="w-16 h-16 text-gray-600" />
                  <p className="text-lg font-medium text-gray-400">Your cart is empty</p>
                  <button onClick={onClose} className="text-red-500 hover:text-red-400 font-bold flex items-center gap-1">
                    Start Shopping <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.id} className={`flex gap-4 bg-zinc-900/50 p-4 rounded-xl border border-zinc-800/50 transition-opacity ${updatingItems.has(item.id) ? 'opacity-60' : 'opacity-100'}`}>
                    <div className="w-20 h-20 rounded-lg overflow-hidden bg-zinc-800 flex-shrink-0 relative">
                      <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                      {updatingItems.has(item.id) && (
                         <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                            <Loader2 className="w-5 h-5 text-white animate-spin" />
                         </div>
                      )}
                    </div>
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="text-white font-semibold text-sm line-clamp-1">{item.name}</h3>
                        <p className="text-red-500 font-bold mt-1">₹{item.price}</p>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center bg-zinc-950 rounded-lg border border-zinc-800 p-1">
                          <button 
                            onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                            disabled={updatingItems.has(item.id)}
                            className="p-1 hover:bg-zinc-800 rounded-md text-gray-400 hover:text-white disabled:opacity-50"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-8 text-center text-sm font-medium text-white">
                             {item.quantity}
                          </span>
                          <button 
                            onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                            disabled={updatingItems.has(item.id)}
                            className="p-1 hover:bg-zinc-800 rounded-md text-gray-400 hover:text-white disabled:opacity-50"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <button 
                          onClick={() => removeItem(item.id)}
                          className="p-2 text-zinc-500 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {checkoutState !== 'success' && cart.length > 0 && (
          <div className="p-6 border-t border-zinc-800 bg-zinc-950">
            <div className="flex items-center justify-between mb-4">
              <span className="text-gray-400">Total Amount</span>
              <span className="text-2xl font-bold text-white">₹{total}</span>
            </div>
            <button 
              onClick={handleCheckout}
              disabled={checkoutState === 'processing'}
              className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold py-4 rounded-xl transition-all transform active:scale-[0.98] shadow-lg shadow-red-900/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {checkoutState === 'processing' ? 'Processing...' : 'Proceed to Checkout'}
            </button>
          </div>
        )}
        
        {checkoutState === 'success' && (
           <div className="p-6 border-t border-zinc-800 bg-zinc-950">
             <button 
               onClick={onClose}
               className="w-full bg-zinc-800 hover:bg-zinc-700 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2"
             >
               Continue Shopping <ArrowRight className="w-4 h-4" />
             </button>
           </div>
        )}
      </div>
    </>
  );
};

export default CartModal;