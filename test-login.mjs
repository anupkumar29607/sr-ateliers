import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

const email = "strateliers@gmail.com";
const password = "AdminStrateliers@password123";

try {
  const user = await db.user.findUnique({
    where: { email }
  });

  console.log("User found:", !!user);

  if (user) {
    console.log("Email:", user.email);
    console.log("Role:", user.role);

    const matches = await bcrypt.compare(
      password,
      user.passwordHash
    );

    console.log("Password matches:", matches);
  }
} catch (error) {
  console.error(error);
} finally {
  await db["$disconnect"]();
}