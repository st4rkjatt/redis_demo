import mongoose from "mongoose";
const productSchema = new mongoose.Schema({
    name: String,
    description: String,
    price: Number,
    category: String,
    specs: Object
})

export const productModel = mongoose.model("productModel", productSchema)