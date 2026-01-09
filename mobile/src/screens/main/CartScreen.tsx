/**
 * Cart Screen
 * 
 * Shopping cart with quantity updates and checkout
 * Shows cart summary and proceeds to checkout
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  RefreshControl,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainTabParamList } from '../../types/navigation.types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  fetchCart,
  updateCartItem,
  removeFromCart,
  clearCart,
} from '../../store/slices/cartSlice';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import CartItem from '../../components/cart/CartItem';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';

type CartScreenNavigationProp = NativeStackNavigationProp<MainTabParamList, 'Cart'>;

interface CartScreenProps {
  navigation: CartScreenNavigationProp;
}

const CartScreen: React.FC<CartScreenProps> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const { cart, isLoading, error } = useAppSelector((state) => state.cart);

  const [refreshing, setRefreshing] = useState(false);
  const [updatingItems, setUpdatingItems] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = async () => {
    await dispatch(fetchCart());
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadCart();
    setRefreshing(false);
  };

  const handleUpdateQuantity = async (itemId: string, quantity: number) => {
    setUpdatingItems((prev) => new Set(prev).add(itemId));

    try {
      const resultAction = await dispatch(updateCartItem({ itemId, quantity }));

      if (updateCartItem.rejected.match(resultAction)) {
        Alert.alert('Error', resultAction.payload as string || 'Failed to update quantity', [
          { text: 'OK' },
        ]);
      }
    } finally {
      setUpdatingItems((prev) => {
        const newSet = new Set(prev);
        newSet.delete(itemId);
        return newSet;
      });
    }
  };

  const handleRemoveItem = (itemId: string) => {
    Alert.alert(
      'Remove Item',
      'Are you sure you want to remove this item from cart?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            const resultAction = await dispatch(removeFromCart(itemId));
            if (removeFromCart.rejected.match(resultAction)) {
              Alert.alert(
                'Error',
                resultAction.payload as string || 'Failed to remove item',
                [{ text: 'OK' }]
              );
            }
          },
        },
      ]
    );
  };

  const handleClearCart = () => {
    Alert.alert(
      'Clear Cart',
      'Are you sure you want to remove all items from cart?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            const resultAction = await dispatch(clearCart());
            if (clearCart.rejected.match(resultAction)) {
              Alert.alert('Error', resultAction.payload as string || 'Failed to clear cart', [
                { text: 'OK' },
              ]);
            }
          },
        },
      ]
    );
  };

  const handleProceedToCheckout = () => {
    if (!cart || cart.items.length === 0) return;
    navigation.navigate('Checkout');
  };

  const handleContinueShopping = () => {
    navigation.navigate('Catalog');
  };

  if (isLoading && !cart) {
    return (
      <View style={styles.container}>
        <View style={styles.content}>
          <LoadingSkeleton type="cart" count={3} />
        </View>
      </View>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <View style={styles.container}>
        <EmptyState
          icon="🛒"
          title="Your Cart is Empty"
          description="Add some products to your cart to get started"
          actionLabel="Browse Products"
          onAction={handleContinueShopping}
        />
      </View>
    );
  }

  const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Shopping Cart</Text>
        <Text style={styles.headerSubtitle}>
          {cart.items.length} {cart.items.length === 1 ? 'item' : 'items'} ({itemCount} total)
        </Text>
      </View>

      {/* Cart Items */}
      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {cart.items.map((item) => (
          <CartItem
            key={item._id}
            item={item}
            onUpdateQuantity={handleUpdateQuantity}
            onRemove={handleRemoveItem}
            loading={updatingItems.has(item._id)}
          />
        ))}

        {/* Clear Cart Button */}
        {cart.items.length > 1 && (
          <Button
            title="Clear Cart"
            variant="ghost"
            onPress={handleClearCart}
            style={styles.clearButton}
          />
        )}
      </ScrollView>

      {/* Cart Summary */}
      <Card variant="outlined" style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Subtotal</Text>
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
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>₹{cart.total.toFixed(2)}</Text>
        </View>

        {/* Checkout Button */}
        <Button
          title="Proceed to Checkout"
          variant="primary"
          size="large"
          onPress={handleProceedToCheckout}
          fullWidth
          style={styles.checkoutButton}
        />
      </Card>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  headerSubtitle: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    color: COLORS.textSecondary,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: SPACING.lg,
  },
  clearButton: {
    marginTop: SPACING.md,
  },
  summaryCard: {
    margin: SPACING.lg,
    marginTop: 0,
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
  checkoutButton: {
    marginTop: SPACING.md,
  },
});

export default CartScreen;
