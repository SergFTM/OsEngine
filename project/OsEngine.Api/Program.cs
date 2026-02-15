using OsEngine.Api.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddGrpc();
builder.Services.AddGrpcReflection();

var app = builder.Build();

// Map gRPC services
app.MapGrpcService<ServerManagementService>();
app.MapGrpcService<MarketDataService>();
app.MapGrpcService<OrderExecutionService>();
app.MapGrpcService<PortfolioServiceImpl>();
app.MapGrpcService<BotManagementService>();

app.MapGrpcReflectionService();

// Health check endpoint
app.MapGet("/health", () => Results.Ok(new { status = "healthy", timestamp = DateTime.UtcNow }));

Console.WriteLine("OsEngine Trading API starting on port 5050...");

app.Run("http://0.0.0.0:5050");
