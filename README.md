# My-Portfolio-Rilan

This portfolio now loads all content from Firebase, making every section fully editable via a form-driven admin dashboard. The public site remains a static build served from the `public` directory, but the data that powers it comes from Firestore and Storage.

## What Changed

- `public/assets/js/data.js` connects to Firestore, memoises the loaded document, and exposes helpers for fetching/merging portfolio updates.
- `public/assets/js/script.js` is now an ES module that renders the site from Firestore data, keeps it in sync in real time, and records basic analytics events.
- `public/admin.html` + `public/assets/js/admin.js` provide an authenticated dashboard with sidebar navigation, per-section forms, admin-user management, and Storage uploads.
- `public/assets/js/firebase-config.js` holds the Firebase project configuration (placeholders by default).
- Image fields across the admin forms now upload directly to Firebase Storage, so you no longer copy/paste URLs manually.

## Prerequisites

1. A Firebase project with the following products enabled:
   - **Authentication** (Email/Password provider)
   - **Firestore** (in production mode or test mode if developing locally)
   - **Storage**
2. A hosting environment for the static site (Firebase Hosting works out of the box).

## Initial Setup

1. **Update Firebase config**

   Edit `public/assets/js/firebase-config.js` and replace the placeholder keys with the values from **Project Settings → General → Your apps** in the Firebase console.

2. **Create an admin user**

   In the Firebase console (Authentication → Users) add at least one email/password user. You can also create additional admins from the dashboard after you sign in.

3. **Deploy or serve locally**

   ```bash
   firebase serve --only hosting
   # or
   firebase deploy
   ```

   The public site will be available at the configured hosting URL, and the admin dashboard at `/admin.html`.

## Using the Admin Dashboard

1. Navigate to `https://<your-domain>/admin.html`.
2. Sign in with a Firebase Authentication user (email/password).
3. Pick a section from the sidebar to load an edit form or list view.
4. Click on any list item to edit it, or use **Add new** to create additional entries. Save to persist the changes into Firestore.
5. Create additional admin users via the **Manage Admin Users** panel if needed.
6. Upload images or other assets through the **Upload Media** panel. Successful uploads return a Firebase Storage URL (copied to the clipboard when available).

All portfolio data lives under the Firestore document `portfolio/default`. Saving from any section updates only the relevant part of the document.

## Notes

- The public UI will automatically reflect any updates saved through the admin dashboard thanks to Firestore's real-time listener.
- Populate Firestore with your initial content through the admin dashboard before launching the public site.
- Remember to configure appropriate Firebase Storage security rules (e.g. restrict uploads to authenticated admins).
