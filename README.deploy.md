# 🚀 Deployment Master Plan

## 1. Audit & Security Status 🛡️

### Frontend (`scan-find-app-main`)
- **Stack**: Vite + React + TS
- **Status**: ⚠️ **Hardcoded Backend IP** (`10.126.240.21`).
- **Fix**: Must switch to `import.meta.env.VITE_API_URL` for production.
- **Lint**: Ready (`npm run lint`).

### Backend (`tienda-main`)
- **Stack**: Node.js + Express + MySQL
- **Status**: ⚠️ **Leaked Secrets** in `update_key.js`.
- **Optimization**: Missing ESLint/Prettier (Will SKIP installing new deps per your request, unless confirmed).
- **Cleanup**: Many temp scripts (`diagnose_*.js`, `test_*.js`) need deletion.

---

## 2. Execution Steps (Requesting Approval)

### Step A: Cleanup (Backend)
Delete the following temporary/unsafe files:
- `update_key.js` (Contains Key)
- `auto_fix_gemini.js`
- `diagnose_gemini.js`
- `diagnose_new_key.js`
- `diag_round2.js`
- `fix_and_verify_env.js`
- `list_models.js`
- `test_*.js` (All test scripts)

### Step B: Configuration (Frontend)
Refactor `src/config/api.ts` to support Vercel Environment Variables:
```typescript
export const getApiBaseUrl = () => {
  return import.meta.env.VITE_API_URL || 'http://10.126.240.21:3000/api';
};
```

### Step C: Environment Setup
Create `.env.example` templates for both projects so you can copy-paste into Vercel/Railway.

---

## 3. Recommended Platforms

1.  **Frontend**: **Vercel** (Free Tier). Best for Next.js/Vite.
2.  **Backend**: **Railway** (Free Trial/Low Cost) or **Render** (Free Tier available but sleeps).
    *   *Note*: Your backend uses MySQL. You will need a cloud MySQL database (Railway provides one, or PlanetScale/Supabase Postgres if you migrate).
    *   **Current DB**: MySQL. Using a local MySQL? You CANNOT deploy the backend without a simplified Cloud Database.

### ⚠️ CRITICAL DB QUESTION
Your backend connects to a **local MySQL** (`localhost`).
For production, **you need a Cloud Database**.
*Option A*: Dockerize everything (Complex).
*Option B*: Use Railway (Host App + MySQL). **Recommended**.

**Proceed with Cleanup & Config updates?**
