import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";
import path from "path";
import { fileURLToPath } from "url";
import { config } from "../config.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROTO_PATH = path.join(__dirname, "proto", "trading_engine.proto");

const packageDef = protoLoader.loadSync(PROTO_PATH, {
  keepCase: false,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const proto = grpc.loadPackageDefinition(packageDef) as any;
const osengine = proto.osengine;

const credentials = grpc.credentials.createInsecure();

export const serverManagement = new osengine.ServerManagement(config.grpcHost, credentials);
export const marketData = new osengine.MarketData(config.grpcHost, credentials);
export const orderExecution = new osengine.OrderExecution(config.grpcHost, credentials);
export const portfolioService = new osengine.PortfolioService(config.grpcHost, credentials);
export const botManagement = new osengine.BotManagement(config.grpcHost, credentials);

// Helper: promisify unary gRPC calls
export function grpcUnary<TReq, TRes>(
  client: any,
  method: string,
  request: TReq
): Promise<TRes> {
  return new Promise((resolve, reject) => {
    client[method](request, (err: grpc.ServiceError | null, response: TRes) => {
      if (err) reject(err);
      else resolve(response);
    });
  });
}

// Helper: get server-streaming call
export function grpcStream(client: any, method: string, request: any): grpc.ClientReadableStream<any> {
  return client[method](request);
}
