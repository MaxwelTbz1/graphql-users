import connectDB from "./config/database.js";
import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import type { BaseContext } from "@apollo/server";
import "dotenv/config";

import {
  getUsers,
  getUserById,
  getUsersByName,
} from "./services/user.service.js";
import { verifyToken } from "./utils/token.js";
import { register } from "./services/auth.service.js";

const typeDefs = `#graphql
  type User {
    id: ID!
    name: String!
    email: String
    age: Int
  }

type Query {
  hello: String!
  user(id: ID!): User
  users: [User!]!
  usersByName(name: String!): [User!]!
  me: User
}

type AuthPayload {
  token: String!
  user: User!
}

type Mutation {
  register(
    name: String!
    email: String!
    age: Int
    password: String!
  ): AuthPayload!

  login(
    email: String!
    password: String!
  ): AuthPayload!
}
`;

// const usersData = [
//   {
//     id: "1",
//     name: "Régis",
//     email: "regis@example.com",
//     age: 25,
//   },
//   {
//     id: "2",
//     name: "Alex",
//     email: "alex@example.com",
//     age: 28,
//   },
//   {
//     id: "3",
//     name: "ALEX",
//     email: "allex@example.com",
//     age: 25,
//   },
// ];

interface ContextValue extends BaseContext {
  user: {
    id: string;
    role: string;
  } | null;
}

const resolvers = {
  Query: {
    hello: () => "Bienvenue sur SocialGraph API !",

    user: async (_parent: unknown, args: { id: string }) => {
      return await getUserById(args.id);
    },

    users: async () => {
      return await getUsers();
    },
    // usersByName: (_parent: unknown, args: { name: string }) => {
    //   return usersData.filter((user) =>
    //     user.name.toLowerCase().includes(args.name.toLowerCase()),
    //   );
    // },

    /** Récuperation de username depuis MongoDB*/
    usersByName: async (_parent: unknown, args: { name: string }) => {
      return await getUsersByName(args.name);
    },

    // me: (
    //   _parent: unknown,
    //   _args: Record<string, never>,
    //   context: ContextValue,
    // ) => {
    //   if (!context.user) {
    //     return null;
    //   }

    //   return usersData.find((user) => user.id === context.user?.id) ?? null;
    // },

    me: async (
      _parent: unknown,
      _args: Record<string, never>,
      context: ContextValue,
    ) => {
      if (!context.user) {
        return null;
      }

      return await getUserById(context.user.id);
    },
  },

  Mutation: {
    register: async (
      _parent: unknown,
      args: {
        name: string;
        email: string;
        age?: number;
        password: string;
      },
    ) => {
      return register(args);
    },
  },
};

await connectDB();
console.log("JWT_SECRET chargé :", Boolean(process.env.JWT_SECRET));

const server = new ApolloServer<ContextValue>({ typeDefs, resolvers });

const { url } = await startStandaloneServer(server, {
  context: async ({ req }): Promise<ContextValue> => {
    // Récupérer le token JWT depuis l'en-tête Authorization
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
      return { user: null };
    }

    // Extraire le token et vérifier sa validité
    const token = authorization.slice(7);
    const payload = await verifyToken(token);

    if (!payload) {
      return { user: null };
    }

    // Récupérer l'utilisateur correspondant à l'ID dans le payload du token
    const user = await getUserById(payload.userId);

    if (!user) {
      return { user: null };
    }

    return {
      user: {
        id: user.id,
        role: user.role,
      },
    };
  },
  listen: { port: 4000 },
});

console.log(`🚀 SocialGraph API disponible sur ${url}`);
