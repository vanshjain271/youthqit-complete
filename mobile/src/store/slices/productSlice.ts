/**
 * Product Slice
 * Redux state management for products
 */

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Product, PaginatedResponse } from '../../types/api.types';
import { productService, ProductFilters } from '../../services/product.service';

interface ProductState {
  products: Product[];
  selectedProduct: Product | null;
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  filters: ProductFilters;
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
    hasNext: boolean;
  } | null;
  searchQuery: string;
}

const initialState: ProductState = {
  products: [],
  selectedProduct: null,
  isLoading: false,
  isLoadingMore: false,
  error: null,
  filters: {
    page: 1,
    limit: 20,
  },
  pagination: null,
  searchQuery: '',
};

/**
 * Fetch products with filters
 */
export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (filters: ProductFilters, { rejectWithValue }) => {
    try {
      const response = await productService.getProducts(filters);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch products');
    }
  }
);

/**
 * Fetch more products (pagination)
 */
export const fetchMoreProducts = createAsyncThunk(
  'products/fetchMoreProducts',
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { products: ProductState };
      const nextPage = (state.products.pagination?.page || 1) + 1;
      
      const response = await productService.getProducts({
        ...state.products.filters,
        page: nextPage,
      });
      
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch more products');
    }
  }
);

/**
 * Fetch product by ID
 */
export const fetchProductById = createAsyncThunk(
  'products/fetchProductById',
  async (productId: string, { rejectWithValue }) => {
    try {
      const product = await productService.getProductById(productId);
      return product;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch product');
    }
  }
);

/**
 * Search products
 */
export const searchProducts = createAsyncThunk(
  'products/searchProducts',
  async (query: string, { rejectWithValue }) => {
    try {
      const response = await productService.searchProducts(query);
      return { ...response, query };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to search products');
    }
  }
);

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<Partial<ProductFilters>>) => {
      state.filters = { ...state.filters, ...action.payload, page: 1 };
    },
    clearFilters: (state) => {
      state.filters = { page: 1, limit: 20 };
      state.searchQuery = '';
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    clearSelectedProduct: (state) => {
      state.selectedProduct = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch products
    builder.addCase(fetchProducts.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(fetchProducts.fulfilled, (state, action) => {
      state.isLoading = false;
      state.products = action.payload.products;
      state.pagination = action.payload.pagination;
    });
    builder.addCase(fetchProducts.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload as string;
    });

    // Fetch more products
    builder.addCase(fetchMoreProducts.pending, (state) => {
      state.isLoadingMore = true;
      state.error = null;
    });
    builder.addCase(fetchMoreProducts.fulfilled, (state, action) => {
      state.isLoadingMore = false;
      state.products = [...state.products, ...action.payload.products];
      state.pagination = action.payload.pagination;
    });
    builder.addCase(fetchMoreProducts.rejected, (state, action) => {
      state.isLoadingMore = false;
      state.error = action.payload as string;
    });

    // Fetch product by ID
    builder.addCase(fetchProductById.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(fetchProductById.fulfilled, (state, action) => {
      state.isLoading = false;
      state.selectedProduct = action.payload;
    });
    builder.addCase(fetchProductById.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload as string;
    });

    // Search products
    builder.addCase(searchProducts.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(searchProducts.fulfilled, (state, action) => {
      state.isLoading = false;
      state.products = action.payload.products;
      state.pagination = action.payload.pagination;
      state.searchQuery = action.payload.query;
    });
    builder.addCase(searchProducts.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload as string;
    });
  },
});

export const {
  setFilters,
  clearFilters,
  setSearchQuery,
  clearSelectedProduct,
  clearError,
} = productSlice.actions;

export default productSlice.reducer;
