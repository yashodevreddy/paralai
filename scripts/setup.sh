#!/bin/bash
# ParaLAI setup script — run after cloning

echo "Setting up ParaLAI..."

# Create data directory with empty JSON files
mkdir -p data
[ ! -f data/documents.json ] && echo "[]" > data/documents.json
[ ! -f data/templates.json ] && echo "[]" > data/templates.json
[ ! -f data/conversations.json ] && echo "[]" > data/conversations.json

# Create uploads directory
mkdir -p uploads
touch uploads/.gitkeep

# Create .env.local from example if it doesn't exist
if [ ! -f .env.local ]; then
  cp .env.example .env.local
  echo "Created .env.local — add your ANTHROPIC_API_KEY before starting the app."
else
  echo ".env.local already exists."
fi

# Install dependencies
npm install

echo "Setup complete! Run 'npm run dev' to start the app."
