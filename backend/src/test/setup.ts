import { afterAll, beforeEach } from "@jest/globals";
import { cleanDatabase, prisma } from "./helpers";

beforeEach(async () => {
  await cleanDatabase();
});

afterAll(async () => {
  await prisma.$disconnect();
});
