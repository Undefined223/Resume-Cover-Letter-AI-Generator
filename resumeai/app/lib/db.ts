import mongoose from "mongoose";

const MONGO_URI = process.env.MONGO_URI!;

const globalAny: any = global;

export const connectDB = async () => {
    if (globalAny._mongooseConnected) return;
    await mongoose.connect(MONGO_URI);
    globalAny._mongooseConnected = true;
};
