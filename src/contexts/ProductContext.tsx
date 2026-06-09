import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Product, ProductSource } from '../types';
import { ProductStore } from '../lib/datastore';

interface ProductContextType {
  products: Product[];
  activeProducts: Product[];
  getProduct: (id: string) => Product | undefined;
  getBySource: (source: ProductSource) => Product[];
  createProduct: (data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => Product;
  updateProduct: (id: string, data: Partial<Product>) => Product | undefined;
  deleteProduct: (id: string) => boolean;
  refreshProducts: () => void;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export function ProductProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);

  const refreshProducts = useCallback(() => {
    setProducts(ProductStore.getAll());
  }, []);

  useEffect(() => {
    refreshProducts();
  }, [refreshProducts]);

  const activeProducts = products.filter((p) => p.isActive);

  const getProduct = useCallback((id: string) => ProductStore.getById(id), []);
  const getBySource = useCallback((source: ProductSource) => ProductStore.getBySource(source), []);

  const createProduct = useCallback(
    (data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => {
      const product = ProductStore.create(data);
      refreshProducts();
      return product;
    },
    [refreshProducts]
  );

  const updateProduct = useCallback(
    (id: string, data: Partial<Product>) => {
      const product = ProductStore.update(id, data);
      refreshProducts();
      return product;
    },
    [refreshProducts]
  );

  const deleteProduct = useCallback(
    (id: string) => {
      const result = ProductStore.delete(id);
      refreshProducts();
      return result;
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
