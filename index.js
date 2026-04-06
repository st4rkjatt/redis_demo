import express from "express"
import mongo from "mongoose"
import { productModel } from "./schema/productSchema.js"
import { createClient } from "redis"
const app = express()
const port = 3000
const mongoURI = "mongodb://localhost:27017/redis"

let count = 0

const client = await createClient()
    .on('error', (err) => console.log('Redis Client Error', err))
    .connect();
    
function generateCacheKey(req) {
    const baseUrl = req.path.replace(/^\/+|\/+$/g, '').replace(/\//g, ':');
    const params = req.query;
    const sortedParams = Object.keys(params)
        .sort()
        .map((key) => `${key}=${params[key]}`)
        .join('&');

    return sortedParams ? `${baseUrl}:${sortedParams}` : baseUrl;
}

app.post("/api/add-product", async (req, res) => {
    try {

        const products = [
            {
                name: "iPhone 14",
                description: "Apple smartphone with A15 chip",
                price: 79999,
                category: "Electronics",
                specs: {
                    brand: "Apple",
                    storage: "128GB",
                    color: "Black"
                }
            },
            {
                name: "Samsung Galaxy S23",
                description: "Flagship Android phone",
                price: 74999,
                category: "Electronics",
                specs: {
                    brand: "Samsung",
                    storage: "256GB",
                    color: "Green"
                }
            },
            {
                name: "Nike Running Shoes",
                description: "Comfortable sports shoes",
                price: 4999,
                category: "Footwear",
                specs: {
                    brand: "Nike",
                    size: 9,
                    color: "White"
                }
            },
            {
                name: "Wooden Study Table",
                description: "Durable wooden table for study",
                price: 8999,
                category: "Furniture",
                specs: {
                    material: "Wood",
                    color: "Brown",
                    weight: "20kg"
                }
            },
            {
                name: "Dell Laptop",
                description: "Laptop for work and gaming",
                price: 65000,
                category: "Electronics",
                specs: {
                    brand: "Dell",
                    ram: "16GB",
                    storage: "512GB SSD"
                }
            }
        ];
        const result = await productModel.create(products)
        if (result) {
            return res.json({ msg: result })
        }
        return res.json({ data: products })

    } catch (error) {
        console.log(error, 'error')
        return res.json({ msg: "Failed" })
    }
})
app.get("/api/products", async (req, res) => {

    try {
        const key = generateCacheKey(req);

        const cachedProducts = await client.get(key);
        if (cachedProducts) {
            console.log('Cache hit');
            res.json(JSON.parse(cachedProducts));
            return;
        }
        console.log('Cache miss');

        console.log(count++, '=========count======')
        const query = {}
        if (req.query.category) {
            query.category = req.query.category
        }

        const products = await productModel.find(query)


        if (products.length) {
            await client.set(key, JSON.stringify(products));
        }

        return res.json({ data: products })

    } catch (error) {
        console.log(error, 'error')
        return res.json({ msg: "Failed" })
    }
})



const connectDB = async () => {
    try {
        const con = await mongo.connect(mongoURI)
        console.log("MongoDb is connected successfully:", con.connection.host)
    } catch (error) {
        console.log(error.message)
    }
}
app.listen(port, () => {
    console.log(`Server is running port: ${port}`)
})


connectDB()