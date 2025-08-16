import formidable from 'formidable';
import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';

// Disable Next.js body parsing for file uploads
export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Parse the incoming form data
    const form = formidable({
      uploadDir: '/tmp', // Temporary directory for uploads
      keepExtensions: true,
      maxFileSize: 10 * 1024 * 1024, // 10MB limit
    });

    const [fields, files] = await new Promise((resolve, reject) => {
      form.parse(req, (err, fields, files) => {
        if (err) reject(err);
        else resolve([fields, files]);
      });
    });

    // Check if file was uploaded
    if (!files.file || !files.file[0]) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const uploadedFile = files.file[0];
    const tempFilePath = uploadedFile.filepath;
    const originalFilename = uploadedFile.originalFilename;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(uploadedFile.mimetype)) {
      // Clean up temp file
      fs.unlinkSync(tempFilePath);
      return res.status(400).json({ error: 'Invalid file type. Only images are allowed.' });
    }

    // Call the Python script as a child process
    const pythonScript = path.join(process.cwd(), '_backend', 'process_image.py');
    
    const pythonProcess = spawn('python', [
      pythonScript,
      tempFilePath,
      originalFilename
    ], {
      env: {
        ...process.env,
        PYTHONPATH: process.cwd(),
        SUPABASE_URL: process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL,
        SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_SERVICE_KEY,
      }
    });

    // Collect output from Python script
    let stdout = '';
    let stderr = '';

    pythonProcess.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    // Wait for the Python script to complete
    const exitCode = await new Promise((resolve) => {
      pythonProcess.on('close', (code) => {
        resolve(code);
      });
    });

    // Clean up the temporary file
    try {
      fs.unlinkSync(tempFilePath);
    } catch (error) {
      console.error('Error cleaning up temp file:', error);
    }

    // Check if Python script executed successfully
    if (exitCode !== 0) {
      console.error('Python script error:', stderr);
      return res.status(500).json({ 
        error: 'Failed to process image',
        details: stderr
      });
    }

    // Return success response
    res.status(200).json({ 
      success: true,
      message: 'Image uploaded and processed successfully',
      filename: originalFilename,
      output: stdout.trim()
    });

  } catch (error) {
    console.error('Upload API error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      details: error.message
    });
  }
}
