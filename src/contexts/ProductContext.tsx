import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Product, ProductSource } from '../types';
import { apiClient } from '../lib/apiClient';

interface ProductContextType {
  products: Product[];
  activeProducts: Product[];
  getProduct: (id: string) => Product | undefined;
  getBySource: (source: ProductSource) => Product[];
  createProduct: (data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Product>;
  updateProduct: (id: string, data: Partial<Product>) => Promise<Product | undefined>;
  deleteProduct: (id: string) => Promise<boolean>;
  refreshProducts: () => Promise<void>;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export function ProductProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);

  const refreshProducts = useCallback(async () => {
    try {
      const token = localStorage.getItem('dv_token');
      let isAdmin = false;
      
      // Basic client-side pre-check for role to choose correct endpoint
      if (token) {
        try {
          const payload = JSON.parse(atob(token.split('.')[1]));
          isAdmin = payload.role === 'admin';
        } catch {}
      }

      // Fetch all products (including inactive) if admin, otherwise only active
      const url = isAdmin ? '/products?admin_view=true' : '/products';
      const list = await apiClient.get<Product[]>(url);
      setProducts(list);
    } catch (err) {
      console.error('Failed to load products from API:', err);
    }
  }, []);

  useEffect(() => {
    refreshProducts();
  }, [refreshProducts]);

  const activeProducts = products.filter((p) => p.isActive);

  const getProduct = useCallback((id: string) => {
    return products.find((p) => p.id === id);
  }, [products]);

  const getBySource = useCallback((source: ProductSource) => {
    return products.filter((p) => p.source === source);
  }, [products]);

  const createProduct = useCallback(
    async (data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => {
      const product = await apiClient.post<Product>('/products', data);
      await refreshProducts();
      return product;
    },
    [refreshProducts]
  );

  const updateProduct = useCallback(
    async (id: string, data: Partial<Product>) => {
      const product = await apiClient.put<Product>(`/products/${id}`, data);
      await refreshProducts();
      return product;
    },
    [refreshProducts]
  );

  const deleteProduct = useCallback(
    async (id: string) => {
      await apiClient.delete(`/products/${id}`);
      await refreshProducts();
      return true;
    },
    [refreshProducts]
  );

  return (
    <ProductContext.Provider
      value={{
        products,
        activeProducts,
        getProduct,
        getBySource,
        createProduct,
        updateProduct,
        deleteProduct,
        refreshProducts,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
}

export function useProducts(): ProductContextType {
  const context = useContext(ProductContext);
  if (!context) throw new Error('useProducts must be used within a ProductProvider');
  return context;
}
