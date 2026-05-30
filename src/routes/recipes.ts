import { Router } from 'express';
import { body } from 'express-validator';
import {
  getAllRecipes,
  searchRecipes,
  getRecipeById,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  toggleFavorite,
  getFavorites,
  getMyRecipes,
} from '../controllers/recipeController';
import auth from '../middleware/auth';

const router = Router();

// Rutas públicas
router.get('/', getAllRecipes);
router.get('/search', searchRecipes);

// Rutas privadas (necesitan auth ANTES de las rutas con :id para evitar conflictos)
router.get('/user/favorites', auth, getFavorites);
router.get('/user/mine', auth, getMyRecipes);

// Ruta pública con param
router.get('/:id', getRecipeById);

// Rutas privadas
router.post(
  '/',
  auth,
  [
    body('title').trim().notEmpty().withMessage('El título es obligatorio'),
    body('category')
      .isIn(['Desayuno', 'Almuerzo', 'Cena', 'Postre', 'Snack', 'Bebida'])
      .withMessage('Categoría no válida'),
    body('ingredients')
      .isArray({ min: 1 })
      .withMessage('Debe tener al menos 1 ingrediente'),
    body('steps')
      .isArray({ min: 1 })
      .withMessage('Debe tener al menos 1 paso'),
    body('prepTime')
      .isInt({ min: 1 })
      .withMessage('El tiempo debe ser al menos 1 minuto'),
  ],
  createRecipe
);

router.put('/:id', auth, updateRecipe);
router.delete('/:id', auth, deleteRecipe);
router.post('/:id/favorite', auth, toggleFavorite);

export default router;
