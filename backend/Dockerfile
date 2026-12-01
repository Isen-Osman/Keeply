FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY backend/Keeply.slnx ./
COPY backend/Keeply.API/Keeply.API.csproj Keeply.API/
COPY backend/Keeply.Application/Keeply.Application.csproj Keeply.Application/
COPY backend/Keeply.Domain/Keeply.Domain.csproj Keeply.Domain/
COPY backend/Keeply.Infrastructure/Keeply.Infrastructure.csproj Keeply.Infrastructure/
COPY backend/Keeply.UnitTests/Keeply.UnitTests.csproj Keeply.UnitTests/
COPY backend/Keeply.IntegrationTests/Keeply.IntegrationTests.csproj Keeply.IntegrationTests/

RUN dotnet restore Keeply.slnx

COPY backend/ ./
RUN dotnet publish Keeply.API/Keeply.API.csproj -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
COPY --from=build /app/publish .
EXPOSE 5145
ENTRYPOINT ["dotnet", "Keeply.API.dll"]
