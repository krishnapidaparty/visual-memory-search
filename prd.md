# PRD: Visual Memory Search (45-Minute Buildathon MVP)

**Author:** Gemini AI
**Date:** August 16, 2025
**Status:** Scoped for 45-Minute Build

---

### 1. Objective
To build a functional web application that allows a user to upload individual screenshots and search them using natural language queries. The system must retrieve the most relevant images based on both visual elements and embedded text content. The entire build, from setup to deployment, must be achievable within 45 minutes.

### 2. Target User
A power user, developer, or designer who takes frequent screenshots and needs to quickly find a specific one (e.g., an error message, a design inspiration, a code snippet) without remembering the filename or date.

### 3. Core User Flow
1.  **Visit:** The user lands on a single-page application.
2.  **Upload:** The user clicks an "Upload" button, selects a single screenshot from their local machine. The system provides feedback that the upload is in progress and confirms completion.
3.  **Process (Backend):** The system generates a vector embedding from the image and stores it in a database, associated with the image's storage path.
4.  **Search:** The user types a natural language query (e.g., "a modal with a red error message" or "terminal showing npm install") into a search bar and clicks "Search."
5.  **Display:** The system displays the top 5 most visually similar images from the user's uploaded collection, along with a confidence score for each match.

### 4. Functional Requirements

| Feature                 | Description                                                                                                                                                                                            | Priority      |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------- |
| **Screenshot Upload**   | A user must be able to select a single `.png` or `.jpg` file via a file input. The file will be uploaded to Supabase Storage.                                                                            | **Must-Have** |
| **Image Processing**    | A backend process (Python script) must automatically generate a CLIP vector embedding for each uploaded image.                                                                                           | **Must-Have** |
| **Data Storage**        | The image's public storage path and its corresponding vector embedding must be stored as a new row in a Supabase Postgres table.                                                                         | **Must-Have** |
| **Natural Language Search** | A text input field must accept a query. The backend will convert this query into a vector and use Supabase `pgvector` to find the closest matches in the database via cosine similarity.             | **Must-Have** |
| **Results Display**     | The UI must dynamically display the top 5 matching images retrieved from the search. Each result should show the image and its similarity score.                                                         | **Must-Have** |

### 5. Out of Scope (for this 45-minute build)
-   **User Authentication:** The application will be public; all uploaded images are stored in one collection.
-   **Bulk Upload:** Users can only upload one file at a time.
-   **Deleting/Managing Uploads:** No functionality to delete or edit uploaded images.
-   **Pagination or Advanced Filtering:** Only the top 5 results will be shown.
-   **Real-time OCR Text Search:** We will rely on the CLIP model's ability to interpret text within images semantically, rather than running a separate OCR process.

---