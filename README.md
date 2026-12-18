# Tektürk Sağlık – Health Management System (Frontend)

React single-page application for the Tektürk health management system. Patients, doctors and admins each see their own screens.

Backend API: [Saglik_backend](https://github.com/ekintekturk/Saglik_backend)

## Features

- **Role-based routing** for `Patient`, `Doctor` and `Admin`
- **Admin:** dashboard statistics, department and doctor management
- **Doctor:** patient list and details, recording examinations (diagnosis and prescription) and vaccinations
- **Patient:** personal panel with appointments, diagnoses, prescriptions and vaccinations, appointment booking, and a downloadable **PDF medical report**
- Central Axios setup that adds the JWT token to every request and sends the user back to the login page when the session expires
- Toast notifications and a responsive Bootstrap layout

## Tech stack

React 19, Vite, React Router, Axios, Bootstrap, jsPDF + jspdf-autotable, react-hot-toast

## Running locally

**Requirements:** Node.js, and the backend API running locally

```bash
npm install
npm run dev
```

## Deployment

The app ran in a Docker container behind Caddy on a VPS, deployed by a GitHub Actions workflow over SSH. The live demo has been taken offline, so the workflow now runs only when triggered manually.
