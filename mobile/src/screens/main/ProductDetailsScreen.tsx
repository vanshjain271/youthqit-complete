/**
 * ProductDetails Screen
 * 
 * Detailed product view with images, variants, and add to cart
 * B2B interface with WhatsApp inquiry option
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import FastImage from 'react-native-fast-image';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { MainTabParamList } from '../../types/navigation.types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchProductById } from '../../store/slices/productSlice';
import { addToCart } from '../../store/slices/cartSlice';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import whatsappService from '../../services/whatsapp.service';

type ProductDetailsNavigationProp = NativeStackNavigationProp<
  MainTabParamList,
  'ProductDetails'
>;
type ProductDetailsRouteProp = RouteProp<MainTabParamList, 'ProductDetails'>;

interface ProductDetailsProps {
  navigation: ProductDetailsNavigationProp;
  route: ProductDetailsRouteProp;
}

const ProductDetailsScreen: React.FC<ProductDetailsProps> = ({ navigation, route }) => {
  const dispatch = useAppDispatch();
  const { selectedProduct, isLoading } = useAppSelector((state) => state.products);
  const { isLoading: isAddingToCart } = useAppSelector((state) => state.cart);
  const { productId } = route.params;

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    loadProduct();
  }, [productId]);

  const loadProduct = async () => {
    await dispatch(fetchProductById(productId));
  };

  const handleAddToCart = async () => {
    if (!selectedProduct) return;

    try {
      const resultAction = await dispatch(
        addToCart({
          productId: selectedProduct._id,
          variantId: selectedVariant || undefined,
          quantity,
        })
      );

      if (addToCart.fulfilled.match(resultAction)) {
        Alert.alert('Success', 'Product added to cart', [
          { text: 'Continue Shopping', style: 'cancel' },
          {
            text: 'View Cart',
            onPress: () => navigation.navigate('Cart'),
          },
        ]);
      } else {
        Alert.alert('Error', resultAction.payload as string || 'Failed to add to cart', [
          { text: 'OK' },
        ]);
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.', [{ text: 'OK' }]);
    }
  };

  const handleWhatsAppInquiry = () => {
    if (selectedProduct) {
      whatsappService.openProductInquiry(selectedProduct);
    }
  };

  const handleQuantityChange = (delta: number) => {
    const newQuantity = quantity + delta;
    if (newQuantity >= 1 && newQuantity <= (selectedProduct?.stock || 999)) {
      setQuantity(newQuantity);
    }
  };

  if (isLoading || !selectedProduct) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading product details...</Text>
      </View>
    );
  }

  const product = selectedProduct;
  const hasDiscount = product.mrp > product.salePrice;
  const discountPercentage = hasDiscount
    ? Math.round(((product.mrp - product.salePrice) / product.mrp) * 100)
    : 0;
  const inStock = (product.stock || 0) > 0;
  const images = product.images && product.images.length > 0 ? product.images : [];

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Image Gallery */}
        <View style={styles.imageSection}>
          {images.length > 0 ? (
            <>
              <FastImage
                source={{ uri: images[selectedImageIndex], priority: FastImage.priority.high }}
                style={styles.mainImage}
                resizeMode={FastImage.resizeMode.contain}
              />
              {images.length > 1 && (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.thumbnailScroll}
                >
                  {images.map((image, index) => (
                    <TouchableOpacity
                      key={index}
                      onPress={() => setSelectedImageIndex(index)}
                      style={[
                        styles.thumbnail,
                        selectedImageIndex === index && styles.thumbnailActive,
                      ]}
                    >
                      <FastImage
                        source={{ uri: image, priority: FastImage.priority.normal }}
                        style={styles.thumbnailImage}
                        resizeMode={FastImage.resizeMode.cover}
                      />
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}
            </>
          ) : (
            <View style={styles.imagePlaceholder}>
              <Text style={styles.imagePlaceholderText}>No Image Available</Text>
            </View>
          )}
        </View>

        {/* Product Info */}
        <Card style={styles.infoCard}>
          {/* Name and SKU */}
          <Text style={styles.productName}>{product.name}</Text>
          {product.sku && <Text style={styles.sku}>SKU: {product.sku}</Text>}

          {/* Pricing */}
          <View style={styles.priceContainer}>
            <Text style={styles.salePrice}>₹{product.salePrice.toFixed(2)}</Text>
            {hasDiscount && (
              <>
                <Text style={styles.mrp}>₹{product.mrp.toFixed(2)}</Text>
                <View style={styles.discountBadge}>
                  <Text style={styles.discountText}>{discountPercentage}% OFF</Text>
                </View>
              </>
            )}
          </View>

          {/* Stock Status */}
          <Text style={[styles.stockStatus, !inStock && styles.outOfStock]}>
            {inStock
              ? product.stock! < 10
                ? `Only ${product.stock} left in stock`
                : 'In Stock'
              : 'Out of Stock'}
          </Text>

          {/* Description */}
          {product.description && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Description</Text>
              <Text style={styles.description}>{product.description}</Text>
            </View>
          )}

          {/* Variants */}
          {product.variants && product.variants.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Select Variant</Text>
              <View style={styles.variantsContainer}>
                {product.variants.map((variant) => (
                  <TouchableOpacity
                    key={variant._id}
                    style={[
                      styles.variantChip,
                      selectedVariant === variant._id && styles.variantChipActive,
                    ]}
                    onPress={() => setSelectedVariant(variant._id)}
                  >
                    <Text
                      style={[
                        styles.variantText,
                        selectedVariant === variant._id && styles.variantTextActive,
                      ]}
                    >
                      {variant.name}: {variant.value}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Quantity Selector */}
          {inStock && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Quantity</Text>
              <View style={styles.quantityContainer}>
                <TouchableOpacity
                  style={styles.quantityButton}
                  onPress={() => handleQuantityChange(-1)}
                  disabled={quantity <= 1}
                >
                  <Text style={styles.quantityButtonText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.quantityText}>{quantity}</Text>
                <TouchableOpacity
                  style={styles.quantityButton}
                  onPress={() => handleQuantityChange(1)}
                  disabled={quantity >= (product.stock || 999)}
                >
                  <Text style={styles.quantityButtonText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </Card>
      </ScrollView>

      {/* Bottom Actions */}
      <View style={styles.bottomBar}>
        <Button
          title="WhatsApp Inquiry"
          variant="outline"
          onPress={handleWhatsAppInquiry}
          style={styles.whatsappButton}
        />
        {inStock && (
          <Button
            title="Add to Cart"
            variant="primary"
            onPress={handleAddToCart}
            loading={isAddingToCart}
            style={styles.addToCartButton}
          />
        )}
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
  imageSection: {
    backgroundColor: COLORS.white,
    paddingVertical: SPACING.lg,
  },
  mainImage: {
    width: '100%',
    height: 300,
  },
  imagePlaceholder: {
    width: '100%',
    height: 300,
    backgroundColor: COLORS.borderLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePlaceholderText: {
    fontSize: TYPOGRAPHY.fontSize.md,
    color: COLORS.textSecondary,
  },
  thumbnailScroll: {
    marginTop: SPACING.md,
    paddingHorizontal: SPACING.lg,
  },
  thumbnail: {
    width: 60,
    height: 60,
    marginRight: SPACING.sm,
    borderRadius: SPACING.radius.sm,
    borderWidth: 2,
    borderColor: 'transparent',
    overflow: 'hidden',
  },
  thumbnailActive: {
    borderColor: COLORS.primary,
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
  infoCard: {
    margin: SPACING.lg,
  },
  productName: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  sku: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  salePrice: {
    fontSize: TYPOGRAPHY.fontSize.xxl,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: COLORS.primary,
    marginRight: SPACING.sm,
  },
  mrp: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    color: COLORS.textSecondary,
    textDecorationLine: 'line-through',
    marginRight: SPACING.sm,
  },
  discountBadge: {
    backgroundColor: COLORS.secondary,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: SPACING.radius.sm,
  },
  discountText: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: COLORS.white,
  },
  stockStatus: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    color: COLORS.success,
    marginBottom: SPACING.lg,
  },
  outOfStock: {
    color: COLORS.error,
  },
  section: {
    marginTop: SPACING.lg,
  },
  sectionTitle: {
    fontSize: TYPOGRAPHY.fontSize.md,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  description: {
    fontSize: TYPOGRAPHY.fontSize.md,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    color: COLORS.textSecondary,
    lineHeight: TYPOGRAPHY.fontSize.md * 1.5,
  },
  variantsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: SPACING.xs,
  },
  variantChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: SPACING.radius.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  variantChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  variantText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    color: COLORS.textPrimary,
  },
  variantTextActive: {
    color: COLORS.white,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantityButton: {
    width: 40,
    height: 40,
    borderRadius: SPACING.radius.md,
    backgroundColor: COLORS.borderLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonText: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    color: COLORS.textPrimary,
  },
  quantityText: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: COLORS.textPrimary,
    marginHorizontal: SPACING.lg,
    minWidth: 40,
    textAlign: 'center',
  },
  bottomBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  whatsappButton: {
    flex: 1,
    marginRight: SPACING.sm,
  },
  addToCartButton: {
    flex: 1,
  },
});

export default ProductDetailsScreen;
