-- Enable the pgvector extension for vector operations
CREATE EXTENSION IF NOT EXISTS vector;

-- Drop the existing table if it exists (for clean setup)
DROP TABLE IF EXISTS screenshots;

-- Create the screenshots table with proper schema
CREATE TABLE screenshots (
    id BIGSERIAL PRIMARY KEY,
    filename TEXT NOT NULL,
    embedding vector(512), -- CLIP-ViT-B-32 produces 512-dimensional vectors
    storage_url TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create an index on the embedding column for efficient similarity search
CREATE INDEX screenshots_embedding_idx ON screenshots USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

-- Create the RPC function for similarity search
CREATE OR REPLACE FUNCTION match_screenshots(
    query_embedding vector(512),
    match_threshold float DEFAULT 0.7,
    match_count int DEFAULT 10
)
RETURNS TABLE (
    id bigint,
    filename text,
    storage_url text,
    created_at timestamp with time zone,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    SELECT 
        s.id,
        s.filename,
        s.storage_url,
        s.created_at,
        1 - (s.embedding <=> query_embedding) as similarity
    FROM screenshots s
    WHERE 1 - (s.embedding <=> query_embedding) > match_threshold
    ORDER BY s.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

-- Create storage bucket for screenshots (run this in Supabase dashboard)
-- INSERT INTO storage.buckets (id, name, public) VALUES ('screenshots', 'screenshots', true);

-- Set up storage policies (run these in Supabase dashboard)
-- CREATE POLICY "Public Access" ON storage.objects FOR SELECT USING (bucket_id = 'screenshots');
-- CREATE POLICY "Authenticated users can upload" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'screenshots' AND auth.role() = 'authenticated');

-- Test the function with a dummy embedding
-- SELECT * FROM match_screenshots('[0.1, 0.2, 0.3, ...]'::vector(512), 0.5, 5);
