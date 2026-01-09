/**
 * Catalog Screen
 * 
 * Product catalog with filtering, search, and infinite scroll
 * High-density B2B interface for browsing products
 */

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { MainTabParamList } from '../../types/navigation.types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchProducts, fetchMoreProducts, setFilters } from '../../store/slices/productSlice';
import { Product } from '../../types/api.types';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import ProductCard from '../../components/product/ProductCard';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import EmptyState from '../../components/ui/EmptyState';
import Input from '../../components/ui/Input';

type CatalogScreenNavigationProp = NativeStackNavigationProp<MainTabParamList, 'Catalog'>;
type CatalogScreenRouteProp = RouteProp<MainTabParamList, 'Catalog'>;

interface CatalogScreenProps {
  navigation: CatalogScreenNavigationProp;
  route: CatalogScreenRouteProp;
}

const CatalogScreen: React.FC<CatalogScreenProps> = ({ navigation, route }) => {
  const dispatch = useAppDispatch();
  const {
    products,
    isLoading,
    isLoadingMore,
    error,
    filters,
    pagination,
  } = useAppSelector((state) => state.products);

  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);

  // Apply filters from navigation params if provided
  useEffect(() => {
    if (route.params?.categoryId) {
      dispatch(setFilters({ ...filters, categoryId: route.params.categoryId }));
    }
    if (route.params?.brandId) {
      dispatch(setFilters({ ...filters, brandId: route.params.brandId }));
    }
  }, [route.params]);

  useEffect(() => {
    loadProducts();
  }, [filters]);

  const loadProducts = async () => {
    await dispatch(fetchProducts({ ...filters, page: 1, limit: 20 }));
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadProducts();
    setRefreshing(false);
  };

  const handleLoadMore = () => {
    if (!isLoadingMore && pagination.hasMore) {
      dispatch(fetchMoreProducts({ ...filters, page: pagination.page + 1, limit: 20 }));
    }
  };

  const handleProductPress = (product: Product) => {
    navigation.navigate('ProductDetails', { productId: product._id });
  };

  const handleAddToCart = async (product: Product) => {
    navigation.navigate('ProductDetails', { productId: product._id, addToCart: true });
  };

  const handleSearch = useCallback((text: string) => {
    setSearchQuery(text);

    // Clear existing timeout
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }

    // Set new timeout for debounced search
    const timeout = setTimeout(() => {
      dispatch(setFilters({ ...filters, search: text }));
    }, 500);

    setSearchTimeout(timeout);
  }, [filters, searchTimeout]);

  const renderProduct = ({ item }: { item: Product }) => (
    <ProductCard
      product={item}
      onPress={() => handleProductPress(item)}
      onAddToCart={() => handleAddToCart(item)}
    />
  );

  const renderFooter = () => {
    if (!isLoadingMore) return null;
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" color={COLORS.primary} />
        <Text style={styles.footerText}>Loading more products...</Text>
      </View>
    );
  };

  const renderEmpty = () => {
    if (isLoading) return null;

    return (
      <EmptyState
        icon="🔍"
        title="No Products Found"
        description={
          searchQuery
            ? `No results for "${searchQuery}"`
            : 'Try adjusting your filters or search query'
        }
        actionLabel="Clear Filters"
        onAction={() => {
          setSearchQuery('');
          dispatch(setFilters({}));
        }}
      />
    );
  };

  const renderHeader = () => (
    <View style={styles.header}>
      {/* Search Bar */}
      <Input
        placeholder="Search products..."
        value={searchQuery}
        onChangeText={handleSearch}
        leftIcon={<Text>🔍</Text>}
        containerStyle={styles.searchContainer}
      />

      {/* Filters Section - Placeholder */}
      {/* TODO: Add filter buttons for category, brand, price range, sort */}
    </View>
  );

  if (isLoading && products.length === 0) {
    return (
      <View style={styles.container}>
        {renderHeader()}
        <View style={styles.skeletonContainer}>
          <LoadingSkeleton type="product" count={8} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        ListHeaderComponent={renderHeader}
        data={products}
        renderItem={renderProduct}
        keyExtractor={(item) => item._id}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
      />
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
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  searchContainer: {
    marginBottom: 0,
  },
  listContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING.lg,
  },
  footerText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    color: COLORS.textSecondary,
    marginLeft: SPACING.sm,
  },
  skeletonContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    marginTop: SPACING.md,
  },
});

export default CatalogScreen;
