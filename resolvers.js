import { GraphQLError } from "graphql";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { pool } from "./db.js";

const JWT_SECRET = process.env.JWT_SECRET;

export const resolvers = {
  Query: {
    me: async (_, __, context) => {
      if (!context.user) {
        throw new GraphQLError("Not Authenticated", {
          extensions: { code: "UNAUTHENTICATED" },
        });
      }
      const res = await pool.query(
        "SELECT id, username, email from users where id=$1",
        [context.user.userId],
      );
      return res.rows[0];
    },
  },

  Mutation: {
    register: async (_, { username, email, password }) => {
      const passwordHash = await bcrypt.hash(password, 10);

      try {
        const result = await pool.query(
          `INSERT INTO users (username, email, password_hash)
           VALUES ($1, $2, $3)
           RETURNING id, username, email`,
          [username, email, passwordHash],
        );

        const user = result.rows[0];
        const token = jwt.sign({ userId: user.id }, JWT_SECRET, {
          expiresIn: "7d",
        });

        return { token, user };
      } catch (err) {
        if (err.code === "23505") {
          throw new GraphQLError("Username or email already exists.", {
            extensions: { code: "BAD_USER_INPUT" },
          });
        }
        throw err;
      }
    },
    login: async (_, { email, password }) => {
      const normalizedEmail = email.trim().toLowerCase();
      const result = await pool.query(
        "SELECT id, username, email, password_hash FROM users WHERE LOWER(email) = $1",
        [normalizedEmail],
      );

      const user = result.rows[0];
      if (!user) {
        throw new GraphQLError("Invalid username or password.", {
          extensions: { code: "UNAUTHENTICATED" },
        });
      }

      const isValid = await bcrypt.compare(password, user.password_hash);
      if (!isValid) {
        throw new GraphQLError("Invalid username or password.", {
          extensions: { code: "UNAUTHENTICATED" },
        });
      }

      const token = jwt.sign({ userId: user.id }, JWT_SECRET, {
        expiresIn: "7d",
      });

      return {
        token,
        user: { id: user.id, username: user.username, email: user.email },
      };
    },
  },
};
