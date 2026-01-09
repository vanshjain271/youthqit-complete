/**
 * OrderCard Component
 * 
 * Displays order summary in orders list
 * Shows order status, items count, total, and actions
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { OrderDetail } from '../../types/api.types';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import Card from '../ui/Card';

export interface OrderCardProps {
  order: OrderDetail;
  onPress: () => void;
  onViewInvoice?: () => void;
}

const OrderCard: React.FC<OrderCardProps> = ({ order, onPress, onViewInvoice }) => {
  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'PENDING':
        return COLORS.warning;
      case 'CONFIRMED':
        return COLORS.info;
      case 'PROCESSING':
        return COLORS.info;
      case 'SHIPPED':
        return COLORS.primary;
      case 'DELIVERED':
        return COLORS.success;
      case 'CANCELLED':
        return COLORS.error;
      case 'FAILED':
        return COLORS.error;
      default:
        return COLORS.textSecondary;
    }
  };

  const getStatusText = (status: string): string => {
    return status.replace(/_/g, ' ');
  };

  const formatDate = (date: string): string => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const statusColor = getStatusColor(order.status);
  const canViewInvoice = order.status === 'DELIVERED' && order.invoiceUrl;

  return (
    <Card variant="elevated" padding="md" onPress={onPress} style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.orderNumber}>#{order.orderNumber}</Text>
          <Text style={styles.orderDate}>{formatDate(order.createdAt)}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
          <Text style={styles.statusText}>{getStatusText(order.status)}</Text>
        </View>
      </View>

      {/* Items Summary */}
      <View style={styles.itemsSummary}>
        <Text style={styles.itemsCount}>
          {order.items.length} {order.items.length === 1 ? 'Item' : 'Items'}
        </Text>
        <Text style={styles.separator}>•</Text>
        <Text style={styles.paymentMode}>
          {order.paymentMode === 'PREPAID' ? 'Prepaid' : 'Cash on Delivery'}
        </Text>
      </View>

      {/* Total Amount */}
      <View style={styles.totalContainer}>
        <Text style={styles.totalLabel}>Total Amount</Text>
        <Text style={styles.totalAmount}>₹{order.totalAmount.toFixed(2)}</Text>
      </View>

      {/* Actions */}
      {canViewInvoice && onViewInvoice && (
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.invoiceButton}
            onPress={(e) => {
              e.stopPropagation();
              onViewInvoice();
            }}
            accessibilityLabel="View invoice"
            accessibilityRole="button"
          >
            <Text style={styles.invoiceButtonText}>📄 View Invoice</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Delivery Info (if shipped/delivered) */}
      {(order.status === 'SHIPPED' || order.status === 'DELIVERED') && order.deliveryDate && (
        <View style={styles.deliveryInfo}>
          <Text style={styles.deliveryLabel}>
            {order.status === 'DELIVERED' ? 'Delivered on' : 'Expected delivery'}
          </Text>
          <Text style={styles.deliveryDate}>{formatDate(order.deliveryDate)}</Text>
        </View>
      )}
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  headerLeft: {
    flex: 1,
  },
  orderNumber: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: COLORS.textPrimary,
    marginBottom: 2,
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
    fontSize: TYPOGRAPHY.fontSize.xs,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: COLORS.white,
    textTransform: 'uppercase',
  },
  itemsSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  itemsCount: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    color: COLORS.textPrimary,
  },
  separator: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    marginHorizontal: SPACING.xs,
  },
  paymentMode: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    color: COLORS.textSecondary,
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginBottom: SPACING.sm,
  },
  totalLabel: {
    fontSize: TYPOGRAPHY.fontSize.md,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    color: COLORS.textPrimary,
  },
  totalAmount: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: COLORS.primary,
  },
  actions: {
    marginTop: SPACING.xs,
  },
  invoiceButton: {
    backgroundColor: COLORS.borderLight,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: SPACING.radius.md,
    alignItems: 'center',
  },
  invoiceButtonText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    color: COLORS.textPrimary,
  },
  deliveryInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.sm,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  deliveryLabel: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    color: COLORS.textSecondary,
  },
  deliveryDate: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    color: COLORS.textPrimary,
  },
});

export default OrderCard;
