# Admin Section Setup Guide

This guide will help you set up the admin functionality for the Rhymes application with PostgreSQL and authentication.

## Prerequisites

- PostgreSQL database server running
- Node.js and pnpm installed

## Step 1: Install Dependencies

```bash
pnpm install
```

## Step 2: Set Up Environment Variables

1. Copy the example environment file:
```bash
cp .env.example .env.local
```

2. Edit `.env.local` and update the following variables:

### Database URL
Update the `DATABASE_URL` with your PostgreSQL connection string:
```
DATABASE_URL="postgresql://user:password@localhost:5432/rhymes"
```

### Generate Admin Password Hash
Run the helper script to generate a bcrypt hash for your admin password:
```bash
node scripts/generate-hash.js your_secure_password
```

Copy the generated hash and add it to `.env.local`:
```
ADMIN_PASSWORD_HASH="$2b$10$..."
```

### Session Secret
Generate a random string (minimum 32 characters) for session encryption:
```bash
# On Linux/Mac:
openssl rand -base64 32

# Or use any random string generator
```

Add it to `.env.local`:
```
SESSION_SECRET="your-generated-random-string-here"
```

## Step 3: Set Up Database

### Initialize Prisma and Create Database Schema

```bash
# Generate Prisma Client
npx prisma generate

# Push schema to database (creates tables)
npx prisma db push
```

Alternatively, if you want to create a migration:
```bash
npx prisma migrate dev --name init
```

## Step 4: Seed Database

Import your existing rhymes data from `public/rhymes.json` into PostgreSQL:

```bash
pnpm db:seed
```

## Step 5: Start Development Server

```bash
pnpm dev
```

The application will be available at `http://localhost:3000`

## Usage

### Accessing Admin Features

1. Click "Admin Login" in the navigation bar
2. Enter your admin password
3. You'll be redirected back to where you came from
4. You'll see an "Admin" badge in the navigation
5. On any rhyme detail page, you'll see an "Edit" button

### Editing Rhymes

1. Navigate to any rhyme page
2. Click the "Edit" button (visible only when logged in as admin)
3. Modify any fields:
   - Title
   - Content (use `<br>` tags for line breaks)
   - Status
   - Language
   - Phase
   - Rating (0-10)
   - Date (YYYY-MM-DD format)
   - Tags (comma-separated)
4. Click "Save Changes"

### Logging Out

Click "Logout" in the navigation bar.

## Database Management

### View Database with Prisma Studio

```bash
pnpm db:studio
```

This opens a web interface at `http://localhost:5555` where you can view and edit data directly.

### Reset Database

If you need to reset and re-seed the database:

```bash
# Clear all data and re-seed
pnpm db:seed
```

## Troubleshooting

### Database Connection Issues

- Ensure PostgreSQL is running
- Verify DATABASE_URL is correct
- Check that the database exists
- Ensure your PostgreSQL user has proper permissions

### Authentication Issues

- Verify ADMIN_PASSWORD_HASH is correctly set
- Make sure SESSION_SECRET is at least 32 characters
- Try logging out and back in
- Clear browser cookies if needed

### Prisma Issues

If you encounter Prisma-related errors:

```bash
# Regenerate Prisma Client
npx prisma generate

# Push schema changes
npx prisma db push
```

## Security Notes

- Never commit `.env.local` to version control
- Use a strong admin password
- Keep SESSION_SECRET secure and random
- In production, ensure DATABASE_URL uses SSL
- Set `NODE_ENV=production` in production environment

