import { useState } from 'react';
import Head from 'next/head';

export default function Home() {
  const [uploading, setUploading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState([]);
  const [message, setMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Handle file upload
  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setMessage('Please select a valid image file (JPEG, PNG, GIF, WebP)');
      return;
    }

    setUploading(true);
    setMessage('Uploading and processing image...');

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setMessage('Image uploaded and processed successfully!');
        setResults([]); // Clear previous results
      } else {
        setMessage(`Upload failed: ${data.error}`);
      }
    } catch (error) {
      setMessage(`Upload error: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  // Handle search
  const handleSearch = async (event) => {
    event.preventDefault();
    if (!searchQuery.trim()) {
      setMessage('Please enter a search query');
      return;
    }

    setSearching(true);
    setMessage('Searching for similar images...');

    try {
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query: searchQuery }),
      });

      const data = await response.json();

      if (response.ok) {
        // --- THE FIX IS HERE ---
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const fullUrlResults = data.results.map(item => ({
            ...item,
            // Construct the CORRECT public URL including the bucket name 'screenshots'
            full_path: `${supabaseUrl}/storage/v1/object/public/screenshots/${item.storage_path}`
        }));
        // --- END OF FIX ---
        
        setResults(fullUrlResults || []);
        setMessage(`Found ${data.count} similar images`);
      } else {
        setMessage(`Search failed: ${data.error}`);
        setResults([]);
      }
    } catch (error) {
      setMessage(`Search error: ${error.message}`);
      setResults([]);
    } finally {
      setSearching(false);
    }
  };

  // Construct full image URL
  const getImageUrl = (storageUrl) => {
    if (!storageUrl) return '';
    if (storageUrl.startsWith('http')) return storageUrl;
    
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (!supabaseUrl) return storageUrl;
    
    return `${supabaseUrl}/storage/v1/object/public/screenshots/${storageUrl}`;
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <Head>
        <title>Visual Memory Search</title>
        <meta name="description" content="Search through your screenshots using natural language" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-400 to-purple-600 bg-clip-text text-transparent mb-4">
            Visual Memory Search
          </h1>
          <p className="text-gray-400 text-lg">
            Upload screenshots and search through them using natural language
          </p>
        </div>

        {/* Upload Section */}
        <div className="bg-gray-800 rounded-lg p-6 mb-8">
          <h2 className="text-2xl font-semibold mb-4 text-blue-400">Upload a Screenshot</h2>
          <div className="flex items-center space-x-4">
            <label className="cursor-pointer bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200">
              {uploading ? 'Processing...' : 'Choose File'}
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>
            {uploading && (
              <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-400"></div>
                <span className="text-gray-300">Processing image...</span>
              </div>
            )}
          </div>
        </div>

        {/* Search Section */}
        <div className="bg-gray-800 rounded-lg p-6 mb-8">
          <h2 className="text-2xl font-semibold mb-4 text-green-400">Search Screenshots</h2>
          <form onSubmit={handleSearch} className="flex space-x-4">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Describe what you're looking for..."
              className="flex-1 bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              disabled={searching}
            />
            <button
              type="submit"
              disabled={searching || !searchQuery.trim()}
              className="bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200"
            >
              {searching ? 'Searching...' : 'Search'}
            </button>
          </form>
        </div>

        {/* Status Message */}
        {message && (
          <div className="bg-gray-800 rounded-lg p-4 mb-8">
            <p className="text-gray-300">{message}</p>
          </div>
        )}

        {/* Results Section */}
        {results.length > 0 && (
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-2xl font-semibold mb-6 text-purple-400">
              Search Results ({results.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {results.map((result) => (
                
                // --- START: Replace the entire div with this new card code ---
                <div key={result.id} className="border border-gray-700 rounded-lg p-2 bg-gray-800 flex flex-col">
                  {/* Image container */}
                  <div className="relative">
                    <img 
                      src={result.full_path} 
                      alt={result.name} 
                      className="w-full h-auto rounded-md object-cover"
                    />
                    {/* Similarity Score Overlay */}
                    <div className="absolute top-2 right-2 bg-black bg-opacity-60 text-white text-xs px-2 py-1 rounded">
                      {`${(result.similarity * 100).toFixed(0)}% match`}
                    </div>
                  </div>
                  
                  {/* Text content below the image */}
                  <div className="mt-2 flex-grow">
                    {/* Display the filename (shortened if too long) */}
                    <p className="text-sm font-bold truncate" title={result.name}>
                      {result.name}
                    </p>
                    {/* Format and display the upload date */}
                    <p className="text-xs text-gray-400">
                      {new Date(result.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                // --- END: End of the new card code ---

              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {!uploading && !searching && results.length === 0 && !message && (
          <div className="text-center py-12">
            <div className="text-gray-500 text-lg mb-4">
              👆 Upload a screenshot to get started
            </div>
            <div className="text-gray-600">
              Then search for it using natural language descriptions
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="text-center py-8 text-gray-500">
        <p>Visual Memory Search - Powered by CLIP and Supabase</p>
      </footer>
    </div>
  );
}
