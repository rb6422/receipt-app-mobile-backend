import mongoose, { Document, Schema } from 'mongoose';

export interface IIngredient {
  name: string;
  quantity: string;
}

export type RecipeCategory = 'Desayuno' | 'Almuerzo' | 'Cena' | 'Postre' | 'Snack' | 'Bebida';

export interface IRecipe extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  description: string;
  ingredients: IIngredient[];
  steps: string[];
  category: RecipeCategory;
  image: string;
  prepTime: number;
  servings: number;
  difficulty: number;
  isPublic: boolean;
  author: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const recipeSchema = new Schema<IRecipe>(
  {
    title: {
      type: String,
      required: [true, 'El título es obligatorio'],
      trim: true,
      maxlength: [100, 'El título no puede exceder 100 caracteres'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'La descripción no puede exceder 500 caracteres'],
    },
    ingredients: [
      {
        name: { type: String, required: true, trim: true },
        quantity: { type: String, required: true, trim: true },
      },
    ],
    steps: [{ type: String, required: true }],
    category: {
      type: String,
      required: [true, 'La categoría es obligatoria'],
      enum: {
        values: ['Desayuno', 'Almuerzo', 'Cena', 'Postre', 'Snack', 'Bebida'],
        message: 'Categoría no válida',
      },
    },
    image: {
      type: String,
      default: 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=800',
    },
    prepTime: {
      type: Number,
      required: [true, 'El tiempo de preparación es obligatorio'],
      min: [1, 'El tiempo debe ser al menos 1 minuto'],
    },
    servings: {
      type: Number,
      default: 1,
      min: [1, 'Debe ser al menos 1 porción'],
    },
    difficulty: {
      type: Number,
      default: 1,
      min: [1, 'La dificultad mínima es 1'],
      max: [10, 'La dificultad máxima es 10'],
    },
    isPublic: {
      type: Boolean,
      default: false,
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

recipeSchema.index({ title: 'text' });

const Recipe = mongoose.model<IRecipe>('Recipe', recipeSchema);
export default Recipe;
