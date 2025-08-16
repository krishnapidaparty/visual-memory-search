#!/bin/bash

echo "🚀 Setting up Visual Memory Search on Replit..."

# Install Node.js dependencies
echo "📦 Installing Node.js dependencies..."
npm install

# Install Python dependencies
echo "🐍 Installing Python dependencies..."
pip install -r requirements.txt

# Create .env.local if it doesn't exist
if [ ! -f .env.local ]; then
    echo "📝 Creating .env.local template..."
    cat > .env.local << EOF
# Supabase Configuration
# Replace these with your actual Supabase credentials
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
SUPABASE_SERVICE_KEY=your_service_key_here

# Optional: Set port for Replit
PORT=3000
EOF
    echo "⚠️  Please update .env.local with your Supabase credentials!"
fi

# Create model cache directory
mkdir -p _model_cache

echo "✅ Setup complete! Don't forget to:"
echo "1. Update .env.local with your Supabase credentials"
echo "2. Run 'npm run dev' to start the development server"
echo "3. Set up your Supabase database using _backend/supabase_functions.sql"
