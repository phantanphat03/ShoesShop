# ShoesShop

Full-stack shoe e-commerce — ASP.NET Core 10 API + React 18 frontend.

## Stack

| Layer | Tech |
|---|---|
| Backend | ASP.NET Core (.NET 10), EF Core, SQL Server |
| Frontend | React 18, Vite 6, Tailwind CSS v4, shadcn/ui |
| Auth | JWT (HttpOnly refresh cookie), Google OAuth |
| Payments | PayOS (QR), VNPay |
| Infra | Docker Compose — SQL Server + API + Nginx |

## Quick Start (Docker)

```bash
# 1. Create .env
echo "SA_PASSWORD=YourStrong@Password123" > .env

# 2. Run
docker-compose up --build
```

- Frontend → http://localhost:5173  
- API / Swagger → http://localhost:5000/swagger

## Local Development

```bash
# Backend
cd ShoesShop.Api
dotnet ef database update
dotnet run

# Frontend
cd ShoesShop.Client
npm install
VITE_API_BASE_URL=http://localhost:5000/api/v1 npm run dev
```

## Features

**Customer** — product browsing with filters, cart, checkout (COD / PayOS / VNPay), order history, profile, email verification, Google login.

**Admin** (`/admin`) — dashboard, products, inventory, orders (bulk status update, CSV export), users, brands, ratings, store settings.

## Key Configuration (`appsettings.json`)

```
ConnectionStrings__DefaultConnection
JwtSettings__SecretKey
EmailSettings__MailUsername / MailPassword / ClientUrl
VNPay__TmnCode / HashSecret / ReturnUrl
PayOS__ClientId / ApiKey / ChecksumKey
GoogleOAuth__ClientId / ClientSecret / CallbackUrl
```

In Docker these are passed as environment variables in `docker-compose.yml`.

## Notes

- **VNPay** — register `http://localhost:5000/api/v1/auth/google/callback` in the merchant portal. Dates use UTC+7 explicitly to avoid timezone issues in containers.
- **PayOS** — uses frontend polling; set the webhook URL in the PayOS dashboard for production.
- **Google OAuth** — add `http://localhost:5000/api/v1/auth/google/callback` to Authorized Redirect URIs in Google Cloud Console.
- **Default admin** — seeded on first run, see `Data/DataSeeder.cs`.
