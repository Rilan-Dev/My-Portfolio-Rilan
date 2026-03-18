# Firebase Hosting Deployment Guide

This guide provides step-by-step instructions for deploying your portfolio project to Firebase Hosting.

## Prerequisites

Before you begin, ensure you have the following installed:

1.  **Node.js and npm:**
    *   Verify installation:
        ```bash
        node -v
        npm -v
        ```
    *   If not installed, download and install from [nodejs.org](https://nodejs.org/).

2.  **Firebase CLI:**
    *   The Firebase Command Line Interface (CLI) is required to interact with Firebase services.
    *   Install globally using npm:
        ```bash
        npm install -g firebase-tools
        ```
    *   Verify installation:
        ```bash
        firebase --version
        # or if global install has issues
        npx --yes firebase-tools --version
        ```

## Deployment Steps

Follow these steps to deploy your project to Firebase Hosting:

### Step 1: Authenticate Firebase CLI

You need to log in to your Google account with Firebase access. This step opens a browser window for authentication.

```bash
npx --yes firebase-tools login
```

*   **Example Output:**
    ```
    i  The Firebase CLI’s MCP server feature can optionally make use of Gemini in Firebase. Learn more about Gemini in Firebase and how it uses your data: https://firebase.google.com/docs/gemini-in-firebase#how-gemini-in-firebase-uses-your-data
    ? Enable Gemini in Firebase features? (Y/n) Y
    i  Firebase optionally collects CLI and Emulator Suite usage and error reporting information to help improve our products. Data is collected in accordance with Google's privacy policy (https://policies.google.com/privacy) and is not used to identify you.
    ? Allow Firebase to collect CLI and Emulator Suite usage and error reporting information? Yes

    Visit this URL on this device to log in:
    https://accounts.google.com/o/oauth2/auth?...

    Waiting for authentication...

    +  Success! Logged in as your-email@example.com
    ```

### Step 2: Select Your Firebase Project

Ensure the Firebase CLI is configured to use the correct project for your deployment. Your project ID is `my-portfolio-rilan2025`.

```bash
npx --yes firebase-tools use my-portfolio-rilan2025
```

*   **Example Output:**
    ```
    Now using project my-portfolio-rilan2025
    ```

### Step 3: Deploy to Firebase Hosting

Execute the deployment command. The `firebase.json` file in your project root defines the hosting configuration, including the `public` directory, rewrite rules, and caching headers.

```bash
npx --yes firebase-tools deploy --only hosting
```

*   **Example Output:**
    ```
    === Deploying to 'my-portfolio-rilan2025'...

    i  deploying hosting
    i  hosting[my-portfolio-rilan2025]: beginning deploy...
    i  hosting[my-portfolio-rilan2025]: found 62 files in public
    +  hosting[my-portfolio-rilan2025]: file upload complete
    i  hosting[my-portfolio-rilan2025]: finalizing version...
    +  hosting[my-portfolio-rilan2025]: version finalized
    i  hosting[my-portfolio-rilan2025]: releasing new version...
    +  hosting[my-portfolio-rilan2025]: release complete

    +  Deploy complete!

    Project Console: https://console.firebase.google.com/project/my-portfolio-rilan2025/overview
    Hosting URL: https://my-portfolio-rilan2025.web.app
    ```

## Post-Deployment Verification

After deployment, verify that your site is live and functioning correctly.

1.  **Visit Your Hosting URL:**
    *   Open the `Hosting URL` provided in the deployment output (e.g., `https://my-portfolio-rilan2025.web.app`).
    *   Confirm that your portfolio site loads as expected.
    *   Test navigation and functionality.

2.  **Verify Admin Redirect:**
    *   Navigate to the `/admin` path (e.g., `https://my-portfolio-rilan2025.web.app/admin`).
    *   Confirm that it correctly redirects and loads `admin.html`.

3.  **Check Firebase Console:**
    *   Go to the `Project Console` link provided in the deployment output.
    *   Navigate to the **Hosting** section.
    *   You should see your latest deployment listed in the "Release history."

## Rollback to a Previous Version

Firebase Hosting automatically keeps a history of your deployments, allowing you to easily roll back to a previous version if needed.

1.  Go to the **Firebase Console** for your project.
2.  Navigate to the **Hosting** section.
3.  In the "Release history" table, locate the version you wish to revert to.
4.  Click the **Rollback** button next to that version.

This will instantly revert your live site to the selected previous deployment.
