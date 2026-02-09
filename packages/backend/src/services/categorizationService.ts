import { PrismaClient, Category } from '@prisma/client';
import { defaultCategories } from '../utils/defaultCategories.js';

const prisma = new PrismaClient();

/**
 * Initialize default categories for a user
 */
export async function initializeDefaultCategories(userId: string): Promise<Category[]> {
  const createdCategories: Category[] = [];

  for (const defaultCat of defaultCategories) {
    // Check if category already exists
    const existing = await prisma.category.findFirst({
      where: {
        userId,
        name: defaultCat.name
      }
    });

    if (!existing) {
      const category = await prisma.category.create({
        data: {
          name: defaultCat.name,
          description: defaultCat.description,
          color: defaultCat.color,
          icon: defaultCat.icon,
          isSystem: true,
          userId
        }
      });

      // Create categorization rules for this category
      if (defaultCat.patterns.length > 0) {
        await prisma.categoryRule.createMany({
          data: defaultCat.patterns.map((pattern, index) => ({
            categoryId: category.id,
            pattern,
            matchType: 'CONTAINS',
            priority: index
          }))
        });
      }

      createdCategories.push(category);
    }
  }

  return createdCategories;
}

/**
 * Auto-categorize a transaction based on description/merchant name
 */
export async function autoCategorizeTransaction(
  userId: string,
  transactionId: string,
  description: string,
  merchantName?: string
): Promise<string | null> {
  // Get all category rules for this user
  const categories = await prisma.category.findMany({
    where: { userId },
    include: {
      rules: {
        orderBy: { priority: 'desc' }
      }
    }
  });

  const textToMatch = `${description} ${merchantName || ''}`.toLowerCase();

  // Try to match against rules
  for (const category of categories) {
    for (const rule of category.rules) {
      const pattern = rule.pattern.toLowerCase();

      let matched = false;

      switch (rule.matchType) {
        case 'CONTAINS':
          matched = textToMatch.includes(pattern);
          break;
        case 'STARTS_WITH':
          matched = textToMatch.startsWith(pattern);
          break;
        case 'ENDS_WITH':
          matched = textToMatch.endsWith(pattern);
          break;
        case 'EXACT':
          matched = textToMatch === pattern;
          break;
        case 'REGEX':
          try {
            const regex = new RegExp(pattern, 'i');
            matched = regex.test(textToMatch);
          } catch (e) {
            console.error(`Invalid regex pattern: ${pattern}`);
          }
          break;
      }

      if (matched) {
        // Update transaction with this category
        await prisma.transaction.update({
          where: { id: transactionId },
          data: { categoryId: category.id }
        });

        return category.id;
      }
    }
  }

  return null; // No match found
}

/**
 * Batch auto-categorize multiple transactions
 */
export async function batchAutoCategorize(
  userId: string,
  transactionIds: string[]
): Promise<{ categorized: number; uncategorized: number }> {
  let categorized = 0;
  let uncategorized = 0;

  for (const transactionId of transactionIds) {
    const transaction = await prisma.transaction.findUnique({
      where: { id: transactionId },
      select: { description: true, merchantName: true }
    });

    if (transaction) {
      const categoryId = await autoCategorizeTransaction(
        userId,
        transactionId,
        transaction.description,
        transaction.merchantName || undefined
      );

      if (categoryId) {
        categorized++;
      } else {
        uncategorized++;
      }
    }
  }

  return { categorized, uncategorized };
}

/**
 * Get all categories for a user
 */
export async function getUserCategories(userId: string): Promise<Category[]> {
  return prisma.category.findMany({
    where: { userId },
    include: {
      _count: {
        select: { transactions: true }
      }
    },
    orderBy: { name: 'asc' }
  });
}

/**
 * Create a custom category
 */
export async function createCategory(
  userId: string,
  data: {
    name: string;
    description?: string;
    color?: string;
    icon?: string;
    parentId?: string;
    patterns?: string[];
  }
): Promise<Category> {
  const category = await prisma.category.create({
    data: {
      name: data.name,
      description: data.description,
      color: data.color || '#64748b',
      icon: data.icon || 'circle',
      isSystem: false,
      userId,
      parentId: data.parentId
    }
  });

  // Create rules if patterns provided
  if (data.patterns && data.patterns.length > 0) {
    await prisma.categoryRule.createMany({
      data: data.patterns.map((pattern, index) => ({
        categoryId: category.id,
        pattern,
        matchType: 'CONTAINS',
        priority: index
      }))
    });
  }

  return category;
}

/**
 * Update a category
 */
export async function updateCategory(
  categoryId: string,
  userId: string,
  data: {
    name?: string;
    description?: string;
    color?: string;
    icon?: string;
  }
): Promise<Category> {
  // Verify ownership
  const category = await prisma.category.findFirst({
    where: { id: categoryId, userId }
  });

  if (!category) {
    throw new Error('Category not found or access denied');
  }

  return prisma.category.update({
    where: { id: categoryId },
    data
  });
}

/**
 * Delete a category
 */
export async function deleteCategory(
  categoryId: string,
  userId: string
): Promise<void> {
  // Verify ownership
  const category = await prisma.category.findFirst({
    where: { id: categoryId, userId }
  });

  if (!category) {
    throw new Error('Category not found or access denied');
  }

  // Don't allow deleting system categories
  if (category.isSystem) {
    throw new Error('Cannot delete system categories');
  }

  await prisma.category.delete({
    where: { id: categoryId }
  });
}
