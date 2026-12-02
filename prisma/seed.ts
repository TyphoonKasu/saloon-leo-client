import { PrismaClient, Prisma, Role, Permission } from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({
  adapter,
});

const userData: Prisma.UserCreateInput[] = [
  {
    email: "admin@saloonleo.lk",
    firstName: "Admin",
    lastName: "User",
    password: "$2b$12$dX//lmXJc9h4aKDuiewmMORMtDwU9YtKRB1BcU55snqLBCpSSvrOa",
    role: Role.ADMIN,
    permissions: [Permission.ALL],
  }
];

export async function main() {
  for (const u of userData) {
    await prisma.user.create({ data: u });
  }
}

main();