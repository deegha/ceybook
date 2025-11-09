import mongoose, { Mongoose } from 'mongoose';

const MONGO_URI: string =
  process.env.MONGO_URI ||
  'mongodb://admin:password@127.0.0.1:27017/ceybook_db?authSource=admin';
const MONGO_DB_NAME: string = process.env.MONGO_DB_NAME || 'ceybook';

let isConnected: boolean = false;
let dbInstance: Mongoose | null = null;

export const connectDB = async (): Promise<Mongoose> => {
  if (isConnected && dbInstance) {
    console.log('MongoDB: Already connected, reusing connection.');
    return dbInstance;
  }

  try {
    console.log(
      `MongoDB: Attempting connection to ${MONGO_URI}/${MONGO_DB_NAME}...`,
    );

    const options = {
      dbName: MONGO_DB_NAME,
      serverSelectionTimeoutMS: 5000,
    };

    const mongooseInstance = await mongoose.connect(MONGO_URI, options);
    dbInstance = mongooseInstance;
    isConnected = true;

    console.log('MongoDB: Successfully connected.');

    return mongooseInstance;
  } catch (error) {
    isConnected = false;
    dbInstance = null;
    console.error('MongoDB: Connection failed! Retrying in 5 seconds...');

    await new Promise((resolve) => setTimeout(resolve, 5000));
    return connectDB();
  }
};

export const disconnectDB = async (): Promise<void> => {
  if (isConnected && dbInstance) {
    await dbInstance.disconnect();
    isConnected = false;
    dbInstance = null;
    console.log('MongoDB: Disconnected successfully.');
  }
};

mongoose.connection.on('error', (err) => {
  console.error(`MongoDB Error: ${err.message}`);
  isConnected = false;
});

mongoose.connection.on('disconnected', () => {
  console.warn('MongoDB Warning: Connection lost.');
  isConnected = false;
});

mongoose.connection.on('reconnected', () => {
  console.log('MongoDB: Reconnected!');
  isConnected = true;
});
