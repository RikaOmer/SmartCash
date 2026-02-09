import { useEffect, useState } from 'react';
import { useAccountStore, AccountStats } from '../store/accountStore';
import { useTransactionStore } from '../store/transactionStore';
import { useCategoryStore } from '../store/categoryStore';
import { formatCurrency, formatCompactNumber, formatPercentage } from '../lib/currency';

interface AccountWithStats {
  id: string;
  name: string;
  type: string;
  currency: string;
  stats?: AccountStats;
}

export function Dashboard() {
  const { accounts, fetchAccounts, getAccountStats } = useAccountStore();
  const { transactions, fetchTransactions } = useTransactionStore();
  const { categories, fetchCategories } = useCategoryStore();

  const [accountsWithStats, setAccountsWithStats] = useState<AccountWithStats[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchAccounts(),
        fetchTransactions({ limit: 100 }),
        fetchCategories()
      ]);

      // Fetch stats for each account
      const accountsData = await Promise.all(
        accounts.map(async (account) => {
          try {
            const stats = await getAccountStats(account.id);
            return { ...account, stats };
          } catch (err) {
            return account;
          }
        })
      );

      setAccountsWithStats(accountsData);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate combined totals
  const totalBalance = accountsWithStats.reduce(
    (sum, acc) => sum + (acc.stats?.totalBalance || 0),
    0
  );
  const totalMonthlySpending = accountsWithStats.reduce(
    (sum, acc) => sum + (acc.stats?.monthlySpending || 0),
    0
  );
  const totalWeeklySpending = accountsWithStats.reduce(
    (sum, acc) => sum + (acc.stats?.weeklySpending || 0),
    0
  );
  const totalTransactions = accountsWithStats.reduce(
    (sum, acc) => sum + (acc.stats?.totalTransactions || 0),
    0
  );

  // Get account type icon
  const getAccountIcon = (type: string) => {
    switch (type) {
      case 'CREDIT_CARD':
        return '💳';
      case 'BANK_ACCOUNT':
        return '🏦';
      case 'SAVINGS_ACCOUNT':
        return '💰';
      default:
        return '💼';
    }
  };

  if (loading && accounts.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Overview of your financial accounts</p>
      </div>

      {/* Combined Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Balance</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">
                {formatCurrency(totalBalance)}
              </p>
            </div>
            <div className="text-3xl">💰</div>
          </div>
          <p className="text-xs text-gray-500 mt-2">Across {accounts.length} accounts</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Monthly Spending</p>
              <p className="text-2xl font-bold text-red-600 mt-2">
                {formatCurrency(totalMonthlySpending)}
              </p>
            </div>
            <div className="text-3xl">📊</div>
          </div>
          <p className="text-xs text-gray-500 mt-2">This month</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Weekly Spending</p>
              <p className="text-2xl font-bold text-yellow-600 mt-2">
                {formatCurrency(totalWeeklySpending)}
              </p>
            </div>
            <div className="text-3xl">📅</div>
          </div>
          <p className="text-xs text-gray-500 mt-2">Last 7 days</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Transactions</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">
                {totalTransactions.toLocaleString()}
              </p>
            </div>
            <div className="text-3xl">📝</div>
          </div>
          <p className="text-xs text-gray-500 mt-2">All time</p>
        </div>
      </div>

      {/* Per-Account Summary */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Accounts Overview</h2>
        {accountsWithStats.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <p className="text-gray-600">No accounts found. Add an account or upload an Excel file to get started.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {accountsWithStats.map((account) => (
              <div key={account.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                {/* Account Header */}
                <div className="flex items-center space-x-3 mb-4">
                  <span className="text-3xl">{getAccountIcon(account.type)}</span>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{account.name}</h3>
                    <p className="text-sm text-gray-500">{account.type.replace('_', ' ')}</p>
                  </div>
                </div>

                {/* Stats */}
                {account.stats ? (
                  <div className="space-y-3 border-t pt-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Balance</span>
                      <span className="font-semibold text-gray-900">
                        {formatCurrency(account.stats.totalBalance, account.currency)}
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">This Month</span>
                      <span className="font-semibold text-red-600">
                        {formatCurrency(account.stats.monthlySpending, account.currency)}
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Transactions</span>
                      <span className="font-semibold text-gray-900">
                        {account.stats.totalTransactions}
                      </span>
                    </div>

                    {/* Spending Percentage of Total */}
                    {totalMonthlySpending > 0 && account.stats.monthlySpending > 0 && (
                      <div className="pt-3 border-t">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-xs text-gray-600">% of Total Spending</span>
                          <span className="text-xs font-semibold text-gray-700">
                            {formatPercentage((account.stats.monthlySpending / totalMonthlySpending) * 100)}
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full"
                            style={{
                              width: `${(account.stats.monthlySpending / totalMonthlySpending) * 100}%`
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-sm text-gray-500">No data available</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Top Spending Accounts */}
      {accountsWithStats.length > 0 && totalMonthlySpending > 0 && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Top Spending Accounts</h2>
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="space-y-4">
              {accountsWithStats
                .filter((acc) => acc.stats?.monthlySpending && acc.stats.monthlySpending > 0)
                .sort((a, b) => (b.stats?.monthlySpending || 0) - (a.stats?.monthlySpending || 0))
                .slice(0, 5)
                .map((account, index) => (
                  <div key={account.id} className="flex items-center space-x-4">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                      <span className="text-sm font-bold text-blue-600">#{index + 1}</span>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-gray-900">{account.name}</span>
                        <span className="text-sm font-semibold text-red-600">
                          {formatCurrency(account.stats?.monthlySpending || 0, account.currency)}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-red-400 to-red-600 h-2 rounded-full"
                          style={{
                            width: `${((account.stats?.monthlySpending || 0) / totalMonthlySpending) * 100}%`
                          }}
                        />
                      </div>
                    </div>
                    <div className="text-xs text-gray-500">
                      {formatPercentage(((account.stats?.monthlySpending || 0) / totalMonthlySpending) * 100)}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Recent Activity Placeholder */}
      {transactions.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Recent Activity</h2>
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="space-y-3">
              {transactions.slice(0, 5).map((transaction) => (
                <div key={transaction.id} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">
                      {transaction.merchantName || transaction.description}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(transaction.date).toLocaleDateString('he-IL')}
                      {transaction.account && ` • ${transaction.account.name}`}
                    </p>
                  </div>
                  <div className={`text-sm font-semibold ${
                    transaction.type === 'DEBIT' ? 'text-red-600' : 'text-green-600'
                  }`}>
                    {transaction.type === 'DEBIT' ? '-' : '+'}
                    {formatCurrency(parseFloat(transaction.amount))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
