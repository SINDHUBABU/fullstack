# 🌌 ArtVerse Full-Stack Platform: VS Code & MySQL Setup Guide

Welcome to the **ArtVerse Setup and Development Guide**! This walkthrough explains exactly how to open, configure, and run both the Spring Boot backend and React frontend side-by-side inside **Visual Studio Code** using **MySQL Workbench**.

---

## 🛠️ Step 1: Install Recommended VS Code Extensions
To get full syntax highlighting, autocomplete, and one-click running capabilities for the full-stack architecture, open VS Code, click on the **Extensions** icon (or press `Ctrl+Shift+X`), and install:
1. **Extension Pack for Java** (by Microsoft) — Installs Java compiler support, debugger, and project managers.
2. **Spring Boot Extension Pack** (by VMware) — Automatically detects Spring Boot config files, properties, and exposes a runtime dashboard.

---

## 🗄️ Step 2: MySQL Workbench & Database Setup
We have already updated your database configurations inside [`application.yml`](file:///c:/Users/S%20Sindhu/Desktop/artiq/backend/src/main/resources/application.yml) to connect to your local MySQL database:
- **JDBC Connection String**: `jdbc:mysql://localhost:3306/artversedb`
- **Username**: `sindhubabs2@gmail.com`
- **Password**: `Sindhu.syam2`

> [!NOTE]  
> **Automatic Database Creation**: You do **not** need to manually log in to MySQL Workbench and run `CREATE DATABASE` queries! We have appended `createDatabaseIfNotExist=true` inside the connection string. Hibernate will automatically build the `artversedb` schema and generate all tables, relationships, and indices when the backend launches.

---

## 📂 Step 3: Open the Project in VS Code
1. Launch **Visual Studio Code**.
2. Click **File** -> **Open Folder...** (or press `Ctrl+O`).
3. Select the root project folder: `c:\Users\S Sindhu\Desktop\artiq`.
4. VS Code will automatically detect:
   - The `/backend` directory containing the Maven project (`pom.xml`).
   - The `/frontend` directory containing the Vite/React application.

---

## 🚀 Step 4: Run the Full-Stack Application

You have two options to run the application. **Option A** is the simplest and is highly recommended.

### Option A: The One-Click Batch Script (Recommended)
We have provided a premium launcher script [`run-all.bat`](file:///c:/Users/S%20Sindhu/Desktop/artiq/run-all.bat) at the root of the workspace.
1. Open the Integrated Terminal in VS Code (`Ctrl+`` ` or **Terminal** -> **New Terminal**).
2. Type the following command and press Enter:
   ```powershell
   .\run-all.bat
   ```
3. This batch script will:
   - Compile and execute the Spring Boot Java Backend.
   - Install React modules and start the Vite Dev Server.
   - Keep both active in separate terminal shells automatically!

---

### Option B: Manual Startup via Terminals

If you prefer starting each service manually to inspect logs individually:

#### 1. Launch the Backend (Spring Boot API)
1. Open a new terminal in VS Code.
2. Navigate to the backend directory and launch the maven plugin:
   ```powershell
   cd backend
   mvn spring-boot:run
   ```
3. Once the logs display `Started Application in X seconds`, the server is running on port **`8081`**.

#### 2. Launch the Frontend (React + Vite)
1. Open a *second* terminal inside VS Code (click the `+` icon in the terminal panel).
2. Navigate to the frontend directory, install modules, and run the developer server:
   ```powershell
   cd frontend
   npm run dev
   ```
3. Vite will instantly boot up the application on port **`5173`**.

---

## 🌐 Step 5: Test the Platform in the Browser
Open your browser and navigate to:
👉 **`http://localhost:5173`**

### Pre-Seeded Accounts for Testing:
The database will seed automatically on startup with the following profiles:

| Account Type | Username | Password | Purpose |
|---|---|---|---|
| 👑 **Administrator** | `admin` | `admin123` | Moderate users, approve artwork listings, review user activities |
| 🎨 **Artist User** | `jane_artist` | `user123` | Upload new artwork (specifying INR price, category, and size) |
| 💼 **Collector User** | `john_doe` | `user123` | Add filters in marketplace, buy artworks of other users |

---

## 📝 Troubleshooting & Tips
- **Port Conflict**: If port `3306` is used by another service, ensure your local MySQL server instance is running on `localhost:3306` under MySQL Workbench.
- **Node Modules**: If the frontend doesn't boot, run `npm install` inside the `/frontend` directory once to download dependencies.
- **Java JDK**: Ensure you have Java 17+ installed on your system PATH to run the compilation successfully.
