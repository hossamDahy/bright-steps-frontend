# API Contract (Front-end ⇄ ASP.NET Core)

This document is for the **back-end developer**. It lists exactly what the React front-end sends and expects.
You write C# only; the front-end is a static site that talks to your API over HTTP/JSON.
If any path or field differs from your API, tell us or edit **one file**: `src/api/config.js` (paths) / `src/api/authService.js` (login response).

## Conventions
- Base path: `/api`. JSON in/out, **camelCase** (ASP.NET Core default `System.Text.Json`).
- Auth: `Authorization: Bearer <JWT>` header. **No cookies**, so no `AllowCredentials` is needed.
- Roles (exact strings): `Admin`, `User`. Role is assigned by the server (never read it from the register request).
- Errors: standard `ProblemDetails` / `ValidationProblemDetails` (`errors: { "Email": ["..."] }`) **or** `{ "message": "..." }`.
  Field keys may be `Email` or `email`; the front-end handles both.
- Status codes the UI relies on: `400/409` validation or duplicate, `401` wrong credentials (login) or expired token (other endpoints), `403` wrong role, `5xx` generic message.

## Endpoints
| Method | Path | Auth | Request body | Success response |
|---|---|---|---|---|
| POST | `/api/auth/login` | public | `{ email, password }` | `200 { token, user }` |
| POST | `/api/auth/admin-login` | public | `{ email, password }` | `200 { token, user }` (401/403 if not an Admin) |
| POST | `/api/auth/register` | public | `{ fullName, email, password, confirmPassword }` | `200/201` (body ignored) |
| POST | `/api/auth/forgot-password` | public | `{ email }` | `200/204` (always, never reveal if the email exists) |
| POST | `/api/contact` | public | `{ name, subject, email, message }` | `200/201/204` |
| GET | `/api/dashboard/{ageGroup}` | `Admin` | – | `200 { totalLearners, newUsers, completedTracks }` (numbers) |

`ageGroup` is one of: `3-5`, `6-8`, `9-12`, `special-needs`.
S
### Login response
```json
{ "token": "<jwt>", "user": { "id": 1, "fullName": "Sara Ali", "email": "sara@mail.com", "role": "User" } }
```
Also accepted: `accessToken` instead of `token`, and **`user` may be omitted** – the front-end then reads
`sub`/`email`/`name`/`role` from the JWT (standard and Microsoft claim names). If the JWT has `exp`, expiry is checked client-side.

## C# starter snippets
```csharp
public record LoginRequest(string Email, string Password);
public record RegisterRequest(string FullName, string Email, string Password, string ConfirmPassword);
public record ForgotPasswordRequest(string Email);
public record ContactRequest(string Name, string Subject, string Email, string Message);
public record UserDto(int Id, string FullName, string Email, string Role);
public record AuthResponse(string Token, UserDto User);
public record DashboardOverview(int TotalLearners, int NewUsers, int CompletedTracks);
```
```csharp
// Admin-only endpoint (the real protection; the UI only hides pages)
[Authorize(Roles = "Admin")]
[HttpGet("dashboard/{ageGroup}")]
public ActionResult<DashboardOverview> Overview(string ageGroup) { /* ... */ }
```
```csharp
// Program.cs – needed only if the front-end is hosted on a DIFFERENT origin (not needed with the dev proxy or wwwroot hosting)
builder.Services.AddCors(o => o.AddPolicy("Frontend", p =>
    p.WithOrigins("http://localhost:5173", "https://your-frontend-domain.com").AllowAnyHeader().AllowAnyMethod()));
app.UseCors("Frontend");   // before UseAuthentication / UseAuthorization
```

## Running together (development)
1. Run the API; copy `applicationUrl` from `Properties/launchSettings.json`.
2. Create `.env.development.local` (git-ignored) in the front-end root: `BACKEND_URL=https://localhost:XXXX`
3. `npm install` then `npm run dev` → open the URL Vite prints. Requests to `/api/*` are proxied to your API (no CORS issues).

## Hosting the front-end from the .NET project (no Node needed on the server)
1. Front-end: `npm run build` (creates `dist/`).
2. Copy `dist/*` into the API project's `wwwroot/`.
3. `Program.cs`:
```csharp
app.UseDefaultFiles();
app.UseStaticFiles();
app.MapControllers();
app.MapFallbackToFile("index.html");   // React Router deep links (/login, /dashboard/3-5)
```
With this setup the front-end and API share one origin, so `VITE_API_URL=/api` works and CORS is not needed.
