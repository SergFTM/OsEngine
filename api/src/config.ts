import dotenv from "dotenv";
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || "3000", 10),
  databaseUrl: process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5432/osengine",
  jwtSecret: process.env.JWT_SECRET || "change-me",
  grpcHost: process.env.GRPC_HOST || "localhost:5050",
};
