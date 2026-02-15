using System.Threading.Channels;
using Grpc.Core;
using Google.Protobuf.WellKnownTypes;
using OsEngine.Api.Protos;
using OsEngine.Market;
using OsEngine.Market.Servers;
using OsEngine.Entity;

namespace OsEngine.Api.Services;

public class MarketDataService : Protos.MarketData.MarketDataBase
{
    public override Task<SecurityList> GetSecurities(ServerIdRequest request, ServerCallContext context)
    {
        var server = FindServer(request.ServerId);
        var result = new SecurityList();

        if (server.Securities != null)
        {
            foreach (var sec in server.Securities)
            {
                result.Securities.Add(new SecurityInfo
                {
                    Name = sec.Name ?? "",
                    NameFull = sec.NameFull ?? "",
                    NameClass = sec.NameClass ?? "",
                    NameId = sec.NameId ?? "",
                    Exchange = sec.Exchange ?? "",
                    PriceStep = (double)sec.PriceStep,
                    Lot = (double)sec.Lot,
                    State = sec.State.ToString()
                });
            }
        }

        return Task.FromResult(result);
    }

    public override async Task StreamCandles(SubscribeRequest request, IServerStreamWriter<CandleUpdate> responseStream, ServerCallContext context)
    {
        var server = FindServer(request.ServerId);
        var channel = Channel.CreateUnbounded<CandleUpdate>();

        void OnNewCandles(CandleSeries series)
        {
            if (series.Security.Name != request.SecurityName) return;
            if (series.CandlesAll == null || series.CandlesAll.Count == 0) return;

            var last = series.CandlesAll[series.CandlesAll.Count - 1];
            channel.Writer.TryWrite(new CandleUpdate
            {
                SecurityName = request.SecurityName,
                TimeFrame = request.TimeFrame,
                Candle = MapCandle(last),
                IsComplete = true
            });
        }

        server.NewCandleIncomeEvent += OnNewCandles;

        try
        {
            await foreach (var update in channel.Reader.ReadAllAsync(context.CancellationToken))
            {
                await responseStream.WriteAsync(update);
            }
        }
        finally
        {
            server.NewCandleIncomeEvent -= OnNewCandles;
        }
    }

    public override async Task StreamTrades(SubscribeRequest request, IServerStreamWriter<TradeUpdate> responseStream, ServerCallContext context)
    {
        var server = FindServer(request.ServerId);
        var channel = Channel.CreateUnbounded<TradeUpdate>();

        void OnNewTrades(List<Trade> trades)
        {
            foreach (var trade in trades)
            {
                if (trade.SecurityNameCode != request.SecurityName) continue;

                channel.Writer.TryWrite(new TradeUpdate
                {
                    SecurityName = request.SecurityName,
                    Trade = new TradeData
                    {
                        Id = trade.Id ?? "",
                        Price = (double)trade.Price,
                        Volume = (double)trade.Volume,
                        Side = trade.Side.ToString(),
                        Time = Timestamp.FromDateTime(trade.Time.ToUniversalTime())
                    }
                });
            }
        }

        server.NewTradeEvent += OnNewTrades;

        try
        {
            await foreach (var update in channel.Reader.ReadAllAsync(context.CancellationToken))
            {
                await responseStream.WriteAsync(update);
            }
        }
        finally
        {
            server.NewTradeEvent -= OnNewTrades;
        }
    }

    public override async Task StreamMarketDepth(SubscribeRequest request, IServerStreamWriter<MarketDepthUpdate> responseStream, ServerCallContext context)
    {
        var server = FindServer(request.ServerId);
        var channel = Channel.CreateUnbounded<MarketDepthUpdate>();

        void OnNewDepth(MarketDepth depth)
        {
            if (depth.SecurityNameCode != request.SecurityName) return;

            var update = new MarketDepthUpdate
            {
                SecurityName = request.SecurityName,
                Time = Timestamp.FromDateTime(depth.Time.ToUniversalTime())
            };

            if (depth.Bids != null)
            {
                foreach (var bid in depth.Bids)
                {
                    update.Bids.Add(new Protos.MarketDepthLevel { Price = (double)bid.Price, Volume = (double)bid.Ask });
                }
            }

            if (depth.Asks != null)
            {
                foreach (var ask in depth.Asks)
                {
                    update.Asks.Add(new Protos.MarketDepthLevel { Price = (double)ask.Price, Volume = (double)ask.Bid });
                }
            }

            channel.Writer.TryWrite(update);
        }

        server.NewMarketDepthEvent += OnNewDepth;

        try
        {
            await foreach (var update in channel.Reader.ReadAllAsync(context.CancellationToken))
            {
                await responseStream.WriteAsync(update);
            }
        }
        finally
        {
            server.NewMarketDepthEvent -= OnNewDepth;
        }
    }

    private static CandleData MapCandle(Candle c)
    {
        return new CandleData
        {
            TimeStart = Timestamp.FromDateTime(c.TimeStart.ToUniversalTime()),
            Open = (double)c.Open,
            High = (double)c.High,
            Low = (double)c.Low,
            Close = (double)c.Close,
            Volume = (double)c.Volume
        };
    }

    private static IServer FindServer(int serverId)
    {
        var servers = ServerMaster.GetServers();
        var server = servers?.FirstOrDefault(s => s.GetHashCode() == serverId);

        if (server == null)
        {
            throw new RpcException(new Status(StatusCode.NotFound, "Server not found"));
        }

        return server;
    }
}
