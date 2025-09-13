#!/bin/sh
set -e

echo "🚀 Starting DBS Sleek Application..."

# Wait for database to be ready
echo "⏳ Waiting for database..."
until npx prisma db push --skip-generate; do
  echo "Database is unavailable - sleeping"
  sleep 2
done

echo "✅ Database is ready!"

# Run migrations
echo "📦 Running database migrations..."
npx prisma migrate deploy || npx prisma db push

# Start both frontend and backend in parallel
echo "🎯 Starting services..."

# Start API server
npm run api &
API_PID=$!

# Start frontend dev server
npm run frontend &
FRONTEND_PID=$!

# Wait for either process to exit
wait $API_PID $FRONTEND_PID