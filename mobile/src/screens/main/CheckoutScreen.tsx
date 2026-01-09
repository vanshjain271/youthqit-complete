/**
 * Checkout Screen
 * 
 * Complete checkout flow with address selection and payment
 * Integrates with Razorpay for payment processing
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../types/navigation.types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchAddresses, selectAddress } from '../../store/slices/addressSlice';
import { createOrder, initiatePayment, verifyPayment, handlePaymentFailure } from '../../store/slices/orderSlice';
import { fetchCart, clearCart } from '../../store/slices/cartSlice';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import AddressCard from '../../components/address/AddressCard';
import razorpayService from '../../services/razorpay.service';

type CheckoutScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Checkout'>;

interface CheckoutScreenProps {
  navigation: CheckoutScreenNavigationProp;
}

const CheckoutScreen: React.FC<CheckoutScreenProps> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  
  const { cart } = useAppSelector((state) => state.cart);
  const { addresses, selectedAddress } = useAppSelector((state) => state.address);
  const { user } = useAppSelector((state) => state.auth);
  const { currentOrder, paymentData, isLoading } = useAppSelector((state) => state.orders);

  const [paymentMode, setPaymentMode] = useState<'PREPAID' | 'COD'>('PREPAID');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    await dispatch(fetchCart());
    await dispatch(fetchAddresses());
  };

  const handleAddressSelect = (addressId: string) => {
    const address = addresses.find((addr) => addr._id === addressId);
    if (address) {
      dispatch(selectAddress(address));
    }
  };

  const handleAddNewAddress = () => {
    navigation.navigate('AddAddress', { returnToCheckout: true });
  };

  const handlePlaceOrder = async () => {
    // Validation
    if (!selectedAddress) {
      Alert.alert('Error', 'Please select a delivery address', [{ text: 'OK' }]);
      return;
    }

    if (!cart || cart.items.length === 0) {
      Alert.alert('Error', 'Your cart is empty', [{ text: 'OK' }]);
      return;
    }

    setIsProcessing(true);

    try {
      // Step 1: Create order
      const createOrderResult = await dispatch(
        createOrder({
          items: cart.items.map((item) => ({
            productId: item.product._id,
            variantId: item.variant?._id,
            quantity: item.quantity,
          })),
          shippingAddress: selectedAddress._id,
          paymentMode,
        })
      );

      if (createOrder.rejected.match(createOrderResult)) {
        Alert.alert('Error', createOrderResult.payload as string || 'Failed to create order', [
          { text: 'OK' },
        ]);
        setIsProcessing(false);
        return;
      }

      const orderId = (createOrderResult.payload as any)._id;

      // Step 2: Handle payment based on mode
      if (paymentMode === 'PREPAID') {
        await handlePrepaidPayment(orderId);
      } else {
        // COD - Order is confirmed immediately
        Alert.alert(
          'Order Placed!',
          'Your order has been placed successfully. You can pay on delivery.',
          [
            {
              text: 'View Order',
              onPress: () => {
                dispatch(clearCart());
                navigation.reset({
                  index: 0,
                  routes: [
                    { name: 'Main' },
                    { name: 'OrderDetails', params: { orderId } },
                  ],
                });
              },
            },
          ]
        );
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.', [{ text: 'OK' }]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePrepaidPayment = async (orderId: string) => {
    try {
      // Step 1: Initiate payment (get Razorpay order details)
      const paymentResult = await dispatch(initiatePayment(orderId));

      if (initiatePayment.rejected.match(paymentResult)) {
        Alert.alert('Error', paymentResult.payload as string || 'Failed to initiate payment', [
          { text: 'OK' },
        ]);
        return;
      }

      const razorpayData = paymentResult.payload as any;

      // Step 2: Open Razorpay checkout
      const checkoutResult = await razorpayService.openCheckout({
        orderId: razorpayData.razorpayOrderId,
        amount: razorpayData.amount,
        currency: 'INR',
        name: 'YouthQit',
        description: `Order ${orderId.slice(-8)}`,
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
          contact: user?.phone || '',
        },
        theme: {
          color: COLORS.primary,
        },
      });

      if (checkoutResult.success) {
        // Step 3: Verify payment
        const verifyResult = await dispatch(
          verifyPayment({
            orderId,
            razorpayOrderId: checkoutResult.data.razorpay_order_id,
            razorpayPaymentId: checkoutResult.data.razorpay_payment_id,
            razorpaySignature: checkoutResult.data.razorpay_signature,
          })
        );

        if (verifyPayment.fulfilled.match(verifyResult)) {
          // Payment successful
          Alert.alert(
            'Payment Successful!',
            'Your order has been confirmed.',
            [
              {
                text: 'View Order',
                onPress: () => {
                  dispatch(clearCart());
                  navigation.reset({
                    index: 0,
                    routes: [
                      { name: 'Main' },
                      { name: 'OrderDetails', params: { orderId } },
                    ],
                  });
                },
              },
            ]
          );
        } else {
          Alert.alert('Error', 'Payment verification failed', [{ text: 'OK' }]);
        }
      } else {
        // Payment failed
        await dispatch(
          handlePaymentFailure({
            orderId,
            reason: checkoutResult.error.description,
          })
        );

        razorpayService.showPaymentError(checkoutResult.error);
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Payment failed', [{ text: 'OK' }]);
    }
  };

  if (!cart || cart.items.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>Your cart is empty</Text>
        <Button
          title="Browse Products"
          onPress={() => navigation.navigate('Main')}
          style={styles.browseButton}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Delivery Address Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Delivery Address</Text>
            <TouchableOpacity onPress={handleAddNewAddress}>
              <Text style={styles.addNewText}>+ Add New</Text>
            </TouchableOpacity>
          </View>

          {addresses.length === 0 ? (
            <Card padding="lg">
              <Text style={styles.noAddressText}>No addresses found</Text>
              <Button
                title="Add Address"
                onPress={handleAddNewAddress}
                style={styles.addButton}
              />
            </Card>
          ) : (
            addresses.map((address) => (
              <AddressCard
                key={address._id}
                address={address}
                selected={selectedAddress?._id === address._id}
                onSelect={() => handleAddressSelect(address._id)}
              />
            ))
          )}
        </View>

        {/* Payment Mode Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Mode</Text>
          
          <TouchableOpacity
            style={[styles.paymentOption, paymentMode === 'PREPAID' && styles.paymentOptionSelected]}
            onPress={() => setPaymentMode('PREPAID')}
          >
            <View style={[styles.radio, paymentMode === 'PREPAID' && styles.radioSelected]}>
              {paymentMode === 'PREPAID' && <View style={styles.radioInner} />}
            </View>
            <View style={styles.paymentInfo}>
              <Text style={styles.paymentTitle}>Pay Online (Prepaid)</Text>
              <Text style={styles.paymentSubtitle}>UPI, Cards, Wallets & More</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.paymentOption, paymentMode === 'COD' && styles.paymentOptionSelected]}
            onPress={() => setPaymentMode('COD')}
          >
            <View style={[styles.radio, paymentMode === 'COD' && styles.radioSelected]}>
              {paymentMode === 'COD' && <View style={styles.radioInner} />}
            </View>
            <View style={styles.paymentInfo}>
              <Text style={styles.paymentTitle}>Cash on Delivery</Text>
              <Text style={styles.paymentSubtitle}>Pay when you receive</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Order Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Summary</Text>
          <Card>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Items ({cart.items.length})</Text>
              <Text style={styles.summaryValue}>₹{cart.subtotal.toFixed(2)}</Text>
            </View>
            {cart.discount > 0 && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Discount</Text>
                <Text style={[styles.summaryValue, styles.discountValue]}>
                  -₹{cart.discount.toFixed(2)}
                </Text>
              </View>
            )}
            {cart.tax > 0 && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Tax</Text>
                <Text style={styles.summaryValue}>₹{cart.tax.toFixed(2)}</Text>
              </View>
            )}
            <View style={styles.divider} />
            <View style={styles.summaryRow}>
              <Text style={styles.totalLabel}>Total Amount</Text>
              <Text style={styles.totalValue}>₹{cart.total.toFixed(2)}</Text>
            </View>
          </Card>
        </View>
      </ScrollView>

      {/* Bottom Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.totalContainer}>
          <Text style={styles.bottomTotalLabel}>Total</Text>
          <Text style={styles.bottomTotalValue}>₹{cart.total.toFixed(2)}</Text>
        </View>
        <Button
          title={isProcessing ? 'Processing...' : 'Place Order'}
          variant="primary"
          size="large"
          onPress={handlePlaceOrder}
          loading={isProcessing || isLoading}
          disabled={!selectedAddress || isProcessing || isLoading}
          style={styles.placeOrderButton}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  emptyText: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    color: COLORS.textSecondary,
    marginBottom: SPACING.lg,
  },
  browseButton: {
    minWidth: 200,
  },
  section: {
    padding: SPACING.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: COLORS.textPrimary,
  },
  addNewText: {
    fontSize: TYPOGRAPHY.fontSize.md,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    color: COLORS.primary,
  },
  noAddressText: {
    fontSize: TYPOGRAPHY.fontSize.md,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  addButton: {
    marginTop: SPACING.sm,
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: SPACING.radius.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
    marginBottom: SPACING.md,
  },
  paymentOptionSelected: {
    borderColor: COLORS.primary,
    borderWidth: 2,
  },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  radioSelected: {
    borderColor: COLORS.primary,
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.primary,
  },
  paymentInfo: {
    flex: 1,
  },
  paymentTitle: {
    fontSize: TYPOGRAPHY.fontSize.md,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  paymentSubtitle: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    color: COLORS.textSecondary,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  summaryLabel: {
    fontSize: TYPOGRAPHY.fontSize.md,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    color: COLORS.textSecondary,
  },
  summaryValue: {
    fontSize: TYPOGRAPHY.fontSize.md,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    color: COLORS.textPrimary,
  },
  discountValue: {
    color: COLORS.success,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.sm,
  },
  totalLabel: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: COLORS.textPrimary,
  },
  totalValue: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: COLORS.primary,
  },
  bottomBar: {
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  bottomTotalLabel: {
    fontSize: TYPOGRAPHY.fontSize.md,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    color: COLORS.textSecondary,
  },
  bottomTotalValue: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: COLORS.primary,
  },
  placeOrderButton: {},
});

export default CheckoutScreen;
