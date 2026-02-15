using System.Threading.Channels;
using Grpc.Core;
using Google.Protobuf.WellKnownTypes;
using OsEngine.Api.Protos;
using OsEngine.Market;
using OsEngine.Market.Servers;
using OsEngine.Entity;

namespace OsEngine.Api.Services;

public class PortfolioServiceImpl : Protos.PortfolioService.PortfolioServiceBase
{
    public override Task<PortfolioList> GetPortfolios(ServerIdRequest request, ServerCallContext context)
    {
        var server = FindServer(request.ServerId);
        var result = new PortfolioList();

        if (server.Portfolios != null)
        {
            foreach (var portfolio in server.Portfolios)
            {
                result.Portfolios.Add(MapPortfolio(portfolio));
            }
        }

        return Task.FromResult(result);
    }

    public override async Task StreamPortfolioUpdates(ServerIdRequest request, IServerStreamWriter<PortfolioUpdate> responseStream, ServerCallContext context)
    {
        var server = FindServer(request.ServerId);
        var channel = Channel.CreateUnbounded<PortfolioUpdate>();

        void OnPortfolioEvent(List<Portfolio> portfolios)
        {
            foreach (var p in portfolios)
            {
                channel.Writer.TryWrite(new PortfolioUpdate { Portfolio = MapPortfolio(p) });
            }
        }

        server.PortfoliosChangeEvent += OnPortfolioEvent;

        try
        {
            await foreach (var update in channel.Reader.ReadAllAsync(context.CancellationToken))
            {
                await responseStream.WriteAsync(update);
            }
        }
        finally
        {
            server.PortfoliosChangeEvent -= OnPortfolioEvent;
        }
    }

    private static PortfolioData MapPortfolio(Portfolio p)
    {
        var data = new PortfolioData
        {
            Number = p.Number ?? "",
            ValueBegin = (double)p.ValueBegin,
            ValueCurrent = (double)p.ValueCurrent,
            ValueBlocked = (double)p.ValueBlocked
        };

        if (p.GetPositionOnBoard() != null)
        {
            foreach (var pos in p.GetPositionOnBoard())
            {
                data.Positions.Add(new PositionOnBoardData
                {
                    SecurityName = pos.SecurityNameCode ?? "",
                    ValueBegin = (double)pos.ValueBegin,
                    ValueCurrent = (double)pos.ValueCurrent,
                    ValueBlocked = (double)pos.ValueBlocked
                });
            }
        }

        return data;
    }

    private static IServer FindServer(int serverId)
    {
        var servers = ServerMaster.GetServers();
        var server = servers?.FirstOrDefault(s => s.GetHashCode() == serverId);

        if (server == null)
            throw new RpcException(new Status(StatusCode.NotFound, "Server not found"));

        return server;
    }
}
