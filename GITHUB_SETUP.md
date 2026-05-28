# GitHub Setup & Deployment Guide

This guide details the step-by-step instructions to commit, publish, and present the **Smart Expense Tracker Web App** on your personal GitHub profile as a high-quality "Proof of Work" for recruiters, software team leads, and academic instructors.

---

## 🛠️ Step 1: Initialize Git in your Workspace

Open your terminal or PowerShell inside the project directory (`c:\Users\nehaj\OneDrive\文档\Smart Expense Tracker Web Page`) and run:

```bash
# Initialize local git repository
git init

# Verify that the .gitignore file is successfully ignoring unnecessary files
git status
```
> [!NOTE]
> Make sure `node_modules/`, `.env`, and `server/storage/*.json` files are listed as untracked/ignored, ensuring you do not commit dependency folders or local database records!

---

## 💾 Step 2: Make Your Initial Commit

Using standard **Semantic Commits** is highly impressive to recruiters because it shows you understand team development practices:

```bash
# Stage all files in the directory
git add .

# Create a clean semantic initial commit
git commit -m "feat: initial commit with full-stack monorepo, dual database engine, and visual dashboards"
```

---

## 🌐 Step 3: Create Repository on GitHub

1. Open your web browser and navigate to [GitHub](https://github.com/) (log in or create an account).
2. Click the **`+`** icon in the upper-right corner and select **`New repository`**.
3. Configure your repository details:
   - **Repository name**: `smart-expense-tracker`
   - **Description**: `Full-Stack Personal Finance App with Glassmorphic UI, AI Insights (Linear Regression), and Debt Settlement Graph Algorithms.`
   - **Publicity**: **`Public`** (Crucial for recruiters to view!).
   - **Initialize repository with**: Leave all unchecked (No README, .gitignore, or license, since we already created custom ones!).
4. Click the green **`Create repository`** button.

---

## 🚀 Step 4: Link Remote & Push Code

Under the section titled **"…or push an existing repository from the command line"**, copy and run the following terminal commands:

```bash
# Rename the default branch to 'main'
git branch -M main

# Link your local folder to your remote GitHub repository
# (Replace '<your-github-username>' with your actual GitHub username!)
git remote add origin https://github.com/<your-github-username>/smart-expense-tracker.git

# Push your committed code securely
git push -u origin main
```

Verify that all files are pushed successfully by refreshing your GitHub repository page in your browser!

---

## 🌳 Industry-Standard Branching & Workflow (Interview Tip)

If a recruiter asks how you managed your code during development, you can describe this standard team branching strategy:

1. **`main`**: Production-ready branch. Only push thoroughly-tested code here.
2. **`develop`**: Integration branch where developers merge new features.
3. **`feature/<name>`**: Individual branches for coding separate segments (e.g. `feature/settlement-algorithm`, `feature/glassmorphic-ui`).

To practice this workflow locally:
```bash
# Create and switch to a development branch
git checkout -b develop

# Work on updates... stage and commit them
git add .
git commit -m "feat: add user profile detail widgets"

# Switch back to main and merge tested changes
git checkout main
git merge develop
git push origin main
```

Using branches and descriptive pull requests makes your GitHub commit history look incredibly authentic, clean, and highly professional!
