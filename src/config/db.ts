import mongoose from 'mongoose';

const connectDB = async (): Promise<void> => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI as string);
    console.log(`MongoDB conectado: ${conn.connection.host}`);
  } catch (error) {
    const err = error as Error;
    console.error(`Error de conexión a MongoDB: ${err.message}`);
    process.exit(1);
  }
};

export default connectDB;
