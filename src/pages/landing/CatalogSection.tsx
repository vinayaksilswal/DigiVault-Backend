import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, ExternalLink, BookOpen, Palette, Code, Video, Tag } from 'lucide-react';
import { useProducts } from '../../contexts/ProductContext';
import { Product } from '../../types';

const categoryIcons: Record<string, React.ElementType> = {
  'eBooks': BookOpen,
  'Templates': Palette,
  'Software': Code,
  'Courses': Video,
};

const categoryColors: Record<string, string> = {
  'eBooks': 'from-blue-500/20 to-indigo-500/20 text-blue-400',
  'Templates': 'from-purple-500/20 to-pink-500/20 text-purple-400',
  'Software': 'from-amber-500/20 to-orange-500/20 text-amber-400',
  'Courses': 'from-emerald-500/20 to-teal-500/20 text-emerald-400',
};

const categoryGradients: Record<string, string> = {
  'eBooks': 'from-blue-500/10',
  'Templates': 'from-purple-500/10',
  'Software': 'from-amber-500/10',
  'Courses': 'from-emerald-500/10',
};

type FilterTab = 'all' | 'internal' | 'warriorplus';

export default function CatalogSection() {
  const { activeProducts } = useProducts();
  const [filter, setFilter] = useState<FilterTab>('all');

  const filteredProducts = activeProducts.filter((p) => {
    if (filter === 'all') return true;
    return p.source === filter;
  });

  return (
    <section id="catalog" className="py-24 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 mb-4">
            <Tag className="w-3 h-3 text-emerald-400" />
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Product Catalog</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-white">
            Premium Digital <span className="text-emerald-400">Products</span>
          </h2>
          <p className="mt-4 text-slate-400 max-w-xl mx-auto">
            Handpicked resources to accelerate your business growth. Instant access on every purchase.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex justify-center mb-12">
          <div className="inline-flex rounded-xl bg-white/5 border border-white/10 p-1">
            {([
              { key: 'all', label: 'All Products' },
              { key: 'internal', label: 'DigiVault' },
              { key: 'warriorplus', label: 'WarriorPlus' },
            ] as { key: FilterTab; label: string }[]).map((tab) => (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key)}
                className={`px-5 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  filter === tab.key
                    ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-16">
            <p className="text-slate-500">No products found for this filter.</p>
          </div>
        )}
      </div>
    </section>
  );
}

function ProductCard({ product, index }: { product: Product; index: number }) {
  const CategoryIcon = categoryIcons[product.category] || BookOpen;
  const colorClass = categoryColors[product.category] || 'from-slate-500/20 to-slate-500/20 text-slate-400';

  return (
    <div
      className="group relative bg-white/[0.03] border border-white/10 rounded-2xl overflow-hidden hover:border-emerald-500/30 hover:bg-white/[0.05] transition-all duration-300 hover:-translate-y-1"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      {/* Product image placeholder with gradient */}
      <div className={`h-48 bg-gradient-to-br ${categoryGradients[product.category] || 'from-slate-500/10'} to-transparent relative overflow-hidden`}>
        <div className="absolute inset-0 flex items-center justify-center">
          <CategoryIcon className={`w-16 h-16 ${colorClass.split(' ').pop()} opacity-30`} />
        </div>
        
        {/* Source badge */}
        <div className="absolute top-4 right-4">
          <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider ${
            product.source === 'warriorplus'
              ? 'bg-orange-500/20 text-orange-400 border border-orange-500/20'
              : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20'
          }`}>
            {product.source === 'warriorplus' ? 'WarriorPlus' : 'DigiVault'}
          </span>
        </div>

        {/* Category */}
        <div className="absolute top-4 left-4">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gradient-to-r ${colorClass} text-[10px] font-semibold uppercase tracking-wider border border-white/5`}>
            <CategoryIcon className="w-3 h-3" />
            {product.category}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <h3 className="text-white font-semibold text-lg leading-tight group-hover:text-emerald-400 transition-colors">
          {product.name}
        </h3>
        <p className="mt-2 text-slate-400 text-sm leading-relaxed line-clamp-2">
          {product.description}
        </p>

        {/* Price & CTA */}
        <div className="mt-6 flex items-center justify-between">
          <div>
            <span className="text-2xl font-bold text-white">${product.price}</span>
            <span className="text-slate-500 text-sm ml-1">USD</span>
          </div>
          
          {product.source === 'warriorplus' && product.affiliateLink ? (
            <a
              href={product.affiliateLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-5 py-2.5 bg-orange-600 hover:bg-orange-500 text-white text-sm font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-orange-600/20"
            >
              Get It
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-emerald-600/20"
            >
              Buy Now
              <ShoppingCart className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
