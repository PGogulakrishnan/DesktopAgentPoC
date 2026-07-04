using System;
using System.Threading;
using System.Windows;
using System.Windows.Automation;
using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;

var builder = WebApplication.CreateBuilder(args);

// Configure Kestrel to run on port 5001
builder.WebHost.ConfigureKestrel(options =>
{
    options.ListenLocalhost(5001);
});

// Configure CORS to allow access from Vite React App (http://localhost:5173)
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp", policy =>
    {
        policy.WithOrigins("http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();

app.UseCors("AllowReactApp");

// Health check endpoint
app.MapGet("/api/status", () => Results.Ok(new { status = "online", timestamp = DateTime.UtcNow }));

// Clipboard reading endpoint
app.MapGet("/api/clipboard", () =>
{
    string clipboardText = "";
    var thread = new Thread(() =>
    {
        try
        {
            if (System.Windows.Forms.Clipboard.ContainsText())
            {
                clipboardText = System.Windows.Forms.Clipboard.GetText();
            }
            else
            {
                clipboardText = "[Clipboard does not contain text content]";
            }
        }
        catch (Exception ex)
        {
            clipboardText = $"Error reading clipboard: {ex.Message}";
        }
    });

    thread.SetApartmentState(ApartmentState.STA);
    thread.Start();
    thread.Join();

    return Results.Ok(new { text = clipboardText });
});

// Calculator UI Automation extraction endpoint
app.MapPost("/api/extract", () =>
{
    try
    {
        // 1. Find the Calculator root window
        var root = AutomationElement.RootElement;
        var calCond = new PropertyCondition(AutomationElement.NameProperty, "Calculator");
        var calculator = root.FindFirst(TreeScope.Children, calCond);

        if (calculator == null)
        {
            return Results.NotFound(new { error = "Calculator application is not running. Please open Calculator and calculate something." });
        }

        // 2. Search for the result element using AutomationId "CalculatorResults"
        var resultCond = new PropertyCondition(AutomationElement.AutomationIdProperty, "CalculatorResults");
        var resultElement = calculator.FindFirst(TreeScope.Descendants, resultCond);

        if (resultElement == null)
        {
            return Results.NotFound(new { error = "Calculator result control ('CalculatorResults') not found in the window." });
        }

        // 3. Extract the text value from the element.
        // Modern Windows Calculator's results element has Name property like "Display is 10" or similar.
        string name = resultElement.Current.Name;
        string resultValue = name;

        if (!string.IsNullOrEmpty(name) && name.StartsWith("Display is "))
        {
            resultValue = name.Substring("Display is ".Length).Trim();
        }

        return Results.Ok(new 
        { 
            status = "success", 
            rawValue = name, 
            extractedValue = resultValue 
        });
    }
    catch (Exception ex)
    {
        return Results.Json(new { error = $"UI Automation failed: {ex.Message}" }, statusCode: 500);
    }
});

app.Run();
