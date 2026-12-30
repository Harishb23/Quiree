using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using ProLink.Application.Common;
using ProLink.Application.Interfaces;
using ProLink.Domain.Entities;
using ProLink.Infrastructure.Data;

namespace ProLink.Infrastructure.Services;

/// <summary>A storage whose images the API itself has to hand out at /uploads/... (they are no files on the server).</summary>
public interface IUploadedImages
{
    /// <summary>The image with its content type, or null when there is none.</summary>
    Task<(Stream Content, string ContentType)?> OpenAsync(string path, CancellationToken ct = default);
}

/// <summary>Addresses of uploaded images, "/uploads/{folder}/{file}".</summary>
public static partial class UploadPath
{
    public static readonly IReadOnlyDictionary<string, string> ContentTypes = new Dictionary<string, string>
    {
        [".jpg"] = "image/jpeg", [".png"] = "image/png", [".webp"] = "image/webp"
    };

    // Only names that Create makes, so an address can never lead to another file or site.
    [GeneratedRegex(@"\A/uploads/[A-Za-z0-9]{1,40}/[0-9a-f]{32}(\.jpg|\.png|\.webp)\z")]
    private static partial Regex Pattern();

    public static bool IsValid(string path) => Pattern().IsMatch(path);

    public static string Create(string folder, string extension)
    {
        var path = $"/uploads/{folder}/{Guid.NewGuid():N}{extension}";
        return IsValid(path) ? path : throw new BusinessValidationException("Unsupported file type.");
    }
}

/// <summary>
/// Keeps uploaded images in the database (Storage:UseDatabase). Images that an earlier version saved in the uploads
/// folder are still served from there and are removed there when they are replaced.
/// </summary>
public sealed class DatabaseFileStorage(IServiceScopeFactory scopes, LocalFileStorage files) : IFileStorage, IUploadedImages
{
    // An own context for each call: saving an image must not save the caller's unfinished changes too.
    private async Task<T> WithDbAsync<T>(Func<AppDbContext, Task<T>> work)
    {
        await using var scope = scopes.CreateAsyncScope();
        return await work(scope.ServiceProvider.GetRequiredService<AppDbContext>());
    }

    public async Task<string> SaveAsync(Stream content, string folder, string extension, CancellationToken ct = default)
    {
        var path = UploadPath.Create(folder, extension);
        using var buffer = new MemoryStream();
        await content.CopyToAsync(buffer, ct);
        return await WithDbAsync(async db =>
        {
            db.StoredImages.Add(new StoredImage { Path = path, Content = buffer.ToArray(), CreatedAt = DateTime.UtcNow });
            await db.SaveChangesAsync(ct);
            return path;
        });
    }

    public async Task DeleteAsync(string publicUrl, CancellationToken ct = default)
    {
        await WithDbAsync(db => db.StoredImages.Where(i => i.Path == publicUrl).ExecuteDeleteAsync(ct));
        await files.DeleteAsync(publicUrl, ct);
    }

    public async Task<(Stream Content, string ContentType)?> OpenAsync(string path, CancellationToken ct = default)
    {
        if (!UploadPath.IsValid(path)) return null;
        var content = await WithDbAsync(db =>
            db.StoredImages.Where(i => i.Path == path).Select(i => i.Content).FirstOrDefaultAsync(ct));
        return content is null ? null : (new MemoryStream(content), UploadPath.ContentTypes[Path.GetExtension(path)]);
    }
}
