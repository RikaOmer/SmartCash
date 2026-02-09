import * as XLSX from 'xlsx';
import { AccountType } from '@prisma/client';

export enum FileType {
  CREDIT_CARD_STATEMENT = 'CREDIT_CARD_STATEMENT',
  BANK_TRANSACTIONS = 'BANK_TRANSACTIONS',
  TRANSACTION_EXPORT = 'TRANSACTION_EXPORT',
  CHARGE_SUMMARY = 'CHARGE_SUMMARY',
  SAVINGS_ACCOUNT = 'SAVINGS_ACCOUNT',
  UNKNOWN = 'UNKNOWN'
}

export interface AccountInfo {
  accountNumber?: string;
  cardNumber?: string;
  accountType: AccountType;
  identifier?: string;
  currency?: string;
}

export interface ParsedTransaction {
  date: Date | null;
  merchantName?: string;
  description: string;
  amount: number;
  originalAmount?: number;
  originalCurrency?: string;
  exchangeRate?: number;
  balance?: number;
  transactionStatus?: string;
  transactionType?: string;
  notes?: string;
  type: 'DEBIT' | 'CREDIT';
}

export interface ParsedFile {
  fileType: FileType;
  accountInfo: AccountInfo;
  transactions: ParsedTransaction[];
  metadata: {
    fileName: string;
    sheetName?: string;
    reportDate?: Date;
    totalAmount?: number;
  };
}

/**
 * Main parser function - entry point for Excel file parsing
 */
export async function parseExcelFile(
  buffer: Buffer,
  fileName: string
): Promise<ParsedFile> {
  const workbook = XLSX.read(buffer, { type: 'buffer', cellDates: true });
  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];

  // Convert to array of arrays
  const rawData: any[][] = XLSX.utils.sheet_to_json(worksheet, {
    header: 1,
    defval: null,
    raw: false
  });

  // Stage 1: Detect file type
  const fileType = detectFileType(fileName, firstSheetName, rawData);

  // Stage 2: Extract account information
  const accountInfo = extractAccountInfo(fileType, fileName, firstSheetName, rawData);

  // Stage 3: Find data start row and parse transactions
  const dataStartRow = findDataStartRow(fileType, rawData);
  const transactions = parseDataRows(fileType, rawData, dataStartRow);

  return {
    fileType,
    accountInfo,
    transactions,
    metadata: {
      fileName,
      sheetName: firstSheetName,
      reportDate: new Date(),
      totalAmount: transactions.reduce((sum, t) => sum + t.amount, 0)
    }
  };
}

/**
 * Stage 1: Detect file type based on filename and content
 */
function detectFileType(
  fileName: string,
  sheetName: string,
  rows: any[][]
): FileType {
  const lowerFileName = fileName.toLowerCase();
  const lowerSheetName = sheetName.toLowerCase();

  // Check filename patterns
  if (lowerFileName.includes('פירוט חיובים') || lowerFileName.includes('כרטיס')) {
    return FileType.CREDIT_CARD_STATEMENT;
  }
  if (lowerFileName.includes('fibisave') || lowerSheetName.includes('fibisave')) {
    return FileType.SAVINGS_ACCOUNT;
  }
  if (lowerFileName.includes('transaction-details_export')) {
    return FileType.TRANSACTION_EXPORT;
  }
  if (lowerFileName.includes('פירוט עסקאות')) {
    return FileType.BANK_TRANSACTIONS;
  }
  if (lowerFileName.includes('ריכוז חיובים')) {
    return FileType.CHARGE_SUMMARY;
  }

  // Fallback: Check content patterns
  const firstFewRows = rows.slice(0, 10).map(row => row.join(' ')).join(' ');

  if (firstFewRows.includes('מאסטרקארד') || firstFewRows.includes('ויזה')) {
    return FileType.CREDIT_CARD_STATEMENT;
  }
  if (firstFewRows.includes('חשבון :')) {
    return FileType.BANK_TRANSACTIONS;
  }

  return FileType.UNKNOWN;
}

/**
 * Stage 2: Extract account information from file metadata
 */
