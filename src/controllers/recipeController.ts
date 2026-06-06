import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import Recipe from '../models/Recipe';
import User from '../models/User';

// @desc    Obtener todas las recetas (con paginación y filtro)
// @route   GET /api/recipes
export const getAllRecipes = async (req: Request, res: Response): Promise<void> => {
  try {
    const { category, page = '1', limit = '20' } = req.query;

    const filter: Record<string, unknown> = { isPublic: true };
    if (category && category !== 'Todas') {
      filter.category = category;
    }

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);

    const recipes = await Recipe.find(filter)
      .populate('author', 'name email')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    const total = await Recipe.countDocuments(filter);

    res.json({
      recipes,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      total,
    });
  } catch (error) {
    console.error('Error en getAllRecipes:', error);
    res.status(500).json({ message: 'Error al obtener recetas.' });
  }
};

// @desc    Buscar recetas por título
// @route   GET /api/recipes/search
export const searchRecipes = async (req: Request, res: Response): Promise<void> => {
  try {
    const { q } = req.query;

    if (!q || (q as string).trim() === '') {
      res.json({ recipes: [] });
      return;
    }

    const recipes = await Recipe.find({
      title: { $regex: q as string, $options: 'i' },
    })
      .populate('author', 'name email')
      .sort({ createdAt: -1 })
      .limit(20);

    res.json({ recipes });
  } catch (error) {
    console.error('Error en searchRecipes:', error);
    res.status(500).json({ message: 'Error al buscar recetas.' });
  }
};

// @desc    Obtener receta por ID
// @route   GET /api/recipes/:id
export const getRecipeById = async (req: Request, res: Response): Promise<void> => {
  try {
    const recipe = await Recipe.findById(req.params.id).populate('author', 'name email');

    if (!recipe) {
      res.status(404).json({ message: 'Receta no encontrada.' });
      return;
    }

    res.json({ recipe });
  } catch (error: unknown) {
    console.error('Error en getRecipeById:', error);
    const mongoError = error as { kind?: string };
    if (mongoError.kind === 'ObjectId') {
      res.status(404).json({ message: 'Receta no encontrada.' });
      return;
    }
    res.status(500).json({ message: 'Error al obtener receta.' });
  }
};

// @desc    Crear nueva receta
// @route   POST /api/recipes
export const createRecipe = async (req: Request, res: Response): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({
        message: 'Errores de validación',
        errors: errors.array(),
      });
      return;
    }

    const { title, description, ingredients, steps, category, image, prepTime, servings, difficulty, isPublic } =
      req.body;

    const recipe = await Recipe.create({
      title,
      description,
      ingredients,
      steps,
      category,
      image,
      prepTime,
      servings,
      difficulty: difficulty || 1,
      isPublic: isPublic !== undefined ? isPublic : false,
      author: req.userId,
    });

    await recipe.populate('author', 'name email');

    res.status(201).json({
      message: 'Receta creada exitosamente',
      recipe,
    });
  } catch (error) {
    console.error('Error en createRecipe:', error);
    res.status(500).json({ message: 'Error al crear receta.' });
  }
};

// @desc    Actualizar receta
// @route   PUT /api/recipes/:id
export const updateRecipe = async (req: Request, res: Response): Promise<void> => {
  try {
    const recipe = await Recipe.findById(req.params.id);

    if (!recipe) {
      res.status(404).json({ message: 'Receta no encontrada.' });
      return;
    }

    if (recipe.author.toString() !== req.userId) {
      res.status(403).json({ message: 'No tienes permiso para editar esta receta.' });
      return;
    }

    const updatedRecipe = await Recipe.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('author', 'name email');

    res.json({
      message: 'Receta actualizada exitosamente',
      recipe: updatedRecipe,
    });
  } catch (error) {
    console.error('Error en updateRecipe:', error);
    res.status(500).json({ message: 'Error al actualizar receta.' });
  }
};

// @desc    Eliminar receta
// @route   DELETE /api/recipes/:id
export const deleteRecipe = async (req: Request, res: Response): Promise<void> => {
  try {
    const recipe = await Recipe.findById(req.params.id);

    if (!recipe) {
      res.status(404).json({ message: 'Receta no encontrada.' });
      return;
    }

    if (recipe.author.toString() !== req.userId) {
      res.status(403).json({ message: 'No tienes permiso para eliminar esta receta.' });
      return;
    }

    await Recipe.findByIdAndDelete(req.params.id);

    // Eliminar de favoritos de todos los usuarios
    await User.updateMany(
      { favorites: req.params.id },
      { $pull: { favorites: req.params.id } }
    );

    res.json({ message: 'Receta eliminada exitosamente.' });
  } catch (error) {
    console.error('Error en deleteRecipe:', error);
    res.status(500).json({ message: 'Error al eliminar receta.' });
  }
};

// @desc    Toggle favorito
// @route   POST /api/recipes/:id/favorite
export const toggleFavorite = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      res.status(404).json({ message: 'Usuario no encontrado.' });
      return;
    }

    const recipeId = req.params.id;

    const recipe = await Recipe.findById(recipeId);
    if (!recipe) {
      res.status(404).json({ message: 'Receta no encontrada.' });
      return;
    }

    const isFavorite = user.favorites.some((id) => id.toString() === recipeId);

    if (isFavorite) {
      user.favorites = user.favorites.filter((id) => id.toString() !== recipeId);
    } else {
      user.favorites.push(recipe._id);
    }

    await user.save();

    res.json({
      message: isFavorite ? 'Eliminado de favoritos' : 'Agregado a favoritos',
      isFavorite: !isFavorite,
      favorites: user.favorites,
    });
  } catch (error) {
    console.error('Error en toggleFavorite:', error);
    res.status(500).json({ message: 'Error al actualizar favoritos.' });
  }
};

// @desc    Obtener recetas favoritas del usuario
// @route   GET /api/recipes/user/favorites
export const getFavorites = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.userId).populate({
      path: 'favorites',
      populate: { path: 'author', select: 'name email' },
    });

    res.json({ recipes: user?.favorites || [] });
  } catch (error) {
    console.error('Error en getFavorites:', error);
    res.status(500).json({ message: 'Error al obtener favoritos.' });
  }
};

// @desc    Obtener recetas del usuario autenticado
// @route   GET /api/recipes/user/mine
export const getMyRecipes = async (req: Request, res: Response): Promise<void> => {
  try {
    const recipes = await Recipe.find({ author: req.userId })
      .populate('author', 'name email')
      .sort({ createdAt: -1 });

    res.json({ recipes });
  } catch (error) {
    console.error('Error en getMyRecipes:', error);
    res.status(500).json({ message: 'Error al obtener tus recetas.' });
  }
};
