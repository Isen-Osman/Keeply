using Keeply.Application.Interfaces;
using Keeply.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Keeply.Infrastructure.Persistence;

public class DocumentRepository : IDocumentRepository
{
    private readonly KeeplyDbContext _dbContext;

    public DocumentRepository(KeeplyDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<Document?> GetByIdAsync(Guid id, Guid userId)
    {
        return await _dbContext.Documents.FirstOrDefaultAsync(d => d.Id == id && d.UserId == userId);
    }

    public async Task<List<Document>> GetByProductIdAsync(Guid productId, Guid userId)
    {
        return await _dbContext.Documents
            .Where(d => d.ProductId == productId && d.UserId == userId)
            .OrderByDescending(d => d.UploadedAt)
            .ToListAsync();
    }

    public async Task<List<Document>> GetByUserIdAsync(Guid userId)
    {
        return await _dbContext.Documents
            .Where(d => d.UserId == userId)
            .OrderByDescending(d => d.UploadedAt)
            .ToListAsync();
    }

    public async Task AddAsync(Document document)
    {
        _dbContext.Documents.Add(document);
        await _dbContext.SaveChangesAsync();
    }

    public async Task DeleteAsync(Document document)
    {
        _dbContext.Documents.Remove(document);
        await _dbContext.SaveChangesAsync();
    }

    public async Task<int> CountByUserIdAsync(Guid userId)
    {
        return await _dbContext.Documents.CountAsync(d => d.UserId == userId);
    }
}
