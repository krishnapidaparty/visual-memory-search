# Visual Memory Search 🔍

A powerful visual search application that uses AI to find similar images based on text queries. Built with Next.js, Python, and Supabase.

## ✨ Features

- **AI-Powered Search**: Uses CLIP (Contrastive Language-Image Pre-training) model for semantic image search
- **Real-time Processing**: Upload screenshots and search instantly
- **Vector Database**: Leverages Supabase with pgvector for efficient similarity search
- **Modern UI**: Beautiful dark-themed interface with responsive design
- **Cloud Storage**: Automatic image storage and retrieval via Supabase Storage

## 🚀 Tech Stack

- **Frontend**: Next.js 14, React, Tailwind CSS
- **Backend**: Python, sentence-transformers (CLIP)
- **Database**: Supabase (PostgreSQL + pgvector)
- **Storage**: Supabase Storage
- **AI Model**: CLIP-ViT-B-32

## 📋 Prerequisites

- Node.js 18+ 
- Python 3.8+
- Supabase account
- Git

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/krishnapidaparty/visual-memory-search.git
   cd visual-memory-search
   ```

2. **Install Node.js dependencies**
   ```bash
   npm install
   ```

3. **Set up Python environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```

4. **Configure Supabase**
   - Create a new Supabase project
   - Run the SQL script in `_backend/supabase_functions.sql` in your Supabase SQL editor
   - Create a storage bucket named `screenshots`
   - Set bucket permissions to public

5. **Environment Variables**
   Create a `.env.local` file:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   SUPABASE_SERVICE_KEY=your_service_key
   ```

## 🏃‍♂️ Running the Application

1. **Start the development server**
   ```bash
   npm run dev
   ```

2. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📖 Usage

1. **Upload Images**: Click "Upload a Screenshot" to add images to your database
2. **Search**: Enter text queries to find similar images
3. **View Results**: Browse through matching images with similarity scores

## 🏗️ Project Structure

```
visual-memory-search/
├── _backend/
│   ├── process_image.py          # Python image processing script
│   └── supabase_functions.sql    # Database schema and functions
├── pages/
│   ├── api/
│   │   ├── upload.js             # File upload API
│   │   └── search.js             # Search API
│   ├── _app.js                   # Next.js app wrapper
│   └── index.js                  # Main UI component
├── styles/
│   └── globals.css               # Global styles
├── requirements.txt              # Python dependencies
├── package.json                  # Node.js dependencies
└── README.md                     # This file
```

## 🔧 API Endpoints

### POST `/api/upload`
Upload and process images
- **Body**: Form data with image file
- **Response**: Success/error status

### POST `/api/search`
Search for similar images
- **Body**: `{ "query": "search text" }`
- **Response**: Array of matching images with similarity scores

## 🎯 How It Works

1. **Image Upload**: Images are processed through CLIP model to generate 512-dimensional embeddings
2. **Storage**: Images are stored in Supabase Storage, embeddings in PostgreSQL with pgvector
3. **Search**: Text queries are converted to embeddings and compared using cosine similarity
4. **Results**: Most similar images are returned with similarity scores

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [CLIP](https://github.com/openai/CLIP) by OpenAI for the vision-language model
- [Supabase](https://supabase.com/) for the backend infrastructure
- [Next.js](https://nextjs.org/) for the React framework
- [Tailwind CSS](https://tailwindcss.com/) for the styling

## 📞 Support

If you have any questions or need help, please open an issue on GitHub.

---

Built with ❤️ by [krishnapidaparty](https://github.com/krishnapidaparty)
