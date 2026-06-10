import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Tag, BookOpen, Palette, Code, Video, ArrowRight, ExternalLink } from 'lucide-react';
import { useProducts } from '../../contexts/ProductContext';
import { Product } from '../../types';
import Footer from './Footer';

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

type SourceFilter = 'all' | 'internal' | 'warriorplus';

export default function MarketplacePage() {
  const { activeProducts } = useProducts();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedSource, setSelectedSource] = useState<SourceFilter>('all');

  const categories = ['All', 'eBooks', 'Courses', 'Templates', 'Software'];

  const filteredProducts = activeProducts.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
    const matchesSource = selectedSource === 'all' || product.source === selectedSource;
    return matchesSearch && matchesCategory && matchesSource;
  });

  return (
    <div className="bg-navy-950 min-h-screen flex flex-col justify-between pt-24 lg:pt-32">
      {/* Header Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full mb-12">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-emerald-950/30 via-navy-900 to-indigo-950/20 border border-white/10 p-8 md:p-12">
          <div className="absolute inset-0 opacity-20">
            <div className="absolute -top-12 -right-12 w-64 h-64 bg-emerald-500/20 rounded-full blur-3xl animate-pulse" />
            <div className="absolute -bottom-12 -left-12 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl" />
          </div>
          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 mb-4">
              <Tag className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-widest">Marketplace</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
              Explore Digital <span className="text-emerald-400">Vault</span>
            </h1>
            <p className="mt-4 text-slate-300 text-sm sm:text-base leading-relaxed">
              Discover premium source files, professional courses, templates, and software created to launch, automate, and grow your digital business.
            </p>
          </div>
        </div>
      </div>

      {/* Main Marketplace Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex-1 mb-24">
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Filters Sidebar */}
          <aside className="w-full lg:w-64 flex-shrink-0 space-y-6">
            {/* Search Box */}
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Search Products</h3>
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Keyword..."
                  className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-sm"
                />
              </div>
            </div>

            {/* Categories */}
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Categories</h3>
              <div className="flex flex-wrap lg:flex-col gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all text-left ${
                      selectedCategory === cat
                        ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30'
                        : 'text-slate-400 hover:text-white bg-white/5 border border-transparent'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Product Source */}
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Product Origin</h3>
              <div className="flex flex-wrap lg:flex-col gap-2">
                {([
                  { key: 'all', label: 'All Origins' },
                  { key: 'internal', label: 'DigiVault Direct' },
                  { key: 'warriorplus', label: 'WarriorPlus' },
                ] as { key: SourceFilter; label: string }[]).map((src) => (
                  <button
                    key={src.key}
                    onClick={() => setSelectedSource(src.key)}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all text-left ${
                      selectedSource === src.key
                        ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30'
                        : 'text-slate-400 hover:text-white bg-white/5 border border-transparent'
                    }`}
                  >
                    {src.label}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Catalog Grid */}
          <main className="flex-1">
            <div className="flex justify-between items-center mb-6">
              <p className="text-sm text-slate-400">
                Showing <span className="text-white font-semibold">{filteredProducts.length}</span> live products
              </p>
            </div>

            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((product) => {
                  const CategoryIcon = categoryIcons[product.category] || BookOpen;
                  const colorClass = categoryColors[product.category] || 'from-slate-500/20 to-slate-500/20 text-slate-400';
                  return (
                    <Link
                      key={product.id}
                      to={`/product/${product.id}`}
                      className="group block relative bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden hover:border-emerald-500/30 hover:bg-white/[0.04] transition-all duration-300 hover:-translate-y-1"
                    >
                      <div className={`h-40 bg-gradient-to-br ${categoryGradients[product.category] || 'from-slate-500/10'} to-transparent relative overflow-hidden`}>
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <CategoryIcon className={`w-14 h-14 ${colorClass.split(' ').pop()} opacity-30`} />
                          </div>
                        )}
                        <div className="absolute top-3 right-3">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-semibold uppercase tracking-wider ${
                            product.source === 'warriorplus'
                              ? 'bg-orange-500/20 text-orange-400 border border-orange-500/20'
                              : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20'
                          }`}>
                            {product.source === 'warriorplus' ? 'W+' : 'Direct'}
                          </span>
                        </div>
                      </div>
                      <div className="p-5">
                        <h4 className="text-white font-semibold text-base leading-snug group-hover:text-emerald-400 transition-colors line-clamp-1">
                          {product.name}
                        </h4>
                        <p className="mt-2 text-slate-400 text-xs sm:text-sm leading-relaxed line-clamp-2">
                          {product.description}
                        </p>
                        <div className="mt-4 flex items-center justify-between">
                          <span className="text-lg font-bold text-white">${product.price}</span>
                          <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors">
                            Buy Details <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-20 bg-white/[0.01] border border-white/5 rounded-3xl">
                <p className="text-slate-500">No products match your search/filters.</p>
              </div>
            )}
          </main>

        </div>
      </div>

      <Footer />
    </div>
  );
}
