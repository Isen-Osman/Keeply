using System.ComponentModel.DataAnnotations;

namespace Keeply.Application.DTOs.Auth;

public record ChangePasswordRequest(
    [Required] string CurrentPassword,
    [Required, MinLength(6)] string NewPassword);
