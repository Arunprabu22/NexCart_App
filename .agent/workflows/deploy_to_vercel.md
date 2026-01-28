---
description: Deploy the NexCart Application to Vercel
---

# Deploy to Vercel

Follow these steps to deploy your application to Vercel.

1.  **Initialize Git (if not already)**:
    ```bash
    git init
    git add .
    git commit -m "Ready for deployment"
    ```

2.  **Install Vercel CLI (Optional but recommended)**:
    ```bash
    npm i -g vercel
    ```
    *Or you can simply link your GitHub repository to Vercel dashboard.*

3.  **Deploy Command**:
    If you have the CLI:
    ```bash
    vercel
    ```
    - Set up and deploy? [Y]
    - Which scope? [Select your account]
    - Link to existing project? [N]
    - Project Name? [nexcart-app]
    - Directory? [./]
    - Build Command? [npm run build] (Default is correct)
    - Output Directory? [build] (Default is correct)

4.  **Environment Variables**:
    IMPORTANT: You must add your Supabase URL and Key to Vercel.
    - Go to Vercel Dashboard -> Settings -> Environment Variables.
    - Add `REACT_APP_SUPABASE_URL` and `REACT_APP_SUPABASE_ANON_KEY` from your `.env` file.

5.  **Final Push**:
    If you connected via GitHub, push your code:
    ```bash
    git push origin main
    ```

6.  **Verify**:
    Visit the deployed URL provided by Vercel.
