using System.Text.Json;

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

var seedDishes = new[]
{
    new { id = 1, name = "Tomato soup", ingredients = new[] { "Tomatoes", "Onion", "Garlic", "Salt" } },
    new { id = 2, name = "Mushroom risotto", ingredients = new[] { "Rice", "Mushrooms", "Parmesan", "Butter" } },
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
        return dishes.ToArray();
    }
});

app.MapGet("/api/dishes/{id:int}", (int id) =>
{
    lock (dishesLock)
    {
        var dish = dishes.FirstOrDefault(d => d.id == id);
        return dish is null ? Results.NotFound() : Results.Ok(dish);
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
