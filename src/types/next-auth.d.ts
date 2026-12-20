import type { DefaultSession } from "next-auth";
type Role = "GUEST" | "MEMBER" | "ADMIN";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: Role;
    } & DefaultSession["user"];
  }
}
