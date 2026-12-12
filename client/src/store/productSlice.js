import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { productApi } from '../api/client.js';

// ─── Helpers ─────────────────────────────────────────────────────────────────
function extractError(error) {
  const apiError = error.response?.data?.error;
  if (apiError?.details?.length) return apiError.details.join(' ');
  return apiError?.message || error.message || 'An unexpected error occurred.';
}

// ─── Thunks ──────────────────────────────────────────────────────────────────
export const fetchProducts = createAsyncThunk(
  'products/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await productApi.getAll();
      return data.products;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const addProduct = createAsyncThunk(
  'products/add',
  async (productData, { rejectWithValue }) => {
    try {
      const { data } = await productApi.create(productData);
      return data.product;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const editProduct = createAsyncThunk(
  'products/edit',
  async ({ id, data: productData }, { rejectWithValue }) => {
    try {
      const { data } = await productApi.update(id, productData);
      return data.product;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const removeProduct = createAsyncThunk(
  'products/remove',
  async (id, { rejectWithValue }) => {
    try {
      await productApi.remove(id);
      return id;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

// ─── Slice ───────────────────────────────────────────────────────────────────
const productsSlice = createSlice({
  name: 'products',
  initialState: {
    items: [],
    loading: false,
    error: null,
    mutating: false,
    mutateError: null,
    filterCategory: 'All',
    searchQuery: '',
  },
  reducers: {
    setFilterCategory(state, action) {
      state.filterCategory = action.payload;
    },
    setSearchQuery(state, action) {
      state.searchQuery = action.payload;
    },
    clearMutateError(state) {
      state.mutateError = null;
    },
    clearProductsError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // ── Fetch ──
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // ── Add ──
    builder
      .addCase(addProduct.pending, (state) => {
        state.mutating = true;
        state.mutateError = null;
      })
      .addCase(addProduct.fulfilled, (state, action) => {
        state.mutating = false;
        state.items.unshift(action.payload);
      })
      .addCase(addProduct.rejected, (state, action) => {
        state.mutating = false;
        state.mutateError = action.payload;
      });

    // ── Edit ──
    builder
      .addCase(editProduct.pending, (state) => {
        state.mutating = true;
        state.mutateError = null;
      })
      .addCase(editProduct.fulfilled, (state, action) => {
        state.mutating = false;
        const idx = state.items.findIndex((p) => p.id === action.payload.id);
        if (idx !== -1) state.items[idx] = action.payload;
      })
      .addCase(editProduct.rejected, (state, action) => {
        state.mutating = false;
        state.mutateError = action.payload;
      });

    // ── Remove ──
    builder
      .addCase(removeProduct.pending, (state) => {
        state.mutating = true;
        state.mutateError = null;
      })
      .addCase(removeProduct.fulfilled, (state, action) => {
        state.mutating = false;
        state.items = state.items.filter((p) => p.id !== action.payload);
      })
      .addCase(removeProduct.rejected, (state, action) => {
        state.mutating = false;
        state.mutateError = action.payload;
      });
  },
});

export const { setFilterCategory, setSearchQuery, clearMutateError, clearProductsError } =
  productsSlice.actions;

export default productsSlice.reducer;
