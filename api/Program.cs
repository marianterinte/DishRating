using System.Collections.Concurrent;

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

var dishes = new ConcurrentDictionary<int, Dish>
{
    [1] = new Dish(1, "Tomato soup"),
    [2] = new Dish(2, "Mushroom risotto"),
};

app.MapGet("/api/health", () => new { status = "ok" });
app.MapGet("/api/dishes", () => dishes.ToArray()
    .OrderBy(entry => entry.Key)
    .Select(entry => entry.Value)
    .ToArray());
app.MapDelete("/api/dishes/{id:int}", IResult (int id) =>
    dishes.TryRemove(id, out _) ? Results.NoContent() : Results.NotFound());

app.Run();

record Dish(int Id, string Name);
