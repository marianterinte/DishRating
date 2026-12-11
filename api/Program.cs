using System.Text.Json;

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

var seedDishes = new[]
{
    new Dish { id = 1, name = "Tomato soup", likes = 0 },
    new Dish { id = 2, name = "Mushroom risotto", likes = 0 },
};
var deletedIdsPath = Path.Combine(app.Environment.ContentRootPath, ".dishrating-deleted-ids.json");
var deletedIds = LoadDeletedIds(deletedIdsPath);
var dishes = seedDishes.Where(dish => !deletedIds.Contains(dish.id)).ToList();
var dishesLock = new object();

app.MapGet("/api/health", () => new { status = "ok" });
app.MapGet("/api/dishes", () =>
{
    lock (dishesLock)
    {
        return dishes.Select(d => new { d.id, d.name, d.likes }).ToArray();
    }
});

app.MapPost("/api/dishes/{id:int}/like", (int id) =>
{
    lock (dishesLock)
    {
        var dish = dishes.FirstOrDefault(d => d.id == id);
        if (dish is null)
        {
            return Results.NotFound();
        }

        dish.likes++;
        return Results.Ok(new { dish.id, dish.likes });
    }
});

app.MapDelete("/api/dishes/{id:int}", (int id) =>
{
    lock (dishesLock)
    {
        var index = dishes.FindIndex(dish => dish.id == id);
        if (index < 0)
        {
            return Results.NotFound();
        }

        // Persist the deletion before changing the shared in-memory list.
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

class Dish
{
    public int id { get; set; }
    public string name { get; set; } = "";
    public int likes { get; set; }
}
