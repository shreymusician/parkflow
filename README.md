# ParkFlow

A parking reservation and management system with live updates.

## Features

- Registration, login and vehicle profiles
- Parking requests with automatic slot allocation, reservations and a waitlist
- QR parking pass and session tracking
- Notifications over Socket.IO
- Admin dashboard, occupancy heatmap and a simulation view
- Background clean-up of reservations

**Stack:** React, Vite, Tailwind CSS, Leaflet, Recharts, Node.js, Express, Socket.IO, MongoDB, JWT

## Run it

```bash
# API
cd server
npm install
# create server/.env from .env.example
npm run seed:locations
npm run seed:slots
npm run dev

# web app, from the repository root
npm install
npm run dev
```

Deployment notes: [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)

<details>
<summary>Earlier README</summary>

# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.


</details>
