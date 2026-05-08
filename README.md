# MediGuide

MediGuide is a final semester medicine information and safety platform. Phase 1 establishes the full-stack foundation for the features listed in `MediGuide_Features.pdf`: patient dashboard, authentication, medicine cabinet, OpenFDA drug data, recall alerts, AI helpers, notifications, reports, payments, blogs, maps, and admin analytics.

## Phase 1 Apps

```text
mediguide-frontend/
  src/
    app/
    components/
    features/
    hooks/
    pages/
    services/
    utils/

mediguide-backend/
  config/
  controllers/
  middleware/
  models/
  routes/
  services/
  utils/
```

## Run Locally

```bash
cd mediguide-backend
copy .env.example .env
npm install
npm run dev
```

```bash
cd mediguide-frontend
copy .env.example .env
npm install
npm run dev
```

Frontend: `http://localhost:5173`

Backend health check: `http://localhost:5000/api/health`
