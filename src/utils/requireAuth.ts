import type { ContextValue } from "../types/context.js";
import { GraphQLError } from "graphql";

export const requireAuth = (context: ContextValue) => {
  if (!context.user) {
    throw new GraphQLError("Unauthorized", {
      extensions: {
        code: "UNAUTHENTICATED",
      },
    });
  }

  return context.user;
};

export const requireRole = (context: ContextValue, role: string) => {
  const user = requireAuth(context);

  if (user.role !== role) {
    throw new GraphQLError("Forbidden", {
      extensions: {
        code: "FORBIDDEN",
      },
    });
  }

  return user;
};