function extractAccountInfo(
  fileType: FileType,
  fileName: string,
  sheetName: string,
  rows: any[][]
): AccountInfo {
  switch (fileType) {
    case FileType.CREDIT_CARD_STATEMENT: {
      // Extract card number from filename like "מאסטרקארד 4045"
      const cardMatch = fileName.match(/(\d{4})/);
      // Extract account identifier from sheet name like "ריכוז חשבון 392-98385"
      const accountMatch = sheetName.match(/(\d{3}-\d{5})/);

      return {
        cardNumber: cardMatch?.[1],
        identifier: accountMatch?.[1],
        accountType: AccountType.CREDIT_CARD,
        currency: 'ILS'
      };
    }

    case FileType.BANK_TRANSACTIONS: {
      // Extract from row: "חשבון : 4581"
      for (let i = 0; i < Math.min(5, rows.length); i++) {
        const rowStr = rows[i]?.join(' ') || '';
        const bankAccountMatch = rowStr.match(/חשבון\s*:?\s*(\d+)/);
        if (bankAccountMatch) {
          return {
            accountNumber: bankAccountMatch[1],
            accountType: AccountType.BANK_ACCOUNT,
            currency: 'ILS'
          };
        }
      }
      return {
        accountType: AccountType.BANK_ACCOUNT,
        currency: 'ILS'
      };
    }

    case FileType.SAVINGS_ACCOUNT: {
      // Extract from FibiSave files
      const accountMatch = fileName.match(/(\d{3}-\d{3})/);
      return {
        accountNumber: accountMatch?.[1],
        accountType: AccountType.SAVINGS_ACCOUNT,
        currency: 'ILS'
      };
    }

    case FileType.TRANSACTION_EXPORT: {
      // These are consolidated exports, might not have specific account
      return {
        accountType: AccountType.BANK_ACCOUNT,
        currency: 'ILS'
      };
    }

    default:
      return {
        accountType: AccountType.BANK_ACCOUNT,
        currency: 'ILS'
      };
  }
}

/**
 * Stage 3: Find where actual data rows start (skip metadata rows)
 */
function findDataStartRow(fileType: FileType, rows: any[][]): number {
  // Look for header row with column names
  for (let i = 0; i < Math.min(10, rows.length); i++) {
    const row = rows[i];
    if (!row || row.length === 0) continue;

    const rowStr = row.join(' ').toLowerCase();

    // Common header patterns
    if (
      rowStr.includes('תאריך') ||
      rowStr.includes('date') ||
      rowStr.includes('תיאור') ||
      rowStr.includes('description') ||
      rowStr.includes('סכום') ||
      rowStr.includes('amount')
    ) {
      return i + 1; // Data starts after header
    }
  }

  // Default: data starts at row 5 (common for Israeli bank files)
  return 5;
}

/**
 * Stage 4: Parse data rows based on file type
 */
function parseDataRows(
  fileType: FileType,
  rows: any[][],
  startRow: number
): ParsedTransaction[] {
  const transactions: ParsedTransaction[] = [];

  for (let i = startRow; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.length === 0) continue;

    // Skip empty rows
    if (row.every(cell => !cell || cell.toString().trim() === '')) continue;

    try {
      let transaction: ParsedTransaction | null = null;

      switch (fileType) {
        case FileType.CREDIT_CARD_STATEMENT:
          transaction = parseCreditCardRow(row);
          break;
        case FileType.BANK_TRANSACTIONS:
          transaction = parseBankTransactionRow(row);
          break;
        case FileType.TRANSACTION_EXPORT:
          transaction = parseTransactionExportRow(row);
          break;
        case FileType.SAVINGS_ACCOUNT:
          transaction = parseSavingsAccountRow(row);
          break;
        default:
          transaction = parseGenericRow(row);
      }

      if (transaction && transaction.date) {
        transactions.push(transaction);
      }
    } catch (error) {
      console.error(`Error parsing row ${i}:`, error);
      // Continue with next row
    }
  }

  return transactions;
}

/**
 * Parse credit card statement row
 * Expected columns: Date, Merchant, USD Amount, ILS Amount, Status, Type
 */
function parseCreditCardRow(row: any[]): ParsedTransaction | null {
  const date = parseDate(row[0]);
  if (!date) return null;

  const merchantName = row[1]?.toString().trim() || '';
  const usdAmount = parseAmount(row[2]);
  const ilsAmount = parseAmount(row[3]) || usdAmount;
  const status = row[4]?.toString().trim();
  const txType = row[5]?.toString().trim();

  // Determine if it's a debit or credit
  const amount = ilsAmount || usdAmount;
  const type = amount < 0 ? 'DEBIT' : 'CREDIT';

  return {
    date,
    merchantName,
    description: merchantName,
    amount: Math.abs(ilsAmount),
    originalAmount: usdAmount ? Math.abs(usdAmount) : undefined,
    originalCurrency: usdAmount ? 'USD' : undefined,
    exchangeRate: usdAmount && ilsAmount ? Math.abs(ilsAmount / usdAmount) : undefined,
    transactionStatus: status,
    transactionType: txType,
    type
  };
}

/**
 * Parse bank transaction row
 * Expected columns: Date, Description, Amount, Balance, Notes
 */
