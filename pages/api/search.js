import { spawn } from 'child_process';
import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // --- THE FIX IS HERE ---
    // Initialize the client inside the handler to guarantee env vars are loaded.
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_KEY
    );
    // --- END OF FIX ---

    const { query } = req.body;

    if (!query || typeof query !== 'string') {
      return res.status(400).json({ error: 'Query is required and must be a string' });
    }

    // Generate CLIP embedding for the query using Python
    const embedding = await generateClipEmbedding(query);

    if (!embedding) {
      return res.status(500).json({ error: 'Failed to generate embedding' });
    }

    // Call Supabase RPC function to find similar screenshots
    const { data, error } = await supabase.rpc('match_screenshots', {
      query_embedding: embedding,
      // --- THE FIX IS HERE ---
      match_threshold: 0.01, // Lower the confidence requirement
      // --- END OF FIX ---
      match_count: 10 // Number of results to return
    });

    if (error) {
      console.error('Supabase RPC error:', error);
      return res.status(500).json({ 
        error: 'Failed to search screenshots',
        details: error.message
      });
    }

    // Return the search results
    res.status(200).json({
      success: true,
      query: query,
      results: data || [],
      count: data ? data.length : 0
    });

  } catch (error) {
    console.error('Search API error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      details: error.message
    });
  }
}

async function generateClipEmbedding(query) {
  return new Promise((resolve, reject) => {
    // Create a temporary Python script to generate embedding
    const pythonScript = `
import sys
import json
import os
from pathlib import Path
from sentence_transformers import SentenceTransformer

# Load environment variables from .env.local if it exists
try:
    from dotenv import load_dotenv
    load_dotenv('.env.local')
except ImportError:
    # If python-dotenv is not available, try to load manually
    env_file = Path('.env.local')
    if env_file.exists():
        with open(env_file, 'r') as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith('#') and '=' in line:
                    key, value = line.split('=', 1)
                    os.environ[key] = value

try:
    # Load the CLIP model
    model = SentenceTransformer('clip-ViT-B-32')
    
    # Generate embedding for the text query
    embedding = model.encode('${query.replace(/'/g, "\\'")}')
    
    # Convert to list and output as JSON
    result = {
        'success': True,
        'embedding': embedding.tolist()
    }
    print(json.dumps(result))
    
except Exception as e:
    result = {
        'success': False,
        'error': str(e)
    }
    print(json.dumps(result))
    sys.exit(1)
`;

    // Write temporary script to file
    const fs = require('fs');
    const path = require('path');
    const tempScriptPath = path.join(process.cwd(), 'temp_embedding_script.py');
    
    fs.writeFileSync(tempScriptPath, pythonScript);

    // Execute the Python script
    const pythonProcess = spawn('python', [tempScriptPath], {
      env: {
        ...process.env,
        PYTHONPATH: process.cwd(),
        SUPABASE_URL: process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL,
        SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_SERVICE_KEY,
      }
    });

    let stdout = '';
    let stderr = '';

    pythonProcess.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    pythonProcess.on('close', (code) => {
      // Clean up temporary script
      try {
        fs.unlinkSync(tempScriptPath);
      } catch (error) {
        console.error('Error cleaning up temp script:', error);
      }

      if (code !== 0) {
        reject(new Error(`Python script failed: ${stderr}`));
        return;
      }

      try {
        const result = JSON.parse(stdout.trim());
        if (result.success) {
          resolve(result.embedding);
        } else {
          reject(new Error(result.error));
        }
      } catch (parseError) {
        reject(new Error(`Failed to parse Python output: ${parseError.message}`));
      }
    });

    pythonProcess.on('error', (error) => {
      // Clean up temporary script
      try {
        fs.unlinkSync(tempScriptPath);
      } catch (cleanupError) {
        console.error('Error cleaning up temp script:', cleanupError);
      }
      reject(error);
    });
  });
}
