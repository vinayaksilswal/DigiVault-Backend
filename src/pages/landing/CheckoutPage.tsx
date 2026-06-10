import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { CreditCard, ShieldCheck, Mail, User as UserIcon, Lock, ArrowRight, ArrowLeft } from 'lucide-react';
import { useProducts } from '../../contexts/ProductContext';
import { useOrders } from '../../contexts/OrderContext';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { Product } from '../../types';
import Footer from './Footer';

export default function CheckoutPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getProduct } = useProducts();
  const { createOrder } = useOrders();
  const { isAuthenticated, user, signup } = useAuth();
  const { addToast } = useToast();

  const [product, setProduct] = useState<Product | undefined>(undefined);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [isPaying, setIsPaying] = useState(false);

  useEffect(() => {
    if (id) {
      setProduct(getProduct(id));
    }
  }, [id, getProduct]);

  useEffect(() => {
    if (isAuthenticated && user) {
      setEmail(user.email);
      setName(user.name);
    }
  }, [isAuthenticated, user]);

  if (!product) {
    return (
      <div className="bg-navy-950 min-h-screen flex flex-col justify-center items-center text-white pt-24">
        <div className="text-center p-8 bg-white/[0.02] border border-white/10 rounded-2xl max-w-sm">
          <p className="text-slate-400 mb-4">Product not found.</p>
          <Link to="/marketplace" className="inline-flex items-center gap-2 text-emerald-400 font-semibold hover:text-emerald-300">
            <ArrowLeft className="w-4 h-4" /> Back to Marketplace
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsPaying(true);

    setTimeout(() => {
      let activeUserId = user?.id;

      // Guest checkout: create a customer account first
      if (!isAuthenticated) {
        if (!name || !email || !password) {
          addToast({
            type: 'error',
            title: 'Account Required',
            message: 'Please complete all signup fields to create your customer account.',
          });
          setIsPaying(false);
          return;
        }

        const signupResult = signup(name, email, password);
        if (!signupResult.success) {
          addToast({
            type: 'error',
            title: 'Registration Failed',
            message: signupResult.error || 'Failed to create your customer account.',
          });
          setIsPaying(false);
          return;
        }

        // Get the newly created user from datastore
        const users = JSON.parse(localStorage.getItem('dv_users') || '[]');
        const newUser = users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
        activeUserId = newUser?.id;
      }

      if (!activeUserId) {
        addToast({
          type: 'error',
          title: 'Error',
          message: 'Could not resolve customer account.',
        });
        setIsPaying(false);
        return;
      }

      // Create Order
      createOrder({
        userId: activeUserId,
        productId: product.id,
        amount: product.price,
        status: 'completed',
        source: 'stripe',
      });

      addToast({
        type: 'success',
        title: 'Payment Successful',
        message: `Thank you! Your access to "${product.name}" is now active.`,
      });

      setIsPaying(false);
      navigate('/dashboard'); // Go directly to dashboard library
    }, 1500);
  };

  return (
    <div className="bg-navy-950 min-h-screen flex flex-col justify-between pt-24 lg:pt-32">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex-1 mb-24">
        
        {/* Title */}
        <div className="text-center mb-10">
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white">
            Secure <span className="text-emerald-400">Checkout</span>
          </h1>
          <p className="mt-2 text-slate-400 text-sm">
            Review your order and complete payment to start downloading instantly.
          </p>
        </div>

        {/* Layout Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          {/* Left: Summary */}
          <div className="md:col-span-5 bg-white/[0.02] border border-white/5 p-6 rounded-2xl space-y-4">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-widest">Order Summary</h3>
            
            <div className="flex gap-3 pt-2">
              <div className="w-16 h-12 rounded-lg bg-emerald-500/10 border border-emerald-500/20 overflow-hidden flex items-center justify-center flex-shrink-0">
                {product.imageUrl ? (
                  <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                ) : (
                  <CreditCard className="w-6 h-6 text-emerald-400" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">{product.name}</p>
                <p className="text-xs text-slate-500 font-medium">{product.category}</p>
              </div>
            </div>

            <hr className="border-white/5" />

            <div className="space-y-2 text-sm text-slate-400">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="text-white font-medium">${product.price}</span>
              </div>
              <div className="flex justify-between">
                <span>VAT / Sales Tax</span>
                <span className="text-white font-medium">$0.00</span>
              </div>
            </div>

            <hr className="border-white/5" />

            <div className="flex justify-between text-base font-bold">
              <span className="text-white">Total Amount</span>
              <span className="text-emerald-400">${product.price}</span>
            </div>

            <div className="bg-emerald-950/20 border border-emerald-900/30 rounded-xl p-3 flex gap-2.5 items-start mt-4">
              <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
              <p className="text-[10px] text-slate-400 leading-relaxed">
                Vault Security: Purchases are encrypted. Your details are never stored directly on our servers.
              </p>
            </div>
          </div>

          {/* Right: Payment Details */}
          <div className="md:col-span-7 bg-white/[0.02] border border-white/5 p-6 rounded-2xl">
            <form onSubmit={handleSubmit} className="space-y-5">
              
              {/* Customer Account Details if guest */}
              {!isAuthenticated && (
                <div className="space-y-4 p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/15 mb-2">
                  <h4 className="text-xs font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <UserIcon className="w-3.5 h-3.5" /> Setup Customer Account
                  </h4>
                  <p className="text-[11px] text-slate-400 leading-snug">
                    Provide credentials below to automatically create your customer vault dashboard account.
                  </p>

                  <div className="grid grid-cols-1 gap-3">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Full Name</label>
                      <div className="relative">
                        <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="John Doe"
                          className="w-full pl-9 pr-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="john@example.com"
                          className="w-full pl-9 pr-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Vault Password</label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                        <input
                          type="password"
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Choose password..."
                          className="w-full pl-9 pr-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Payment details */}
              <div className="space-y-4">
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5" /> Credit Card Info
                </h4>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Card Number</label>
                  <input
                    type="text"
                    required
                    maxLength={19}
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim())}
                    placeholder="4242 4242 4242 4242"
                    className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Expiration (MM/YY)</label>
                    <input
                      type="text"
                      required
                      maxLength={5}
                      value={expiry}
                      onChange={(e) => setExpiry(e.target.value)}
                      placeholder="12/28"
                      className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">CVC Code</label>
                    <input
                      type="password"
                      required
                      maxLength={4}
                      value={cvc}
                      onChange={(e) => setCvc(e.target.value.replace(/\D/g, ''))}
                      placeholder="•••"
                      className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                    />
                  </div>
                </div>
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={isPaying}
                className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold rounded-xl transition-all shadow-lg shadow-emerald-600/20 text-sm mt-6"
              >
                {isPaying ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    Complete Purchase of ${product.price}
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>

        </div>
      </div>

      <Footer />
    </div>
  );
}
