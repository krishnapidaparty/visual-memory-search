# 🚀 Deploying Visual Memory Search on Replit

This guide will walk you through deploying your Visual Memory Search application on Replit.

## 📋 Prerequisites

1. **Replit Account** - Sign up at [replit.com](https://replit.com)
2. **Supabase Project** - Set up your Supabase database
3. **GitHub Repository** - Your code should be on GitHub

## 🎯 Step-by-Step Deployment

### Step 1: Create a New Repl

1. **Go to Replit**: Visit [replit.com](https://replit.com) and sign in
2. **Create Repl**: Click "Create Repl"
3. **Choose Template**: Select "Node.js" as your template
4. **Name Your Repl**: Give it a name like "visual-memory-search"
5. **Create**: Click "Create Repl"

### Step 2: Import Your Code

**Option A: Import from GitHub**
1. In your new Repl, click the "Version Control" icon (📁)
2. Click "Import from GitHub"
3. Enter: `https://github.com/krishnapidaparty/visual-memory-search`
4. Click "Import from GitHub"

**Option B: Manual Upload**
1. Download your project as ZIP from GitHub
2. Upload the ZIP file to Replit
3. Extract the files

### Step 3: Set Up Environment Variables

1. **Open Secrets**: Click the "Secrets" icon (🔒) in the left sidebar
2. **Add Variables**:
   ```
   NEXT_PUBLIC_SUPABASE_URL = your_supabase_url
   SUPABASE_SERVICE_KEY = your_service_key
   ```
3. **Save**: Click "Add Secret" for each variable

### Step 4: Install Dependencies

1. **Open Shell**: Click the "Shell" tab at the bottom
2. **Run Setup**: Execute the setup script:
   ```bash
   chmod +x setup.sh
   ./setup.sh
   ```

### Step 5: Configure Supabase

1. **Go to Supabase**: Open your Supabase project dashboard
2. **Run SQL Script**: Copy the contents of `_backend/supabase_functions.sql`
3. **Execute**: Paste and run the SQL in your Supabase SQL editor
4. **Create Storage Bucket**:
   - Go to Storage in Supabase
   - Create a new bucket named `screenshots`
   - Set it to public

### Step 6: Start the Application

1. **Run Command**: In the Shell, run:
   ```bash
   npm run dev
   ```
2. **Wait**: The application will start and show a URL
3. **Access**: Click the URL or use the "Webview" tab

## 🔧 Configuration Files

The following files are configured for Replit:

- **`.replit`** - Replit configuration
- **`replit.nix`** - Nix package configuration
- **`next.config.js`** - Next.js configuration for Replit
- **`setup.sh`** - Automated setup script

## 🚨 Important Notes

### Environment Variables
- **Never commit** your `.env.local` file
- Use Replit's **Secrets** feature for sensitive data
- The setup script creates a template `.env.local` file

### Python Dependencies
- Replit will automatically install Python packages from `requirements.txt`
- The CLIP model will be downloaded on first use (may take a few minutes)

### Storage
- Replit has limited storage, so the model cache might be cleared
- Consider using external storage for large files

## 🐛 Troubleshooting

### Common Issues

**1. Port Issues**
```bash
# If you get port errors, try:
PORT=3000 npm run dev
```

**2. Python Path Issues**
```bash
# Set Python path:
export PYTHONPATH=$PYTHONPATH:/home/runner/$REPL_SLUG
```

**3. Model Download Issues**
```bash
# Clear cache and retry:
rm -rf _model_cache
python -c "from sentence_transformers import SentenceTransformer; SentenceTransformer('clip-ViT-B-32')"
```

**4. Supabase Connection Issues**
- Verify your environment variables in Replit Secrets
- Check your Supabase project is active
- Ensure your IP is not blocked

### Performance Tips

1. **Use Replit Pro** for better performance
2. **Keep the model cache** in persistent storage
3. **Optimize image sizes** before upload
4. **Use environment variables** for configuration

## 📱 Accessing Your App

Once deployed, your app will be available at:
- **Replit URL**: `https://your-repl-name.your-username.repl.co`
- **Custom Domain**: You can set up a custom domain in Replit Pro

## 🔄 Updates

To update your deployed app:
1. Push changes to GitHub
2. In Replit, pull the latest changes
3. Restart the application

## 📞 Support

If you encounter issues:
1. Check the Replit logs
2. Verify your Supabase configuration
3. Test locally first
4. Check the troubleshooting section above

---

**Happy Deploying! 🎉**
