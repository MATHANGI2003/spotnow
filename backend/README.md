# SpotNow backend

## Run locally

1. Copy `.env.example` to `.env` and set `MONGODB_URI`.
2. Set `CORS_ORIGIN` to any additional frontend origins (for example,
   `http://localhost:5173`). The production frontend origin, local Vite origins,
   and this project's Vercel preview deployments are allowed by default.
3. To enable booking emails, configure the SMTP values in `.env`. For Gmail, use
   `smtp.gmail.com`, port `465`, `SMTP_SECURE=true`, and a Google App Password.
4. Run `npm install`, then `npm start`.

The backend listens on port 5000 by default. Seed listings are added automatically
when the server starts. To seed them separately, run `npm run seed`.

## Deploy to Vercel

1. Import the repository into Vercel and set **Root Directory** to `backend`.
2. Use the **Other** framework preset. No custom build or output directory is
   required; Vercel deploys the files under `api/` as serverless functions.
3. Add these environment variables in the Vercel project settings:
   - `MONGODB_URI`: the MongoDB Atlas connection string.
   - `CORS_ORIGIN`: optional additional frontend origin(s), including `https://`.
     Multiple origins can be separated with commas; the production frontend
     origin and this project's Vercel preview deployments are allowed by default.
   - To enable email delivery, add `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`,
     `SMTP_SECURE=true`, `EMAIL_USER`, `EMAIL_PASS` (a Google App Password), and
     `EMAIL_FROM`. Add these to the **backend** Vercel project's Environment
     Variables, then redeploy. Do not put SMTP credentials in the frontend
     project's variables or share them in source control.
4. Ensure the MongoDB Atlas cluster is running and its network access rules allow
   connections from the deployed backend. Vercel serverless functions may use
   changing outbound IPs; prefer a static-egress option when available rather
   than leaving unrestricted network access enabled.
5. Deploy. The health endpoint is `/api/health`; listing and booking endpoints
   remain under `/api/listings` and `/api/bookings`. The backend root returns a
   small status response. Check `emailLive` in `/api/health` to verify that SMTP
   configuration is present.

The serverless handler reuses MongoDB connections while an instance is warm and
ensures the default listings exist when an instance initializes.
