import mongoose from "mongoose";
import { seedPickupLocations } from "../controllers/pickupLocationController.js";

const DEV_DB_NAME = "mostbenzcar_dev";

const FORBIDDEN_URI = /hdncar|hdncarrental|americonfort/i;
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1"]);

/**
 * Refuse another agency's database, the legacy local name, and remote hosts
 * unless this process is explicitly opted into an independent MOST BENZ CAR database.
 */
export const assertSafeMongoTarget = (uri) => {
  const raw = String(uri || "");
  if (FORBIDDEN_URI.test(raw)) {
    throw new Error(
      "Refusing MongoDB URI that matches another agency. Use a dedicated mostbenzcar_dev database."
    );
  }

  let dbName = "";
  let host = "";
  try {
    const parsed = new URL(raw);
    host = parsed.hostname || "";
    dbName = decodeURIComponent((parsed.pathname || "").replace(/^\//, "").split("/")[0] || "");
  } catch {
    throw new Error("MONGODB_URI could not be parsed");
  }

  const local = LOCAL_HOSTS.has(host);
  if (!local && process.env.MBC_ALLOW_REMOTE_DB !== "true") {
    throw new Error(
      "Refusing non-local MongoDB. Start the local mostbenzcar_dev database, or set MBC_ALLOW_REMOTE_DB=true only for an independent MOST BENZ CAR database."
    );
  }

  const normalized = dbName.toLowerCase();
  if (!normalized || normalized === "car-rental" || normalized.includes("hdn") || !normalized.startsWith("mostbenzcar")) {
    throw new Error(
      `Refusing database "${dbName || "(none)"}". MOST BENZ CAR local development must use mostbenzcar_dev.`
    );
  }

  return { dbName, host, local };
};

/**
 * Build a Mongo connection string that works with:
 * - mongodb://host:27017
 * - mongodb://host:27017/already-named
 * - mongodb+srv://.../?retryWrites=true
 */
export const buildMongoUri = (rawUri, dbName = DEV_DB_NAME) => {
  const uri = String(rawUri || "").trim();
  if (!uri) throw new Error("MONGODB_URI is empty");

  let built = uri;
  // Already has a database path segment (not just host)
  try {
    const parsed = new URL(uri);
    const path = parsed.pathname || "";
    if (path && path !== "/" && path.length > 1) {
      built = uri;
    } else {
      parsed.pathname = `/${dbName}`;
      built = parsed.toString();
    }
  } catch {
    // Fallback for non-standard URIs
    if (uri.includes("?")) {
      const [base, qs] = uri.split("?");
      const cleaned = base.replace(/\/$/, "");
      if (/\/[^/]+$/.test(cleaned.replace(/^mongodb(\+srv)?:\/\//, ""))) {
        built = uri;
      } else {
        built = `${cleaned}/${dbName}?${qs}`;
      }
    } else {
      built = `${uri.replace(/\/$/, "")}/${dbName}`;
    }
  }

  assertSafeMongoTarget(built);
  return built;
};

export const connectMongo = async (rawUri) => {
  const uri = buildMongoUri(rawUri);
  const target = assertSafeMongoTarget(uri);
  await mongoose.connect(uri);
  if (mongoose.connection.name !== target.dbName) {
    await mongoose.disconnect();
    throw new Error(`Connected to unexpected database "${mongoose.connection.name}"`);
  }
  return mongoose.connection;
};

const connectDB = async () => {
  if (!process.env.MONGODB_URI) {
    console.error("MONGODB_URI is not defined");
    process.exit(1);
  }

  try {
    mongoose.connection.on("error", (err) => console.error("MongoDB connection error:", err.message));
    mongoose.connection.on("disconnected", () => console.warn("MongoDB disconnected"));

    await connectMongo(process.env.MONGODB_URI);
    console.log(`Database connected (${mongoose.connection.name})`);
    await seedPickupLocations();
    try {
      const { ensurePromotionIndexes } = await import("../services/ensurePromotionIndexes.js");
      await ensurePromotionIndexes();
    } catch (indexError) {
      console.warn("[ensurePromotionIndexes]", indexError.message);
    }
  } catch (error) {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  }
};

export default connectDB;
