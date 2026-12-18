import express from "express";
import cors from "cors";
import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import { expressMiddleware } from "@as-integrations/express5";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import { typeDefs } from "./schema.js";
import { resolvers } from "./resolvers.js";
import { initDb } from "./db.js";

dotenv.config();

const app = express();

try {
  await initDb();
} catch (err) {
  console.error("Database initialization failed:", err);
}

const server = new ApolloServer({
  typeDefs,
  resolvers,
});

await server.start();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("GraphQL Backend is live! Use /graphql for queries.");
});

// Mount GraphQL at /graphql (or "/" if you want it at the root URL)
app.use(
  "/graphql",
  expressMiddleware(server, {
    context: async ({ req }) => {
      const authHeader = req.headers.authorization || "";
      const token = authHeader.replace("Bearer ", "").trim();

      if (token) {
        try {
          const user = jwt.verify(token, process.env.JWT_SECRET);
          return { user };
        } catch {
          return { user: null };
        }
      }
      return { user: null };
    },
  }),
);

// Only listen on a port during local development
if (process.env.NODE_ENV !== "production" && !process.env.VERCEL) {
  const port = Number(process.env.PORT) || 4000;
  app.listen(port, () => {
    console.log(`Apollo Server ready at http://localhost:${port}/graphql`);
  });
}
// const { url } = await startStandaloneServer(server, {
//   listen: { port: Number(process.env.PORT) || 4000 },
//   context: async ({ req }) => {
//     const authHeader = req.headers.authorization || "";
//     const token = authHeader.replace("Bearer ", "").trim();
//     console.log("auth header:", authHeader);

//     if (token) {
//       try {
//         const user = jwt.verify(token, process.env.JWT_SECRET);
//         console.log("user:", user);
//         return { user };
//       } catch {
//         return { user: null };
//       }
//     }
//     return { user: null };
//   },
// });

// Export the Express app for Vercel
export default app;
