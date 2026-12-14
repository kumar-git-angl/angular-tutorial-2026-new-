import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import { typeDefs } from "./schema.js";
import { resolvers } from "./resolvers.js";
import { initDb } from "./db.js";

dotenv.config();

await initDb();

const server = new ApolloServer({
  typeDefs,
  resolvers,
});

const { url } = await startStandaloneServer(server, {
  listen: { port: Number(process.env.PORT) || 4000 },
  context: async ({ req }) => {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.replace("Bearer ", "").trim();
    console.log("auth header:", authHeader);

    if (token) {
      try {
        const user = jwt.verify(token, process.env.JWT_SECRET);
        console.log("user:", user);
        return { user };
      } catch {
        return { user: null };
      }
    }
    return { user: null };
  },
});

console.log(`Apollo Server ready at ${url}`);
