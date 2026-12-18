using System.Collections.Concurrent;
using System.Text.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);

var app = builder.Build();

app.MapGet("/api/health", () => new { status = "ok" });

var dishes = new ConcurrentDictionary<int, Dish>(
    new[]
    {
        new Dish { Id = 1, Name = "Tomato soup" },
        new Dish { Id = 2, Name = "Mushroom risotto" },
    }.ToDictionary(d => d.Id, d => d)
);

var nextDishId = dishes.Keys.DefaultIfEmpty(0).Max() + 1;

app.MapGet("/api/dishes", () =>
{
    // Preserve API list objects as supplied by the server; rating is optional.
    return dishes.Values
        .OrderBy(d => d.Id)
        .Select(d => new DishListItem
        {
            Id = d.Id,
            Name = d.Name,
            Rating = d.RatingAverage
        });
});

app.MapGet("/api/dishes/{id:int}", (int id) =>
{
    if (!dishes.TryGetValue(id, out var dish))
    {
        return Results.NotFound(new { error = "Dish not found." });
    }

    return Results.Ok(new DishDetails
    {
        Id = dish.Id,
        Name = dish.Name,
        Description = dish.Description,
        ImageUrl = dish.ImageUrl,
        Rating = dish.RatingAverage,
    });
});

app.MapPost("/api/dishes", (DishCreateRequest? request) =>
{
    if (request is null || string.IsNullOrWhiteSpace(request.Name))
    {
        return Results.BadRequest(new { error = "Dish name is required." });
    }

    var id = Interlocked.Increment(ref nextDishId) - 1;

    var dish = new Dish
    {
        Id = id,
        Name = request.Name.Trim(),
    };

    if (!dishes.TryAdd(dish.Id, dish))
    {
        return Results.StatusCode(500);
    }

    return Results.Ok(new DishListItem
    {
        Id = dish.Id,
        Name = dish.Name,
        Rating = dish.RatingAverage,
    });
});

app.MapPost("/api/dishes/{id:int}/rating", (int id, RatingRequest request) =>
{
    if (request is null)
    {
        return Results.BadRequest(new { error = "Rating payload is required." });
    }

    if (request.Rating is null)
    {
        return Results.BadRequest(new { error = "Rating value is required." });
    }

    var value = request.Rating.Value;
    if (value < 0 || value > 5)
    {
        return Results.BadRequest(new { error = "Rating must be between 0 and 5." });
    }

    if (!dishes.TryGetValue(id, out var dish))
    {
        return Results.NotFound(new { error = "Dish not found." });
    }

    // For this demo, treat rating as a simple user-specific value updating the average directly.
    dish.RatingAverage = value;

    return Results.Ok(new
    {
        id = dish.Id,
        name = dish.Name,
        rating = dish.RatingAverage,
    });
});

app.MapDelete("/api/dishes/{id:int}", (int id) =>
{
    if (!dishes.TryRemove(id, out _))
    {
        return Results.NotFound(new { error = "Dish not found." });
    }

    return Results.NoContent();
});

app.Run();

public class Dish
{
    public int Id { get; set; }

    public string Name { get; set; } = string.Empty;

    // Store the current average rating for the dish. Nullable to allow "no rating yet".
    public double? RatingAverage { get; set; }

    public string? Description { get; set; }

    public string? ImageUrl { get; set; }
}

public class DishListItem
{
    [JsonPropertyName("id")]
    public int Id { get; set; }

    [JsonPropertyName("name")]
    public string Name { get; set; } = string.Empty;

    // Optional numeric rating field (0-5). May be omitted by clients.
    [JsonPropertyName("rating")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public double? Rating { get; set; }
}

public class DishDetails
{
    [JsonPropertyName("id")]
    public int Id { get; set; }

    [JsonPropertyName("name")]
    public string Name { get; set; } = string.Empty;

    [JsonPropertyName("description")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Description { get; set; }

    [JsonPropertyName("imageUrl")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? ImageUrl { get; set; }

    [JsonPropertyName("rating")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public double? Rating { get; set; }
}

public class RatingRequest
{
    [JsonPropertyName("rating")]
    public double? Rating { get; set; }
}

public class DishCreateRequest
{
    [JsonPropertyName("name")]
    public string Name { get; set; } = string.Empty;
}
