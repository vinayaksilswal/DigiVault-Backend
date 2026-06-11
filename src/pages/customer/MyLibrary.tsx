import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Package, Calendar, ExternalLink, BookOpen, Palette, Code, Video } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useOrders } from '../../contexts/OrderContext';
import { apiClient, API_BASE_URL } from '../../lib/apiClient';

const categoryIcons: Record<string, React.ElementType> = {
  'eBooks': BookOpen,
  'Templates': Palette,
  'Software': Code,
  'Courses': Video,
};

const categoryColors: Record<string, string> = {
  'eBooks': 'from-blue-500 to-indigo-500',
  'Templates': 'from-purple-500 to-pink-500',
  'Software': 'from-amber-500 to-orange-500',
  'Courses': 'from-emerald-500 to-teal-500',
};

interface DownloadLink {
  id: string;
  productId: string;
  token: string;
}

export default function MyLibrary() {
  const { user } = useAuth();
  const { getOrdersByUser } = useOrders();
  const [downloadLinks, setDownloadLinks] = useState<DownloadLink[]>([]);
  const [loadingLinks, setLoadingLinks] = useState(true);

  // Load download tokens on mount
  useEffect(() => {
    const fetchLinks = async () => {
      try {
        const links = await apiClient.get<DownloadLink[]>('/downloads/user');
        setDownloadLinks(links);
      } catch (err) {
        console.error('Failed to load download tokens:', err);
      } finally {
        setLoadingLinks(false);
      }
    };
    if (user) {
      fetchLinks();
    }
  }, [user]);

  if (!user) return null;

  const userOrders = getOrdersByUser(user.id).filter((o) => o.status === 'completed');
  const purchasedProducts = userOrders.map((order) => {
    const product = (order as any).product;
    return { order, product };
  }).filter((item) => item.product);

  const handleDownload = (productId: string, productName: string) => {
    const link = downloadLinks.find((l) => l.productId === productId);
    if (link) {
      // Direct the browser to the secure file streaming endpoint on our python server
      window.open(`${API_BASE_URL}/downloads/file/${link.token}`, '_blank');
    } else {
      alert(`Could not resolve download token for "${productName}". Please contact support.`);
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div>
        <h2 className="text-xl font-bold text-white">Welcome back, {user.name?.split(' ')[0]}! 👋</h2>
        <p className="text-sm text-slate-400 mt-1">
          You have {purchasedProducts.length} product{purchasedProducts.length !== 1 ? 's' : ''} in your vault
        </p>
      </div>

      {/* Product Grid */}
      {purchasedProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {purchasedProducts.map(({ order, product }) => {
            if (!product) return null;
            const CategoryIcon = categoryIcons[product.category] || Package;
            const gradient = categoryColors[product.category] || 'from-slate-500 to-slate-600';

            return (
              <div
                key={order.id}
                className="bg-white/[0.03] border border-white/10 rounded-2xl overflow-hidden hover:border-emerald-500/20 transition-all duration-300 group"
              >
                {/* Product header with gradient */}
                <div className={`h-32 bg-gradient-to-br ${gradient} relative overflow-hidden`}>
                  <div className="absolute inset-0 bg-black/20" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <CategoryIcon className="w-12 h-12 text-white/40" />
                  </div>
                  {/* Source badge */}
                  <div className="absolute top-3 right-3">
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-semibold uppercase tracking-wider ${
                      order.source === 'warriorplus'
                        ? 'bg-orange-500/30 text-orange-200 border border-orange-400/30'
                        : 'bg-emerald-500/30 text-emerald-200 border border-emerald-400/30'
                    }`}>
                      {order.source === 'warriorplus' ? 'WarriorPlus' : 'DigiVault'}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-5">
                  <h3 className="text-white font-semibold leading-tight">{product.name}</h3>
                  <p className="text-sm text-slate-400 mt-1.5 line-clamp-2">{product.description}</p>

                  {/* Meta */}
                  <div className="flex items-center gap-4 mt-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(order.createdAt).toLocaleDateString()}
                    </span>
                    <span className="flex items-center gap-1">
                      <Package className="w-3 h-3" />
                      {product.category}
                    </span>
                  </div>

                  {/* Download Button */}
                  <button
                    onClick={() => handleDownload(product.id, product.name)}
                    disabled={loadingLinks}
                    className="mt-4 w-full flex items-center justify-center gap-2 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-emerald-600/20 group-hover:shadow-emerald-500/30"
                  >
                    <Download className="w-4 h-4" />
                    Download
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16 bg-white/[0.02] border border-white/5 rounded-2xl">
          <Package className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <h3 className="text-white font-semibold text-lg">Your vault is empty</h3>
          <p className="text-slate-400 text-sm mt-2 max-w-sm mx-auto">
            Products you purchase will appear here for instant download.
          </p>
          <Link
            to="/marketplace"
            className="inline-flex items-center gap-2 mt-6 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold rounded-xl transition-all"
          >
            Browse Products
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
