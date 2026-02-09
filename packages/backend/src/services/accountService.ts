import { PrismaClient, Account, AccountType } from '@prisma/client';

const prisma = new PrismaClient();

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

export interface AccountWithStats extends Account {
  _count?: {
    transactions: number;
  };
  totalBalance?: number;
  monthlySpending?: number;
}

/**
 * Get all accounts for a user
 */
export async function getUserAccounts(userId: string): Promise<AccountWithStats[]> {
  const accounts = await prisma.account.findMany({
    where: { userId },
    include: {
      _count: {
        select: { transactions: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  return accounts;
}

/**
 * Get account by ID
 */
export async function getAccountById(
  accountId: string,
  userId: string
): Promise<Account | null> {
  return prisma.account.findFirst({
    where: {
      id: accountId,
      userId
    }
  });
}

/**
 * Create a new account
 */
export async function createAccount(
  userId: string,
  data: CreateAccountDto
): Promise<Account> {
  return prisma.account.create({
    data: {
      ...data,
      userId,
      currency: data.currency || 'ILS',
      isActive: data.isActive !== undefined ? data.isActive : true
    }
  });
}

/**
 * Find or create account based on account info
 */
export async function findOrCreateAccount(
  userId: string,
  accountInfo: {
    name: string;
    type: AccountType;
    accountNumber?: string;
    identifier?: string;
    currency?: string;
  }
): Promise<{ account: Account; created: boolean }> {
  // Try to find existing account
  const existingAccount = await prisma.account.findFirst({
    where: {
      userId,
      type: accountInfo.type,
      OR: [
        { accountNumber: accountInfo.accountNumber },
        { identifier: accountInfo.identifier },
        { name: accountInfo.name }
      ]
    }
  });

  if (existingAccount) {
    return { account: existingAccount, created: false };
  }

  // Create new account
  const newAccount = await createAccount(userId, accountInfo);
  return { account: newAccount, created: true };
}

/**
 * Update account
 */
export async function updateAccount(
  accountId: string,
  userId: string,
  data: UpdateAccountDto
): Promise<Account> {
  // Verify ownership
  const account = await getAccountById(accountId, userId);
  if (!account) {
    throw new Error('Account not found or access denied');
  }

  return prisma.account.update({
    where: { id: accountId },
    data
  });
}

/**
 * Delete account
 */
export async function deleteAccount(
  accountId: string,
  userId: string
): Promise<void> {
  // Verify ownership
  const account = await getAccountById(accountId, userId);
  if (!account) {
    throw new Error('Account not found or access denied');
  }

  await prisma.account.delete({
    where: { id: accountId }
  });
}

/**
 * Get account statistics
 */
export async function getAccountStats(
  accountId: string,
  userId: string
): Promise<{
  totalTransactions: number;
  totalBalance: number;
  monthlySpending: number;
  weeklySpending: number;
  topCategories: Array<{ categoryId: string; categoryName: string; total: number }>;
}> {
  // Verify ownership
  const account = await getAccountById(accountId, userId);
  if (!account) {
    throw new Error('Account not found or access denied');
  }

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - 7);

  // Get total transactions
  const totalTransactions = await prisma.transaction.count({
    where: { accountId, userId }
  });

  // Get latest balance
  const latestTransaction = await prisma.transaction.findFirst({
    where: { accountId, userId, balance: { not: null } },
    orderBy: { date: 'desc' },
    select: { balance: true }
  });
  const totalBalance = latestTransaction?.balance
    ? parseFloat(latestTransaction.balance.toString())
    : 0;

  // Get monthly spending (debits only)
  const monthlyTransactions = await prisma.transaction.findMany({
    where: {
      accountId,
      userId,
      date: { gte: startOfMonth },
      type: 'DEBIT'
    },
    select: { amount: true }
  });
  const monthlySpending = monthlyTransactions.reduce(
    (sum, t) => sum + parseFloat(t.amount.toString()),
    0
  );

  // Get weekly spending
  const weeklyTransactions = await prisma.transaction.findMany({
    where: {
      accountId,
      userId,
      date: { gte: startOfWeek },
      type: 'DEBIT'
    },
    select: { amount: true }
  });
  const weeklySpending = weeklyTransactions.reduce(
    (sum, t) => sum + parseFloat(t.amount.toString()),
    0
  );

  // Get top categories
  const categoriesData = await prisma.transaction.groupBy({
    by: ['categoryId'],
    where: {
      accountId,
      userId,
      categoryId: { not: null },
      type: 'DEBIT'
    },
    _sum: {
      amount: true
    },
    orderBy: {
      _sum: {
        amount: 'desc'
      }
    },
    take: 5
  });

  const topCategories = await Promise.all(
    categoriesData.map(async (item) => {
      if (!item.categoryId) return null;
      const category = await prisma.category.findUnique({
        where: { id: item.categoryId },
        select: { name: true }
      });
      return {
        categoryId: item.categoryId,
        categoryName: category?.name || 'Unknown',
        total: parseFloat(item._sum.amount?.toString() || '0')
      };
    })
  ).then(results => results.filter((r): r is NonNullable<typeof r> => r !== null));

  return {
    totalTransactions,
    totalBalance,
    monthlySpending,
    weeklySpending,
    topCategories
  };
}
