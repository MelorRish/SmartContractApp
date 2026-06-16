using SmartContractApp.Data;
using SmartContractApp.Models;

var builder = WebApplication.CreateBuilder(args);

// 1. Додаємо підтримку Razor Pages (для нашої сторінки Index.cshtml)
builder.Services.AddRazorPages();

// 2. Реєструємо нашу базу в оперативці як єдиний екземпляр на весь час роботи додатка
builder.Services.AddSingleton<IStorageService, InMemoryStorage>();

var app = builder.Build();

// Налаштування конвеєра HTTP-запитів
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Error");
    app.UseHsts();
}

app.UseHttpsRedirection();
app.UseStaticFiles(); // Дозволяє серверу роздавати JS/CSS файли з папки wwwroot

app.UseRouting();
app.UseAuthorization();

// 3. Монтуємо Razor Pages
app.MapRazorPages();

// =================================================================
// 4. API МАРШРУТИ ДЛЯ ВЗАЄМОДІЇ З ФРОНТЕНДОМ (MINIMAL API)
// =================================================================

// --- Контрагенти ---
app.MapGet("/api/contractors", async (IStorageService storage) =>
    Results.Ok(await storage.GetContractorsAsync()));

app.MapPost("/api/contractors", async (IStorageService storage, Contractor contractor) =>
{
    var saved = await storage.SaveContractorAsync(contractor);
    return Results.Ok(saved);
});

app.MapDelete("/api/contractors/{id:int}", async (IStorageService storage, int id) =>
{
    var success = await storage.DeleteContractorAsync(id);
    return success ? Results.Ok() : Results.BadRequest("Неможливо видалити контрагента");
});

// --- Контракти ---
app.MapGet("/api/contracts", async (IStorageService storage) =>
    Results.Ok(await storage.GetContractsAsync()));

app.MapPost("/api/contracts", async (IStorageService storage, Contract contract) =>
{
    var saved = await storage.SaveContractAsync(contract);
    return Results.Ok(saved);
});

app.MapDelete("/api/contracts/{id:int}", async (IStorageService storage, int id) =>
{
    var success = await storage.DeleteContractAsync(id);
    return success ? Results.Ok() : Results.NotFound();
});

// --- Журнал аудиту (Логи) ---
app.MapGet("/api/logs", async (IStorageService storage) =>
    Results.Ok(await storage.GetLogsAsync()));

app.MapPost("/api/logs", async (IStorageService storage, AuditLog log) =>
{
    var createdLog = await storage.AddLogAsync(log.Action);
    return Results.Ok(createdLog);
});

app.MapPost("/api/logs/clear", async (IStorageService storage) =>
{
    await storage.ClearLogsAsync();
    return Results.Ok();
});

app.Run();