using Grpc.Core;
using Google.Protobuf.WellKnownTypes;
using OsEngine.Api.Protos;
using OsEngine.Robots;

namespace OsEngine.Api.Services;

public class BotManagementService : Protos.BotManagement.BotManagementBase
{
    public override Task<StrategyList> GetAvailableStrategies(Empty request, ServerCallContext context)
    {
        var result = new StrategyList();

        var names = BotFactory.GetIncludeNamesStrategy();

        if (names != null)
        {
            foreach (var name in names)
            {
                result.Strategies.Add(new StrategyInfo
                {
                    Name = name,
                    Description = name
                });
            }
        }

        return Task.FromResult(result);
    }

    public override Task<BotInfo> CreateBot(CreateBotRequest request, ServerCallContext context)
    {
        // Bot creation requires OsTraderMaster which needs initialization
        // This will be wired up when the engine startup sequence is implemented
        return Task.FromResult(new BotInfo
        {
            Id = "",
            StrategyName = request.StrategyName,
            InstanceName = request.InstanceName,
            IsActive = false
        });
    }

    public override Task<StatusResponse> DeleteBot(BotIdRequest request, ServerCallContext context)
    {
        return Task.FromResult(new StatusResponse
        {
            Success = false,
            Message = "Bot deletion via API is not yet implemented."
        });
    }
}
