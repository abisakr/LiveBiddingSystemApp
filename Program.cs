using HamroShoppingApp.Helper;
using Hangfire;
using Hangfire.PostgreSql;
using Hangfire.SqlServer;
using Live_Bidding_System_App.DataContext;
using Live_Bidding_System_App.Helper;
using Live_Bidding_System_App.Hubs;
using Live_Bidding_System_App.Models;
using Live_Bidding_System_App.Repositories.Admin;
using Live_Bidding_System_App.Repositories.Buyer;
using Live_Bidding_System_App.Repositories.Chat;
using Live_Bidding_System_App.Repositories.Seller;
using Live_Bidding_System_App.Repositories.User;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

builder.Services.Configure<IdentityOptions>(options =>
{
    options.Password.RequireDigit = false;
    options.Password.RequireLowercase = true;
    options.Password.RequireNonAlphanumeric = false;
    options.Password.RequireUppercase = false;
    options.Password.RequiredLength = 4;
    options.Password.RequiredUniqueChars = 0;
});

// For JWT authentication
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(o =>
{
    o.TokenValidationParameters = new TokenValidationParameters
    {
        ValidIssuer = builder.Configuration["Jwt:Issuer"],
        ValidAudience = builder.Configuration["Jwt:Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"])),
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true
    };
})
//.AddGoogle(googleOptions =>
//{
//    googleOptions.ClientId = builder.Configuration["Authentication:Google:ClientId"];
//    googleOptions.ClientSecret = builder.Configuration["Authentication:Google:ClientSecret"];
//}

//)
;

builder.Services.AddAuthorization();

builder.Services.AddScoped<TokenGenerator>();
builder.Services.AddScoped<CreateBid>();
builder.Services.AddScoped<ApprovalNotification>();
builder.Services.AddScoped<UploadImageHelper>();
builder.Services.AddScoped<IUserAccountRepository, UserAccountRepository>();
builder.Services.AddScoped<ISellerRepository, SellerRepository>();
builder.Services.AddScoped<IAdminRepository, AdminRepository>();
builder.Services.AddScoped<IBuyerRepository, BuyerRepository>();
builder.Services.AddScoped<IChattingRepository, ChattingRepository>();

//builder.Services.AddHangfire(config =>
//{
//    config.SetDataCompatibilityLevel(CompatibilityLevel.Version_170)
//          .UseSimpleAssemblyNameTypeSerializer()
//          .UseRecommendedSerializerSettings()
//          .UsePostgreSqlStorage(builder.Configuration.GetConnectionString("DefaultConnection"), new SqlServerStorageOptions
//          {
//              CommandBatchMaxTimeout = TimeSpan.FromMinutes(5),
//              SlidingInvisibilityTimeout = TimeSpan.FromMinutes(5),
//              QueuePollInterval = TimeSpan.Zero,
//              UseRecommendedIsolationLevel = true,
//              DisableGlobalLocks = true
//          });
//});
builder.Services.AddHangfire(config =>
{
    config.SetDataCompatibilityLevel(CompatibilityLevel.Version_170)
          .UseSimpleAssemblyNameTypeSerializer()
          .UseRecommendedSerializerSettings()
          .UsePostgreSqlStorage(
              builder.Configuration.GetConnectionString("DefaultConnection"));
});
builder.Services.AddHangfireServer();

//builder.Services.AddDbContext<ApplicationDbContext>(options =>
//    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseNpgsql(
        builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddIdentity<ApplicationUser, IdentityRole>()
       .AddEntityFrameworkStores<ApplicationDbContext>()
       .AddDefaultTokenProviders();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowSpecificOrigin", builder =>
    {
        builder.WithOrigins("http://localhost:3000", "http://localhost:5173")
               .AllowAnyMethod()
               .AllowAnyHeader()
               .AllowCredentials();
    });
});

builder.Services.AddControllers();
builder.Services.AddSignalR();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
    var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>(); 

    await SeedRolesAndUser(roleManager, userManager);
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseStaticFiles();
app.UseRouting();
app.UseCors("AllowSpecificOrigin");
app.UseAuthentication();
app.UseAuthorization();

app.UseHangfireDashboard();

app.UseEndpoints(endpoints =>
{
    endpoints.MapControllers();
    endpoints.MapHub<NotificationHub>("/notificationHub");
    endpoints.MapHub<ChatHub>("/chatHub");
});
RecurringJob.AddOrUpdate<CreateBid>(
    "CloseExpiredAuctions",
    x => x.CloseExpiredAuctions(),
    Cron.Hourly);
app.Run();

async Task SeedRolesAndUser(RoleManager<IdentityRole> roleManager, UserManager<ApplicationUser> userManager)
{
    
    string[] roleNames = { "Admin", "Buyer", "Seller" };

    foreach (var roleName in roleNames)
    {
        var roleExists = await roleManager.RoleExistsAsync(roleName);
        if (!roleExists)
        {
            await roleManager.CreateAsync(new IdentityRole(roleName));
        }
    }

    string adminEmail = "admin@admin.com";
    string adminPassword = "admin@admin.com";

    var existingAdmin = await userManager.FindByEmailAsync(adminEmail);

    if (existingAdmin == null)
    {
        var newAdmin = new ApplicationUser
        {
            UserName = adminEmail,
            FullName = "System Admin",
            Email = adminEmail,
            EmailConfirmed = true

        };

        var createAdminResult = await userManager.CreateAsync(newAdmin, adminPassword);

        if (createAdminResult.Succeeded)
        {
            await userManager.AddToRoleAsync(newAdmin, "Admin");
        }
        else
        {
            foreach (var error in createAdminResult.Errors)
            {
                Console.WriteLine($"Error seeding user: {error.Description}");
            }
        }
    }
}