import { ApolloServer, gql } from "apollo-server";
import { Pool } from "pg";
import "dotenv/config";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { GraphQLError } from "graphql";

// 1. Configure PostgreSQL Connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// 2. Define GraphQL Schema (TypeDefs)
const typeDefs = gql`
  type Item {
    id: ID!
    name: String!
    quantity: Int!
  }

  type User {
    id: ID!
    username: String!
    email: String!
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  type Query {
    getItems: [Item]
    me: User
  }

  type Mutation {
    addItem(name: String!, quantity: Int!): Item
    register(username: String!, email: String!, password: String!): AuthPayload!
    login(email: String!, password: String!): AuthPayload!
  }
`;

// 3. Define GraphQL Resolvers (Database queries)
const jwtSecret = process.env.JWT_SECRET || "dev-secret-change-me";

const getAuthenticatedUserId = (req) => {
  const authorization = req.headers.authorization;
  if (!authorization?.startsWith("Bearer ")) return null;

  try {
    const payload = jwt.verify(authorization.slice(7), jwtSecret);
    return payload.userId;
  } catch {
    return null;
  }
};

const resolvers = {
  Query: {
    getItems: async () => {
      const res = await pool.query("select * from items");
      return res.rows;
    },
    me: async (_, __, context) => {
      if (!context.userId) return null;

      const res = await pool.query(
        "select id, username, email from users where id = $1",
        [context.userId],
      );
      return res.rows[0] || null;
    },
  },
  Mutation: {
    addItem: async (_, { name, quantity }) => {
      const res = await pool.query(
        "insert into items(name,quantity) values ($1, $2) RETURNING *",
        [name, quantity],
      );
      return res.rows[0];
    },
    register: async (_, { username, email, password }) => {
      const passwordHash = await bcrypt.hash(password, 10);

      try {
        const res = await pool.query(
          `insert into users(username, email, password_hash)
           values ($1, $2, $3)
           returning id, username, email`,
          [username, email, passwordHash],
        );
        const user = res.rows[0];
        const token = jwt.sign({ userId: user.id }, jwtSecret, {
          expiresIn: "7d",
        });
        return { token, user };
      } catch (error) {
        if (error.code === "23505") {
          throw new GraphQLError("Username or email already exists.");
        }
        throw error;
      }
    },
    login: async (_, { email, password }) => {
      const res = await pool.query(
        "select id, username, email, password_hash from users where email = $1",
        [email],
      );
      const user = res.rows[0];

      if (!user || !(await bcrypt.compare(password, user.password_hash))) {
        throw new GraphQLError("Invalid email or password.");
      }

      const token = jwt.sign({ userId: user.id }, jwtSecret, {
        expiresIn: "7d",
      });
      return {
        token,
        user: { id: user.id, username: user.username, email: user.email },
      };
    },
  },
};

// 4. Initialize and Start Apollo Server
const initializeDatabase = async () => {
  await pool.query(`
    create table if not exists users (
      id serial primary key,
      username varchar(255) unique not null,
      email varchar(255) unique not null,
      password_hash varchar(255) not null
    )
  `);
};

const server = new ApolloServer({
  typeDefs,
  resolvers,
  context: ({ req }) => ({
    userId: getAuthenticatedUserId(req),
  }),
});

initializeDatabase()
  .then(() => server.listen({ port: process.env.PORT || 4000 }))
  .then(({ url }) => {
    console.log(`Server ready at ${url}`);
  })
  .catch((error) => {
    console.error("Backend startup failed:", error);
    process.exit(1);
  });
