using System.Text.Json;

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

var seedDishes = new[]
{
    new { id = 1, name = "Tomato soup" },
    new { id = 2, name = "Mushroom risotto" },
};
var deletedIdsPath = Path.Combine(app.Environment.ContentRootPath, ".dishrating-deleted-ids.json");
var deletedIds = LoadDeletedIds(deletedIdsPath);
var dishes = seedDishes.Where(dish => !deletedIds.Contains(dish.id)).Select(d => new Dish(d.id, d.name)).ToList();
var dishesLock = new object();
var nextDishId = dishes.Any() ? dishes.Max(d => d.Id) + 1 : 1;

app.MapGet("/api/health", () => new { status = "ok" });

app.MapGet("/api/dishes", () =>
{
    lock (dishesLock)
    {
        return dishes.Select(d => new { id = d.Id, name = d.Name }).ToArray();
    }
});

app.MapPost("/api/dishes", async (HttpRequest request) =>
{
    DishRequest? body;
    try
    {
        body = await request.ReadFromJsonAsync<DishRequest>();
    }
    catch
    {
        return Results.BadRequest(new { error = "Invalid JSON body." });
    }

    var name = body?.Name?.Trim();
    if (string.IsNullOrWhiteSpace(name))
    {
        return Results.BadRequest(new { error = "Dish name is required." });
    }

    Dish created;
    lock (dishesLock)
    {
        var id = nextDishId++;
        created = new Dish(id, name);
        dishes.Add(created);
    }

    return Results.Created($"/api/dishes/{created.Id}", new { id = created.Id, name = created.Name });
});

app.MapDelete("/api/dishes/{id:int}", (int id) =>
{
    lock (dishesLock)
    {
        var index = dishes.FindIndex(dish => dish.Id == id);
        if (index < 0)
        {
            return Results.NotFound();
        }

        var nextDeletedIds = new HashSet<int>(deletedIds) { id };
        var tempPath = deletedIdsPath + ".tmp";
        File.WriteAllText(tempPath, JsonSerializer.Serialize(nextDeletedIds));
        File.Move(tempPath, deletedIdsPath, overwrite: true);
        deletedIds = nextDeletedIds;
        dishes.RemoveAt(index);
        return Results.NoContent();
    }
});

app.Run();

static HashSet<int> LoadDeletedIds(string path)
{
    try
    {
        return JsonSerializer.Deserialize<HashSet<int>>(File.ReadAllText(path))
            ?? throw new InvalidDataException("The dish deletion file is invalid.");
    }
    catch (FileNotFoundException)
    {
        return new HashSet<int>();
    }
}

record Dish(int Id, string Name);

class DishRequest
{
    public string? Name { get; set; }
}
