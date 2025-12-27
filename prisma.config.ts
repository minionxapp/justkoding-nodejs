import { defineConfig, env } from "prisma/config";
//tambahkan ini
import "dotenv/config"; // make sure dotenv is loaded
import { config } from "dotenv";


config()

export default defineConfig({
  schema: "./src/prisma/schema.prisma",
  migrations: {
    path: "./src/prisma/migrations",
  },
  engine: "classic",
  datasource: {
    url: env("DATABASE_URL")
  },
});

//// url      = env("DATABASE_URL")

