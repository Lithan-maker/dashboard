VIDEO LINK
https://drive.google.com/file/d/1sWvubJ7LYl6Pse8fMyasBH73a7OUA4Z6/view?usp=sharing

# DataBoard — Custom Dashboard Builder

A MERN stack web application for building personalized dashboards with drag-and-drop widgets and managing customer orders.

---

## Tech Stack

- **Frontend** — React 18, React Router v6, Recharts, React Grid Layout
- **Backend** — Node.js, Express.js
- **Database** — MongoDB, Mongoose

---

## Getting Started

### 1. Start MongoDB
Make sure MongoDB is running on your machine.

### 2. Run Backend
```bash
cd server
npm install
npm run dev
```
Runs on `http://localhost:5000`

### 3. Run Frontend
```bash
cd client
npm install
npm start
```
Runs on `http://localhost:3000`

---

## Features

- Drag-and-drop dashboard builder
- 7 widget types — Bar, Line, Area, Scatter, Pie charts, Table, KPI Card
- Configure each widget with data, colors, size, and filters
- Customer Orders module with full Create, Edit, Delete
- Date filter — All time / Today / Last 7, 30, 90 Days
- Responsive layout — 12 col Desktop, 8 col Tablet, 4 col Mobile
- Data persists to MongoDB

---

## Project Structure
```
DASH-B/
├── client/          # React frontend
│   └── src/
│       ├── components/
│       │   ├── Dashboard/   # Widget palette and config panel
│       │   ├── Widgets/     # Chart, Table, KPI renderers
│       │   ├── Orders/      # Order form and table
│       │   ├── Layout/      # Sidebar and topbar
│       │   └── UI/          # Reusable components
│       ├── pages/           # Dashboard, Config, Orders pages
│       ├── context/         # Global state
│       └── utils/           # API helpers
└── server/          # Express backend
    ├── models/       # Order, Dashboard schemas
    ├── controllers/  # Business logic
    └── routes/       # API routes
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/orders` | Get all orders |
| POST | `/api/orders` | Create order |
| PUT | `/api/orders/:id` | Update order |
| DELETE | `/api/orders/:id` | Delete order |
| GET | `/api/orders/aggregated` | KPI value |
| GET | `/api/orders/chart-data` | Chart data |
| GET | `/api/orders/pie-data` | Pie chart data |
| GET | `/api/dashboard` | Get dashboard config |
| POST | `/api/dashboard` | Save dashboard config |

---

## Environment Variables

Create a `.env` file inside the `server/` folder:
```
MONGO_URI=mongodb://localhost:27017/dashboard_db
PORT=5000
```

---

## Widgets

| Widget | Description |
|--------|-------------|
| KPI Card | Shows a single aggregated value (Sum, Average, Count) |
| Bar Chart | Compare values across categories |
| Line Chart | Show trends over time |
| Area Chart | Filled trend visualization |
| Scatter Plot | Plot data point distribution |
| Pie Chart | Show percentage breakdown |
| Table | Paginated data table with filters |
