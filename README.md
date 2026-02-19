# Photographer Portfolio - Backend

Backend API for the Photographer Portfolio application built with NestJS.

## Description

A RESTful API built with [NestJS](https://github.com/nestjs/nest) framework, providing authentication, album management, and file upload functionality.

## Prerequisites

- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **PostgreSQL** (v12 or higher)

## Installation

```bash
npm install
```

## Environment Configuration

1. Copy the `.env.example` file to `.env`:

```bash
cp .env.example .env
```

2. Update the `.env` file with your configuration:

```env
APP_MODE=DEVELOPMENT

# Database Configuration
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_USERNAME=postgres
POSTGRES_PASSWORD=your_password
POSTGRES_DB=portfolio

JWT_SECRET=your-secret-jwt-key
```

**Important**: Make sure to update the following:

- `POSTGRES_PASSWORD`: Your PostgreSQL password
- `JWT_SECRET`: A strong secret key for JWT token generation

## Database Setup

1. Make sure PostgreSQL is installed and running

2. Create the database:

```bash
# Using createdb command
createdb portfolio

# Or using psql
psql -U postgres -c "CREATE DATABASE portfolio;"
```

3. Run database migrations:

```bash
npm run typeorm:migrate
```

## Running the Application

```bash
# Development mode (with auto-reload)
npm run start:dev

# Production mode
npm run start:prod

# Standard mode
npm run start
```

The API will be available at `http://localhost:3000`

## API Endpoints

### Authentication

- `POST /auth/signup` - User registration
- `POST /auth/login` - User login
- `POST /auth/forgot-password` - Request password reset
- `POST /auth/reset-password` - Reset password

### Albums

- `GET /albums` - Get all albums (requires authentication)
- `GET /albums/:id` - Get album by ID (requires authentication)
- `POST /albums` - Create new album (requires authentication)
- `PATCH /albums/:id` - Update album (requires authentication)
- `DELETE /albums/:id` - Delete album (requires authentication)

### Users

- `PATCH /users/profile` - Update user profile (requires authentication)

## Project Structure

```
src/
├── modules/
│   ├── auth/          # Authentication module
│   ├── albums/        # Album management module
│   └── users/         # User management module
├── typeorm/           # Database configuration and migrations
├── app.module.ts      # Root application module
└── main.ts            # Application entry point
```

## File Uploads

Uploaded files are stored in the `uploads/` directory. Make sure this directory has appropriate write permissions.

## Tech Stack

- **Framework**: NestJS
- **Database**: PostgreSQL
- **ORM**: TypeORM
- **Authentication**: JWT (JSON Web Tokens)
- **Language**: TypeScript

## License

MIT
