# SpotNow backend

## Run locally

1. Copy `.env.example` to `.env` and set `MONGODB_URI`.
2. Set `CORS_ORIGIN` to any additional frontend origins (for example,
   `http://localhost:5173`). The production frontend origin,
   local Vite origins, and this project's Vercel preview deployments are allowed
   by default.
3. Run `npm install`, then `npm start`.

The backend listens on port 5000 by default. Seed listings are added automatically
when the server starts. To seed them separately, run `npm run seed`.

## Deploy to Vercel

1. Import the repository into Vercel and set **Root Directory** to `backend`.
2. Use the **Other** framework preset. No custom build or output directory is
   required; Vercel deploys `api/index.js` as a serverless function.
3. Add these environment variables in the Vercel project settings:
   - `MONGODB_URI`: the MongoDB Atlas connection string.
   - `CORS_ORIGIN`: optional additional frontend origin(s), including `https://`.
     Multiple origins can be separated with commas; the production frontend
     origin and this project's Vercel preview deployments are allowed by default.
   - Optional email delivery: `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`,
     `EMAIL_USER`, `EMAIL_PASS`, and `EMAIL_FROM`.
4. Ensure the MongoDB Atlas cluster is running and its network access rules allow
   connections from the deployed backend. Vercel serverless functions may use
   changing outbound IPs; prefer a static-egress option when available rather
   than leaving unrestricted network access enabled.
5. Deploy. The health endpoint is `/api/health`; listing and booking endpoints
   remain under `/api/listings` and `/api/bookings`. The catch-all function
   preserves these API paths; the backend root returns a small status response.

The serverless handler reuses MongoDB connections while an instance is warm and
ensures the default listings exist when an instance initializes.
