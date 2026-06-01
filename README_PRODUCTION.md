# Blueteamzer - OSQuery Wrapper

A professional blue team tool for running OSQuery scripts with a modern GUI interface and SQL database integration.

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [System Requirements](#system-requirements)
3. [Installation](#installation)
4. [Building from Source](#building-from-source)
5. [Configuration](#configuration)
6. [Usage](#usage)
7. [Features](#features)
8. [Troubleshooting](#troubleshooting)
9. [Architecture](#architecture)

---

## 🎯 Overview

**Blueteamzer** is an Electron-based desktop application that provides a user-friendly interface for:
- Running OSQuery commands with JSON output
- Managing pre-configured query database
- Advanced filtering by OS type, query type, and search terms
- Real-time query execution with PowerShell integration
- JSON visualization of results

**Key Components:**
- **Frontend:** Vue.js 3 + Electron
- **Backend:** Python Flask API with SQL Server
- **Query Engine:** OSQuery with PowerShell integration

---

## 💻 System Requirements

### Minimum Requirements
- **OS:** Windows 10 or later (x64)
- **RAM:** 4 GB
- **Disk Space:** 500 MB
- **Processor:** Intel Core i5 or equivalent

### Required Software
- **OSQuery:** Version 5.8.0+ (must be installed at `C:\Program Files\osquery\osqueryi.exe`)
- **SQL Server:** SQL Server 2019 or later (for database)
- **PowerShell:** 5.0 or later (included in Windows)

### Administrator Privileges
⚠️ **Required** - The application must run with administrator privileges to:
- Query Windows services
- Access system information
- Run PowerShell commands

---

## 📦 Installation

### Option 1: Using Installer (NSIS)

1. Download `Blueteamzer-x.x.x.exe` from the release page
2. Run the installer
3. Choose installation directory (default: `C:\Program Files\Blueteamzer`)
4. Installer will create Start Menu shortcuts
5. **Right-click the app → Run as Administrator**

### Option 2: Portable Executable

1. Download `Blueteamzer-x.x.x-portable.exe`
2. Place in desired location
3. **Right-click → Run as Administrator**
4. No installation required

### Post-Installation

1. **Install OSQuery:**
   ```bash
   # Download from: https://osquery.io/downloads/official/windows/osquery-x.x.x.msi
   # Run the installer
   # Verify installation:
   osqueryi --version
   ```

2. **Configure SQL Server Database:**
   - Update `serverAPI/api.py` with your SQL Server connection details
   - Ensure the database `BlueTeamDB` exists with table `QueriesTable`

3. **Start Backend Server:**
   ```bash
   cd serverAPI
   python api.py
   # Server runs on http://localhost:5000
   ```

---

## 🔨 Building from Source

### Prerequisites
- Node.js 14+ and npm
- Python 3.8+
- Git

### Steps

```bash
# 1. Clone repository
git clone <repository-url>
cd OSQueryWrapper

# 2. Install dependencies
npm install

# 3. Build the application
npm run electron:build
```

### Build Output

Build artifacts are created in the `dist/` folder:
```
dist/
├── Blueteamzer-x.x.x.exe         # NSIS Installer
├── Blueteamzer-x.x.x-portable.exe # Portable executable
└── builder-effective-config.yaml  # Build configuration
```

---

## ⚙️ Configuration

### Backend API Configuration

Edit `serverAPI/api.py`:

```python
DB_CONFIG = {
    "server": r"YOUR_SERVER\SQLEXPRESS",      # SQL Server instance
    "database": "BlueTeamDB",                  # Database name
    "driver": "{ODBC Driver 18 for SQL Server}"
}
```

### Database Setup

Required table structure:
```sql
CREATE TABLE QueriesTable (
    Id INT PRIMARY KEY IDENTITY(1,1),
    Title NVARCHAR(255) NOT NULL,
    Description NVARCHAR(MAX),
    Request NVARCHAR(MAX) NOT NULL,
    Type NVARCHAR(100),
    OS NVARCHAR(100),
    Created DATETIME DEFAULT GETDATE(),
    CreatedBy NVARCHAR(100),
    Modified DATETIME,
    ModifiedBy NVARCHAR(100)
);
```

### API Endpoints

**Base URL:** `http://localhost:5000/api`

| Endpoint | Method | Parameters | Description |
|----------|--------|-----------|-------------|
| `/queries` | GET | `type`, `os` | List all queries with optional filters |
| `/query/<id>` | GET | - | Get specific query by ID |

#### Example Requests:
```bash
# Get all queries
curl http://localhost:5000/api/queries

# Filter by type
curl http://localhost:5000/api/queries?type=Persistence

# Filter by OS
curl http://localhost:5000/api/queries?os=Windows

# Combined filters
curl http://localhost:5000/api/queries?type=Persistence&os=Windows

# Get specific query
curl http://localhost:5000/api/query/1
```

---

## 🚀 Usage

### Starting the Application

1. **Start Backend Server:**
   ```bash
   cd serverAPI
   python api.py
   ```

2. **Launch Blueteamzer:**
   - Click desktop shortcut, or
   - Run `Blueteamzer-x.x.x-portable.exe` as Administrator

3. **Main Workflow:**
   - Use **Advanced Search** to find queries by title, type, or OS
   - Select a query from the dropdown
   - Click **"Copy to Textarea"** to load the query
   - Click **"Run Query"** to execute
   - View results in JSON or text format
   - Toggle visualization to see data in table format

### Query Examples

```sql
-- List all running processes
SELECT * FROM processes LIMIT 10;

-- Get system information
SELECT * FROM system_info;

-- List network connections
SELECT * FROM process_open_sockets;

-- Get user accounts
SELECT * FROM users;

-- Query Windows services
SELECT * FROM services;
```

---

## ✨ Features

### 1. Advanced Search
- **Title Search:** Case-insensitive text matching
- **Query Type Filter:** Filter by predefined query types
- **OS Filter:** Filter by Windows/Linux/macOS
- **Clear Filters:** Reset all filters with one click
- **Live Results:** Shows count of matching queries

### 2. Query Management
- Browse pre-configured OSQuery queries from database
- Copy queries to textarea for editing
- View query metadata (title, description, type, OS)
- Display query source OS and type information

### 3. Query Execution
- Real-time command execution via PowerShell
- Live output streaming
- Stop/cancel running queries
- Error handling and reporting

### 4. Results Visualization
- **Text View:** Raw JSON/text output
- **Table View:** Structured data in interactive tables
- **Toggle:** Switch between views instantly
- **Copy:** Easy result export capability

### 5. Responsive UI
- Adapts to any window size
- Mobile-friendly on tablets
- Collapsible sidebar
- Optimal performance across resolutions

---

## 🔧 Troubleshooting

### Issue: "No output yet" when running queries

**Solution:**
- Verify OSQuery is installed at `C:\Program Files\osquery\osqueryi.exe`
- Test manually: `osqueryi "SELECT * FROM processes LIMIT 5;"`
- Ensure PowerShell execution policy allows scripts

### Issue: "Connection refused" error

**Solution:**
- Verify Flask backend is running on port 5000
- Check firewall allows localhost:5000
- Start backend: `cd serverAPI && python api.py`

### Issue: "W0523 failed to query service description"

**Solution:**
- Run application as Administrator
- Right-click executable → Run as Administrator

### Issue: Database connection fails

**Solution:**
- Verify SQL Server is running
- Check connection string in `serverAPI/api.py`
- Verify database `BlueTeamDB` exists
- Test connection with: `sqlcmd -S YOUR_SERVER -d BlueTeamDB -Q "SELECT 1"`

### Issue: "CORS policy" error

**Solution:**
- Flask-CORS is installed and enabled
- Verify `from flask_cors import CORS` in api.py
- Verify `CORS(app)` is called after Flask initialization
- Restart Flask backend after changes

### Issue: Application won't start

**Solution:**
- Check Windows Event Viewer for error details
- Verify all dependencies are installed: `npm list`
- Delete `node_modules` and run `npm install` again
- Check disk space is available

---

## 🏗️ Architecture

### Application Structure

```
Blueteamzer/
├── electron/
│   ├── main.js           # Electron main process
│   └── preload.js        # Preload script for IPC
├── src/
│   ├── App.vue           # Root Vue component
│   ├── main.js           # Vue entry point
│   ├── components/
│   │   ├── pages/
│   │   │   └── MainPage.vue
│   │   ├── buttons/
│   │   └── icons/
│   └── services/
│       ├── api-service.js      # Axios API calls
│       ├── client.js           # IPC communication
│       ├── powershellApi.js    # PowerShell wrapper
│       └── querying-functions.js
├── serverAPI/
│   └── api.py            # Flask backend API
├── public/               # Static assets
├── dist/                 # Built application
└── package.json          # Dependencies & scripts
```

### Data Flow

```
┌─────────────────────────────────────────────────┐
│         Blueteamzer UI (Vue.js)                 │
│  - Query Selection                              │
│  - Advanced Search Filters                      │
│  - Results Visualization                        │
└────────────────┬────────────────────────────────┘
                 │
                 ├──→ IPC Communication
                 │
┌────────────────▼────────────────────────────────┐
│      Electron Main Process                      │
│  - PowerShell Command Execution                 │
│  - OSQuery Invocation                           │
│  - Output Processing                           │
└────────────────┬────────────────────────────────┘
                 │
                 └──→ PowerShell
                      └──→ OSQuery
                            └──→ System Data
                                
┌────────────────────────────────────────────────┐
│      Flask API Backend                         │
│  - Query Database Management                  │
│  - CORS Handling                               │
│  - SQL Server Integration                      │
└────────────────────────────────────────────────┘
```

### Technology Stack

| Component | Technology | Version |
|-----------|-----------|---------|
| Frontend | Vue.js | 3.2+ |
| Desktop | Electron | 41.5+ |
| HTTP Client | Axios | 1.6+ |
| Backend | Flask | 2.x+ |
| Database | SQL Server | 2019+ |
| Query Engine | OSQuery | 5.8+ |
| Build Tool | Webpack | 5.x |

---

## 📝 License

[Your License Here]

---

## 🤝 Support

For issues and questions:
1. Check the Troubleshooting section
2. Review application logs in `%APPDATA%\Blueteamzer`
3. Contact the development team

---

## 📅 Version History

| Version | Date | Changes |
|---------|------|---------|
| 0.1.0 | 2026-05-23 | Initial release |

---

## ⚠️ Security Notes

- **Admin Required:** Always run with administrator privileges
- **Network Security:** Flask API runs on localhost only by default
- **Data Privacy:** All queries executed locally on the system
- **Credential Storage:** SQL Server credentials should be managed securely
- **Logging:** Sensitive data may appear in logs - secure appropriately

---

**Last Updated:** May 23, 2026
