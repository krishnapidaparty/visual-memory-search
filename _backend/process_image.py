#!/usr/bin/env python3
"""
Image Processing Script for Visual Memory Search
Uses sentence-transformers to generate embeddings and stores them in Supabase
"""

import os
import sys
import argparse
import time
from pathlib import Path
from typing import Optional
import logging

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

# Import required libraries
from sentence_transformers import SentenceTransformer
from supabase import create_client, Client
from PIL import Image
import numpy as np

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class ImageProcessor:
    def __init__(self):
        """Initialize the image processor with model and Supabase connection"""
        self.model = None
        self.supabase = None
        self._initialize_model()
        self._initialize_supabase()
    
    def _generate_unique_filename(self, original_filename: str) -> str:
        """Generate a unique filename by appending timestamp to prevent conflicts"""
        try:
            # Parse the original filename
            path = Path(original_filename)
            name = path.stem  # filename without extension
            extension = path.suffix  # extension with dot
            
            # Generate timestamp
            timestamp = int(time.time())
            
            # Create unique filename
            unique_filename = f"{name}_{timestamp}{extension}"
            
            logger.info(f"Generated unique filename: {unique_filename} from original: {original_filename}")
            return unique_filename
            
        except Exception as e:
            logger.error(f"Error generating unique filename: {e}")
            # Fallback: use original filename with timestamp
            timestamp = int(time.time())
            return f"{original_filename}_{timestamp}"
    
    def _initialize_model(self):
        """Load the CLIP model for image embeddings"""
        try:
            logger.info("Loading CLIP model...")
            self.model = SentenceTransformer('clip-ViT-B-32')
            logger.info("CLIP model loaded successfully")
        except Exception as e:
            logger.error(f"Failed to load CLIP model: {e}")
            raise
    
    def _initialize_supabase(self):
        """Initialize Supabase client using environment variables"""
        try:
            # Try different environment variable names
            supabase_url = os.getenv('SUPABASE_URL') or os.getenv('NEXT_PUBLIC_SUPABASE_URL')
            supabase_key = os.getenv('SUPABASE_ANON_KEY') or os.getenv('SUPABASE_SERVICE_KEY')
            
            if not supabase_url or not supabase_key:
                raise ValueError("SUPABASE_URL/NEXT_PUBLIC_SUPABASE_URL and SUPABASE_ANON_KEY/SUPABASE_SERVICE_KEY environment variables must be set")
            
            self.supabase = create_client(supabase_url, supabase_key)
            logger.info("Supabase client initialized successfully")
        except Exception as e:
            logger.error(f"Failed to initialize Supabase client: {e}")
            raise
    
    def generate_embedding(self, image_path: str) -> np.ndarray:
        """Generate vector embedding from image file"""
        try:
            logger.info(f"Generating embedding for image: {image_path}")
            
            # Load and preprocess image
            image = Image.open(image_path)
            
            # Generate embedding using CLIP model
            embedding = self.model.encode(image)
            
            logger.info(f"Embedding generated successfully. Shape: {embedding.shape}")
            return embedding
            
        except Exception as e:
            logger.error(f"Failed to generate embedding: {e}")
            raise
    
    def upload_to_storage(self, image_path: str, original_filename: str) -> tuple[str, str]:
        """Upload image to Supabase Storage bucket 'screenshots'"""
        try:
            # Generate unique filename to prevent conflicts
            unique_filename = self._generate_unique_filename(original_filename)
            
            logger.info(f"Uploading image to storage: {unique_filename} (original: {original_filename})")
            
            # Read the image file
            with open(image_path, 'rb') as f:
                file_data = f.read()
            
            # Upload to Supabase Storage
            bucket_name = 'screenshots'
            file_path = f"{unique_filename}"
            
            result = self.supabase.storage.from_(bucket_name).upload(
                path=file_path,
                file=file_data,
                file_options={"content-type": "image/png"}
            )
            
            # Get the public URL
            public_url = self.supabase.storage.from_(bucket_name).get_public_url(file_path)
            
            logger.info(f"Image uploaded successfully. URL: {public_url}")
            return public_url, unique_filename
            
        except Exception as e:
            logger.error(f"Failed to upload image to storage: {e}")
            raise
    
    def insert_to_database(self, original_filename: str, unique_filename: str, embedding: np.ndarray, storage_url: str):
        """Insert image metadata and embedding into Supabase table 'screenshots'"""
        try:
            logger.info(f"Inserting record into database: {unique_filename} (original: {original_filename})")
            
            # Convert numpy array to list for JSON serialization
            embedding_list = embedding.tolist()
            
            # Prepare data for insertion
            data = {
                'name': unique_filename,  # Store the unique filename
                'storage_path': unique_filename,
                'embedding': embedding_list
            }
            
            # Insert into the screenshots table
            result = self.supabase.table('screenshots').insert(data).execute()
            
            logger.info(f"Record inserted successfully. ID: {result.data[0]['id'] if result.data else 'Unknown'}")
            
        except Exception as e:
            logger.error(f"Failed to insert record into database: {e}")
            raise
    
    def process_image(self, temp_file_path: str, original_filename: str):
        """Main method to process an image: generate embedding, upload to storage, and save to database"""
        try:
            logger.info(f"Starting image processing for: {original_filename}")
            
            # Validate input file
            if not os.path.exists(temp_file_path):
                raise FileNotFoundError(f"Image file not found: {temp_file_path}")
            
            # Generate embedding
            embedding = self.generate_embedding(temp_file_path)
            
            # Upload to storage (returns both URL and unique filename)
            storage_url, unique_filename = self.upload_to_storage(temp_file_path, original_filename)
            
            # Insert into database
            self.insert_to_database(original_filename, unique_filename, embedding, storage_url)
            
            logger.info(f"Image processing completed successfully for: {original_filename} -> {unique_filename}")
            
        except Exception as e:
            logger.error(f"Image processing failed: {e}")
            raise

def main():
    """Main function to handle command-line arguments and process image"""
    parser = argparse.ArgumentParser(description='Process image and store in Supabase')
    parser.add_argument('temp_file_path', help='Path to the temporary image file')
    parser.add_argument('original_filename', help='Original filename of the image')
    
    args = parser.parse_args()
    
    try:
        # Initialize processor
        processor = ImageProcessor()
        
        # Process the image
        processor.process_image(args.temp_file_path, args.original_filename)
        
        logger.info("Image processing completed successfully")
        sys.exit(0)
        
    except Exception as e:
        logger.error(f"Script execution failed: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
