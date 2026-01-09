/**
 * Auth Service - Authentication API calls
 */

import apiClient from './api.service';
import { AuthResponse, User } from '@types/api.types';

export interface SendOTPRequest {
  phone: string;
}

export interface VerifyOTPRequest {
  phone: string;
  otp: string;
}

export interface SendOTPResponse {
  success: boolean;
  message: string;
  isNewUser: boolean;
  devOtp?: string; // Only in development
}

class AuthService {
  /**
   * Send OTP to phone number
   */
  async sendOTP(phone: string): Promise<SendOTPResponse> {
    const response = await apiClient.post<SendOTPResponse>('/auth/send-otp', {
      phone,
    });
    return response;
  }

  /**
   * Verify OTP and get JWT token
   */
  async verifyOTP(phone: string, otp: string): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/auth/verify-otp', {
      phone,
      otp,
    });
    return response;
  }

  /**
   * Get current user profile
   */
  async getProfile(): Promise<{ success: boolean; user: User }> {
    const response = await apiClient.get<{ success: boolean; user: User }>('/users/me');
    return response;
  }

  /**
   * Update user profile
   */
  async updateProfile(updates: {
    name?: string;
    addresses?: any[];
  }): Promise<{ success: boolean; message: string; user: User }> {
    const response = await apiClient.put<{
      success: boolean;
      message: string;
      user: User;
    }>('/users/me', updates);
    return response;
  }
}

export const authService = new AuthService();
export default authService;
