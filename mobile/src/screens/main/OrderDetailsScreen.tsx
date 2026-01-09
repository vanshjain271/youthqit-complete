/**
 * OrderDetails Screen
 * 
 * Detailed view of a single order
 * Shows order items, status, address, and actions
 */

import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import FastImage from 'react-native-fast-image';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../types/navigation.types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchOrderById, cancelOrder, fetchInvoice } from '../../store/slices/orderSlice';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import whatsappService from '../../services/whatsapp.service';

type OrderDetailsNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'OrderDetails'
>;
type OrderDetailsRouteProp = RouteProp<RootStackParamList, 'OrderDetails'>;

interface OrderDetailsProps {
  navigation: OrderDetailsNavigationProp;
  route: OrderDetailsRouteProp;
}

const OrderDetailsScreen: React.FC<OrderDetailsProps> = ({ navigation, route }) => {
  const dispatch = useAppDispatch();
  const { selectedOrder, isLoading, invoice } = useAppSelector((state) => state.orders);
  const { orderId } = route.params;

  useEffect(() => {
    loadOrderDetails();
  }, [orderId]);

  const loadOrderDetails = async () => {
    await dispatch(fetchOrderById(orderId));
  };

  const handleCancelOrder = () => {
    Alert.alert(
      'Cancel Order',
      'Are you sure you want to cancel this order?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            const resultAction = await dispatch(
              cancelOrder({ orderId, reason: 'User requested cancellation' })
            );
            
            if (cancelOrder.fulfilled.match(resultAction)) {
              Alert.alert('Success', 'Order cancelled successfully', [{ text: 'OK' }]);
            } else {
              Alert.alert(
                'Error',
                resultAction.payload as string || 'Failed to cancel order',
                [{ text: 'OK' }]
              );
            }
          },
        },
      ]
    );
  };

  const handleWhatsAppInquiry = () => {
    if (selectedOrder) {
      whatsappService.openOrderInquiry(selectedOrder);
    }
  };

  const handleViewInvoice = async () => {
    if (selectedOrder?.invoiceUrl) {
      navigation.navigate('InvoiceViewer', {
        invoiceUrl: selectedOrder.invoiceUrl,
        orderId: selectedOrder._id,
      });
    } else {
      // Fetch invoice if not already present
      const resultAction = await dispatch(fetchInvoice(orderId));
      if (fetchInvoice.fulfilled.match(resultAction)) {
        const invoiceUrl = (resultAction.payload as any).url;
        navigation.navigate('InvoiceViewer', {
          invoiceUrl,
          orderId,
        });
      }
    }
  };

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'PENDING':
        return COLORS.warning;
      case 'CONFIRMED':
      case 'PROCESSING':
        return COLORS.info;
      case 'SHIPPED':
        return COLORS.primary;
      case 'DELIVERED':
        return COLORS.success;
      case 'CANCELLED':
      case 'FAILED':
        return COLORS.error;
      default:
        return COLORS.textSecondary;
    }
  };

  const formatDate = (date: string): string => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading || !selectedOrder) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading order details...</Text>
      </View>
    );
  }

  const order = selectedOrder;
  const canCancel = ['PENDING', 'CONFIRMED'].includes(order.status);
  const canViewInvoice = order.status === 'DELIVERED';

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Order Header */}
        <Card style={styles.headerCard}>
          <View style={styles.orderHeader}>
            <View>
              <Text style={styles.orderNumber}>Order #{order.orderNumber}</Text>
              <Text style={styles.orderDate}>{formatDate(order.createdAt)}</Text>
            </View>
            <View
              style={[styles.statusBadge, { backgroundColor: getStatusColor(order.status) }]}
            >
              <Text style={styles.statusText}>
                {order.status.replace(/_/g, ' ')}
              </Text>
            </View>
          </View>
        </Card>

        {/* Order Items */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Items</Text>
          {order.items.map((item, index) => (
            <Card key={index} style={styles.itemCard}>
              <View style={styles.itemContent}>
                {item.product.images && item.product.images.length > 0 ? (
                  <FastImage
                    source={{
                      uri: item.product.images[0],
                      priority: FastImage.priority.normal,
                    }}
                    style={styles.itemImage}
                    resizeMode={FastImage.resizeMode.cover}
                  />
                ) : (
                  <View style={styles.imagePlaceholder}>
                    <Text style={styles.imagePlaceholderText}>No Image</Text>
                  </View>
                )}
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName}>{item.product.name}</Text>
                  {item.variant && (
                    <Text style={styles.itemVariant}>
                      Variant: {item.variant.name} - {item.variant.value}
                    </Text>
                  )}
                  <Text style={styles.itemPrice}>
                    ₹{item.price.toFixed(2)} × {item.quantity}
                  </Text>
                  <Text style={styles.itemTotal}>
                    Total: ₹{(item.price * item.quantity).toFixed(2)}
                  </Text>
                </View>
              </View>
            </Card>
          ))}
        </View>

        {/* Delivery Address */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Delivery Address</Text>
          <Card>
            <Text style={styles.addressName}>{order.shippingAddress.name}</Text>
            <Text style={styles.addressPhone}>{order.shippingAddress.phone}</Text>
            <Text style={styles.addressText}>{order.shippingAddress.addressLine1}</Text>
            {order.shippingAddress.addressLine2 && (
              <Text style={styles.addressText}>{order.shippingAddress.addressLine2}</Text>
            )}
            <Text style={styles.addressText}>
              {order.shippingAddress.city}, {order.shippingAddress.state} -{' '}
              {order.shippingAddress.pincode}
            </Text>
          </Card>
        </View>

        {/* Payment Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Information</Text>
          <Card>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Payment Mode</Text>
              <Text style={styles.summaryValue}>
                {order.paymentMode === 'PREPAID' ? 'Prepaid' : 'Cash on Delivery'}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Payment Status</Text>
              <Text
                style={[
                  styles.summaryValue,
                  { color: order.paymentStatus === 'PAID' ? COLORS.success : COLORS.warning },
                ]}
              >
                {order.paymentStatus}
              </Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>₹{order.subtotal.toFixed(2)}</Text>
            </View>
            {order.discount > 0 && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Discount</Text>
                <Text style={[styles.summaryValue, { color: COLORS.success }]}>
                  -₹{order.discount.toFixed(2)}
                </Text>
              </View>
            )}
            {order.tax > 0 && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Tax</Text>
                <Text style={styles.summaryValue}>₹{order.tax.toFixed(2)}</Text>
              </View>
            )}
            <View style={styles.divider} />
            <View style={styles.summaryRow}>
              <Text style={styles.totalLabel}>Total Amount</Text>
              <Text style={styles.totalValue}>₹{order.totalAmount.toFixed(2)}</Text>
            </View>
          </Card>
        </View>

        {/* Actions */}
        <View style={styles.actionsContainer}>
          <Button
            title="WhatsApp Inquiry"
            variant="outline"
            onPress={handleWhatsAppInquiry}
            style={styles.actionButton}
          />

          {canViewInvoice && (
            <Button
              title="View Invoice"
              variant="outline"
              onPress={handleViewInvoice}
              style={styles.actionButton}
            />
          )}

          {canCancel && (
            <Button
              title="Cancel Order"
              variant="danger"
              onPress={handleCancelOrder}
              style={styles.actionButton}
            />
          )}
        </View>
      </ScrollView>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  loadingText: {
    marginTop: SPACING.md,
    fontSize: TYPOGRAPHY.fontSize.md,
    color: COLORS.textSecondary,
  },
  headerCard: {
    margin: SPACING.lg,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  orderNumber: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  orderDate: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    color: COLORS.textSecondary,
  },
  statusBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: SPACING.radius.sm,
  },
  statusText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: COLORS.white,
    textTransform: 'uppercase',
  },
  section: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  itemCard: {
    marginBottom: SPACING.md,
  },
  itemContent: {
    flexDirection: 'row',
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: SPACING.radius.md,
    marginRight: SPACING.md,
  },
  imagePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: SPACING.radius.md,
    backgroundColor: COLORS.borderLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  imagePlaceholderText: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    color: COLORS.textSecondary,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: TYPOGRAPHY.fontSize.md,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  itemVariant: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  itemPrice: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  itemTotal: {
    fontSize: TYPOGRAPHY.fontSize.md,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: COLORS.primary,
  },
  addressName: {
    fontSize: TYPOGRAPHY.fontSize.md,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  addressPhone: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  addressText: {
    fontSize: TYPOGRAPHY.fontSize.md,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    color: COLORS.textPrimary,
    lineHeight: TYPOGRAPHY.fontSize.md * 1.5,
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
  actionsContainer: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  actionButton: {
    marginBottom: SPACING.md,
  },
});

export default OrderDetailsScreen;
