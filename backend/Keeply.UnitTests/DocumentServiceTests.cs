using Keeply.Application.Services;
using Keeply.Domain.Entities;
using Keeply.UnitTests.Fakes;

namespace Keeply.UnitTests;

public class DocumentServiceTests
{
    [Fact]
    public async Task UploadGetDelete_WorksForOwnedProduct()
    {
        var userId = Guid.NewGuid();
        var product = new Product { Id = Guid.NewGuid(), UserId = userId, Name = "P", Store = "S", PurchaseDate = DateOnly.FromDateTime(DateTime.UtcNow), WarrantyMonths = 12 };
        var service = new DocumentService(new FakeDocumentRepository(), new FakeProductRepository([product]));
        using var stream = new MemoryStream([1, 2, 3]);

        var uploaded = await service.UploadAsync(userId, product.Id, "receipt.txt", stream, stream.Length);
        Assert.NotNull(uploaded);

        var (doc, path) = await service.GetByIdAsync(uploaded!.Id, userId);
        Assert.NotNull(doc);
        Assert.True(File.Exists(path));

        var deleted = await service.DeleteAsync(uploaded.Id, userId);
        Assert.True(deleted);
        Assert.False(File.Exists(path!));
    }

    [Fact]
    public async Task GetByProductAsync_ReturnsOnlyOwnedDocuments()
    {
        var userId = Guid.NewGuid();
        var productId = Guid.NewGuid();
        var documents = new[]
        {
            new Document { Id = Guid.NewGuid(), UserId = userId, ProductId = productId, FileName = "mine.txt", FilePath = "mine", UploadedAt = DateTime.UtcNow },
            new Document { Id = Guid.NewGuid(), UserId = Guid.NewGuid(), ProductId = productId, FileName = "other.txt", FilePath = "other", UploadedAt = DateTime.UtcNow },
            new Document { Id = Guid.NewGuid(), UserId = userId, ProductId = Guid.NewGuid(), FileName = "elsewhere.txt", FilePath = "elsewhere", UploadedAt = DateTime.UtcNow }
        };
        var service = new DocumentService(new FakeDocumentRepository(documents), new FakeProductRepository());

        var result = await service.GetByProductAsync(productId, userId);

        Assert.Single(result);
        Assert.Equal("mine.txt", result[0].FileName);
    }

    [Fact]
    public async Task GetByUserAsync_ReturnsOnlyOwnedDocuments()
    {
        var userId = Guid.NewGuid();
        var documents = new[]
        {
            new Document { Id = Guid.NewGuid(), UserId = userId, ProductId = Guid.NewGuid(), FileName = "mine.txt", FilePath = "mine", UploadedAt = DateTime.UtcNow },
            new Document { Id = Guid.NewGuid(), UserId = Guid.NewGuid(), ProductId = Guid.NewGuid(), FileName = "other.txt", FilePath = "other", UploadedAt = DateTime.UtcNow }
        };
        var service = new DocumentService(new FakeDocumentRepository(documents), new FakeProductRepository());

        var result = await service.GetByUserAsync(userId);

        Assert.Single(result);
        Assert.Equal("mine.txt", result[0].FileName);
    }

    [Fact]
    public async Task UploadAsync_Throws_ForInvalidExtension()
    {
        var userId = Guid.NewGuid();
        var product = new Product { Id = Guid.NewGuid(), UserId = userId, Name = "P", Store = "S", PurchaseDate = DateOnly.FromDateTime(DateTime.UtcNow), WarrantyMonths = 12 };
        var service = new DocumentService(new FakeDocumentRepository(), new FakeProductRepository([product]));
        using var stream = new MemoryStream([1, 2, 3]);

        await Assert.ThrowsAsync<ArgumentException>(() => service.UploadAsync(userId, product.Id, "bad.exe", stream, stream.Length));
    }

    [Fact]
    public async Task UploadAsync_Throws_ForTooLargeFile()
    {
        var userId = Guid.NewGuid();
        var product = new Product { Id = Guid.NewGuid(), UserId = userId, Name = "P", Store = "S", PurchaseDate = DateOnly.FromDateTime(DateTime.UtcNow), WarrantyMonths = 12 };
        var service = new DocumentService(new FakeDocumentRepository(), new FakeProductRepository([product]));
        using var stream = new MemoryStream([1]);

        await Assert.ThrowsAsync<ArgumentException>(() => service.UploadAsync(userId, product.Id, "ok.pdf", stream, 6 * 1024 * 1024));
    }
}
