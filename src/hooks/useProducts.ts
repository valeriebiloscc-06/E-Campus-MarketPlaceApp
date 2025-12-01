/**
 * Custom Hook: useProducts
 * Manages products state and API interactions
 */

import { useState, useEffect } from 'react';
import { apiService } from '../services/api';

interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  rating: number;
  description?: string;
}

export const useProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchResults, setSearchResults] = useState<Product[]>([]);

  // Fetch products on mount
  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    setError(null);
    const response = await apiService.getProducts();
    if (response.success && response.data) {
      setProducts(response.data);
    } else {
      setError(response.error || 'Failed to load products');
    }
    setLoading(false);
  };

  const getProductById = async (id: string) => {
    const response = await apiService.getProductById(id);
    if (response.success && response.data) {
      return response.data;
    }
    return null;
  };

  const searchProducts = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    setLoading(true);
    setError(null);
    const response = await apiService.searchProducts(query);
    if (response.success && response.data) {
      setSearchResults(response.data);
    } else {
      setError(response.error || 'Search failed');
    }
    setLoading(false);
  };

  const getCategories = async () => {
    const response = await apiService.getCategories();
    if (response.success && response.data) {
      return response.data;
    }
    return [];
  };

  const getProductsByCategory = async (categoryId: string) => {
    const response = await apiService.getProductsByCategory(categoryId);
    if (response.success && response.data) {
      return response.data;
    }
    return [];
  };

  return {
    products,
    searchResults,
    loading,
    error,
    loadProducts,
    getProductById,
    searchProducts,
    getCategories,
    getProductsByCategory,
  };
};
