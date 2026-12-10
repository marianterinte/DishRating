var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<DishStore>();
var app = builder.Build();

app.MapGet("/api/health", () => new { status = "ok" });
app.MapGet("/api/dishes", (DishStore store) => store.GetAll());
app.MapPost("/api/dishes", (CreateDishRequest? request, DishStore store) =>
{
    var name = request?.Name?.Trim();
    if (string.IsNullOrEmpty(name))
    {
        return Results.BadRequest(new { error = "A dish name is required." });
    }

    return Results.Created((string?)null, store.Add(name));
});

app.Run();

record CreateDishRequest(string? Name);
record Dish(int Id, string Name);

sealed class DishStore
{
    private readonly object gate = new();
    private readonly List<Dish> dishes = new()
    {
        new Dish(1, "Tomato soup"),
        new Dish(2, "Mushroom risotto"),
    };
    private int nextId = 3;

    public Dish[] GetAll()
    {
        lock (gate)
        {
            return dishes.ToArray();
        }
    }

    public Dish Add(string name)
    {
        lock (gate)
        {
            var dish = new Dish(nextId++, name);
            dishes.Add(dish);
            return dish;
        }
    }
}
