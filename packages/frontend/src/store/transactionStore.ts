import { create } from 'zustand';
import { api } from '../lib/api';

export type TransactionType = 'DEBIT' | 'CREDIT';

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: string;
  type: TransactionType;
  balance?: string;
  notes?: string;
  accountId?: string;
  originalAmount?: string;
  originalCurrency?: string;
  exchangeRate?: string;
  merchantName?: string;
  transactionStatus?: string;
  transactionType?: string;
  categoryId?: string;
  createdAt: string;
  updatedAt: string;
  account?: {
    id: string;
    name: string;
    type: string;
    accountNumber?: string;
  };
  category?: {
    id: string;
    name: string;
    color?: string;
    icon?: string;
  };
}

export interface TransactionFilters {
  accountId?: string;
  categoryId?: string;
  startDate?: string;
  endDate?: string;
  type?: TransactionType;
  search?: string;
  limit?: number;
  offset?: number;
}

export interface TransactionsResponse {
  transactions: Transaction[];
  total: number;
  limit: number;
  offset: number;
}

export interface UploadResult {
  success: boolean;
  uploadBatch: {
    id: string;
    fileName: string;
    fileType: string;
    rowCount: number;
  };
  account: {
    id: string;
    name: string;
    type: string;
    accountNumber?: string;
    created: boolean;
  };
  transactions: {
    inserted: number;
    skipped: number;
    errors: string[];
  };
}

interface TransactionState {
  transactions: Transaction[];
  total: number;
  loading: boolean;
  error: string | null;
  filters: TransactionFilters;

  // Actions
  fetchTransactions: (filters?: TransactionFilters) => Promise<void>;
  getTransactionById: (id: string) => Promise<Transaction>;
  updateTransaction: (id: string, data: Partial<Transaction>) => Promise<Transaction>;
  deleteTransaction: (id: string) => Promise<void>;
  uploadFile: (file: File) => Promise<UploadResult>;
  setFilters: (filters: TransactionFilters) => void;
  setError: (error: string | null) => void;
}

export const useTransactionStore = create<TransactionState>((set, get) => ({
  transactions: [],
  total: 0,
  loading: false,
  error: null,
  filters: { limit: 50, offset: 0 },

  fetchTransactions: async (filters?: TransactionFilters) => {
    try {
      set({ loading: true, error: null });
      const currentFilters = filters || get().filters;
      set({ filters: currentFilters });

      const response = await api.get('/transactions', { params: currentFilters });
      set({
        transactions: response.data.transactions,
        total: response.data.total,
        loading: false
      });
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch transactions';
      set({ error: errorMessage, loading: false });
      throw error;
    }
  },

  getTransactionById: async (id: string) => {
    try {
      set({ loading: true, error: null });
      const response = await api.get(`/transactions/${id}`);
      set({ loading: false });
      return response.data;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch transaction';
      set({ error: errorMessage, loading: false });
      throw error;
    }
  },

  updateTransaction: async (id: string, data: Partial<Transaction>) => {
    try {
      set({ loading: true, error: null });
      const response = await api.put(`/transactions/${id}`, data);
      const updatedTransaction = response.data;

      set((state) => ({
        transactions: state.transactions.map((transaction) =>
          transaction.id === id ? updatedTransaction : transaction
        ),
        loading: false
      }));

      return updatedTransaction;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to update transaction';
      set({ error: errorMessage, loading: false });
      throw error;
    }
  },

  deleteTransaction: async (id: string) => {
    try {
      set({ loading: true, error: null });
      await api.delete(`/transactions/${id}`);

      set((state) => ({
        transactions: state.transactions.filter((transaction) => transaction.id !== id),
        total: state.total - 1,
        loading: false
      }));
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to delete transaction';
      set({ error: errorMessage, loading: false });
      throw error;
    }
  },

  uploadFile: async (file: File) => {
    try {
      set({ loading: true, error: null });

      const formData = new FormData();
      formData.append('file', file);

      const response = await api.post('/transactions/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      set({ loading: false });
      return response.data;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to upload file';
      set({ error: errorMessage, loading: false });
      throw error;
    }
  },

  setFilters: (filters: TransactionFilters) => {
    set({ filters });
  },

  setError: (error: string | null) => {
    set({ error });
  }
}));
