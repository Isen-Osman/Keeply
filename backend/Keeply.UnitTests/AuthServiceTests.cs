using Keeply.Application.DTOs.Auth;
using Keeply.Application.Services;
using Keeply.Domain.Entities;
using Keeply.UnitTests.Fakes;

namespace Keeply.UnitTests;

public class AuthServiceTests
{
    [Fact]
    public async Task RegisterAsync_ReturnsTokens_WhenNewEmail()
    {
        var service = CreateService();

        var result = await service.RegisterAsync(new RegisterRequest("a@b.com", "password"));

        Assert.NotNull(result);
        Assert.StartsWith("token-", result!.Token);
        Assert.False(string.IsNullOrWhiteSpace(result.RefreshToken));
    }

    [Fact]
    public async Task RegisterAsync_ReturnsNull_WhenEmailExists()
    {
        var repo = new FakeUserRepository([new User { Email = "a@b.com" }]);
        var service = CreateService(repo);

        var result = await service.RegisterAsync(new RegisterRequest("a@b.com", "password"));

        Assert.Null(result);
    }

    [Fact]
    public async Task LoginAsync_ReturnsNull_ForWrongPassword()
    {
        var repo = new FakeUserRepository([new User { Id = Guid.NewGuid(), Email = "a@b.com", PasswordHash = "HASH:correct" }]);
        var service = CreateService(repo);

        var result = await service.LoginAsync(new LoginRequest("a@b.com", "wrong"));

        Assert.Null(result);
    }

    [Fact]
    public async Task LoginAsync_ReturnsNull_ForUnknownEmail()
    {
        var service = CreateService();

        var result = await service.LoginAsync(new LoginRequest("missing@b.com", "pass"));

        Assert.Null(result);
    }

    [Fact]
    public async Task RefreshAsync_ReturnsNull_ForExpiredToken()
    {
        var repo = new FakeUserRepository([new User { Id = Guid.NewGuid(), Email = "a@b.com", RefreshToken = "rt", RefreshTokenExpiryTime = DateTime.UtcNow.AddMinutes(-1) }]);
        var service = CreateService(repo);

        var result = await service.RefreshAsync(new RefreshRequest("rt"));

        Assert.Null(result);
    }

    [Fact]
    public async Task RefreshAsync_ReturnsNull_ForInvalidToken()
    {
        var service = CreateService();

        var result = await service.RefreshAsync(new RefreshRequest("missing"));

        Assert.Null(result);
    }

    [Fact]
    public async Task LogoutAsync_ClearsRefreshToken()
    {
        var user = new User { Id = Guid.NewGuid(), Email = "a@b.com", RefreshToken = "rt", RefreshTokenExpiryTime = DateTime.UtcNow.AddDays(1) };
        var repo = new FakeUserRepository([user]);
        var service = CreateService(repo);

        var ok = await service.LogoutAsync("rt");

        Assert.True(ok);
        Assert.Null(user.RefreshToken);
        Assert.Null(user.RefreshTokenExpiryTime);
    }

    [Fact]
    public async Task GetProfileAsync_ReturnsEmail_ForExistingUser()
    {
        var id = Guid.NewGuid();
        var repo = new FakeUserRepository([new User { Id = id, Email = "a@b.com" }]);
        var service = CreateService(repo);

        var profile = await service.GetProfileAsync(id);

        Assert.NotNull(profile);
        Assert.Equal("a@b.com", profile!.Email);
    }

    [Fact]
    public async Task GetProfileAsync_ReturnsNull_ForUnknownUser()
    {
        var service = CreateService();

        Assert.Null(await service.GetProfileAsync(Guid.NewGuid()));
    }

    [Fact]
    public async Task ChangePasswordAsync_UpdatesHash_WhenCurrentPasswordCorrect()
    {
        var user = new User { Id = Guid.NewGuid(), Email = "a@b.com", PasswordHash = "HASH:current" };
        var repo = new FakeUserRepository([user]);
        var service = CreateService(repo);

        var result = await service.ChangePasswordAsync(user.Id, new ChangePasswordRequest("current", "newpass"));

        Assert.Equal(ChangePasswordResult.Success, result);
        Assert.Equal("HASH:newpass", user.PasswordHash);
    }

    [Fact]
    public async Task ChangePasswordAsync_ReturnsIncorrectPassword_WhenCurrentWrong()
    {
        var user = new User { Id = Guid.NewGuid(), Email = "a@b.com", PasswordHash = "HASH:current" };
        var repo = new FakeUserRepository([user]);
        var service = CreateService(repo);

        var result = await service.ChangePasswordAsync(user.Id, new ChangePasswordRequest("wrong", "newpass"));

        Assert.Equal(ChangePasswordResult.IncorrectPassword, result);
        Assert.Equal("HASH:current", user.PasswordHash);
    }

    [Fact]
    public async Task ChangePasswordAsync_ReturnsNotFound_ForUnknownUser()
    {
        var service = CreateService();

        var result = await service.ChangePasswordAsync(Guid.NewGuid(), new ChangePasswordRequest("current", "newpass"));

        Assert.Equal(ChangePasswordResult.NotFound, result);
    }

    private static AuthService CreateService(FakeUserRepository? repo = null) =>
        new(repo ?? new FakeUserRepository(), new FakePasswordHasher(), new FakeJwtTokenGenerator());
}
