using Grpc.Core;
using Google.Protobuf.WellKnownTypes;
using OsEngine.Api.Protos;
using OsEngine.Market;
using OsEngine.Market.Servers;

namespace OsEngine.Api.Services;

public class ServerManagementService : Protos.ServerManagement.ServerManagementBase
{
    public override Task<ServerTypeList> GetAvailableServerTypes(Empty request, ServerCallContext context)
    {
        var result = new ServerTypeList();

        foreach (ServerType type in ServerMaster.ServersTypes)
        {
            if (type == ServerType.None) continue;

            var permission = ServerMaster.GetServerPermission(type);
            result.Types_.Add(new ServerTypeInfo
            {
                Name = type.ToString(),
                DisplayName = type.ToString(),
                IsTradeServer = permission?.MarketOrdersIsSupport ?? true,
                SupportsMarketOrders = permission?.MarketOrdersIsSupport ?? false,
                SupportsMultipleInstances = permission?.IsSupports_MultipleInstances ?? false
            });
        }

        return Task.FromResult(result);
    }

    public override Task<ServerList> GetServers(Empty request, ServerCallContext context)
    {
        var result = new ServerList();
        var servers = ServerMaster.GetServers();

        if (servers != null)
        {
            foreach (var server in servers)
            {
                result.Servers.Add(MapServer(server));
            }
        }

        return Task.FromResult(result);
    }

    public override Task<ServerInfo> CreateServer(CreateServerRequest request, ServerCallContext context)
    {
        if (!System.Enum.TryParse<ServerType>(request.ServerType, out var serverType))
        {
            throw new RpcException(new Status(StatusCode.InvalidArgument, $"Unknown server type: {request.ServerType}"));
        }

        ServerMaster.CreateServer(serverType, true, request.UniqueNum);

        var servers = ServerMaster.GetServers();
        var created = servers?.LastOrDefault(s => s.ServerType == serverType);

        if (created == null)
        {
            throw new RpcException(new Status(StatusCode.Internal, "Failed to create server"));
        }

        return Task.FromResult(MapServer(created));
    }

    public override Task<StatusResponse> ConnectServer(ServerIdRequest request, ServerCallContext context)
    {
        var servers = ServerMaster.GetServers();
        var server = servers?.FirstOrDefault(s => s.GetHashCode() == request.ServerId);

        if (server == null)
        {
            return Task.FromResult(new StatusResponse { Success = false, Message = "Server not found" });
        }

        server.StartServer();
        return Task.FromResult(new StatusResponse { Success = true, Message = "Connection initiated" });
    }

    public override Task<StatusResponse> DisconnectServer(ServerIdRequest request, ServerCallContext context)
    {
        var servers = ServerMaster.GetServers();
        var server = servers?.FirstOrDefault(s => s.GetHashCode() == request.ServerId);

        if (server == null)
        {
            return Task.FromResult(new StatusResponse { Success = false, Message = "Server not found" });
        }

        server.StopServer();
        return Task.FromResult(new StatusResponse { Success = true, Message = "Disconnected" });
    }

    public override Task<ServerStatusResponse> GetServerStatus(ServerIdRequest request, ServerCallContext context)
    {
        var servers = ServerMaster.GetServers();
        var server = servers?.FirstOrDefault(s => s.GetHashCode() == request.ServerId);

        if (server == null)
        {
            throw new RpcException(new Status(StatusCode.NotFound, "Server not found"));
        }

        return Task.FromResult(new ServerStatusResponse
        {
            ServerId = request.ServerId,
            Status = server.ServerStatus.ToString(),
            ServerTime = Timestamp.FromDateTime(
                server.ServerTime == DateTime.MinValue
                    ? DateTime.UtcNow
                    : server.ServerTime.ToUniversalTime())
        });
    }

    private static ServerInfo MapServer(IServer server)
    {
        var info = new ServerInfo
        {
            Id = server.GetHashCode(),
            ServerType = server.ServerType.ToString(),
            DisplayName = server.ServerType.ToString(),
            Status = server.ServerStatus.ToString()
        };

        if (server is AServer aServer && aServer.ServerParameters != null)
        {
            foreach (var param in aServer.ServerParameters)
            {
                info.Parameters.Add(new ParameterInfo
                {
                    Name = param.Name,
                    Value = param.ToString() ?? "",
                    Type = param.Type.ToString()
                });
            }
        }

        return info;
    }
}
