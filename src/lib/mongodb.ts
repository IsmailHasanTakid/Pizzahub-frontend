import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URL;

if (!uri) {
    throw new Error("MONGODB_URL is missing from environment variables");

}

// Reuse MongoDB client during development
declare global {
    var _mongoClient: MongoClient | undefined;
}

const client =
    global._mongoClient ?? new MongoClient(uri);

if (process.env.NODE_ENV !== "production") {
    global._mongoClient = client;
}

// Select PizzaHub database
const db = client.db("pizzahub");

export { client, db };