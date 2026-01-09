/**
 * ProductCard Component
 * 
 * Displays product information in catalog/home screen
 * High-density B2B interface with pricing and stock info
 */

import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import FastImage from 'react-native-fast-image';
import { Product } from '../../types/api.types';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import Card from '../ui/Card';

export interface ProductCardProps {
  product: Product;
  onPress: () => void;
  onAddToCart?: () => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onPress, onAddToCart }) => {
  const hasDiscount = product.mrp > product.salePrice;
  const discountPercentage = hasDiscount
    ? Math.round(((product.mrp - product.salePrice) / product.mrp) * 100)
    : 0;
  const inStock = (product.stock || 0) > 0;

  return (
    <Card variant="elevated" padding="sm" onPress={onPress} style={styles.container}>
      {/* Product Image */}
      <View style={styles.imageContainer}>
        {product.images && product.images.length > 0 ? (
          <FastImage
            source={{ uri: product.images[0], priority: FastImage.priority.normal }}
            style={styles.image}
            resizeMode={FastImage.resizeMode.cover}
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.imagePlaceholderText}>No Image</Text>
          </View>
        )}

        {/* Discount Badge */}
        {hasDiscount && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>{discountPercentage}% OFF</Text>
          </View>
        )}

        {/* Stock Badge */}
        {!inStock && (
          <View style={styles.stockBadge}>
            <Text style={styles.stockBadgeText}>Out of Stock</Text>
          </View>
        )}
      </View>

      {/* Product Info */}
      <View style={styles.infoContainer}>
        {/* Product Name */}
        <Text style={styles.productName} numberOfLines={2}>
          {product.name}
        </Text>

        {/* SKU */}
        {product.sku && <Text style={styles.sku}>SKU: {product.sku}</Text>}

        {/* Pricing */}
        <View style={styles.priceContainer}>
          <Text style={styles.salePrice}>₹{product.salePrice.toFixed(2)}</Text>
          {hasDiscount && <Text style={styles.mrp}>₹{product.mrp.toFixed(2)}</Text>}
        </View>

        {/* Stock Info */}
        {inStock && (
          <Text style={styles.stockText}>
            {product.stock! < 10 ? `Only ${product.stock} left` : 'In Stock'}
          </Text>
        )}

        {/* Add to Cart Button */}
        {inStock && onAddToCart && (
          <TouchableOpacity
            style={styles.addToCartButton}
            onPress={(e) => {
              e.stopPropagation();
              onAddToCart();
            }}
            accessibilityLabel={`Add ${product.name} to cart`}
            accessibilityRole="button"
          >
            <Text style={styles.addToCartText}>Add to Cart</Text>
          </TouchableOpacity>
        )}
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '48%',
    marginBottom: SPACING.md,
  },
  imageContainer: {
    width: '100%',
    height: 120,
    borderRadius: SPACING.radius.md,
    overflow: 'hidden',
    marginBottom: SPACING.sm,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.borderLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePlaceholderText: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    color: COLORS.textSecondary,
  },
  discountBadge: {
    position: 'absolute',
    top: SPACING.xs,
    right: SPACING.xs,
    backgroundColor: COLORS.secondary,
    paddingHorizontal: SPACING.xs,
    paddingVertical: 2,
    borderRadius: SPACING.radius.sm,
  },
  discountText: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: COLORS.white,
  },
  stockBadge: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingVertical: SPACING.xs,
    alignItems: 'center',
  },
  stockBadgeText: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    color: COLORS.white,
  },
  infoContainer: {
    flex: 1,
  },
  productName: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
    minHeight: 32,
  },
  sku: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  salePrice: {
    fontSize: TYPOGRAPHY.fontSize.md,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: COLORS.primary,
    marginRight: SPACING.xs,
  },
  mrp: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    color: COLORS.textSecondary,
    textDecorationLine: 'line-through',
  },
  stockText: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    color: COLORS.success,
    marginBottom: SPACING.sm,
  },
  addToCartButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.xs,
    borderRadius: SPACING.radius.sm,
    alignItems: 'center',
  },
  addToCartText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    color: COLORS.white,
  },
});

export default ProductCard;
