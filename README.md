# AuthGuard Pro

A secure, biometric-enabled attendance management system built with React, Supabase, and WebAuthn.

## 🚀 Features

- **Secure Authentication**: Email/password login with Supabase Auth.
- **Biometric Attendance**: Mark attendance using fingerprint authentication (WebAuthn).
- **Organization Management**: Create organizations and manage members.
- **Role-Based Access**: Admin and User roles with specific permissions.
- **Real-time Dashboard**: View attendance records and member status.
- **Demo Mode**: Admin-side fingerprint enrollment for demonstration purposes.

## 🛠️ Tech Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS, shadcn/ui
- **Backend**: Supabase (Database, Auth, Edge Functions)
- **Security**: Row Level Security (RLS), WebAuthn (FIDO2)

## 🏁 Getting Started

### Prerequisites

- Node.js & npm
- Supabase CLI (`npm install -D supabase`)
- A Supabase project

### Installation

1.  **Clone the repository**
    ```bash
    git clone <your-repo-url>
    cd authguard-pro-main
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Environment Setup**
    Create a `.env` file based on `.env.example` and add your Supabase credentials:
    ```env
    VITE_SUPABASE_URL=your_supabase_url
    VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
    ```

4.  **Database Setup**
    Link your local project to Supabase and push migrations:
    ```bash
    npx supabase link --project-ref your-project-id
    npx supabase db push
    ```

5.  **Deploy Edge Functions**
    Deploy the WebAuthn functions:
    ```bash
    npx supabase functions deploy webauthn-register --no-verify-jwt
    npx supabase functions deploy webauthn-verify --no-verify-jwt
    ```

6.  **Run Locally**
    ```bash
    npm run dev
    ```

## 📖 Usage Guide

### 1. Registration & Setup
- Sign up to create a new organization.
- You will be assigned the **Admin** role automatically.

### 2. Adding Members
- Go to the **Members** page.
- Click **Add Member** and fill in the details.
- **Demo Mode**: Click **"Enroll Fingerprint"** immediately after adding a member to enroll *your* fingerprint for them (useful for demos).
- **Production**: Members should log in on their own devices to enroll their own fingerprints.

### 3. Marking Attendance
- Go to the **Attendance** page.
- Select an active session.
- Click **"Mark Attendance"** and scan your fingerprint.

## 🔒 Security Notes

- **RLS Policies**: Data access is strictly controlled via Row Level Security.
- **WebAuthn**: Fingerprint data is never stored on the server; only cryptographic public keys are saved.
- **Edge Functions**: Sensitive operations run in secure serverless environments.

## 📄 License

This project is licensed under the MIT License.
# ai-attendance-system
