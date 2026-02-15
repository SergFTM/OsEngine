using System.Threading.Channels;
using Grpc.Core;
using Google.Protobuf.WellKnownTypes;
using OsEngine.Api.Protos;
using OsEngine.Market;
using OsEngine.Market.Servers;
using OsEngine.Entity;

namespace OsEngine.Api.Services;

public class OrderExecutionService : Protos.OrderExecution.OrderExecutionBase
{
    public override Task<OrderResponse> PlaceOrder(PlaceOrderRequest request, ServerCallContext context)
    {
        var server = FindServer(request.ServerId);

        var order = new Order();
        order.SecurityNameCode = request.SecurityName;
        order.PortfolioNumber = request.PortfolioNumber;
        order.Price = (decimal)request.Price;
        order.Volume = (decimal)request.Volume;
        order.Comment = request.Comment;
        order.TimeCreate = DateTime.Now;

        if (request.Side.Equals("Buy", StringComparison.OrdinalIgnoreCase))
            order.Side = Side.Buy;
        else
            order.Side = Side.Sell;

        if (request.OrderType.Equals("Market", StringComparison.OrdinalIgnoreCase))
            order.TypeOrder = OrderPriceType.Market;
        else
            order.TypeOrder = OrderPriceType.Limit;

        server.ExecuteOrder(order);

        return Task.FromResult(new OrderResponse
        {
            Success = true,
            Message = "Order submitted",
            Order = MapOrder(order)
        });
    }

    public override Task<StatusResponse> CancelOrder(CancelOrderRequest request, ServerCallContext context)
    {
        var server = FindServer(request.ServerId);

        var order = new Order();
        order.NumberUser = request.OrderNumberUser;

        server.CancelOrder(order);

        return Task.FromResult(new StatusResponse
        {
            Success = true,
            Message = "Cancel request submitted"
        });
    }

    public override Task<StatusResponse> CancelAllOrders(ServerIdRequest request, ServerCallContext context)
    {
        var server = FindServer(request.ServerId);
        server.CancelAllOrders();

        return Task.FromResult(new StatusResponse
        {
            Success = true,
            Message = "Cancel all orders request submitted"
        });
    }

    public override async Task StreamOrderUpdates(ServerIdRequest request, IServerStreamWriter<OrderUpdate> responseStream, ServerCallContext context)
    {
        var server = FindServer(request.ServerId);
        var channel = Channel.CreateUnbounded<OrderUpdate>();

        void OnOrderEvent(Order order)
        {
            channel.Writer.TryWrite(new OrderUpdate { Order = MapOrder(order) });
        }

        server.NewOrderIncomeEvent += OnOrderEvent;

        try
        {
            await foreach (var update in channel.Reader.ReadAllAsync(context.CancellationToken))
            {
                await responseStream.WriteAsync(update);
            }
        }
        finally
        {
            server.NewOrderIncomeEvent -= OnOrderEvent;
        }
    }

    public override async Task StreamMyTrades(ServerIdRequest request, IServerStreamWriter<MyTradeUpdate> responseStream, ServerCallContext context)
    {
        var server = FindServer(request.ServerId);
        var channel = Channel.CreateUnbounded<MyTradeUpdate>();

        void OnMyTradeEvent(MyTrade trade)
        {
            channel.Writer.TryWrite(new MyTradeUpdate
            {
                Trade = new MyTradeData
                {
                    NumberTrade = trade.NumberTrade ?? "",
                    NumberOrderParent = trade.NumberOrderParent ?? "",
                    SecurityName = trade.SecurityNameCode ?? "",
                    Side = trade.Side.ToString(),
                    Price = (double)trade.Price,
                    Volume = (double)trade.Volume,
                    Time = Timestamp.FromDateTime(trade.Time.ToUniversalTime())
                }
            });
        }

        server.NewMyTradeEvent += OnMyTradeEvent;

        try
        {
            await foreach (var update in channel.Reader.ReadAllAsync(context.CancellationToken))
            {
                await responseStream.WriteAsync(update);
            }
        }
        finally
        {
            server.NewMyTradeEvent -= OnMyTradeEvent;
        }
    }

    private static OrderData MapOrder(Order o)
    {
        var data = new OrderData
        {
            NumberUser = o.NumberUser,
            NumberMarket = o.NumberMarket ?? "",
            SecurityName = o.SecurityNameCode ?? "",
            PortfolioNumber = o.PortfolioNumber ?? "",
            Side = o.Side.ToString(),
            Price = (double)o.Price,
            PriceReal = (double)o.PriceReal,
            Volume = (double)o.Volume,
            VolumeExecute = (double)o.VolumeExecute,
            State = o.State.ToString(),
            OrderType = o.TypeOrder.ToString(),
            Comment = o.Comment ?? "",
            TimeCreate = Timestamp.FromDateTime(
                o.TimeCreate == DateTime.MinValue ? DateTime.UtcNow : o.TimeCreate.ToUniversalTime())
        };

        if (o.TimeDone != DateTime.MinValue)
        {
            data.TimeDone = Timestamp.FromDateTime(o.TimeDone.ToUniversalTime());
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
