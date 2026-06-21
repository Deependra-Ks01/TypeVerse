# Firebase Setup Guide

## 1. Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **Add project** and follow the wizard
3. Enable Google Analytics (optional)

## 2. Enable Authentication

1. Navigate to **Build → Authentication**
2. Click **Get started**
3. Enable sign-in providers:
   - **Email/Password** — Enable both Email/Password and Email link if desired
   - **Google** — Enable and configure support email

## 3. Register Web App

1. Go to **Project Settings → General**
2. Under **Your apps**, click the web icon (`</>`)
3. Register app name: `TypeVerse Web`
4. Copy the Firebase config object

Add to `.env`:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abcdef
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=G-XXXXXXXXXX
```

## 4. Generate Admin SDK Credentials (Backend)

1. Go to **Project Settings → Service accounts**
2. Click **Generate new private key**
3. Download the JSON file

Add to `.env`:

```env
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

> **Important:** Keep the private key secret. Never commit it to version control.

## 5. Configure Authorized Domains

1. Go to **Authentication → Settings → Authorized domains**
2. Add your domains:
   - `localhost` (development)
   - Your production domain (e.g., `typeverse.app`)

## 6. Email Verification

Email verification is enabled by default when using `sendEmailVerification()` in the signup flow. Customize email templates under **Authentication → Templates**.

## 7. Security Best Practices

- Enable **Firebase App Check** for production
- Set up **Identity Platform** rate limiting
- Review **Authentication → Settings → User actions** for account management policies
- Use environment variables for all credentials
- Rotate service account keys periodically

## 8. Backend Token Verification Flow

```
Client (Firebase Auth) → ID Token → API Request (Bearer token)
                                        ↓
                              NestJS FirebaseAuthGuard
                                        ↓
                              firebase-admin verifyIdToken()
                                        ↓
                              Lookup user in MongoDB
                                        ↓
                              Attach user to request
```

On first login, the client calls `POST /auth/sync` to create the user record in MongoDB with profile and settings.

## 9. Making a User Admin

After seeding, promote a user to admin via MongoDB:

```javascript
db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "ADMIN" } }
)
```

Admin users can access `/admin` panel and admin API endpoints.
