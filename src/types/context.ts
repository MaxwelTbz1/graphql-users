import type { BaseContext } from "@apollo/server";

export interface ContextValue extends BaseContext {
  user: {
    id: string;
    role: string;
  } | null;
}
