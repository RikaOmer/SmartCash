import { create } from 'zustand';
import { api } from '../lib/api';

export interface Category {
  id: string;
  name: string;
  description?: string;
  color?: string;
  icon?: string;
  isSystem: boolean;
  parentId?: string;
  createdAt: string;
  updatedAt: string;
  _count?: {
    transactions: number;
  };
}

export interface CreateCategoryDto {
  name: string;
  description?: string;
  color?: string;
  icon?: string;
  parentId?: string;
  patterns?: string[];
}

export interface UpdateCategoryDto {
  name?: string;
  description?: string;
  color?: string;
  icon?: string;
}

interface CategoryState {
  categories: Category[];
  loading: boolean;
  error: string | null;

  // Actions
  fetchCategories: () => Promise<void>;
  initializeCategories: () => Promise<void>;
  createCategory: (data: CreateCategoryDto) => Promise<Category>;
  updateCategory: (id: string, data: UpdateCategoryDto) => Promise<Category>;
  deleteCategory: (id: string) => Promise<void>;
  autoCategorize: (transactionIds: string[]) => Promise<{ categorized: number; uncategorized: number }>;
  setError: (error: string | null) => void;
}

export const useCategoryStore = create<CategoryState>((set, get) => ({
  categories: [],
  loading: false,
  error: null,

  fetchCategories: async () => {
    try {
      set({ loading: true, error: null });
      const response = await api.get('/categories');
      set({ categories: response.data, loading: false });
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch categories';
      set({ error: errorMessage, loading: false });
      throw error;
    }
  },

  initializeCategories: async () => {
    try {
      set({ loading: true, error: null });
      const response = await api.post('/categories/initialize');
      await get().fetchCategories(); // Refresh the categories list
      set({ loading: false });
      return response.data;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to initialize categories';
      set({ error: errorMessage, loading: false });
      throw error;
    }
  },

  createCategory: async (data: CreateCategoryDto) => {
    try {
      set({ loading: true, error: null });
      const response = await api.post('/categories', data);
      const newCategory = response.data;

      set((state) => ({
        categories: [...state.categories, newCategory],
        loading: false
      }));

      return newCategory;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to create category';
      set({ error: errorMessage, loading: false });
      throw error;
    }
  },

  updateCategory: async (id: string, data: UpdateCategoryDto) => {
    try {
      set({ loading: true, error: null });
      const response = await api.put(`/categories/${id}`, data);
      const updatedCategory = response.data;

      set((state) => ({
        categories: state.categories.map((category) =>
          category.id === id ? updatedCategory : category
        ),
        loading: false
      }));

      return updatedCategory;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to update category';
      set({ error: errorMessage, loading: false });
      throw error;
    }
  },

  deleteCategory: async (id: string) => {
    try {
      set({ loading: true, error: null });
      await api.delete(`/categories/${id}`);

      set((state) => ({
        categories: state.categories.filter((category) => category.id !== id),
        loading: false
      }));
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to delete category';
      set({ error: errorMessage, loading: false });
      throw error;
    }
  },

  autoCategorize: async (transactionIds: string[]) => {
    try {
      set({ loading: true, error: null });
      const response = await api.post('/categories/auto-categorize', { transactionIds });
      set({ loading: false });
      return response.data;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to auto-categorize transactions';
      set({ error: errorMessage, loading: false });
      throw error;
    }
  },

  setError: (error: string | null) => {
    set({ error });
  }
}));
