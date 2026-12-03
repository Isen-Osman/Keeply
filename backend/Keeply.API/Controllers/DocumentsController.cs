using Keeply.API.Contracts.Documents;
using Keeply.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Keeply.API.Extensions;

namespace Keeply.API.Controllers;

[ApiController]
[Route("api/documents")]
[Authorize]
public class DocumentsController : ControllerBase
{
    private readonly DocumentService _documentService;

    public DocumentsController(DocumentService documentService)
    {
        _documentService = documentService;
    }

    [HttpPost("upload")]
    public async Task<IActionResult> Upload([FromForm] UploadDocumentRequest request)
    {
        try
        {
            await using var stream = request.File.OpenReadStream();
            var result = await _documentService.UploadAsync(User.GetUserId(), request.ProductId, request.File.FileName, stream, request.File.Length);
            return result is null ? Problem(title: "Product not found.", statusCode: StatusCodes.Status404NotFound) : Ok(result);
        }
        catch (ArgumentException ex)
        {
            return Problem(title: ex.Message, statusCode: StatusCodes.Status400BadRequest);
        }
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var documents = await _documentService.GetByUserAsync(User.GetUserId());
        return Ok(documents);
    }

    [HttpGet("product/{productId:guid}")]
    public async Task<IActionResult> GetByProduct(Guid productId)
    {
        var documents = await _documentService.GetByProductAsync(productId, User.GetUserId());
        return Ok(documents);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var (document, filePath) = await _documentService.GetByIdAsync(id, User.GetUserId());
        if (document is null || filePath is null || !System.IO.File.Exists(filePath))
            return NotFound();

        var contentType = ContentTypeFor(filePath);
        return PhysicalFile(filePath, contentType, document.FileName);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var deleted = await _documentService.DeleteAsync(id, User.GetUserId());
        return deleted ? NoContent() : NotFound();
    }

    private static string ContentTypeFor(string path) =>
        Path.GetExtension(path).ToLowerInvariant() switch
        {
            ".jpg" or ".jpeg" => "image/jpeg",
            ".png" => "image/png",
            ".pdf" => "application/pdf",
            ".txt" => "text/plain",
            _ => "application/octet-stream"
        };

}
