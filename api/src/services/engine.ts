import {
  serverManagement,
  marketData,
  orderExecution,
  portfolioService,
  botManagement,
  grpcUnary,
} from "../grpc/client.js";

// High-level wrapper over gRPC client for use by other services
export const engine = {
  async getServerTypes() {
    return grpcUnary(serverManagement, "getAvailableServerTypes", {});
  },

  async getServers() {
    return grpcUnary(serverManagement, "getServers", {});
  },

  async getSecurities(serverId: number) {
    return grpcUnary(marketData, "getSecurities", { serverId });
  },

  async getPortfolios(serverId: number) {
    return grpcUnary(portfolioService, "getPortfolios", { serverId });
  },

  async getStrategies() {
    return grpcUnary(botManagement, "getAvailableStrategies", {});
  },

  async placeOrder(params: {
    serverId: number;
    securityName: string;
    portfolioNumber: string;
    side: string;
    price: number;
    volume: number;
    orderType: string;
    comment?: string;
  }) {
    return grpcUnary(orderExecution, "placeOrder", params);
  },
};
