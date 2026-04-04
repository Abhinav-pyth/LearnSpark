# Vercel Deployment Guide

To deploy this project to Vercel, follow these steps:

## Prerequisites
-   A Vercel account ([sign up here](https://vercel.com/signup))
-   [Vercel CLI](https://vercel.com/download) installed globally (`npm i -g vercel`)

## Deployment Strategy

### Option 1: Vercel CLI (Quickest)

1.  Open your terminal and navigate to the project root.
2.  Run the command:
    ```bash
    vercel
    ```
3.  Follow the prompts:
    -   **Set up and deploy?**: `y`
    -   **Which scope?**: Choose your personal account.
    -   **Link to existing project?**: `n` (unless you have already created one)
    -   **What's your project's name?**: `edutech-kids` (or your preferred name)
    -   **In which directory is your code located?**: `./`
    -   **Want to modify these settings?**: `y` (You need to set the environment variables).
4.  Adding Environment Variables:
    -   When prompted to modify settings, you can add environment variables individually.
    -   Alternatively, you can go to the Vercel dashboard after the first deployment and add them in **Settings > Environment Variables**.
5.  Add the following variables:
    -   `VITE_SUPABASE_URL`: `https://idqoabymdkaxxsgnmqee.supabase.co`
    -   `VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY`: `sb_publishable_SocbwDmxtPkfo5-Ch8-NsQ_6PhHWCcw`
6.  Once added, run `vercel --prod` to deploy to production.

### Option 2: GitHub Integration (Recommended for CI/CD)

1.  Push your code to a GitHub repository.
2.  Go to [Vercel Dashboard](https://vercel.com/new).
3.  Click **Import** next to your project.
4.  In the **Configure Project** screen:
    -   Ensure **Framework Preset** is set to **Vite**.
    -   Expand the **Environment Variables** section.
    -   Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY`.
5.  Click **Deploy**.

## Routing Information
The project includes a `vercel.json` file to handle SPA routing, which redirects all traffic to `index.html`. This allows standard React routes to work correctly on Vercel.
