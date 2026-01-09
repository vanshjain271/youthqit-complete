/**
 * Order Service
 * Handles order creation, payment, and tracking
 */

import { apiClient } from './api.service';
import { Order, Invoice, ApiResponse, PaginatedResponse, Address } from '../types/api.types';

export interface CreateOrderPayload {
  items: Array<{
    productId: string;
    variantId?: string;
    quantity: number;
  }>;
  shippingAddress: Address;
  paymentMode: 'FULL_PAYMENT' | 'COD_PARTIAL';
}

export interface InitiatePaymentResponse {
  razorpayOrderId: string;
  amount: number;
  currency: string;
  keyId: string;
  order: Order;
}

export interface VerifyPaymentPayload {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

class OrderService {
  /**
   * Create order with stock reservation
   */
  async createOrder(payload: CreateOrderPayload): Promise<{ order: Order; amountToPay: number }> {
    const response = await apiClient.post<ApiResponse<{ order: Order; amountToPay: number }>>(
      '/orders',
      payload
    );
    return { order: response.order, amountToPay: response.amountToPay };
  }

  /**
   * Initiate Razorpay payment
   */
  async initiatePayment(orderId: string): Promise<InitiatePaymentResponse> {
    const response = await apiClient.post<ApiResponse<InitiatePaymentResponse>>(
      `/orders/${orderId}/initiate-payment`
    );
    return response as InitiatePaymentResponse;
  }

  /**
   * Verify Razorpay payment
   */
  async verifyPayment(orderId: string, payload: VerifyPaymentPayload): Promise<{ order: Order; invoice: Invoice }> {
    const response = await apiClient.post<ApiResponse<{ order: Order; invoice: Invoice }>>(
      `/orders/${orderId}/verify-payment`,
      payload
    );
    return { order: response.order, invoice: response.invoice };
  }

  /**
   * Handle payment failure
   */
  async paymentFailed(orderId: string, reason: string): Promise<Order> {
    const response = await apiClient.post<ApiResponse<{ order: Order }>>(
      `/orders/${orderId}/payment-failed`,
      { reason }
    );
    return response.order;
  }

  /**
   * Get my orders
   */
  async getMyOrders(page: number = 1, limit: number = 20, status?: string): Promise<PaginatedResponse<Order>> {
    const params: any = { page, limit };
    if (status) params.status = status;

    const response = await apiClient.get<PaginatedResponse<Order>>('/orders/my', { params });
    return response;
  }

  /**
   * Get order by ID
   */
  async getOrderById(orderId: string): Promise<Order> {
    const response = await apiClient.get<ApiResponse<{ order: Order }>>(`/orders/${orderId}`);
    return response.order;
  }

  /**
   * Cancel order
   */
  async cancelOrder(orderId: string, reason: string): Promise<Order> {
    const response = await apiClient.post<ApiResponse<{ order: Order }>>(
      `/orders/${orderId}/cancel`,
      { reason }
    );
    return response.order;
  }

  /**
   * Get invoice for order
   */
  async getInvoice(orderId: string): Promise<Invoice> {
    const response = await apiClient.get<ApiResponse<{ invoice: Invoice }>>(`/invoices/order/${orderId}`);
    return response.invoice;
  }
}

export const orderService = new OrderService();
