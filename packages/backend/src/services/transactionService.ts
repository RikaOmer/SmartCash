import { PrismaClient, Transaction, TransactionType } from '@prisma/client';
import { parseExcelFile, generateAccountName } from './excelParser.js';
import { findOrCreateAccount } from './accountService.js';

const prisma = new PrismaClient();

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

/**
 * Upload and parse Excel file with transactions
 */
export async function uploadTransactionsFile(
  userId: string,
  file: Express.Multer.File
): Promise<UploadResult> {
  const errors: string[] = [];

  try {
    // Parse Excel file
    const parsedFile = await parseExcelFile(file.buffer, file.originalname);

    // Find or create account
    const accountName = generateAccountName(parsedFile.accountInfo, parsedFile.fileType);
    const { account, created: accountCreated } = await findOrCreateAccount(userId, {
      name: accountName,
      type: parsedFile.accountInfo.accountType,
      accountNumber: parsedFile.accountInfo.accountNumber,
      identifier: parsedFile.accountInfo.identifier,
      currency: parsedFile.accountInfo.currency
    });

    // Create upload batch
    const uploadBatch = await prisma.uploadBatch.create({
      data: {
        filename: file.originalname,
        rowCount: parsedFile.transactions.length,
        userId,
        accountId: account.id,
        metadata: {
          fileType: parsedFile.fileType,
          sheetName: parsedFile.metadata.sheetName,
          reportDate: parsedFile.metadata.reportDate
        }
      }
    });

    // Insert transactions in batches
    let inserted = 0;
    let skipped = 0;
    const BATCH_SIZE = 500;

    for (let i = 0; i < parsedFile.transactions.length; i += BATCH_SIZE) {
      const batch = parsedFile.transactions.slice(i, i + BATCH_SIZE);

      try {
        const transactionsToInsert = batch.map(t => ({
          date: t.date!,
          description: t.description,
          amount: t.amount.toString(),
          type: t.type as TransactionType,
          balance: t.balance?.toString(),
          notes: t.notes,
          accountId: account.id,
          originalAmount: t.originalAmount?.toString(),
          originalCurrency: t.originalCurrency,
          exchangeRate: t.exchangeRate?.toString(),
          merchantName: t.merchantName,
          transactionStatus: t.transactionStatus,
          transactionType: t.transactionType,
          userId,
          uploadBatchId: uploadBatch.id
        }));

        const result = await prisma.transaction.createMany({
          data: transactionsToInsert,
          skipDuplicates: true
        });

        inserted += result.count;
      } catch (error) {
        console.error(`Error inserting batch starting at ${i}:`, error);
        errors.push(`Batch ${Math.floor(i / BATCH_SIZE) + 1}: ${error instanceof Error ? error.message : 'Unknown error'}`);
        skipped += batch.length;
      }
    }

    return {
      success: true,
      uploadBatch: {
        id: uploadBatch.id,
        fileName: file.originalname,
        fileType: parsedFile.fileType,
        rowCount: parsedFile.transactions.length
      },
      account: {
        id: account.id,
        name: account.name,
        type: account.type,
        accountNumber: account.accountNumber || undefined,
        created: accountCreated
      },
      transactions: {
        inserted,
        skipped,
        errors
      }
    };
  } catch (error) {
    throw new Error(`Failed to process file: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Get transactions with filtering
 */
export async function getTransactions(
  userId: string,
  filters: {
    accountId?: string;
    categoryId?: string;
    startDate?: Date;
    endDate?: Date;
    type?: TransactionType;
    search?: string;
    limit?: number;
    offset?: number;
  }
) {
  const where: any = { userId };

  if (filters.accountId) {
    where.accountId = filters.accountId;
  }

  if (filters.categoryId) {
    where.categoryId = filters.categoryId;
  }

  if (filters.startDate || filters.endDate) {
    where.date = {};
    if (filters.startDate) {
      where.date.gte = filters.startDate;
    }
    if (filters.endDate) {
      where.date.lte = filters.endDate;
    }
  }

  if (filters.type) {
    where.type = filters.type;
  }

  if (filters.search) {
    where.OR = [
      { description: { contains: filters.search, mode: 'insensitive' } },
      { merchantName: { contains: filters.search, mode: 'insensitive' } },
      { notes: { contains: filters.search, mode: 'insensitive' } }
    ];
  }

  const [transactions, total] = await Promise.all([
    prisma.transaction.findMany({
      where,
      include: {
        account: {
          select: {
            id: true,
            name: true,
            type: true,
            accountNumber: true
          }
        },
        category: {
          select: {
            id: true,
            name: true,
            color: true,
            icon: true
          }
        }
      },
      orderBy: { date: 'desc' },
      take: filters.limit || 50,
      skip: filters.offset || 0
    }),
    prisma.transaction.count({ where })
  ]);

  return {
    transactions,
    total,
    limit: filters.limit || 50,
    offset: filters.offset || 0
  };
}

/**
 * Get transaction by ID
 */
export async function getTransactionById(
  transactionId: string,
  userId: string
): Promise<Transaction | null> {
  return prisma.transaction.findFirst({
    where: {
      id: transactionId,
      userId
    },
    include: {
      account: true,
      category: true,
      uploadBatch: true
    }
  });
}

/**
 * Update transaction
 */
export async function updateTransaction(
  transactionId: string,
  userId: string,
  data: {
    description?: string;
    amount?: number;
    categoryId?: string;
    notes?: string;
  }
): Promise<Transaction> {
  // Verify ownership
  const transaction = await getTransactionById(transactionId, userId);
  if (!transaction) {
    throw new Error('Transaction not found or access denied');
  }

  return prisma.transaction.update({
    where: { id: transactionId },
    data: {
      description: data.description,
      amount: data.amount?.toString(),
      categoryId: data.categoryId,
      notes: data.notes
    }
  });
}

/**
 * Delete transaction
 */
export async function deleteTransaction(
  transactionId: string,
  userId: string
): Promise<void> {
  // Verify ownership
  const transaction = await getTransactionById(transactionId, userId);
  if (!transaction) {
    throw new Error('Transaction not found or access denied');
  }

  await prisma.transaction.delete({
    where: { id: transactionId }
  });
}
