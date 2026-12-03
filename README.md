# 🏥 HomeCare CRM - Full-Stack Application

A comprehensive, centralized Home Care Management CRM built with **Next.js** (React UI + API routes in one app) and local **JSON-based database storage**.

---

## 📁 Project Structure

Single **Next.js** app: the UI and the REST API live in one project, run with one command on one port.

```
homecare/
├── src/
│   ├── app/
│   │   ├── page.jsx                 # One URL: admin → CRM, everyone else → booking site
│   │   ├── layout.jsx               # Root layout & metadata
│   │   ├── globals.css              # Tailwind CSS v4
│   │   └── api/                     # REST API                 →  /api/...
│   │       ├── auth/login, auth/logout  # Admin session (httpOnly signed cookie)
│   │       ├── clients/             # GET, POST  · [id]: PUT, DELETE
│   │       ├── staff/               # GET, POST  · [id]: PUT
│   │       ├── services/            # GET        · [id]: PUT
│   │       ├── enquiries/           # GET, POST  · [id]: PUT
│   │       └── assignments/         # GET, POST
│   ├── components/
│   │   ├── CrmApp.jsx               # Admin CRM shell & global state
│   │   ├── Dashboard.jsx, ClientManagement.jsx, ServiceManagement.jsx,
│   │   │   EnquiryManagement.jsx, StaffManagement.jsx,
│   │   │   StaffAssignmentManagement.jsx, ReportsTracking.jsx,
│   │   │   Sidebar.jsx, Header.jsx
│   │   └── public/
│   │       ├── PublicSite.jsx       # Landing page, services, WhatsApp enquiry form
│   │       └── WhatsAppIcon.jsx
│   ├── config/contact.js            # WhatsApp number & business name
│   ├── services/api.js              # API client (server is the only source of truth)
│   ├── lib/auth.js                  # Login check, session signing, API guards
│   └── lib/db.js                    # JSON file read/write helper
├── data/db.json                     # JSON database file
├── public/                          # Static assets
├── package.json
└── next.config.mjs
```

---

## 🚀 How to Run

```bash
npm install
cp .env.example .env.local   # then set ADMIN_PASSWORD and SESSION_SECRET
npm run dev
```

Open **http://localhost:3000**. Everyone uses this one URL:

- **Customers** see the booking website (services, booking form, WhatsApp).
- **Admin** clicks **Login** in the header, signs in, and the same page becomes the CRM. **Logout** is in the sidebar.

All CRM APIs require the admin session. Only `GET /api/services` and booking (`POST /api/enquiries`, validated and limited to safe fields) are public.

### Configure WhatsApp
Set the company's number in [`src/config/contact.js`](src/config/contact.js):
```js
export const WHATSAPP_NUMBER = '919876543210'; // country code + number, digits only
```

---

## 💬 Public Website & WhatsApp Contact

- WhatsApp click-to-chat buttons in the header, hero, on every service card, and a floating button.
- **Booking form**: saves the booking into the CRM's Enquiry pipeline (tagged `Website Booking`, with area and preferred start date), then offers a "Get updates on WhatsApp" button pre-filled with the booking ID.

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
