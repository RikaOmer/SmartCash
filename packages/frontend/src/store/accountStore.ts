import { create } from 'zustand';
import { api } from '../lib/api';

export type AccountType = 'CREDIT_CARD' | 'BANK_ACCOUNT' | 'SAVINGS_ACCOUNT' | 'CHECKING_ACCOUNT';

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  accountNumber?: string;
  identifier?: string;
  currency: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: {
    transactions: number;
  };
  totalBalance?: number;
  monthlySpending?: number;
}

export interface AccountStats {
  totalTransactions: number;
  totalBalance: number;
  monthlySpending: number;
  weeklySpending: number;
  topCategories: Array<{
    categoryId: string;
    categoryName: string;
    total: number;
  }>;
}

export interface CreateAccountDto {
  name: string;
  type: AccountType;
  accountNumber?: string;
  identifier?: string;
  currency?: string;
  isActive?: boolean;
}

export interface UpdateAccountDto {
  name?: string;
  type?: AccountType;
  accountNumber?: string;
  identifier?: string;
  currency?: string;
  isActive?: boolean;
}

interface AccountState {
  accounts: Account[];
  selectedAccount: Account | null;
  loading: boolean;
  error: string | null;

  // Actions
  fetchAccounts: () => Promise<void>;
  getAccountById: (id: string) => Promise<Account>;
  createAccount: (data: CreateAccountDto) => Promise<Account>;
  updateAccount: (id: string, data: UpdateAccountDto) => Promise<Account>;
  deleteAccount: (id: string) => Promise<void>;
  getAccountStats: (id: string) => Promise<AccountStats>;
  selectAccount: (account: Account | null) => void;
  setError: (error: string | null) => void;
}

export const useAccountStore = create<AccountState>((set, get) => ({
  accounts: [],
  selectedAccount: null,
  loading: false,
  error: null,

  fetchAccounts: async () => {
    try {
      set({ loading: true, error: null });
      const response = await api.get('/accounts');
      set({ accounts: response.data, loading: false });
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch accounts';
      set({ error: errorMessage, loading: false });
      throw error;
    }
  },

  getAccountById: async (id: string) => {
    try {
      set({ loading: true, error: null });
      const response = await api.get(`/accounts/${id}`);
      set({ loading: false });
      return response.data;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch account';
      set({ error: errorMessage, loading: false });
      throw error;
    }
  },

  createAccount: async (data: CreateAccountDto) => {
    try {
      set({ loading: true, error: null });
      const response = await api.post('/accounts', data);
      const newAccount = response.data;

      set((state) => ({
        accounts: [...state.accounts, newAccount],
        loading: false
      }));

      return newAccount;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to create account';
      set({ error: errorMessage, loading: false });
      throw error;
    }
  },

  updateAccount: async (id: string, data: UpdateAccountDto) => {
    try {
      set({ loading: true, error: null });
      const response = await api.put(`/accounts/${id}`, data);
      const updatedAccount = response.data;

      set((state) => ({
        accounts: state.accounts.map((account) =>
          account.id === id ? updatedAccount : account
        ),
        selectedAccount:
          state.selectedAccount?.id === id ? updatedAccount : state.selectedAccount,
        loading: false
      }));

      return updatedAccount;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to update account';
      set({ error: errorMessage, loading: false });
      throw error;
    }
  },

  deleteAccount: async (id: string) => {
    try {
      set({ loading: true, error: null });
      await api.delete(`/accounts/${id}`);

      set((state) => ({
        accounts: state.accounts.filter((account) => account.id !== id),
        selectedAccount: state.selectedAccount?.id === id ? null : state.selectedAccount,
        loading: false
      }));
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to delete account';
      set({ error: errorMessage, loading: false });
      throw error;
    }
  },

  getAccountStats: async (id: string) => {
    try {
      set({ loading: true, error: null });
      const response = await api.get(`/accounts/${id}/stats`);
      set({ loading: false });
      return response.data;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch account stats';
      set({ error: errorMessage, loading: false });
      throw error;
    }
  },

  selectAccount: (account: Account | null) => {
    set({ selectedAccount: account });
  },

  setError: (error: string | null) => {
    set({ error });
  }
}));
