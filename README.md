# SurveyHub

A MERN feedback and survey platform with role-based administration, respondent workflows, survey publishing, and response summaries.

## Structure

- `backend/`: Express API, Mongoose models, authentication, route controllers, and middleware.
- `frontend/`: Vite/React UI, Tailwind styling, auth context, layouts, and pages.

## Setup

1. Install dependencies:
   ```powershell
   npm run install:all
   ```
2. Copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI` and `JWT_SECRET`.
   - If `MONGODB_URI` is omitted, the backend starts a temporary local MongoDB instance for development.
   - To enable AI question generation, set `GEMINI_API_KEY` in `backend/.env`. Create the key in [Google AI Studio](https://aistudio.google.com/apikey). `GEMINI_MODEL` is optional and defaults to `gemini-3.8-flash`.
3. Seed a controlled admin account:
   ```powershell
   npm run seed
   ```
4. Run the application:
   ```powershell
   npm run dev
   ```

Frontend: `http://localhost:5173`

API: `http://localhost:5000/api`

Default seeded admin values:

- Email: `admin@example.com`
- Password: `Admin@123`

Change these values in `backend/.env` before seeding.

## API flow

- Authentication endpoints issue JWTs; Axios attaches the token automatically.
- Admin endpoints verify the server-side user role and survey ownership.
- `GET /api/surveys/activity` returns the authenticated admin's daily response totals for the latest seven UTC calendar days.
- `POST /api/ai/generate-questions` generates a structured, unsaved question draft for authenticated admins. It accepts a topic, 3–15 questions, a question type (`short-text`, `single-choice`, or `mixed`), and optional instructions.
- Respondent submissions are validated against the survey and protected by both application checks and a compound MongoDB unique index.
- The results endpoint returns only aggregate choice-question data and never exposes respondent answers.

## AI question generation

The AI question generator uses Gemini from the backend. The API key is never sent to the frontend. After generation, admins can review the preview and add it to the editor; generated questions are not saved or published until the admin uses the existing survey actions.

Add these settings to `backend/.env`:

```dotenv
GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-3.8-flash
```

Then restart the backend with `npm run dev`. The generator is available from the survey editor's **Generate with AI** button. Without a key, manual survey creation continues to work and the generator displays a configuration message.

The backend uses the official `@google/genai` SDK and requires Node.js 22 or newer. To check Gemini connectivity independently of survey generation, run:

```powershell
npm run test:gemini --prefix backend
```

This sends one short prompt using the configured model and prints only the response or sanitized error details; it never prints the API key.