function parseBankTransactionRow(row: any[]): ParsedTransaction | null {
  const date = parseDate(row[0]);
  if (!date) return null;

  const description = row[1]?.toString().trim() || '';
  const amount = parseAmount(row[2]);
  const balance = parseAmount(row[3]);
  const notes = row[4]?.toString().trim();

  return {
    date,
    description,
    amount: Math.abs(amount),
    balance,
    notes,
    type: amount < 0 ? 'DEBIT' : 'CREDIT'
  };
}

/**
 * Parse transaction export row (consolidated format)
 */
function parseTransactionExportRow(row: any[]): ParsedTransaction | null {
  const date = parseDate(row[0]);
  if (!date) return null;

  const description = row[1]?.toString().trim() || '';
  const amount = parseAmount(row[2]);

  return {
    date,
    description,
    amount: Math.abs(amount),
    type: amount < 0 ? 'DEBIT' : 'CREDIT'
  };
}

/**
 * Parse savings account row
 */
function parseSavingsAccountRow(row: any[]): ParsedTransaction | null {
  const date = parseDate(row[0]);
  if (!date) return null;

  const description = row[1]?.toString().trim() || '';
  const amount = parseAmount(row[2]);
  const balance = parseAmount(row[3]);

  return {
    date,
    description,
    amount: Math.abs(amount),
    balance,
    type: amount < 0 ? 'DEBIT' : 'CREDIT'
  };
}

/**
 * Generic row parser as fallback
 */
function parseGenericRow(row: any[]): ParsedTransaction | null {
  const date = parseDate(row[0]);
  if (!date) return null;

  const description = row[1]?.toString().trim() || '';
  const amount = parseAmount(row[2]);

  return {
    date,
    description,
    amount: Math.abs(amount),
    type: amount < 0 ? 'DEBIT' : 'CREDIT'
  };
}

/**
 * Parse date from various formats
 */
function parseDate(dateValue: any): Date | null {
  if (!dateValue) return null;

  // If already a Date object
  if (dateValue instanceof Date && !isNaN(dateValue.getTime())) {
    return dateValue;
  }

  const dateStr = dateValue.toString().trim();
  if (!dateStr) return null;

  // Try parsing various formats
  const formats = [
    // DD/MM/YYYY
    /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/,
    // YYYY-MM-DD
    /^(\d{4})-(\d{1,2})-(\d{1,2})/,
    // DD-MM-YYYY
    /^(\d{1,2})-(\d{1,2})-(\d{4})$/,
  ];

  for (const format of formats) {
    const match = dateStr.match(format);
    if (match) {
      let year: number, month: number, day: number;

      if (format.source.startsWith('^(\\d{4})')) {
        // YYYY-MM-DD format
        [, year, month, day] = match.map(Number);
      } else {
        // DD/MM/YYYY or DD-MM-YYYY format
        [, day, month, year] = match.map(Number);
      }

      const date = new Date(year, month - 1, day);
      if (!isNaN(date.getTime())) {
        return date;
      }
    }
  }

  // Try native Date parsing as last resort
  const parsed = new Date(dateStr);
  if (!isNaN(parsed.getTime())) {
    return parsed;
  }

  return null;
}

/**
 * Parse amount from various formats
 */
function parseAmount(amountValue: any): number {
  if (typeof amountValue === 'number') {
    return amountValue;
  }

  if (!amountValue) return 0;

  // Remove currency symbols and parse
  const cleaned = amountValue
    .toString()
    .replace(/[ש₪$,\s]/g, '')
    .replace(/[()]/g, '') // Remove parentheses
    .trim();

  if (!cleaned) return 0;

  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : parsed;
}

/**
 * Get user-friendly name for file type
 */
export function getFileTypeName(fileType: FileType): string {
  const names: Record<FileType, string> = {
    [FileType.CREDIT_CARD_STATEMENT]: 'Credit Card Statement',
    [FileType.BANK_TRANSACTIONS]: 'Bank Transactions',
    [FileType.TRANSACTION_EXPORT]: 'Transaction Export',
    [FileType.CHARGE_SUMMARY]: 'Charge Summary',
    [FileType.SAVINGS_ACCOUNT]: 'Savings Account',
    [FileType.UNKNOWN]: 'Unknown Format'
  };
  return names[fileType];
}

/**
 * Generate account name from account info
 */
export function generateAccountName(accountInfo: AccountInfo, fileType: FileType): string {
  if (accountInfo.cardNumber) {
    return `Credit Card ${accountInfo.cardNumber}`;
  }
  if (accountInfo.accountNumber) {
    const typeName = accountInfo.accountType === AccountType.SAVINGS_ACCOUNT
      ? 'Savings'
      : accountInfo.accountType === AccountType.BANK_ACCOUNT
      ? 'Bank'
      : 'Account';
    return `${typeName} ${accountInfo.accountNumber}`;
  }
  return getFileTypeName(fileType);
}
