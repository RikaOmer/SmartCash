import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { upload } from '../utils/fileUpload.js';
import * as transactionService from '../services/transactionService.js';
import { TransactionType } from '@prisma/client';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Validation schemas
const getTransactionsSchema = z.object({
  accountId: z.string().uuid().optional(),
  categoryId: z.string().uuid().optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  type: z.nativeEnum(TransactionType).optional(),
  search: z.string().optional(),
  limit: z.string().transform(Number).pipe(z.number().min(1).max(1000)).optional(),
  offset: z.string().transform(Number).pipe(z.number().min(0)).optional()
});

const updateTransactionSchema = z.object({
  description: z.string().optional(),
  amount: z.number().optional(),
  categoryId: z.string().uuid().optional(),
  notes: z.string().optional()
});

/**
 * POST /api/transactions/upload
 * Upload Excel file with transactions
 */
router.post('/upload', upload.single('file'), async (req, res, next) => {
  try {
    const userId = req.user!.userId;

    if (!req.file) {
      throw new AppError(400, 'No file uploaded');
    }

    const result = await transactionService.uploadTransactionsFile(userId, req.file);

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/transactions
 * Get transactions with filtering
 */
router.get('/', async (req, res, next) => {
  try {
    const userId = req.user!.userId;

    // Validate and parse query parameters
    const filters = getTransactionsSchema.parse(req.query);

    const result = await transactionService.getTransactions(userId, {
      accountId: filters.accountId,
      categoryId: filters.categoryId,
      startDate: filters.startDate ? new Date(filters.startDate) : undefined,
      endDate: filters.endDate ? new Date(filters.endDate) : undefined,
      type: filters.type,
      search: filters.search,
      limit: filters.limit,
      offset: filters.offset
    });

    res.json(result);
  } catch (error) {
    if (error instanceof z.ZodError) {
      next(new AppError(400, error.errors[0].message));
    } else {
      next(error);
    }
  }
});

/**
 * GET /api/transactions/:id
 * Get specific transaction by ID
 */
router.get('/:id', async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;

    const transaction = await transactionService.getTransactionById(id, userId);
    if (!transaction) {
      throw new AppError(404, 'Transaction not found');
    }

    res.json(transaction);
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/transactions/:id
 * Update a transaction
 */
router.put('/:id', async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;
    const data = updateTransactionSchema.parse(req.body);

    const transaction = await transactionService.updateTransaction(id, userId, data);
    res.json(transaction);
  } catch (error) {
    if (error instanceof z.ZodError) {
      next(new AppError(400, error.errors[0].message));
    } else {
      next(error);
    }
  }
});

/**
 * DELETE /api/transactions/:id
 * Delete a transaction
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;

    await transactionService.deleteTransaction(id, userId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;
