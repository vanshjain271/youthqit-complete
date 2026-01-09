/**
 * Root Navigator
 * 
 * Root navigation component that manages auth state
 * Switches between Auth and Main navigators
 */

import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation.types';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { loadStoredAuth } from '../store/slices/authSlice';
import { COLORS, TYPOGRAPHY } from '../constants/theme';
import AuthNavigator from './AuthNavigator';
import MainTabNavigator from './MainTabNavigator';
import ProductDetailsScreen from '../screens/main/ProductDetailsScreen';
import CheckoutScreen from '../screens/main/CheckoutScreen';
import AddAddressScreen from '../screens/main/AddAddressScreen';
import AddressListScreen from '../screens/main/AddressListScreen';
import OrderDetailsScreen from '../screens/main/OrderDetailsScreen';
import InvoiceViewerScreen from '../screens/main/InvoiceViewerScreen';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';

const Stack = createNativeStackNavigator<RootStackParamList>();

const RootNavigator: React.FC = () => {
  const dispatch = useAppDispatch();
  const { isAuthenticated, isLoading } = useAppSelector((state) => state.auth);

  useEffect(() => {
    // Load stored auth on app start
    dispatch(loadStoredAuth());
  }, [dispatch]);

  // Show loading screen while checking auth
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        {!isAuthenticated ? (
          // Auth Stack
          <Stack.Screen name="Auth" component={AuthNavigator} />
        ) : (
          // Main Stack
          <>
            <Stack.Screen name="Main" component={MainTabNavigator} />
            <Stack.Screen
              name="ProductDetails"
              component={ProductDetailsScreen}
              options={{
                headerShown: true,
                title: 'Product Details',
                headerStyle: {
                  backgroundColor: COLORS.white,
                },
                headerTintColor: COLORS.primary,
                headerTitleStyle: {
                  fontFamily: TYPOGRAPHY.fontFamily.bold,
                  fontSize: TYPOGRAPHY.fontSize.lg,
                },
                headerShadowVisible: false,
              }}
            />
            <Stack.Screen
              name="Checkout"
              component={CheckoutScreen}
              options={{
                headerShown: true,
                title: 'Checkout',
                headerStyle: {
                  backgroundColor: COLORS.white,
                },
                headerTintColor: COLORS.primary,
                headerTitleStyle: {
                  fontFamily: TYPOGRAPHY.fontFamily.bold,
                  fontSize: TYPOGRAPHY.fontSize.lg,
                },
                headerShadowVisible: false,
              }}
            />
            <Stack.Screen
              name="AddAddress"
              component={AddAddressScreen}
              options={{
                headerShown: true,
                title: 'Add Address',
                headerStyle: {
                  backgroundColor: COLORS.white,
                },
                headerTintColor: COLORS.primary,
                headerTitleStyle: {
                  fontFamily: TYPOGRAPHY.fontFamily.bold,
                  fontSize: TYPOGRAPHY.fontSize.lg,
                },
                headerShadowVisible: false,
              }}
            />
            <Stack.Screen
              name="AddressList"
              component={AddressListScreen}
              options={{
                headerShown: true,
                title: 'Manage Addresses',
                headerStyle: {
                  backgroundColor: COLORS.white,
                },
                headerTintColor: COLORS.primary,
                headerTitleStyle: {
                  fontFamily: TYPOGRAPHY.fontFamily.bold,
                  fontSize: TYPOGRAPHY.fontSize.lg,
                },
                headerShadowVisible: false,
              }}
            />
            <Stack.Screen
              name="OrderDetails"
              component={OrderDetailsScreen}
              options={{
                headerShown: true,
                title: 'Order Details',
                headerStyle: {
                  backgroundColor: COLORS.white,
                },
                headerTintColor: COLORS.primary,
                headerTitleStyle: {
                  fontFamily: TYPOGRAPHY.fontFamily.bold,
                  fontSize: TYPOGRAPHY.fontSize.lg,
                },
                headerShadowVisible: false,
              }}
            />
            <Stack.Screen
              name="InvoiceViewer"
              component={InvoiceViewerScreen}
              options={{
                headerShown: true,
                title: 'Invoice',
                headerStyle: {
                  backgroundColor: COLORS.white,
                },
                headerTintColor: COLORS.primary,
                headerTitleStyle: {
                  fontFamily: TYPOGRAPHY.fontFamily.bold,
                  fontSize: TYPOGRAPHY.fontSize.lg,
                },
                headerShadowVisible: false,
              }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  loadingText: {
    marginTop: 16,
    fontSize: TYPOGRAPHY.fontSize.md,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    color: COLORS.textSecondary,
  },
});

export default RootNavigator;
