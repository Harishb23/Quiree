using System.Net;
using System.Text.RegularExpressions;
using Amazon.Runtime;
using Amazon.S3;
using Amazon.S3.Model;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using ProLink.Application.Common;
using ProLink.Application.Interfaces;
using ProLink.Application.Services;

namespace ProLink.Infrastructure.Services;

/// <summary>Cloudflare R2 bucket for uploaded images. Without these settings, images go to the uploads folder.</summary>
public sealed class R2Options
{
    public const string SectionName = "Storage:R2";

    public string AccountId { get; set; } = string.Empty;
    public string BucketName { get; set; } = string.Empty;
    public string AccessKeyId { get; set; } = string.Empty;
    public string SecretAccessKey { get; set; } = string.Empty;

    /// <summary>Only for buckets with a special address (for example EU); normally made from the account id.</summary>
    public string ServiceUrl { get; set; } = string.Empty;

    /// <summary>
    /// Address of an older site with the same database, e.g. https://old.example.com. An image that is not in the
    /// bucket yet is fetched from there once and then kept in the bucket.
    /// </summary>
    public string ImportFrom { get; set; } = string.Empty;

    /// <summary>True when the bucket is set up, false when it is not used. Half a setup is a mistake and stops the start.</summary>
    public bool IsEnabled()
    {
        var hasAddress = !string.IsNullOrWhiteSpace(AccountId) || !string.IsNullOrWhiteSpace(ServiceUrl);
        bool[] parts = [hasAddress, .. new[] { BucketName, AccessKeyId, SecretAccessKey }.Select(v => !string.IsNullOrWhiteSpace(v))];
        if (parts.All(p => p)) return true;
        if (parts.Any(p => p))
            throw new InvalidOperationException(
                "Storage:R2 needs all of AccountId, BucketName, AccessKeyId and SecretAccessKey.");
        return false;
    }
}

/// <summary>
/// Keeps uploaded images in Cloudflare R2. Their addresses stay "/uploads/{folder}/{file}", so nothing changes for the
/// database, the website and the app: the API reads the image from the bucket and passes it on.
/// </summary>
public sealed partial class R2FileStorage(IAmazonS3 s3, HttpClient http, IOptions<R2Options> options,
    ILogger<R2FileStorage> logger) : IFileStorage
{
    private const long MaxImportBytes = 5 * 1024 * 1024;

    private static readonly Dictionary<string, string> ContentTypes = new()
    {
        [".jpg"] = "image/jpeg", [".png"] = "image/png", [".webp"] = "image/webp"
    };

    // Only names that SaveAsync makes, so an address can never lead to another file or site.
    [GeneratedRegex(@"\A/uploads/[A-Za-z0-9]{1,40}/[0-9a-f]{32}(\.jpg|\.png|\.webp)\z")]
    private static partial Regex UploadPath();

    public async Task<string> SaveAsync(Stream content, string folder, string extension, CancellationToken ct = default)
    {
        var path = $"/uploads/{folder}/{Guid.NewGuid():N}{extension}";
        if (!UploadPath().IsMatch(path)) throw new BusinessValidationException("Unsupported file type.");
        await PutAsync(path, content, ct);
        return path;
    }

    public async Task DeleteAsync(string publicUrl, CancellationToken ct = default)
    {
        if (!UploadPath().IsMatch(publicUrl)) return;
        try
        {
            await s3.DeleteObjectAsync(options.Value.BucketName, Key(publicUrl), ct);
        }
        catch (AmazonServiceException ex)
        {
            // The new image is saved already; an old one left in the bucket does no harm.
            logger.LogWarning(ex, "Could not delete {Path} from R2", publicUrl);
        }
    }

    /// <summary>The image with its content type, or null when there is none.</summary>
    public async Task<(Stream Content, string ContentType)?> OpenAsync(string path, CancellationToken ct = default)
    {
        var match = UploadPath().Match(path);
        if (!match.Success) return null;
        var contentType = ContentTypes[match.Groups[1].Value];
        try
        {
            var response = await s3.GetObjectAsync(options.Value.BucketName, Key(path), ct);
            return (response.ResponseStream, contentType);
        }
        catch (AmazonS3Exception ex) when (ex.StatusCode == HttpStatusCode.NotFound && ex.ErrorCode != "NoSuchBucket")
        {
            var imported = await ImportAsync(path, match.Groups[1].Value, ct);
            return imported is null ? null : (imported, contentType);
        }
    }

    private async Task<Stream?> ImportAsync(string path, string extension, CancellationToken ct)
    {
        var from = options.Value.ImportFrom.TrimEnd('/');
        if (from.Length == 0) return null;
        try
        {
            using var response = await http.GetAsync(from + path, HttpCompletionOption.ResponseHeadersRead, ct);
            if (!response.IsSuccessStatusCode || response.Content.Headers.ContentLength is not (> 0 and <= MaxImportBytes))
                return null;
            var bytes = await response.Content.ReadAsByteArrayAsync(ct);
            if (ImageSignature.Detect(bytes) != extension) return null;

            await PutAsync(path, new MemoryStream(bytes), ct);
            logger.LogInformation("Copied {Path} from the older site to R2", path);
            return new MemoryStream(bytes);
        }
        catch (Exception ex) when (ex is HttpRequestException or AmazonServiceException || (ex is OperationCanceledException && !ct.IsCancellationRequested))
        {
            logger.LogWarning(ex, "Could not copy {Path} from the older site", path);
            return null;
        }
    }

    private Task PutAsync(string path, Stream content, CancellationToken ct) =>
        s3.PutObjectAsync(new PutObjectRequest
        {
            BucketName = options.Value.BucketName,
            Key = Key(path),
            InputStream = content,
            AutoCloseStream = false,
            ContentType = ContentTypes[Path.GetExtension(path)],
            // R2 does not support the signing of streamed uploads that the SDK uses otherwise. HTTPS protects the content.
            UseChunkEncoding = false,
            DisablePayloadSigning = s3.Config.ServiceURL.StartsWith("https://", StringComparison.OrdinalIgnoreCase),
            DisableDefaultChecksumValidation = true
        }, ct);

    private static string Key(string path) => path[1..];

    public static IAmazonS3 CreateClient(R2Options o) => new AmazonS3Client(
        new BasicAWSCredentials(o.AccessKeyId.Trim(), o.SecretAccessKey.Trim()),
        new AmazonS3Config
        {
            ServiceURL = string.IsNullOrWhiteSpace(o.ServiceUrl)
                ? $"https://{o.AccountId.Trim()}.r2.cloudflarestorage.com"
                : o.ServiceUrl.Trim(),
            AuthenticationRegion = "auto",
            ForcePathStyle = true,
            RequestChecksumCalculation = RequestChecksumCalculation.WHEN_REQUIRED,
            ResponseChecksumValidation = ResponseChecksumValidation.WHEN_REQUIRED,
            Timeout = TimeSpan.FromSeconds(20),
            MaxErrorRetry = 2
        });
}
