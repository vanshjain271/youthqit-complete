/**
 * Product Service
 * Handles product catalog, search, filters
 */

import { apiClient } from './api.service';
import { Product, Category, Brand, ApiResponse, PaginatedResponse } from '../types/api.types';

export interface ProductFilters {
  categoryId?: string;
  brandId?: string;
  search?: string;
  sortBy?: 'createdAt' | 'salePrice' | 'name';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

class ProductService {
  /**
   * Get products with filters and pagination
   */
  async getProducts(filters: ProductFilters = {}): Promise<PaginatedResponse<Product>> {
    const params = {
      page: filters.page || 1,
      limit: filters.limit || 20,
      ...(filters.categoryId && { categoryId: filters.categoryId }),
      ...(filters.brandId && { brandId: filters.brandId }),
      ...(filters.search && { search: filters.search }),
      ...(filters.sortBy && { sortBy: filters.sortBy }),
      ...(filters.sortOrder && { sortOrder: filters.sortOrder }),
    };

    const response = await apiClient.get<PaginatedResponse<Product>>('/products', { params });
    return response;
  }

  /**
   * Get single product by ID
   */
  async getProductById(productId: string): Promise<Product> {
    const response = await apiClient.get<ApiResponse<{ product: Product }>>(`/products/${productId}`);
    return response.product;
  }

  /**
   * Search products
   */
  async searchProducts(query: string, page: number = 1): Promise<PaginatedResponse<Product>> {
    return this.getProducts({ search: query, page });
  }

  /**
   * Get products by category
   */
  async getProductsByCategory(categoryId: string, page: number = 1): Promise<PaginatedResponse<Product>> {
    return this.getProducts({ categoryId, page });
  }

  /**
   * Get products by brand
   */
  async getProductsByBrand(brandId: string, page: number = 1): Promise<PaginatedResponse<Product>> {
    return this.getProducts({ brandId, page });
  }
}

export const productService = new ProductService();
