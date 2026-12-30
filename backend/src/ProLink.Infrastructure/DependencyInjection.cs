using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using ProLink.Application.Common;
using ProLink.Application.Interfaces;
using ProLink.Infrastructure.Data;
using ProLink.Infrastructure.Repositories;
using ProLink.Infrastructure.Services;

namespace ProLink.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddDbContext<AppDbContext>(options =>
            options.UseSqlServer(configuration.GetConnectionString("DefaultConnection"),
                sql => sql.MigrationsAssembly(typeof(AppDbContext).Assembly.FullName)
                          .EnableRetryOnFailure(3)));

        services.Configure<AppOptions>(configuration.GetSection(AppOptions.SectionName));
        services.Configure<JwtOptions>(configuration.GetSection(JwtOptions.SectionName));
        services.Configure<GoogleAuthOptions>(configuration.GetSection(GoogleAuthOptions.SectionName));
        services.Configure<RazorpayOptions>(configuration.GetSection(RazorpayOptions.SectionName));
        services.Configure<SmtpOptions>(configuration.GetSection(SmtpOptions.SectionName));
        services.Configure<SubscriptionOptions>(configuration.GetSection(SubscriptionOptions.SectionName));

        services.AddScoped<IUnitOfWork, UnitOfWork>();
        services.AddScoped<IUserRepository, UserRepository>();
        services.AddScoped<IProfileRepository, ProfileRepository>();
        services.AddScoped<IProfileModeRepository, ProfileModeRepository>();
        services.AddScoped<ITemplateRepository, TemplateRepository>();
        services.AddScoped<ISubscriptionRepository, SubscriptionRepository>();
        services.AddScoped<IPaymentRepository, PaymentRepository>();
        services.AddScoped<IEnquiryRepository, EnquiryRepository>();
        services.AddScoped<IProfileAnalyticsRepository, ProfileAnalyticsRepository>();
        services.AddScoped<IAdminRepository, AdminRepository>();
        services.AddScoped<IBusinessCategoryRepository, BusinessCategoryRepository>();
        services.AddScoped<IBusinessRepository, BusinessRepository>();
        services.AddScoped<IBusinessCatalogRepository, BusinessCatalogRepository>();
        services.AddScoped<IBusinessEngagementRepository, BusinessEngagementRepository>();
        services.AddScoped<IBusinessAnalyticsRepository, BusinessAnalyticsRepository>();
        services.AddScoped<IBusinessQrCampaignRepository, BusinessQrCampaignRepository>();

        services.AddSingleton<ITokenService, JwtTokenService>();
        services.AddSingleton<IGoogleTokenValidator, GoogleTokenValidator>();
        services.AddSingleton<IEmailSender, SmtpEmailSender>();
        services.AddSingleton<IQrCodeGenerator, QrCodeGeneratorService>();
        var r2 = configuration.GetSection(R2Options.SectionName).Get<R2Options>() ?? new R2Options();
        if (r2.IsEnabled())
        {
            services.Configure<R2Options>(configuration.GetSection(R2Options.SectionName));
            services.AddSingleton(R2FileStorage.CreateClient(r2));
            services.AddHttpClient<R2FileStorage>(c => c.Timeout = TimeSpan.FromSeconds(15))
                .ConfigurePrimaryHttpMessageHandler(() => new HttpClientHandler { AllowAutoRedirect = false });
            services.AddTransient<IFileStorage>(sp => sp.GetRequiredService<R2FileStorage>());
            services.AddTransient<IUploadedImages>(sp => sp.GetRequiredService<R2FileStorage>());
        }
        else if (configuration.GetValue<bool>("Storage:UseDatabase"))
        {
            services.AddSingleton<LocalFileStorage>();
            services.AddSingleton<DatabaseFileStorage>();
            services.AddSingleton<IFileStorage>(sp => sp.GetRequiredService<DatabaseFileStorage>());
            services.AddSingleton<IUploadedImages>(sp => sp.GetRequiredService<DatabaseFileStorage>());
        }
        else
        {
            services.AddSingleton<IFileStorage, LocalFileStorage>();
        }
        services.AddHttpClient<IRazorpayClient, RazorpayClient>(c =>
        {
            c.BaseAddress = new Uri("https://api.razorpay.com/v1/");
            c.Timeout = TimeSpan.FromSeconds(20);
        });

        return services;
    }
}
