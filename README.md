
# CivicPulse – Smart City Infrastructure Management Platform

CivicPulse is a Smart City Infrastructure Management Platform that allows citizens to report infrastructure problems and helps government departments and maintenance teams manage, track, and resolve reported issues.

## Live Links

- Frontend: [civicpulse-client](https://civicpulse-client-five.vercel.app/)
- Backend: [civicpulse-server](https://civicpulse-server-rosy.vercel.app/)

## Technology Stack

- Next.js
- React
- JavaScript
- Tailwind CSS
- Better Auth
- Recharts
- Lucide React

## Features

### Authentication
- User registration and login
- Role-based authentication and authorization
- Separate dashboards for different user roles

### Citizen
- Submit infrastructure complaints
- Upload issue images
- Provide issue location and address
- Track reported issues
- View issue status and progress

### Administrator
- Manage departments and teams
- Manage staff accounts
- View reported issues
- Assign issues to departments and maintenance teams

### Department Manager
- View department-assigned issues
- Monitor issue progress
- Manage department-related work

### Maintenance Staff
- View assigned tasks
- View issue descriptions, images, and locations
- Open issue locations in Google Maps
- Start assigned work
- Resolve issues with resolution notes
- View activity history

## Demo Credentials

| Role | Email | Password |
|---|---|---|
| Maintenance Staff | demo.road.repair.team.1@example.com | CivicPulseDemo@2026 |
| Maintenance Staff | demo.traffic.infrastructure.team.1@example.com | CivicPulseDemo@2026 |
| Maintenance Staff | demo.water.supply.team.1@example.com | CivicPulseDemo@2026 |
| Maintenance Manager | demo.manager.roads.and.transportation@example.com | CivicPulseDemo@2026 |
| ADMIN | sumaiyaali6722@gmail.com | sumaiya@$9Z |

## Installation

### 1. Clone the repository



### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

For production, use your deployed backend API URL.

### 4. Start the development server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Project Structure

```text
civicpulse-client/
├── app/
│   ├── admin/
│   ├── citizen/
│   ├── department/
│   ├── maintenance/
│   └── components/
├── lib/
├── public/
├── package.json
└── README.md
```

## Backend Repository

[civicpulse-backend](https://github.com/sumaiya6722/civicpulse-server)

## Developer

CivicPulse – Smart City Infrastructure Management Platform.
