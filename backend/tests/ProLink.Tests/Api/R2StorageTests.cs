using System.Collections.Concurrent;
using System.Net;
using System.Net.Http.Json;
using System.Net.Sockets;
using Microsoft.AspNetCore.Hosting;
using ProLink.Application.DTOs;
using ProLink.Infrastructure.Services;
using ProLink.Tests.Infrastructure;

namespace ProLink.Tests.Api;

/// <summary>Images go to a small stand-in for Cloudflare R2; the same server also plays the older site (/old/...).</summary>
public sealed class R2TestApp : TestApp
{
    private readonly HttpListener _server = new();
    private readonly string _address;

    public ConcurrentDictionary<string, (byte[] Body, string? Type)> Bucket { get; } = new();
    public ConcurrentDictionary<string, byte[]> OldSite { get; } = new();
    public ConcurrentBag<string> UnsignedRequests { get; } = [];
    public int OldSiteRequests;

    public R2TestApp()
    {
        var probe = new TcpListener(IPAddress.Loopback, 0);
        probe.Start();
        _address = $"http://localhost:{((IPEndPoint)probe.LocalEndpoint).Port}";
        probe.Stop();
        _server.Prefixes.Add(_address + "/");
        _server.Start();
        _ = Task.Run(ServeAsync);
    }

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        base.ConfigureWebHost(builder);
        builder.UseSetting("Storage:R2:ServiceUrl", _address);
        builder.UseSetting("Storage:R2:BucketName", "images");
        builder.UseSetting("Storage:R2:AccessKeyId", "test-id");
        builder.UseSetting("Storage:R2:SecretAccessKey", "test-secret");
        builder.UseSetting("Storage:R2:ImportFrom", _address + "/old/");
    }

    private async Task ServeAsync()
    {
        while (_server.IsListening)
        {
            HttpListenerContext context;
            try { context = await _server.GetContextAsync(); }
            catch (Exception) { return; }
            var (request, response) = (context.Request, context.Response);
            var path = request.Url!.AbsolutePath;
            if (path.StartsWith("/old/"))
            {
                Interlocked.Increment(ref OldSiteRequests);
                Answer(response, OldSite.TryGetValue(path[4..], out var old) ? old : null, null);
                continue;
            }

            if (request.Headers["Authorization"]?.StartsWith("AWS4-HMAC-SHA256 Credential=test-id/") != true)
                UnsignedRequests.Add(path);
            var key = path["/images/".Length..];
            switch (request.HttpMethod)
            {
                case "PUT":
                    using (var body = new MemoryStream())
                    {
                        await request.InputStream.CopyToAsync(body);
                        Bucket[key] = (body.ToArray(), request.ContentType);
                    }
                    response.Close();
                    break;
                case "DELETE":
                    Bucket.TryRemove(key, out _);
                    response.StatusCode = 204;
                    response.Close();
                    break;
                default:
                    if (Bucket.TryGetValue(key, out var found)) Answer(response, found.Body, found.Type);
                    else Answer(response, null, null);
                    break;
            }
        }
    }

    private static void Answer(HttpListenerResponse response, byte[]? body, string? type)
    {
        response.StatusCode = body is null ? 404 : 200;
        response.ContentType = type;
        response.ContentLength64 = body?.Length ?? 0;
        response.Close(body ?? [], true);
    }

    protected override void Dispose(bool disposing)
    {
        base.Dispose(disposing);
        if (disposing) _server.Close();
    }
}

public sealed class R2StorageTests(R2TestApp app) : IClassFixture<R2TestApp>
{
    private static readonly byte[] Png = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 1, 2, 3, 4];

    private static async Task<string> UploadAsync(HttpClient client)
    {
        using var form = new MultipartFormDataContent { { new ByteArrayContent(Png), "file", "me.png" } };
        var response = await client.PostAsync("/api/profile/photo", form);
        response.EnsureSuccessStatusCode();
        return (await response.Content.ReadFromJsonAsync<ProfileDto>(TestApp.Json))!.PhotoUrl!;
    }

    [Fact]
    public async Task Uploads_are_kept_in_the_bucket_and_served_at_the_same_address()
    {
        var (client, _) = await app.RegisterAsync();
        var url = await UploadAsync(client);

        Assert.Matches("^/uploads/profiles/[0-9a-f]{32}\\.png$", url);
        Assert.Equal(Png, app.Bucket[url[1..]].Body);
        Assert.Equal("image/png", app.Bucket[url[1..]].Type);

        var image = await app.CreateClient().GetAsync(url);
        Assert.Equal(HttpStatusCode.OK, image.StatusCode);
        Assert.Equal("image/png", image.Content.Headers.ContentType!.MediaType);
        Assert.Equal(TimeSpan.FromDays(7), image.Headers.CacheControl!.MaxAge);
        Assert.Equal(Png, await image.Content.ReadAsByteArrayAsync());

        var next = await UploadAsync(client);
        Assert.False(app.Bucket.ContainsKey(url[1..])); // the replaced photo is removed
        Assert.True(app.Bucket.ContainsKey(next[1..]));
        Assert.Empty(app.UnsignedRequests);
    }

    [Fact]
    public async Task Image_of_the_older_site_is_copied_once()
    {
        var url = $"/uploads/business/{Guid.NewGuid():N}.png";
        app.OldSite[url] = Png;

        Assert.Equal(Png, await app.CreateClient().GetByteArrayAsync(url));
        Assert.Equal(Png, app.Bucket[url[1..]].Body);

        app.OldSite.Clear();
        Assert.Equal(Png, await app.CreateClient().GetByteArrayAsync(url)); // now from the bucket
    }

    [Fact]
    public async Task Missing_or_odd_addresses_are_not_found()
    {
        var client = app.CreateClient();
        Assert.Equal(HttpStatusCode.NotFound, (await client.GetAsync($"/uploads/profiles/{Guid.NewGuid():N}.png")).StatusCode);

        // Something that is no image never enters the bucket.
        var url = $"/uploads/profiles/{Guid.NewGuid():N}.png";
        app.OldSite[url] = "<html></html>"u8.ToArray();
        Assert.Equal(HttpStatusCode.NotFound, (await client.GetAsync(url)).StatusCode);
        Assert.False(app.Bucket.ContainsKey(url[1..]));

        var before = app.OldSiteRequests;
        foreach (var odd in new[] { "/uploads/profiles/secret.txt", "/uploads/profiles/..%2F..%2Fappsettings.json", "/uploads/a-b/x.png" })
            Assert.Equal(HttpStatusCode.NotFound, (await client.GetAsync(odd)).StatusCode);
        Assert.Equal(before, app.OldSiteRequests);
    }

    [Fact]
    public void Half_a_setup_is_refused()
    {
        Assert.False(new R2Options().IsEnabled());
        Assert.True(new R2Options { AccountId = "a", BucketName = "b", AccessKeyId = "c", SecretAccessKey = "d" }.IsEnabled());
        Assert.Throws<InvalidOperationException>(() => new R2Options { AccountId = "a", BucketName = "b" }.IsEnabled());
    }
}
