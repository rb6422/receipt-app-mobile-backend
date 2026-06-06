import { Request, Response } from 'express';
import Category from '../models/Category';
import Recipe from '../models/Recipe';

// @desc    Obtener categorías del usuario autenticado (con recetas pobladas)
// @route   GET /api/categories/mine
export const getMyCategories = async (req: Request, res: Response): Promise<void> => {
  try {
    const categories = await Category.find({ owner: req.userId }).populate({
      path: 'recipes',
      populate: { path: 'author', select: 'name email' },
    });

    res.json({ categories });
  } catch (error) {
    console.error('Error en getMyCategories:', error);
    res.status(500).json({ message: 'Error al obtener categorías.' });
  }
};

// @desc    Crear nueva categoría
// @route   POST /api/categories
export const createCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name } = req.body;

    if (!name || !name.trim()) {
      res.status(400).json({ message: 'El nombre de la categoría es obligatorio.' });
      return;
    }

    const category = await Category.create({
      name: name.trim(),
      owner: req.userId,
      recipes: [],
    });

    res.status(201).json({
      message: 'Categoría creada exitosamente',
      category,
    });
  } catch (error: unknown) {
    console.error('Error en createCategory:', error);
    const mongoError = error as { code?: number };
    if (mongoError.code === 11000) {
      res.status(400).json({ message: 'Ya tienes una categoría con ese nombre.' });
      return;
    }
    res.status(500).json({ message: 'Error al crear categoría.' });
  }
};

// @desc    Eliminar categoría
// @route   DELETE /api/categories/:id
export const deleteCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      res.status(404).json({ message: 'Categoría no encontrada.' });
      return;
    }

    if (category.owner.toString() !== req.userId) {
      res.status(403).json({ message: 'No tienes permiso para eliminar esta categoría.' });
      return;
    }

    await Category.findByIdAndDelete(req.params.id);

    res.json({ message: 'Categoría eliminada exitosamente.' });
  } catch (error) {
    console.error('Error en deleteCategory:', error);
    res.status(500).json({ message: 'Error al eliminar categoría.' });
  }
};

// @desc    Agregar receta a una categoría
// @route   POST /api/categories/:categoryId/recipes/:recipeId
export const addRecipeToCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { categoryId, recipeId } = req.params;

    const category = await Category.findById(categoryId);
    if (!category) {
      res.status(404).json({ message: 'Categoría no encontrada.' });
      return;
    }

    if (category.owner.toString() !== req.userId) {
      res.status(403).json({ message: 'No tienes permiso para modificar esta categoría.' });
      return;
    }

    // Verificar que la receta existe
    const recipe = await Recipe.findById(recipeId);
    if (!recipe) {
      res.status(404).json({ message: 'Receta no encontrada.' });
      return;
    }

    // Usar $addToSet para evitar duplicados
    const updatedCategory = await Category.findByIdAndUpdate(
      categoryId,
      { $addToSet: { recipes: recipeId } },
      { new: true }
    ).populate({
      path: 'recipes',
      populate: { path: 'author', select: 'name email' },
    });

    res.json({
      message: 'Receta agregada a la categoría',
      category: updatedCategory,
    });
  } catch (error) {
    console.error('Error en addRecipeToCategory:', error);
    res.status(500).json({ message: 'Error al agregar receta a la categoría.' });
  }
};

// @desc    Remover receta de una categoría
// @route   DELETE /api/categories/:categoryId/recipes/:recipeId
export const removeRecipeFromCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { categoryId, recipeId } = req.params;

    const category = await Category.findById(categoryId);
    if (!category) {
      res.status(404).json({ message: 'Categoría no encontrada.' });
      return;
    }

    if (category.owner.toString() !== req.userId) {
      res.status(403).json({ message: 'No tienes permiso para modificar esta categoría.' });
      return;
    }

    const updatedCategory = await Category.findByIdAndUpdate(
      categoryId,
      { $pull: { recipes: recipeId } },
      { new: true }
    ).populate({
      path: 'recipes',
      populate: { path: 'author', select: 'name email' },
    });

    res.json({
      message: 'Receta removida de la categoría',
      category: updatedCategory,
    });
  } catch (error) {
    console.error('Error en removeRecipeFromCategory:', error);
    res.status(500).json({ message: 'Error al remover receta de la categoría.' });
  }
};
