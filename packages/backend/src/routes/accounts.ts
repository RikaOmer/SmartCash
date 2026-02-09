import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import * as accountService from '../services/accountService.js';
import { AccountType } from '@prisma/client';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Validation schemas
const createAccountSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  type: z.nativeEnum(AccountType),
  accountNumber: z.string().optional(),
  identifier: z.string().optional(),
  currency: z.string().optional().default('ILS'),
  isActive: z.boolean().optional().default(true)
});

const updateAccountSchema = z.object({
  name: z.string().min(1).optional(),
  type: z.nativeEnum(AccountType).optional(),
  accountNumber: z.string().optional(),
  identifier: z.string().optional(),
  currency: z.string().optional(),
  isActive: z.boolean().optional()
});

/**
 * GET /api/accounts
 * Get all accounts for authenticated user
 */
router.get('/', async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const accounts = await accountService.getUserAccounts(userId);
    res.json(accounts);
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/accounts/:id
 * Get specific account by ID
 */
router.get('/:id', async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;

    const account = await accountService.getAccountById(id, userId);
    if (!account) {
      throw new AppError(404, 'Account not found');
    }

    res.json(account);
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/accounts
 * Create a new account
 */
router.post('/', async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const data = createAccountSchema.parse(req.body);

    const account = await accountService.createAccount(userId, data);
    res.status(201).json(account);
  } catch (error) {
    if (error instanceof z.ZodError) {
      next(new AppError(400, error.errors[0].message));
    } else {
      next(error);
    }
  }
});

/**
 * PUT /api/accounts/:id
 * Update an account
 */
router.put('/:id', async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;
    const data = updateAccountSchema.parse(req.body);

    const account = await accountService.updateAccount(id, userId, data);
    res.json(account);
  } catch (error) {
    if (error instanceof z.ZodError) {
      next(new AppError(400, error.errors[0].message));
    } else {
      next(error);
    }
  }
});

/**
 * DELETE /api/accounts/:id
 * Delete an account
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;

    await accountService.deleteAccount(id, userId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/accounts/:id/stats
 * Get account statistics
 */
router.get('/:id/stats', async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;

    const stats = await accountService.getAccountStats(id, userId);
    res.json(stats);
  } catch (error) {
    next(error);
  }
});

export default router;
