import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import * as categorizationService from '../services/categorizationService.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Validation schemas
const createCategorySchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  icon: z.string().optional(),
  parentId: z.string().uuid().optional(),
  patterns: z.array(z.string()).optional()
});

const updateCategorySchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  icon: z.string().optional()
});

const batchCategorizeSchema = z.object({
  transactionIds: z.array(z.string().uuid()).min(1)
});

/**
 * POST /api/categories/initialize
 * Initialize default categories for user
 */
router.post('/initialize', async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const categories = await categorizationService.initializeDefaultCategories(userId);
    res.status(201).json({ categories, count: categories.length });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/categories
 * Get all categories for authenticated user
 */
router.get('/', async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const categories = await categorizationService.getUserCategories(userId);
    res.json(categories);
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/categories
 * Create a new category
 */
router.post('/', async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const data = createCategorySchema.parse(req.body);

    const category = await categorizationService.createCategory(userId, data);
    res.status(201).json(category);
  } catch (error) {
    if (error instanceof z.ZodError) {
      next(new AppError(400, error.errors[0].message));
    } else {
      next(error);
    }
  }
});

/**
 * PUT /api/categories/:id
 * Update a category
 */
router.put('/:id', async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;
    const data = updateCategorySchema.parse(req.body);

    const category = await categorizationService.updateCategory(id, userId, data);
    res.json(category);
  } catch (error) {
    if (error instanceof z.ZodError) {
      next(new AppError(400, error.errors[0].message));
    } else {
      next(error);
    }
  }
});

/**
 * DELETE /api/categories/:id
 * Delete a category
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;

    await categorizationService.deleteCategory(id, userId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/categories/auto-categorize
 * Batch auto-categorize transactions
 */
router.post('/auto-categorize', async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const { transactionIds } = batchCategorizeSchema.parse(req.body);

    const result = await categorizationService.batchAutoCategorize(userId, transactionIds);
    res.json(result);
  } catch (error) {
    if (error instanceof z.ZodError) {
      next(new AppError(400, error.errors[0].message));
    } else {
      next(error);
    }
  }
});

export default router;
