import React, { useState } from 'react';
import {
  Plus, Search, Edit2, Trash2, X, Package, ExternalLink,
  ToggleLeft, ToggleRight, Eye, EyeOff
} from 'lucide-react';
import { useProducts } from '../../contexts/ProductContext';
import { useToast } from '../../contexts/ToastContext';
import { Product, ProductSource } from '../../types';

interface ProductFormData {
  name: string;
  description: string;
  price: string;
  category: string;
  imageUrl: string;
  images: string;
  downloadUrl: string;
  isActive: boolean;
  source: ProductSource;
  warriorPlusId: string;
  affiliateLink: string;
  jvPageUrl: string;
  paymentLink: string;
}

const emptyForm: ProductFormData = {
  name: '',
  description: '',
  price: '',
  category: 'eBooks',
  imageUrl: '',
  images: '',
  downloadUrl: '',
  isActive: true,
  source: 'internal',
  warriorPlusId: '',
  affiliateLink: '',
  jvPageUrl: '',
  paymentLink: '',
};

const categories = ['eBooks', 'Courses', 'Templates', 'Software'];

export default function ProductManager() {
  const { products, createProduct, updateProduct, deleteProduct } = useProducts();
  const { addToast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormData>(emptyForm);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const openCreate = () => {
    setForm(emptyForm);
    setEditingId(null);
    setModalOpen(true);
  };

  const openEdit = (product: Product) => {
    setForm({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      category: product.category,
      imageUrl: product.imageUrl,
      images: product.images ? product.images.join(', ') : '',
      downloadUrl: product.downloadUrl,
      isActive: product.isActive,
      source: product.source,
      warriorPlusId: product.warriorPlusId || '',
      affiliateLink: product.affiliateLink || '',
      jvPageUrl: product.jvPageUrl || '',
      paymentLink: product.paymentLink || '',
    });
    setEditingId(product.id);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const imagesArray = form.images
      ? form.images.split(',').map((img) => img.trim()).filter(Boolean)
      : [];

    const productData = {
      name: form.name,
      description: form.description,
      price: parseFloat(form.price) || 0,
      category: form.category,
      imageUrl: form.imageUrl,
      images: imagesArray,
      downloadUrl: form.downloadUrl,
      isActive: form.isActive,
      source: form.source,
      warriorPlusId: form.source === 'warriorplus' ? form.warriorPlusId : undefined,
      affiliateLink: form.source === 'warriorplus' ? form.affiliateLink : undefined,
      jvPageUrl: form.source === 'warriorplus' ? form.jvPageUrl : undefined,
      paymentLink: form.source === 'internal' ? form.paymentLink : undefined,
    };

    if (editingId) {
      updateProduct(editingId, productData);
      addToast({ type: 'success', title: 'Product updated', message: `"${form.name}" has been updated successfully.` });
    } else {
      createProduct(productData);
      addToast({ type: 'success', title: 'Product created', message: `"${form.name}" has been added to the catalog.` });
    }
    setModalOpen(false);
  };

  const handleDelete = async (id: string) => {
    const product = products.find((p) => p.id === id);
    try {
      await deleteProduct(id);
      addToast({ type: 'success', title: 'Product deleted', message: `"${product?.name}" has been removed.` });
    } catch (err: any) {
      console.error(err);
      addToast({ type: 'error', title: 'Delete failed', message: err.message || 'An error occurred while deleting the product.' });
    } finally {
      setDeleteConfirm(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Product Manager</h2>
          <p className="text-sm text-slate-400 mt-1">{products.length} products total</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold rounded-xl transition-all shadow-lg shadow-emerald-600/20"
        >
          <Plus className="w-4 h-4" />
          Add Product
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-sm"
          placeholder="Search products by name or category..."
        />
      </div>

      {/* Products Table */}
      <div className="bg-white/[0.03] border border-white/10 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/5">
                <th className="text-left px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Product</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Price</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Category</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Source</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                <th className="text-right px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredProducts.map((product) => (
                <tr key={product.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                        <Package className="w-5 h-5 text-emerald-400" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white truncate">{product.name}</p>
                        <p className="text-xs text-slate-500 truncate max-w-[200px]">{product.description}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-white font-semibold">${product.price}</td>
                  <td className="px-6 py-4 text-sm text-slate-400">{product.category}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-md text-[10px] font-semibold uppercase ${
                      product.source === 'warriorplus'
                        ? 'bg-orange-500/10 text-orange-400'
                        : 'bg-emerald-500/10 text-emerald-400'
                    }`}>
                      {product.source === 'warriorplus' ? 'WarriorPlus' : 'Internal'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`flex items-center gap-1.5 text-xs font-medium ${
                      product.isActive ? 'text-emerald-400' : 'text-slate-500'
                    }`}>
                      {product.isActive ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      {product.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEdit(product)}
                        className="p-2 rounded-lg text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 transition-all"
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      {deleteConfirm === product.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleDelete(product.id)}
                            className="px-2 py-1 rounded text-xs bg-red-500/20 text-red-400 hover:bg-red-500/30"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(null)}
                            className="px-2 py-1 rounded text-xs bg-white/5 text-slate-400"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDeleteConfirm(product.id)}
                          className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500 text-sm">
                    No products found. Create your first product to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setModalOpen(false)} />
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-navy-900 border border-white/10 rounded-2xl shadow-2xl animate-fade-in">
            {/* Modal Header */}
            <div className="sticky top-0 z-10 bg-navy-900 px-6 py-4 border-b border-white/5 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">
                {editingId ? 'Edit Product' : 'Create New Product'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="p-2 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Source Toggle */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-3">Product Source</label>
                <div className="flex rounded-xl bg-white/5 border border-white/10 p-1">
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, source: 'internal' })}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-medium transition-all ${
                      form.source === 'internal'
                        ? 'bg-emerald-600 text-white shadow-lg'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {form.source === 'internal' ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                    Internal (Stripe)
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, source: 'warriorplus' })}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-medium transition-all ${
                      form.source === 'warriorplus'
                        ? 'bg-orange-600 text-white shadow-lg'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {form.source === 'warriorplus' ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                    WarriorPlus
                  </button>
                </div>
              </div>

              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Product Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-sm"
                  placeholder="e.g., Ultimate SEO Mastery Guide"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-sm resize-none"
                  rows={3}
                  placeholder="Describe your product..."
                  required
                />
              </div>

              {/* Price & Category */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Price (USD)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-sm"
                    placeholder="29.99"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-sm"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat} className="bg-navy-900">{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Download URL */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Download URL / File Path</label>
                <input
                  type="text"
                  value={form.downloadUrl}
                  onChange={(e) => setForm({ ...form, downloadUrl: e.target.value })}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-sm"
                  placeholder="/downloads/my-product.zip"
                />
              </div>

              {/* Product Photos */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Main Product Image URL</label>
                  <input
                    type="url"
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-sm"
                    placeholder="e.g., https://images.unsplash.com/photo-..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Additional Photo URLs (comma-separated)</label>
                  <input
                    type="text"
                    value={form.images}
                    onChange={(e) => setForm({ ...form, images: e.target.value })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-sm"
                    placeholder="url1, url2, url3"
                  />
                </div>
              </div>

              {/* Payment Link for Internal Products */}
              {form.source === 'internal' && (
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Payment Link / Custom Checkout URL (Optional)</label>
                  <input
                    type="url"
                    value={form.paymentLink}
                    onChange={(e) => setForm({ ...form, paymentLink: e.target.value })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-sm"
                    placeholder="e.g., https://buy.stripe.com/..."
                  />
                  <p className="text-xs text-slate-500 mt-1.5">If left blank, the built-in Stripe simulation checkout page will be used.</p>
                </div>
              )}

              {/* WarriorPlus Fields (Affiliate Link Only) */}
              {form.source === 'warriorplus' && (
                <div className="space-y-4 p-4 rounded-xl bg-orange-500/5 border border-orange-500/20">
                  <h4 className="text-sm font-semibold text-orange-400 flex items-center gap-2">
                    <ExternalLink className="w-4 h-4" />
                    WarriorPlus Configuration
                  </h4>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Affiliate Link</label>
                    <input
                      type="url"
                      value={form.affiliateLink}
                      onChange={(e) => setForm({ ...form, affiliateLink: e.target.value })}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-orange-500/50 text-sm"
                      placeholder="https://warriorplus.com/o2/a/..."
                      required
                    />
                  </div>
                </div>
              )}

              {/* Active Toggle */}
              <div className="flex items-center justify-between p-4 rounded-xl bg-white/[0.03] border border-white/10">
                <div>
                  <p className="text-sm font-medium text-white">Put product live to the market</p>
                  <p className="text-xs text-slate-500 mt-0.5">Product will be visible in the marketplace and catalog when live</p>
                </div>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, isActive: !form.isActive })}
                  className={`relative w-12 h-6 rounded-full transition-colors duration-200 ${
                    form.isActive ? 'bg-emerald-600' : 'bg-white/10'
                  }`}
                >
                  <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-transform duration-200 ${
                    form.isActive ? 'left-[26px]' : 'left-0.5'
                  }`} />
                </button>
              </div>

              {/* Submit */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 py-3 px-4 border border-white/10 text-slate-300 rounded-xl hover:bg-white/5 transition-all text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl transition-all shadow-lg shadow-emerald-600/20 text-sm font-semibold"
                >
                  {editingId ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
