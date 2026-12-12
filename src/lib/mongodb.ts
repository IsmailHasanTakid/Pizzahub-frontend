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
    global._mongoClient ??
    new MongoClient(uri, {
        serverSelectionTimeoutMS: 8000, // fail fast instead of hanging
        connectTimeoutMS: 8000,
        maxPoolSize: 10,
        minPoolSize: 1, // keep one connection warm
    });

if (process.env.NODE_ENV !== "production") {
    global._mongoClient = client;
}

client.connect().catch((error) => {
    console.error("MongoDB initial connection failed:", error.message);
});

// Select PizzaHub database
const db = client.db("pizzahub");

export { client, db };