# syntax=docker/dockerfile:1
# Quiree API for Render. Build context: the backend/ folder.

# ---- 1. Build ----
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /source

# Project files first, so that packages are only downloaded again when one of these changes.
COPY global.json ./
COPY src/ProLink.Domain/ProLink.Domain.csproj src/ProLink.Domain/
COPY src/ProLink.Application/ProLink.Application.csproj src/ProLink.Application/
COPY src/ProLink.Infrastructure/ProLink.Infrastructure.csproj src/ProLink.Infrastructure/
COPY src/ProLink.Api/ProLink.Api.csproj src/ProLink.Api/
RUN dotnet restore src/ProLink.Api/ProLink.Api.csproj

COPY src/ src/
RUN dotnet publish src/ProLink.Api/ProLink.Api.csproj -c Release -o /app --no-restore -p:UseAppHost=false

# ---- 2. Run ----
# The Debian image, not Alpine: SQL Server and the shops' time zones need its ICU and time zone data.
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app
COPY --from=build /app ./
RUN mkdir -p wwwroot/uploads

# No secrets here: Render passes them in as environment variables when the container starts.
# Watching the settings files for changes is off, it can use up the host's file watchers.
ENV ASPNETCORE_ENVIRONMENT=Production \
    DOTNET_HOSTBUILDER__RELOADCONFIGONCHANGE=false \
    HOME=/home/app

# Listens on Render's PORT (without one, on the default port of the .NET image).
# Starts as root only to hand the uploads folder, which can be a Render disk, to the user "app".
# The API itself then runs as that user, without root rights.
ENTRYPOINT ["/bin/sh", "-c", "chown app:app wwwroot/uploads && export ASPNETCORE_HTTP_PORTS=\"${PORT:-$ASPNETCORE_HTTP_PORTS}\" && exec setpriv --reuid=app --regid=app --init-groups dotnet ProLink.Api.dll"]
