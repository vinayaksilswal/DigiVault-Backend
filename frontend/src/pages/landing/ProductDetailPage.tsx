import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShoppingBag, ExternalLink, ShieldCheck, DownloadCloud, Sparkles, Box, Calendar } from 'lucide-react';
import { useProducts } from '../../contexts/ProductContext';
import { Product } from '../../types';
import Footer from './Footer';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getProduct, activeProducts } = useProducts();
  const [product, setProduct] = useState<Product | undefined>(undefined);
  const [activeImage, setActiveImage] = useState<string>('');

  useEffect(() => {
    if (id) {
      const p = getProduct(id);
      setProduct(p);
      if (p) {
        setActiveImage(p.imageUrl || '');
      }
    }
  }, [id, getProduct]);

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

  // Get gallery list (main + additional images)
  const gallery = [product.imageUrl, ...(product.images || [])].filter(Boolean);

  // Recommended products: same category, active, not current product
  const recommended = activeProducts
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 3);

  const handleBuyClick = () => {
    if (product.source === 'warriorplus') {
      if (product.affiliateLink) {
        window.open(product.affiliateLink, '_blank', 'noopener,noreferrer');
      }
    } else {
      // Internal Product
      if (product.paymentLink) {
        window.open(product.paymentLink, '_blank', 'noopener,noreferrer');
      } else {
        // Built-in checkout simulation
        navigate(`/checkout/${product.id}`);
      }
    }
  };

  return (
    <div className="bg-navy-950 min-h-screen flex flex-col justify-between pt-24 lg:pt-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex-1 mb-24">
        {/* Back Button */}
        <Link
          to="/marketplace"
          className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-8 text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Marketplace
        </Link>

        {/* Product Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-20">
          
          {/* Left Column: Image Gallery */}
          <div className="lg:col-span-6 space-y-4">
            {/* Main Stage */}
            <div className="relative aspect-video rounded-3xl overflow-hidden bg-white/[0.02] border border-white/10 flex items-center justify-center">
              {activeImage ? (
                <img
                  src={activeImage}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-slate-600 text-center p-8">
                  <Box className="w-16 h-16 mx-auto opacity-20 mb-2" />
                  <span className="text-xs">No image available</span>
                </div>
              )}

              {/* Source Badge */}
              <div className="absolute top-4 right-4">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${
                  product.source === 'warriorplus'
                    ? 'bg-orange-500/20 text-orange-400 border border-orange-500/20'
                    : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20'
                }`}>
                  {product.source === 'warriorplus' ? 'WarriorPlus' : 'DigiVault Direct'}
                </span>
              </div>
            </div>

            {/* Thumbnail Selectors */}
            {gallery.length > 1 && (
              <div className="flex gap-3 overflow-x-auto py-2">
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(imgUrl)}
                    className={`relative w-24 aspect-video rounded-xl overflow-hidden border-2 transition-all flex-shrink-0 ${
                      activeImage === imgUrl ? 'border-emerald-500 bg-emerald-500/10' : 'border-white/10 hover:border-white/30'
                    }`}
                  >
                    <img src={imgUrl} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Spec Section */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              {/* Category */}
              <div className="inline-block px-3 py-1 rounded-full bg-emerald-600/10 border border-emerald-500/20 text-xs font-semibold text-emerald-400 uppercase tracking-widest">
                {product.category}
              </div>

              {/* Title */}
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight tracking-tight">
                {product.name}
              </h1>

              {/* Price Tag */}
              <div className="flex items-baseline gap-2 py-2">
                <span className="text-4xl font-extrabold text-white">${product.price}</span>
                <span className="text-slate-500 text-sm font-medium">USD One-time Purchase</span>
              </div>

              {/* Divider */}
              <hr className="border-white/5 my-4" />

              {/* Description */}
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed whitespace-pre-wrap">
                {product.description}
              </p>

              {/* Specifications Block */}
              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="bg-white/[0.02] border border-white/5 p-4 rounded-2xl flex items-center gap-3">
                  <ShieldCheck className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                  <div>
                    <p className="text-[10px] text-slate-500 font-semibold uppercase">Security Check</p>
                    <p className="text-xs text-white font-medium">Verified Delivery</p>
                  </div>
                </div>
                <div className="bg-white/[0.02] border border-white/5 p-4 rounded-2xl flex items-center gap-3">
                  <DownloadCloud className="w-5 h-5 text-blue-400 flex-shrink-0" />
                  <div>
                    <p className="text-[10px] text-slate-500 font-semibold uppercase">Access Type</p>
                    <p className="text-xs text-white font-medium">Instant Download</p>
                  </div>
                </div>
              </div>
            </div>

            {/* CTA buy block */}
            <div className="pt-6">
              <button
                onClick={handleBuyClick}
                className={`w-full flex items-center justify-center gap-3 py-4 px-6 rounded-2xl text-base font-bold text-white transition-all shadow-xl hover:-translate-y-0.5 duration-200 ${
                  product.source === 'warriorplus'
                    ? 'bg-orange-600 hover:bg-orange-500 shadow-orange-600/10 hover:shadow-orange-500/20'
                    : 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/10 hover:shadow-emerald-500/20'
                }`}
              >
                <ShoppingBag className="w-5 h-5" />
                {product.source === 'warriorplus' ? 'Get Affiliate Deal' : 'Buy Instant Access'}
                <ExternalLink className="w-4 h-4 opacity-75" />
              </button>
              
              <div className="flex justify-center items-center gap-2 mt-4 text-xs text-slate-500 font-medium">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Protected by DigiVault 100% Secure Checkout Guarantee</span>
              </div>
            </div>

          </div>
        </div>

        {/* Bottom Section: Related/Recommended Products */}
        {recommended.length > 0 && (
          <div className="border-t border-white/5 pt-16">
            <h3 className="text-xl sm:text-2xl font-bold text-white mb-8">
              Customers also viewed these <span className="text-emerald-400">{product.category}</span>
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {recommended.map((item) => (
                <Link
                  key={item.id}
                  to={`/product/${item.id}`}
                  className="group block relative bg-white/[0.01] border border-white/5 rounded-2xl overflow-hidden hover:border-emerald-500/20 hover:bg-white/[0.03] transition-all duration-300"
                >
                  <div className="aspect-video bg-gradient-to-br from-emerald-950/10 to-transparent relative overflow-hidden">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300" />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Box className="w-8 h-8 text-slate-600 opacity-30" />
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <h4 className="text-white font-semibold text-sm group-hover:text-emerald-400 transition-colors line-clamp-1">
                      {item.name}
                    </h4>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-sm font-bold text-white">${item.price}</span>
                      <span className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">View</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
