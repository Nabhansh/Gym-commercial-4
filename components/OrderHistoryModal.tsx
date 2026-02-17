import React, { useState, useEffect } from 'react';
import { X, Package, Clock, ChevronRight, ArrowLeft, Calendar } from 'lucide-react';
import { Order } from '../types';

interface OrderHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const OrderHistoryModal: React.FC<OrderHistoryModalProps> = ({ isOpen, onClose }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (isOpen) {
      const savedOrders = localStorage.getItem('gym_orders');
      if (savedOrders) {
        try {
          setOrders(JSON.parse(savedOrders));
        } catch (e) {
          console.error("Failed to parse orders", e);
        }
      }
      setSelectedOrder(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
       {/* Modal Content */}
       <div className="relative w-full max-w-4xl bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl flex flex-col h-[80vh] overflow-hidden">
          {/* Header */}
          <div className="p-6 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/50">
            <div className="flex items-center gap-3">
               {selectedOrder && (
                 <button onClick={() => setSelectedOrder(null)} className="mr-2 p-1 hover:bg-zinc-800 rounded-full transition-colors">
                   <ArrowLeft className="w-5 h-5 text-gray-400" />
                 </button>
               )}
               <h2 className="text-xl font-bold text-white flex items-center gap-2">
                 {selectedOrder ? `Order Details` : 'Order History'}
               </h2>
            </div>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-white bg-zinc-900 hover:bg-zinc-800 rounded-lg transition-colors">
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
            {/* List View */}
             <div className={`flex-1 overflow-y-auto p-6 space-y-4 ${selectedOrder ? 'hidden md:block md:w-1/3 md:border-r md:border-zinc-800' : 'w-full'}`}>
                {orders.length === 0 ? (
                  <div className="text-center py-20 text-gray-500">
                    <Package className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p>No past orders found.</p>
                  </div>
                ) : (
                  orders.map(order => (
                    <div 
                      key={order.id}
                      onClick={() => setSelectedOrder(order)}
                      className={`p-4 rounded-xl border cursor-pointer transition-all ${
                        selectedOrder?.id === order.id 
                          ? 'bg-zinc-900 border-red-500/50' 
                          : 'bg-zinc-900/30 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-mono text-sm font-bold text-white">{order.id}</span>
                        <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                          order.status === 'Delivered' ? 'bg-green-500/10 text-green-500' :
                          order.status === 'Shipped' ? 'bg-blue-500/10 text-blue-500' :
                          'bg-yellow-500/10 text-yellow-500'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                      <div className="flex justify-between items-end text-sm text-gray-400">
                         <div className="flex items-center gap-1">
                           <Calendar className="w-3 h-3" />
                           <span>{new Date(order.date).toLocaleDateString()}</span>
                         </div>
                         <span className="text-white font-bold">₹{order.total}</span>
                      </div>
                    </div>
                  ))
                )}
             </div>

             {/* Detail View (Mobile: Full screen overlay kind of, Desktop: Right side) */}
             <div className={`flex-1 bg-zinc-900/20 overflow-y-auto p-6 ${selectedOrder ? 'block' : 'hidden md:block'}`}>
                {selectedOrder ? (
                  <div className="animate-fade-in space-y-6">
                    <div className="flex flex-col gap-1 pb-6 border-b border-zinc-800">
                       <span className="text-xs text-gray-500 uppercase tracking-widest">Order ID</span>
                       <h3 className="text-3xl font-mono font-bold text-white">{selectedOrder.id}</h3>
                       <div className="flex items-center gap-4 mt-2 text-sm text-gray-400">
                         <span>Placed on {new Date(selectedOrder.date).toLocaleString()}</span>
                         <span className="w-1 h-1 bg-gray-600 rounded-full"></span>
                         <span>{selectedOrder.items.reduce((a,b) => a + b.quantity, 0)} Items</span>
                       </div>
                    </div>

                    <div className="space-y-4">
                      {selectedOrder.items.map((item, idx) => (
                        <div key={idx} className="flex gap-4 bg-zinc-900 p-4 rounded-xl border border-zinc-800">
                          <div className="w-16 h-16 bg-zinc-800 rounded-lg overflow-hidden flex-shrink-0">
                            <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-bold text-white text-sm">{item.name}</h4>
                            <p className="text-xs text-red-500 font-bold mt-1">{item.category}</p>
                            <div className="flex justify-between items-center mt-2">
                              <span className="text-xs text-gray-400">Qty: {item.quantity}</span>
                              <span className="text-sm font-bold text-white">₹{item.price * item.quantity}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="pt-6 border-t border-zinc-800">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-gray-400">Subtotal</span>
                        <span className="text-white">₹{selectedOrder.total}</span>
                      </div>
                      <div className="flex justify-between items-center mb-4">
                        <span className="text-gray-400">Shipping</span>
                        <span className="text-green-500">Free</span>
                      </div>
                      <div className="flex justify-between items-center pt-4 border-t border-zinc-800">
                        <span className="text-lg font-bold text-white">Total Amount</span>
                        <span className="text-2xl font-bold text-red-500">₹{selectedOrder.total}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-gray-500 opacity-40">
                    <Package className="w-16 h-16 mb-4" />
                    <p>Select an order to view details</p>
                  </div>
                )}
             </div>
          </div>
       </div>
    </div>
  );
};

export default OrderHistoryModal;