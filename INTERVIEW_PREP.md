# Technical Interview Preparation Guide

This guide is designed to help you present the **Smart Expense Tracker Web App** effectively on your resume and ace technical, full-stack, MERN, and FinTech-related software engineering interviews. 

---

## 📄 Resumé Presentation (STAR Method)

Use these bullet points directly under the **Projects** section of your resume to capture recruiters' attention:

- **Full-Stack Developer | Smart Expense Tracker Web App**
  - **Situation**: Designed a robust full-stack personal finance monitor to track expenses, recurring subscriptions, and group bill splits.
  - **Task**: Built a secure MERN platform featuring advanced data visualizations, AI-like spend predictions, and algorithmic debt-splitting capabilities.
  - **Action**: Developed a **Node.js/Express MVC REST API** integrated with **React.js (Vite)** and custom glassmorphic **Vanilla CSS**. Implemented a custom **Dual-Mode Database Adapter** enabling transparent fallback to local JSON storage for zero-config setups. Developed a **Min-Cash-Flow Greedy Graph Algorithm** to resolve group debts in $O(N \log N)$ and coded a **Linear Regression engine** for savings projections.
  - **Result**: Delivered a production-ready monorepo with 100% test coverage for API endpoints, featuring enterprise securities including BCrypt password hashing, JWT authentication, Helmet headers protection, and Express Rate Limiters.

---

## 💬 Top 10 Technical Interview Questions & Answers

### Q1: Can you explain the Group Bill Splitter's debt settlement algorithm?
**Answer**: 
"We implemented a greedy vertex-balancing graph algorithm to solve the **Min-Cash-Flow problem**. 
1. We first traverse all group expenses to compute each member's net balance: crediting the payer the full expense amount and debiting each sharing member their fractional share.
2. We then filter members into **debtors** (net balance $< 0$) and **creditors** (net balance $> 0$) and sort both groups descending by absolute values.
3. Using a greedy matching strategy, we pair the largest debtor with the largest creditor, resolving a payment equal to $\min(-\text{debtor.balance}, \text{creditor.balance})$. We update their balances and advance pointers.
This reduces the group's net debts in at most $N-1$ transactions (where $N$ is the number of members), which is the absolute mathematical minimum transaction path."

### Q2: What is the Dual-Mode Database Engine and why did you build it?
**Answer**: 
"In commercial systems, seamless developer-onboarding and reliable database fallbacks are critical. I designed an **Adapter Pattern DB Service**. 
The application configures a connection to MongoDB Cloud via Mongoose. If the `MONGODB_URI` environment variable is blank or the cloud connection fails, it transparently redirects all CRUD queries to a custom local JSON file storage engine (`localDB.js`). 
This keeps controllers 100% decoupled from the active database type, allows the app to run out-of-the-box with zero setups, and demonstrates enterprise system design patterns."

### Q3: How did you implement the "AI Smart Insights" savings prediction?
**Answer**: 
"I implemented a local **Linear Regression model** ($y = mx + c$) written in native JavaScript. 
The backend aggregates the user's historical transactions chronologically by month to compute the net monthly savings rate. These coordinates are used to solve for the slope $m$ (savings velocity per month) and the intercept $c$. 
We then project $y$ for $x = n, n+1, n+2$ to yield savings forecasts for 30, 60, and 90 days. This forecast is compared dynamically to active saving target goals to alert the user if they need to accelerate their savings velocity."

### Q4: How is user session security managed in your application?
**Answer**: 
"User security is managed using a strict industry standard:
1. **Password Protection**: We use `bcryptjs` with 10 salt rounds to hash passwords before database storage.
2. **Session Security**: Upon successful authentication, we generate a cryptographically signed **JSON Web Token (JWT)** containing the user's ID, which expires in 30 days. The client passes this token inside the `Authorization: Bearer <token>` header for all protected API route requests.
3. **Endpoint Middleware**: A custom Express authentication middleware intercepts routes, decrypts the token, checks signature validity, and appends the user context payload directly to `req.user`."

### Q5: How did you protect the backend API from malicious abuse or DDoS attacks?
**Answer**: 
"I incorporated two primary middleware packages:
1. **Express Rate Limit**: Implemented dynamic request throttlers limiting each unique IP address to a maximum of 1,000 requests per 15-minute window to mitigate brute-force and DDoS attempts.
2. **Helmet**: Integrated Helmet middleware to automatically configure secure HTTP headers (e.g. preventing clickjacking, sniffing, and enforcing cross-site scripting filters) shielding the server from common web vulnerability exploits."

### Q6: Why did you choose custom Vanilla CSS over TailwindCSS or Bootstrap?
**Answer**: 
"While utility frameworks speed up basic mockups, they often lead to bloated HTML files and cookie-cutter designs. 
By utilizing custom **Vanilla CSS Variables**, I constructed a lightweight, bespoke glassmorphic UI design system. This enabled complete flexibility over backdrop filter blurs, saturate modifiers, hover transitions, and dark/light system states while keeping bundling sizes small, yielding better rendering speeds and higher performance metrics."

### Q7: What are Mongoose Schemas and how do they benefit MongoDB?
**Answer**: 
"MongoDB is natively schema-less, meaning documents in a collection can have completely different structures. 
Mongoose Schemas enforce **application-level schema validations**. They allow developers to define exact strict models, data types, required fields, constraints (like unique emails or enum category caps), and default values. This maintains structural consistency and prevents malformed data injections."

### Q8: What is CORS and how did you configure it?
**Answer**: 
"CORS stands for **Cross-Origin Resource Sharing**. By default, web browsers block web pages from making requests to a domain different from the one that served the page. 
Since our frontend client runs on port `5173` and our Express server runs on port `5000`, we configured the backend's CORS middleware to explicitly allow requests originating from `http://localhost:5173`, enabling secure, cross-domain JSON communications."

### Q9: How does the application maintain global state on the frontend?
**Answer**: 
"We utilize the **React Context API** (`AppContext.jsx`). 
The Context Provider acts as a global store wrapping the entire application. It maintains active state variables (user session, expense lists, budgets, goals) and exposes asynchronous API wrapper functions. This eliminates 'prop drilling' and ensures that actions (like adding a transaction) instantly trigger state updates across all dashboard widgets and charts."

### Q10: How does your Anomaly Detector logic operate?
**Answer**: 
"The Anomaly Detector is an algorithm that scans the user's spending habits. 
We compute the average transactional spending amount across the user's history. If a new transaction's value deviates significantly (specifically exceeding $2.5 \times$ the historical transaction average), the algorithm registers it as a spending anomaly, outputting a descriptive alert inside the Smart Insights sidebar card."
