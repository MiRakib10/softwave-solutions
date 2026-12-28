import { MongoClient } from "mongodb";

declare global {
  // eslint-disable-next-line no-var
  var __mongoClientPromise: Promise<MongoClient> | undefined;
}

function getMongoClientPromise(): Promise<MongoClient> {
  if (globalThis.__mongoClientPromise) return globalThis.__mongoClientPromise;
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    // Allow Next.js static build without runtime DB URI; will fail fast if actually invoked at runtime.
    return Promise.reject(new Error("MONGODB_URI is not set"));
  }
  const client = new MongoClient(uri, {
    maxPoolSize: 5,
    serverSelectionTimeoutMS: 5000,
  });
  globalThis.__mongoClientPromise = client.connect();
  return globalThis.__mongoClientPromise;
}

export const clientPromise: Promise<MongoClient> = new Proxy(
  {} as Promise<MongoClient>,
  {
    get(_target, prop) {
      const p = getMongoClientPromise();
      const value = Reflect.get(p, prop, p);
      return typeof value === "function" ? value.bind(p) : value;
    },
  }
);
