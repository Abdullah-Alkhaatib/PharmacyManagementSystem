using Microsoft.EntityFrameworkCore;
using WorkOrderManagementSystem;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddControllers();
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
//builder.Services.AddOpenApi();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Add DbContext
builder.Services.AddDbContext<WorkOrderDbContext>(options =>
options.UseSqlServer(builder.Configuration.GetConnectionString("WorkOrderContext")));

// Add HttpClient for Inventory API
builder.Services.AddHttpClient("InventoryApi", client =>
{
    client.BaseAddress = new Uri(
        builder.Configuration["InventoryApi:BaseUrl"] ?? throw new InvalidOperationException("Inventory API base URL is not configured."));
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    //app.MapOpenApi();
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.Run();
