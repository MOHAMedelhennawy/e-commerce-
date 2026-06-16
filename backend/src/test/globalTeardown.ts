export default async function globalTeardown() {
  // Prisma disconnect runs in setup.ts afterAll (globalTeardown runs in a CJS
  // context that cannot import the ESM Prisma client).
}
