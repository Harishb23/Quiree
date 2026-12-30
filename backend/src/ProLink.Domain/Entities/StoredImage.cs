namespace ProLink.Domain.Entities;

/// <summary>An uploaded image kept in the database, so that it survives deploys and every site with this database has it.</summary>
public class StoredImage
{
    /// <summary>Its address, "/uploads/{folder}/{file}".</summary>
    public string Path { get; set; } = string.Empty;
    public byte[] Content { get; set; } = [];
    public DateTime CreatedAt { get; set; }
}
