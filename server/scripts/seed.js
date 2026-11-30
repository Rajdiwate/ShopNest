// Fill the local database with demo users and products. Local development only: it deletes
// every user, product, cart and order first. Run with `npm run seed` from server/.
import mongoose from "mongoose"
import { readFileSync } from "fs"
import { dbConnect } from "../db/index.js"
import { User } from "../models/user.models.js"
import { Product } from "../models/product.models.js"
import { Cart } from "../models/cart.model.js"
import { Order } from "../models/orders.models.js"

if (process.env.NODE_ENV === "production") {
    console.error("Refusing to seed a production database")
    process.exit(1)
}

const products = JSON.parse(readFileSync(new URL("./seed-products.json", import.meta.url)))

const COMMENTS = {
    5: "Excellent, exactly as described. Would buy again.",
    4: "Very good value for the price.",
    3: "Decent, does the job.",
    2: "Not great, expected better quality.",
    1: "Disappointed with this one.",
}

await dbConnect()
await Promise.all([User.deleteMany({}), Product.deleteMany({}), Cart.deleteMany({}), Order.deleteMany({})])

const admin = await User.create({ name: "Store Admin", email: "admin@example.com", password: "Admin@12345", role: "admin" })
await User.create({ name: "Demo Customer", email: "user@example.com", password: "User@12345" })
const reviewer = await User.create({ name: "Asha Patil", email: "asha@example.com", password: "Asha@12345" })

await Product.insertMany(products.map(({ rating, ...product }, i) => {
    const reviews = i % 3 === 2 ? [] : [{ user: reviewer._id, name: reviewer.name, rating, comment: COMMENTS[rating] }]
    return { ...product, user: admin._id, reviews, numOfReviews: reviews.length, ratings: reviews.length ? rating : 0 }
}))

console.log(`Seeded ${products.length} products and 3 users (admin@example.com / Admin@12345, user@example.com / User@12345)`)
await mongoose.disconnect()
