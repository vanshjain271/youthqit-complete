/**
 * Navigation Types - React Navigation Type Safety
 */

import { NavigatorScreenParams } from '@react-navigation/native';
import { StackScreenProps } from '@react-navigation/stack';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';

// ==================== ROOT STACK ====================
export type RootStackParamList = {
  Auth: undefined;
  Main: NavigatorScreenParams<MainTabParamList>;
  ProductDetails: { productId: string; addToCart?: boolean };
  Checkout: undefined;
  AddAddress: { addressId?: string; returnToCheckout?: boolean };
  AddressList: undefined;
  OrderDetails: { orderId: string };
  InvoiceViewer: { invoiceUrl: string; orderId: string };
};

export type RootStackScreenProps<T extends keyof RootStackParamList> = StackScreenProps<
  RootStackParamList,
  T
>;

// ==================== MAIN TAB ====================
export type MainTabParamList = {
  Home: undefined;
  Catalog: { categoryId?: string; brandId?: string; search?: string };
  Cart: undefined;
  Orders: undefined;
  Profile: undefined;
};

export type MainTabScreenProps<T extends keyof MainTabParamList> = BottomTabScreenProps<
  MainTabParamList,
  T
>;

// ==================== AUTH STACK ====================
export type AuthStackParamList = {
  Login: undefined;
  VerifyOTP: { phoneNumber: string };
};

export type AuthStackScreenProps<T extends keyof AuthStackParamList> = StackScreenProps<
  AuthStackParamList,
  T
>;

// ==================== DECLARE GLOBAL ====================
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
