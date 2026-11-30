# 🏥 HomeCare CRM - Full-Stack Application

A comprehensive, centralized Home Care Management CRM built with **React Vite** on the frontend, **Next.js API routes** on the backend, and local **JSON-based database storage**.

---

## 📁 Project Architecture & Folder Breakdown

```
homecare/
├── frontend/                     # React + Vite Client Application
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard.jsx               # Operational metrics, KPIs, quick actions
│   │   │   ├── ClientManagement.jsx        # Client intake, directory, search, service history
│   │   │   ├── ServiceManagement.jsx       # Patient Care, Home Care, Child Care, Cooking & rates
│   │   │   ├── EnquiryManagement.jsx       # Leads pipeline & 1-click Convert to Client
│   │   │   ├── StaffManagement.jsx         # Caregiver profiles, certifications, availability
│   │   │   ├── StaffAssignmentManagement.jsx # Matching caregivers with shifts & scheduling
│   │   │   ├── ReportsTracking.jsx         # Analytics, utilization, TXT report exporter
│   │   │   ├── Sidebar.jsx                 # Responsive navigation drawer & brand header
│   │   │   └── Header.jsx                  # Top context bar with status badges
│   │   ├── data/
│   │   │   └── initialData.js              # Mock/Initial dataset for seeds and offline fallback
│   │   ├── services/
│   │   │   └── api.js                      # Hybrid API client (REST API + LocalStorage fallback)
│   │   ├── App.jsx                         # Main app shell & reactive global state
│   │   ├── index.css                       # Tailwind CSS v4 styling
│   │   └── main.jsx
│   ├── vite.config.js
│   └── package.json
│
├── backend/                      # Next.js 15 App Router REST API Server
│   ├── app/
│   │   └── api/
│   │       ├── clients/
│   │       │   ├── route.js                # GET all clients, POST new client
│   │       │   └── [id]/route.js           # PUT update client, DELETE client
│   │       ├── staff/
│   │       │   ├── route.js                # GET all staff, POST new staff
│   │       │   └── [id]/route.js           # PUT update staff details / availability
│   │       ├── services/
│   │       │   ├── route.js                # GET service catalogue
│   │       │   └── [id]/route.js           # PUT update service pricing & scope
│   │       ├── enquiries/
│   │       │   ├── route.js                # GET enquiries, POST new lead
│   │       │   └── [id]/route.js           # PUT update status / follow-up
│   │       └── assignments/
│   │           └── route.js                # GET & POST staff-to-client assignments
│   ├── data/
│   │   └── db.json                         # Centralized JSON database file
│   ├── lib/
│   │   └── db.js                           # Atomic read/write helper & CORS support
│   ├── jsconfig.json
│   └── package.json
└── README.md
```

---

## 🚀 How to Run the Project

### 1. Start the Backend API Server
Open a terminal in the root directory:
```bash
cd backend
npm run dev
```
> The Next.js API server will run on **http://localhost:5000** (endpoints available at `http://localhost:5000/api/...`).

### 2. Start the Frontend Application
Open another terminal:
```bash
cd frontend
npm run dev
```
> The Vite development server will run and display a local URL (typically **http://localhost:5173**).

---

## 🌟 Implemented Modules from Requirement Specification

1. **Dashboard**:
   - Total active clients, available staff, active assignments, and new enquiries.
   - Quick registration shortcuts and recent assignment / enquiry widgets.

2. **Client Management**:
   - Client registration with medical notes, address, emergency contact, and required service.
   - Search by name, phone, area, and filter by service/status.
   - **Service History Timeline** tracking intake, staff assignments, and changes.
   - Direct "Assign Staff" shortcut for pending clients.

3. **Service Management**:
   - **Patient Care** (post-op, bedridden, vitals monitoring)
   - **Home Care** (daily living, companion care, mobility support)
   - **Child Care** (nannies, routines, toddler care)
   - **Cooking** (diet-specific, diabetic, vegetarian)
   - Interactive modal to edit hourly & daily pricing and deliverable scopes.

4. **Enquiry Management & Lead Conversion**:
   - Intake form for customer calls and prospective leads.
   - Status pipeline: `New`, `Contacted`, `Converted`, `Closed`.
   - **1-Click "Convert to Client" button**: Automatically registers the client into the Client Directory while marking the enquiry as converted.

5. **Staff Management**:
   - Caregiver profiles with role, experience, contact, and certifications.
   - Categorized by service type with live availability states (`Available`, `Assigned`, `On Leave`).

6. **Staff Assignment Management**:
   - Smart dropdown filtering: only shows available staff matching the client's needed service.
   - Shift duration (`08:00 AM - 04:00 PM`), contract start/end dates, and instructions.
   - Auto-updates staff status to `Assigned` and client service history upon confirmation.
   - 1-click `Complete` or `Cancel` assignment to immediately release staff back to `Available`.

7. **Reports & Tracking**:
   - Real-time KPIs: Staff Utilization Rate (%), Client Retention Rate (%), and Lead Conversion Rate (%).
   - Capacity health indicators for each service category.
   - **Export Report (.txt)** one-click download feature.
