# TenaExpress – Healthcare Services Platform

TenaExpress is a web-based platform connecting people who need care with trusted technicians and hospitals.

## Key Features
- **Care Requests:** Request healthcare and professional support services.
- **Technician Registration:** Register and join the professional network.
- **Hospital Registration:** Register healthcare facilities and submit institutional information.
- **Authentication:** Secure registration, login, and role-based access.
- **Approval Workflow:** Admin approval and rejection of technician and hospital registrations.
- **Public Directory:** Search and discover approved technicians and hospitals.
- **Admin Dashboard:** Manage users, technicians, hospitals, and care requests.

## 🛠️ Tech Stack
- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS v4
- Node.js API Routes & Server Actions
- PostgreSQL (`pg`)
- Node.js Crypto (`scrypt`, SHA-256)

## 🏗️ Architecture
Modular, layered architecture with centralized repositories, server-side business logic, and PostgreSQL data access.

## ⚙️ Getting Started

```bash
git clone <your-repository-url>
cd tenaexpress
npm install
```

Configure `.env.local`:

```env
DATABASE_URL=postgresql://username:password@localhost:5432/tenaexpress
NODE_ENV=development
```

Set up the PostgreSQL database, then run:

```bash
npm run dev
```

Open http://localhost:3000.

---

**TenaExpress – Connecting people who need care with trusted technicians and hospitals.**
