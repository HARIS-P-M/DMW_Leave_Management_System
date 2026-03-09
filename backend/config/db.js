import mongoose from 'mongoose';

const connectDB = async () => {
  try {
<<<<<<< HEAD
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is not defined in environment variables');
    }
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
=======
    const conn = await mongoose.connect(process.env.MONGODB_URI);
>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
