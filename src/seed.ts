import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from './config/db';
import User from './models/User';
import Recipe from './models/Recipe';
import Category from './models/Category';

dotenv.config();

const seedData = async (): Promise<void> => {
  await connectDB();

  // Limpiar datos existentes
  await User.deleteMany({});
  await Recipe.deleteMany({});
  await Category.deleteMany({});

  console.log('Datos anteriores eliminados');

  // Crear usuario demo
  const demoUser = await User.create({
    name: 'Chef Demo',
    email: 'demo@recetas.com',
    password: 'demo1234',
  });

  console.log('Usuario demo creado: demo@recetas.com / demo1234');

  // Crear recetas de ejemplo
  const recipes = [
    {
      title: 'Pancakes Esponjosos',
      description: 'Pancakes perfectos para un desayuno especial. Esponjosos por dentro y dorados por fuera.',
      ingredients: [
        { name: 'Harina', quantity: '2 tazas' },
        { name: 'Leche', quantity: '1.5 tazas' },
        { name: 'Huevos', quantity: '2 unidades' },
        { name: 'Mantequilla derretida', quantity: '3 cucharadas' },
        { name: 'Azúcar', quantity: '2 cucharadas' },
        { name: 'Polvo de hornear', quantity: '2 cucharaditas' },
        { name: 'Sal', quantity: '1 pizca' },
      ],
      steps: [
        'Mezclar los ingredientes secos en un bowl grande: harina, azúcar, polvo de hornear y sal.',
        'En otro bowl, batir los huevos, agregar la leche y la mantequilla derretida.',
        'Combinar los ingredientes húmedos con los secos. Mezclar hasta integrar (algunos grumos están bien).',
        'Calentar una sartén a fuego medio con un poco de mantequilla.',
        'Verter 1/4 taza de mezcla por pancake. Cocinar hasta que salgan burbujas, voltear y cocinar 2 minutos más.',
        'Servir con miel, frutas frescas o mermelada.',
      ],
      category: 'Desayuno',
      image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=800',
      prepTime: 25,
      servings: 4,
      difficulty: 3,
      isPublic: true,
      author: demoUser._id,
    },
    {
      title: 'Pasta Alfredo con Pollo',
      description: 'Cremosa pasta alfredo con trozos de pollo dorado. Un clásico reconfortante.',
      ingredients: [
        { name: 'Fettuccine', quantity: '400g' },
        { name: 'Pechuga de pollo', quantity: '2 unidades' },
        { name: 'Crema de leche', quantity: '2 tazas' },
        { name: 'Queso parmesano rallado', quantity: '1 taza' },
        { name: 'Mantequilla', quantity: '3 cucharadas' },
        { name: 'Ajo picado', quantity: '3 dientes' },
        { name: 'Sal y pimienta', quantity: 'Al gusto' },
      ],
      steps: [
        'Cocinar la pasta según las instrucciones del paquete. Reservar 1 taza del agua de cocción.',
        'Sazonar el pollo con sal y pimienta. Dorar en una sartén con mantequilla por 6-7 minutos por lado. Cortar en tiras.',
        'En la misma sartén, saltear el ajo por 1 minuto.',
        'Agregar la crema de leche y llevar a ebullición suave. Reducir el fuego.',
        'Incorporar el queso parmesano y mezclar hasta que se derrita.',
        'Añadir la pasta cocida y el pollo. Mezclar bien. Si es necesario, agregar un poco del agua de cocción.',
        'Servir caliente con más parmesano por encima.',
      ],
      category: 'Almuerzo',
      image: 'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?w=800',
      prepTime: 35,
      servings: 4,
      difficulty: 5,
      isPublic: true,
      author: demoUser._id,
    },
    {
      title: 'Tacos de Carne Asada',
      description: 'Tacos mexicanos auténticos con carne asada marinada y todos los complementos.',
      ingredients: [
        { name: 'Falda de res', quantity: '500g' },
        { name: 'Tortillas de maíz', quantity: '12 unidades' },
        { name: 'Cebolla blanca', quantity: '1 unidad' },
        { name: 'Cilantro fresco', quantity: '1 manojo' },
        { name: 'Limones', quantity: '4 unidades' },
        { name: 'Chile serrano', quantity: '2 unidades' },
        { name: 'Aguacate', quantity: '2 unidades' },
      ],
      steps: [
        'Marinar la carne con jugo de limón, ajo, sal y pimienta por al menos 30 minutos.',
        'Asar la carne a fuego alto por 4-5 minutos por lado (término medio).',
        'Dejar reposar la carne 5 minutos y cortar en cubos pequeños.',
        'Calentar las tortillas en un comal o sartén seca.',
        'Picar la cebolla, el cilantro y los chiles finamente.',
        'Armar los tacos con la carne, cebolla, cilantro y aguacate.',
        'Servir con limón y salsa al gusto.',
      ],
      category: 'Cena',
      image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800',
      prepTime: 45,
      servings: 4,
      difficulty: 6,
      isPublic: false,
      author: demoUser._id,
    },
    {
      title: 'Brownie de Chocolate',
      description: 'Brownies densos y fudgy con una costra crujiente por fuera. El postre perfecto.',
      ingredients: [
        { name: 'Chocolate semi-amargo', quantity: '200g' },
        { name: 'Mantequilla', quantity: '150g' },
        { name: 'Azúcar', quantity: '1 taza' },
        { name: 'Huevos', quantity: '3 unidades' },
        { name: 'Harina', quantity: '1/2 taza' },
        { name: 'Cocoa en polvo', quantity: '1/4 taza' },
        { name: 'Sal', quantity: '1/2 cucharadita' },
      ],
      steps: [
        'Precalentar el horno a 180°C. Engrasar un molde cuadrado de 20cm.',
        'Derretir el chocolate con la mantequilla a baño maría o en microondas.',
        'Batir los huevos con el azúcar hasta que estén espumosos.',
        'Incorporar el chocolate derretido a la mezcla de huevos.',
        'Agregar la harina, cocoa y sal. Mezclar con movimientos envolventes.',
        'Verter en el molde y hornear por 25-30 minutos.',
        'Dejar enfriar completamente antes de cortar en cuadros.',
      ],
      category: 'Postre',
      image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=800',
      prepTime: 45,
      servings: 9,
      difficulty: 4,
      isPublic: true,
      author: demoUser._id,
    },
    {
      title: 'Guacamole Clásico',
      description: 'Guacamole fresco y cremoso, perfecto como snack con totopos.',
      ingredients: [
        { name: 'Aguacates maduros', quantity: '3 unidades' },
        { name: 'Tomate', quantity: '1 unidad' },
        { name: 'Cebolla blanca', quantity: '1/2 unidad' },
        { name: 'Cilantro fresco', quantity: '1/4 taza' },
        { name: 'Chile jalapeño', quantity: '1 unidad' },
        { name: 'Jugo de limón', quantity: '2 cucharadas' },
        { name: 'Sal', quantity: 'Al gusto' },
      ],
      steps: [
        'Cortar los aguacates por la mitad, retirar el hueso y sacar la pulpa.',
        'Machacar el aguacate con un tenedor dejando algunos trozos.',
        'Picar finamente el tomate, la cebolla, el cilantro y el chile.',
        'Mezclar todo con el aguacate.',
        'Agregar el jugo de limón y sal al gusto.',
        'Servir inmediatamente con totopos de maíz.',
      ],
      category: 'Snack',
      image: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=800',
      prepTime: 15,
      servings: 6,
      difficulty: 2,
      isPublic: true,
      author: demoUser._id,
    },
    {
      title: 'Smoothie Tropical',
      description: 'Batido refrescante de frutas tropicales, perfecto para el calor.',
      ingredients: [
        { name: 'Mango congelado', quantity: '1 taza' },
        { name: 'Piña en trozos', quantity: '1 taza' },
        { name: 'Banana', quantity: '1 unidad' },
        { name: 'Jugo de naranja', quantity: '1 taza' },
        { name: 'Yogur natural', quantity: '1/2 taza' },
        { name: 'Miel', quantity: '1 cucharada' },
      ],
      steps: [
        'Colocar todas las frutas en la licuadora.',
        'Agregar el jugo de naranja y el yogur.',
        'Licuar a velocidad alta por 1-2 minutos hasta obtener una mezcla homogénea.',
        'Probar y agregar miel si se desea más dulce.',
        'Servir inmediatamente en vasos altos con hielo.',
      ],
      category: 'Bebida',
      image: 'https://images.unsplash.com/photo-1546173159-315724a31696?w=800',
      prepTime: 10,
      servings: 2,
      difficulty: 1,
      isPublic: false,
      author: demoUser._id,
    },
  ];

  const createdRecipes = await Recipe.insertMany(recipes);
  console.log(` ${recipes.length} recetas de ejemplo creadas`);

  // Create a category
  await Category.create({
    name: 'Favoritos de la semana',
    owner: demoUser._id,
    recipes: [createdRecipes[0]._id, createdRecipes[1]._id],
  });
  console.log(` 1 categoría de ejemplo creada`);

  console.log('\n Seed completado exitosamente!');
  console.log(' Login: demo@recetas.com');
  console.log(' Password: demo1234\n');

  await mongoose.disconnect();
  process.exit(0);
};

seedData().catch((error) => {
  console.error('Error en seed:', error);
  process.exit(1);
});
