/**
 * LoadingSkeleton Component
 * 
 * Reusable skeleton loading placeholders
 * Provides better UX during data loading
 */

import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, ViewStyle } from 'react-native';
import { COLORS, SPACING } from '../../constants/theme';

export type SkeletonType = 'product' | 'cart' | 'order' | 'text' | 'circle' | 'rectangle';

export interface SkeletonProps {
  type?: SkeletonType;
  count?: number;
  width?: number | string;
  height?: number | string;
  borderRadius?: number;
  style?: ViewStyle;
}

const LoadingSkeleton: React.FC<SkeletonProps> = ({
  type = 'rectangle',
  count = 1,
  width = '100%',
  height = 20,
  borderRadius = SPACING.radius.md,
  style,
}) => {
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [animatedValue]);

  const opacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  const renderSkeleton = () => {
    switch (type) {
      case 'product':
        return <ProductSkeleton opacity={opacity} />;
      case 'cart':
        return <CartItemSkeleton opacity={opacity} />;
      case 'order':
        return <OrderCardSkeleton opacity={opacity} />;
      case 'text':
        return <TextSkeleton opacity={opacity} width={width} height={height} />;
      case 'circle':
        return (
          <Animated.View
            style={[
              styles.skeleton,
              { width, height, borderRadius: (height as number) / 2, opacity },
              style,
            ]}
          />
        );
      case 'rectangle':
      default:
        return (
          <Animated.View
            style={[styles.skeleton, { width, height, borderRadius, opacity }, style]}
          />
        );
    }
  };

  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <View key={index}>{renderSkeleton()}</View>
      ))}
    </>
  );
};

// Product Card Skeleton
const ProductSkeleton: React.FC<{ opacity: Animated.AnimatedInterpolation<number> }> = ({
  opacity,
}) => (
  <View style={styles.productContainer}>
    <Animated.View style={[styles.productImage, { opacity }]} />
    <Animated.View style={[styles.productLine, { width: '100%', opacity }]} />
    <Animated.View style={[styles.productLine, { width: '60%', opacity }]} />
    <Animated.View style={[styles.productLine, { width: '40%', opacity }]} />
  </View>
);

// Cart Item Skeleton
const CartItemSkeleton: React.FC<{ opacity: Animated.AnimatedInterpolation<number> }> = ({
  opacity,
}) => (
  <View style={styles.cartContainer}>
    <Animated.View style={[styles.cartImage, { opacity }]} />
    <View style={styles.cartInfo}>
      <Animated.View style={[styles.cartLine, { width: '80%', opacity }]} />
      <Animated.View style={[styles.cartLine, { width: '50%', opacity }]} />
      <Animated.View style={[styles.cartLine, { width: '60%', opacity }]} />
    </View>
  </View>
);

// Order Card Skeleton
const OrderCardSkeleton: React.FC<{ opacity: Animated.AnimatedInterpolation<number> }> = ({
  opacity,
}) => (
  <View style={styles.orderContainer}>
    <View style={styles.orderHeader}>
      <Animated.View style={[styles.orderLine, { width: '40%', opacity }]} />
      <Animated.View style={[styles.orderBadge, { opacity }]} />
    </View>
    <Animated.View style={[styles.orderLine, { width: '60%', opacity }]} />
    <Animated.View style={[styles.orderLine, { width: '30%', opacity }]} />
  </View>
);

// Text Skeleton
const TextSkeleton: React.FC<{
  opacity: Animated.AnimatedInterpolation<number>;
  width: number | string;
  height: number | string;
}> = ({ opacity, width, height }) => (
  <Animated.View style={[styles.textSkeleton, { width, height, opacity }]} />
);

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: COLORS.borderLight,
  },

  // Product Skeleton
  productContainer: {
    width: '48%',
    marginBottom: SPACING.md,
    padding: SPACING.sm,
    backgroundColor: COLORS.white,
    borderRadius: SPACING.radius.lg,
  },
  productImage: {
    width: '100%',
    height: 120,
    backgroundColor: COLORS.borderLight,
    borderRadius: SPACING.radius.md,
    marginBottom: SPACING.sm,
  },
  productLine: {
    height: 12,
    backgroundColor: COLORS.borderLight,
    borderRadius: SPACING.radius.sm,
    marginBottom: SPACING.xs,
  },

  // Cart Item Skeleton
  cartContainer: {
    flexDirection: 'row',
    padding: SPACING.md,
    backgroundColor: COLORS.white,
    borderRadius: SPACING.radius.lg,
    marginBottom: SPACING.md,
  },
  cartImage: {
    width: 80,
    height: 80,
    backgroundColor: COLORS.borderLight,
    borderRadius: SPACING.radius.md,
    marginRight: SPACING.md,
  },
  cartInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  cartLine: {
    height: 12,
    backgroundColor: COLORS.borderLight,
    borderRadius: SPACING.radius.sm,
  },

  // Order Card Skeleton
  orderContainer: {
    padding: SPACING.md,
    backgroundColor: COLORS.white,
    borderRadius: SPACING.radius.lg,
    marginBottom: SPACING.md,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  orderLine: {
    height: 12,
    backgroundColor: COLORS.borderLight,
    borderRadius: SPACING.radius.sm,
    marginBottom: SPACING.xs,
  },
  orderBadge: {
    width: 60,
    height: 24,
    backgroundColor: COLORS.borderLight,
    borderRadius: SPACING.radius.sm,
  },

  // Text Skeleton
  textSkeleton: {
    backgroundColor: COLORS.borderLight,
    borderRadius: SPACING.radius.sm,
    marginBottom: SPACING.xs,
  },
});

export default LoadingSkeleton;
