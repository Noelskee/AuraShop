import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { Link } from 'react-router-dom';

export default function Checkout() {
  const { cart, checkout } = useCart();
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    // Simulate network delay for animation
    await new Promise(resolve => setTimeout(resolve, 1500));
    await checkout();
    setIsProcessing(false);
    setIsSuccess(true);
  };

  if (isSuccess) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md mx-auto mt-20 text-center bg-white p-8 rounded-3xl shadow-sm border border-stone-100"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", delay: 0.2 }}
          className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6"
        >
          <CheckCircle2 className="w-10 h-10" />
        </motion.div>
        <h2 className="text-3xl font-bold text-stone-900 mb-4">Order Confirmed!</h2>
        <p className="text-stone-500 mb-8">
          Thank you for your purchase. We've received your order and will begin processing it right away.
        </p>
        <Link 
          to="/"
          className="inline-flex items-center gap-2 bg-stone-900 text-white px-6 py-3 rounded-xl font-medium hover:bg-stone-800 transition-colors"
        >
          Continue Shopping <ArrowRight className="w-4 h-4" />
        </Link>
      </motion.div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="text-center mt-20">
        <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
        <Link to="/" className="text-indigo-600 hover:underline">Go back to store</Link>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12"
    >
      <div>
        <h2 className="text-2xl font-bold text-stone-900 mb-6">Checkout Details</h2>
        <form onSubmit={handleCheckout} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">First Name</label>
              <input required type="text" className="w-full px-4 py-2 rounded-xl border border-stone-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all" />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Last Name</label>
              <input required type="text" className="w-full px-4 py-2 rounded-xl border border-stone-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Email</label>
            <input required type="email" className="w-full px-4 py-2 rounded-xl border border-stone-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all" />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Address</label>
            <input required type="text" className="w-full px-4 py-2 rounded-xl border border-stone-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all" />
          </div>
          <div className="pt-4">
            <button 
              type="submit" 
              disabled={isProcessing}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-lg transition-all disabled:opacity-70 flex justify-center items-center"
            >
              {isProcessing ? (
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                `Pay $${total.toFixed(2)}`
              )}
            </button>
          </div>
        </form>
      </div>

      <div className="bg-stone-50 p-8 rounded-3xl border border-stone-100 h-fit">
        <h3 className="text-lg font-bold text-stone-900 mb-6">Order Summary</h3>
        <div className="space-y-4 mb-6">
          {cart.map(item => (
            <div key={item.cartId} className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <img src={item.image} alt={item.name} className="w-12 h-12 rounded-lg object-cover" />
                <div>
                  <p className="font-medium text-stone-900 text-sm">{item.name}</p>
                  <p className="text-stone-500 text-xs">Qty: {item.quantity}</p>
                </div>
              </div>
              <span className="font-medium text-stone-900">${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
        </div>
        <div className="border-t border-stone-200 pt-4 space-y-2">
          <div className="flex justify-between text-stone-500">
            <span>Subtotal</span>
            <span>${total.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-stone-500">
            <span>Shipping</span>
            <span>Free</span>
          </div>
          <div className="flex justify-between text-lg font-bold text-stone-900 pt-2">
            <span>Total</span>
            <span>${total.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
