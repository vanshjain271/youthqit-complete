/**
 * Cart Service
 * Handles cart CRUD operations
 */

import { apiClient } from './api.service';
import { Cart, ApiResponse } from '../types/api.types';

export interface AddToCartPayload {
  productId: string;
  variantId?: string;
  quantity: number;
}

export interface UpdateCartItemPayload {
  itemId: string;
  quantity: number;
}

class CartService {
  /**
   * Get user's cart
   */
  async getCart(): Promise<Cart> {
    const response = await apiClient.get<ApiResponse<{ cart: Cart }>>('/cart');
    return response.cart;
  }

  /**
   * Add item to cart
   */
  async addItem(payload: AddToCartPayload): Promise<Cart> {
    const response = await apiClient.post<ApiResponse<{ cart: Cart }>>('/cart/items', payload);
    return response.cart;
  }

  /**
   * Update cart item quantity
   */
  async updateItemQuantity(payload: UpdateCartItemPayload): Promise<Cart> {
    const { itemId, quantity } = payload;
    const response = await apiClient.put<ApiResponse<{ cart: Cart }>>(
      `/cart/items/${itemId}`,
      { quantity }
    );
    return response.cart;
  }

  /**
   * Remove item from cart
   */
  async removeItem(itemId: string): Promise<Cart> {
    const response = await apiClient.delete<ApiResponse<{ cart: Cart }>>(`/cart/items/${itemId}`);
    return response.cart;
  }

  /**
   * Clear entire cart
   */
  async clearCart(): Promise<void> {
    await apiClient.delete('/cart');
  }
}

export const cartService = new CartService();
