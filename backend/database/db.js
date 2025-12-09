import mongoose from "mongoose";

const connectDB = async () => {
    try {
        await mongoose.connect(`${process.env.MONGIODB_URI}/ekart`)
        console.log("MongoDB connected successfully");
    } catch (error) {
        console.log("Error while connecting to MongoDB", error);
    } 

}
export default connectDB;