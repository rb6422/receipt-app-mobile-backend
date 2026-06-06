import { Router } from 'express';
import {
  getMyCategories,
  createCategory,
  deleteCategory,
  addRecipeToCategory,
  removeRecipeFromCategory,
} from '../controllers/categoryController';
import auth from '../middleware/auth';

const router = Router();

// Todas las rutas de categorías requieren autenticación
router.use(auth);

// GET /api/categories/mine
router.get('/mine', getMyCategories);

// POST /api/categories
router.post('/', createCategory);

// DELETE /api/categories/:id
router.delete('/:id', deleteCategory);

// POST /api/categories/:categoryId/recipes/:recipeId
router.post('/:categoryId/recipes/:recipeId', addRecipeToCategory);

// DELETE /api/categories/:categoryId/recipes/:recipeId
router.delete('/:categoryId/recipes/:recipeId', removeRecipeFromCategory);

export default router;
