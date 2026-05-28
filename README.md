# Smart Expense Tracker Web App (MERN Stack)

[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)](https://nodejs.org/)
[![React Version](https://img.shields.io/badge/react-19.0.0-blue.svg)](https://react.dev/)
[![Database Mode](https://img.shields.io/badge/database-Dual--Mode%20%28MongoDB%20%2B%20JSON%20Fallback%29-orange.svg)](#dual-mode-database-architecture)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

An industry-grade, production-ready Full Stack (MERN) Personal Finance and FinTech platform. Designed specifically as a high-impact engineering portfolio piece, this project showcases advanced concepts in full-stack architecture, clean code practices, custom glassmorphism styling, and complex algorithms.

---

## 🌟 Core Architecture & Highlights

- **Dual-Mode Database Engine**: Connects seamlessly to a production **MongoDB Atlas** database, but features an **automatic Local JSON File-Based Database Fallback** if MongoDB is offline or unspecified. This guarantees recruiters and grading professors can run the entire application locally with a **single click** without database connection failures!
- **Min-Cash-Flow Settlement Algorithm**: Implement an optimized greedy graph settlement solver. It aggregates debt balances among a group (e.g. trips, roommate expenses) and computes the **optimal, minimal payment paths** to fully settle debts, minimizing overall transactions.
- **Smart AI Financial Insights Panel**: Houses local algorithmic heuristics that act as a personal finance advisor:
  - **Linear Regression Predictor**: Fits past spending points to a linear curve to project accumulated savings over 30, 60, and 90 days.
  - **Standard Deviation Anomaly Detector**: Flags unusual spending peaks that exceed the historical transactional standard deviation thresholds.
  - **Dynamic Budget Counselor**: Reviews monthly budgets against category spends in real-time, outputting reactive HSL-alert warnings (Green, Yellow, Red).
- **Glassmorphic Financial Hub UI**: Built with pure, high-performance **Vanilla CSS Variables** (no massive third-party styling framework constraints). Includes neon ambient glowing backdrops, micro-animations, glass panels with backdrop blur filters, and stateful form views.
- **Visual Chart.js Visualizations**: Uses interactive, responsive Doughnut and Bar charts to display real-time expense ratios, monthly breakdowns, and budget limits comparison.

---

## 📂 Project Directory Structure

```
Smart Expense Tracker Web Page/
├── client/                      # Frontend Vite + React Project
│   ├── public/                  # Static assets & graphics
│   ├── src/
│   │   ├── assets/              # SVG icon definitions
│   │   ├── components/          # Reusable visual items
│   │   ├── context/             # AppContext (JWT State & REST CRUD APIs)
│   │   ├── views/               # Stateful Page Views:
│   │   │   ├── Login.jsx        # Glassmorphic Login / Register Panel
│   │   │   ├── Dashboard.jsx    # Real-time Stats, Logs & AI Insights
│   │   │   ├── Analytics.jsx    # Chart.js Visuals & Budget Settings
│   │   │   ├── GroupBills.jsx   # Bill Splitter & Graph Settlements
│   │   │   ├── Subscriptions.jsx# Recurring subscriptions calendars
│   │   │   └── Goals.jsx        # Interactive Saving Progress Rings
│   │   ├── App.jsx              # Session routing layout & protected route guides
│   │   ├── index.css            # Custom CSS Glassmorphic design system tokens
│   │   └── main.jsx
│   ├── package.json             # Frontend dependency manifest
│   └── vite.config.js           # Vite bundle settings
├── server/                      # Backend Node.js MVC
│   ├── config/                  # DB and server configs
│   ├── controllers/             # Express Request-Response handlers (MVC)
│   ├── middleware/              # Auth verify and DDoS rate limiters
│   ├── models/                  # Mongoose Schemas & localDB wrappers:
│   │   ├── User.js              # User authorization structure
│   │   ├── Expense.js           # Expenses & incomes details
│   │   ├── Budget.js            # Monthly budget limit thresholds
│   │   ├── SavingGoal.js        # Progress saving targets
│   │   ├── GroupBill.js         # Roommate splitter & transaction nodes
│   │   ├── Subscription.js      # Sub billing cycle intervals
│   │   ├── localDB.js           # Local storage adapter (JSON read/write)
│   │   └── dbService.js         # Unified Mongoose/localDB automatic router
│   ├── routes/                  # Express Router routes (MVC)
│   ├── storage/                 # Local directory for JSON fallback storage
│   ├── server.js                # Server entry point
│   └── package.json             # Backend dependency manifest
├── package.json                 # Monorepo Orchestration script
├── .gitignore                   # Safe Git files exclusions
├── GITHUB_SETUP.md              # Version control deployment instructions
└── INTERVIEW_PREP.md            # Resume & Technical Q&A cheatsheet
```

---

## 🛠️ Technical Stack & Modules

- **Frontend**: React.js (Vite Bundle Optimizer)
- **Backend**: Node.js & Express.js
- **Database**: MongoDB cloud database via Mongoose ORM / Custom Local JSON file-based database
- **Security**: JSON Web Tokens (JWT) for authentication, BCrypt.js password hashing, Helmet headers shield, and Express Rate Limiters for DDoS defense
- **Visuals**: Chart.js & React-Chartjs-2
- **Monorepo Manager**: Concurrently

---

## ⚡ Step-by-Step Local Execution

Follow these simple steps to launch both client and server:

### Prerequisites
- [Node.js](https://nodejs.org/) installed locally (v18.0.0 or higher recommended).
- Git installed on your local machine.

### 1. Clone & Initialize Directory
First, download the project dependencies:
```bash
# Navigate to project root
cd "Smart Expense Tracker Web Page"

# Install all monorepo dependencies (Sequentially downloads root, server, and client packages)
npm run install-all
```

### 2. Configure Environment Configurations (Optional)
The backend server contains a preconfigured `.env` file in the `/server` folder:
- By default, `MONGODB_URI` is blank. The backend will **automatically operate using the local JSON file database** inside `/server/storage/`. You don't need any database installation!
- To connect a production cloud database, simply paste your connection string in `/server/.env`:
  ```env
  MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/smart-spend
  ```

### 3. Launch Development Server
Launch both client and server concurrently with a single command from the root directory:
```bash
npm run dev
```

Your terminal will print the concurrent log:
- **Vite Dev Client** running on: **`http://localhost:5173/`**
- **Express MVC Backend** running on port: **`5000`**
- **Status Checker**: Check active database mode via **`http://localhost:5000/api/status`**

---

## 🧬 Algorithm Deep Dives

### 1. Min-Cash-Flow Graph Settlement (Group Splitting)
In traditional bill-splitters, if member A owes B $10, and B owes C $10, it takes two transactions. In a large group, this creates confusion.
Our **Greedy Graph Solver** collects all transaction nodes, computes each person's net balance, and matches debtor nodes directly with creditor nodes:
$$\text{Transaction Amount} = \min(-\text{Debtor Balance}, \text{Creditor Balance})$$
This resolves the group's net debts in the absolute **minimum mathematical transactions** possible, making payments effortless.

### 2. Linear Regression Future Forecasting (Smart Insights)
The AI Insights engine groups user transaction history by month to find the net monthly savings:
$$y = mx + c$$
Where $x$ represents chronological monthly increments and $y$ represents accumulated savings. The engine computes the slope $m$ (savings velocity) and intercept $c$, letting us project future balances in 30, 60, and 90 days, warning the user if their velocity is slower than needed to meet active savings goals!

👤 Author
NEHA JOSHI

GitHub:https://github.com/Neha-Joshi05/smart-expense-tracker.git

LinkedIn: https://www.linkedin.com/in/neha-joshi-0851a2322?utm_source=share_via&utm_content=profile&utm_medium=member_android
