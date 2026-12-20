import bcrypt from "bcryptjs";
import { getPrisma } from "@/lib/db/prisma";

const PASSWORD_SALT_ROUNDS = 10;

export async function findUserByEmail(email: string) {
  return (await getPrisma()).user.findUnique({ where: { email } });
}

export async function findUserById(id: string) {
  return (await getPrisma()).user.findUnique({ where: { id } });
}

export async function createUserWithPassword(input: {
  email: string;
  name: string;
  password: string;
}) {
  const passwordHash = await bcrypt.hash(input.password, PASSWORD_SALT_ROUNDS);
  return (await getPrisma()).user.create({
    data: {
      email: input.email,
      name: input.name,
      passwordHash,
    },
  });
}

export async function verifyPassword(user: { passwordHash: string | null }, password: string) {
  if (!user.passwordHash) return false;
  return bcrypt.compare(password, user.passwordHash);
}

export async function linkGoogleAccount(userId: string, googleId: string) {
  return (await getPrisma()).user.update({ where: { id: userId }, data: { googleId } });
}

export async function createGoogleUser(input: { email: string; name: string | null; googleId: string }) {
  return (await getPrisma()).user.create({
    data: {
      email: input.email,
      name: input.name,
      googleId: input.googleId,
    },
  });
}
