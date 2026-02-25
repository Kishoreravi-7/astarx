# ASTAR-X: Project Evolution Roadmap (2026)

## 1. Vision & Objectives
To transform the **ASTAR-X Health Center Inventory System** from a standard management tool into a world-class, AI-driven medical intelligence platform. The primary focus is to enhance efficiency, automate manual processes, and provide predictive insights for better healthcare resource management.

---

## 2. Key Pillars of Development

### 🤖 Pillar 1: Advanced AI Intelligence
*   **Historical Forecasting (Predictive Analytics)**
    *   *Concept:* Move from reactive stock management to proactive planning.
    *   *Implementation:* Analyze past 3-12 months of sales data to predict seasonal surges (e.g., flu season, allergy month) and suggest stock adjustments.
*   **Voice-Enabled Operations**
    *   *Concept:* Hands-free interaction for store managers.
    *   *Implementation:* Integration of Speech-to-Text (STT) for natural language queries like *"What is the fastest selling medicine this week?"* or *"How many units of Insulin do we have?"*
*   **Prescription OCR (Vision AI)**
    *   *Concept:* Intelligent data extraction from physical documents.
    *   *Implementation:* Using Computer Vision to scan handwritten doctor prescriptions, extract medicine names/dosages, and verify stock availability instantly.

### 📦 Pillar 2: Smart Inventory & Sales Automation
*   **Expiry Intelligence Dashboard**
    *   *Concept:* Proactive waste management.
    *   *Implementation:* A dedicated view highlighting items expiring within 30/60/90 days, with color-coded alerts and "Return to Supplier" workflows.
*   **Automated Purchase Order (PO) Engine**
    *   *Concept:* Zero-stock-out guarantee.
    *   *Implementation:* When stock falls below the "Critical Low" threshold, the system automatically generates a PDF PO and emails it to the pre-configured vendor.
*   **Integrated Indian GST & Thermal Billing**
    *   *Concept:* Localized, professional compliance.
    *   *Implementation:* Full support for CGST/SGST/IGST calculations and driver-less thermal printer integration for 80mm/58mm receipts.

### 📱 Pillar 3: Mobile Ecosystem Expansion
*   **Stock-Taking Mode (Camera-as-a-Scanner)**
    *   *Concept:* Mobile-first warehouse management.
    *   *Implementation:* Enable the mobile app to use the phone's camera for barcode/QR scanning to update stock levels on-the-go.
*   **Owner’s Command Center (Push Notifications)**
    *   *Concept:* Real-time administrative oversight.
    *   *Implementation:* Firebase Cloud Messaging (FCM) integration for alerts on high-value sales (> ₹10,000), low stock, or critical system events.

### 📊 Pillar 4: Data Governance & Insights
*   **Universal Export Engine**
    *   *Concept:* Interoperability with accounting software.
    *   *Implementation:* "One-click" export of any data table (Live Stock, Sales, Inward) to Excel (XLSX) and PDF formats.
*   **Visual Sales Heatmaps**
    *   *Concept:* Operational optimization.
    *   *Implementation:* Interactive charts showing peak sales hours (Morning vs. Evening) to optimize staffing and store hours.

### 🛡️ Pillar 5: Security & System Reliability
*   **Daily Automated Cloud Backups**
    *   *Concept:* Data safety and disaster recovery.
    *   *Implementation:* Scheduled cron-job to backup `astarx.db` to Google Drive, Dropbox, or a secure remote server every midnight.
*   **Advanced Audit Logs (Traceability)**
    *   *Concept:* Accountability and fraud prevention.
    *   *Implementation:* A tamper-proof internal log tracking every stock modification, price change, and user login with timestamp and user ID.

---

## 3. Implementation Phases

| Phase | Focus | Key Deliverables |
| :--- | :--- | :--- |
| **Phase 1** | Foundation & Compliance | GST Billing, Thermal Printing, Expiry Alerts |
| **Phase 2** | Automation & Data | Auto PO Generation, Excel Exports, Cloud Backup |
| **Phase 3** | AI & Vision | Voice Commands, Prescription OCR, Historical Forecasting |
| **Phase 4** | Mobile & UX | Stock-Taking Camera Scanner, Push Notifications |

---

## 4. Technology Stack
*   **Backend:** Python (Flask), SQLite
*   **AI Engine:** Ollama (Llama 3 / Phi3), PaddleOCR (for Vision)
*   **Frontend:** HTML5/CSS3 (Glassmorphism), JavaScript (Chart.js)
*   **Mobile:** Flutter / Dart
*   **Automation:** Python Subprocess / Pandas / OpenPyXL

---
*Created on: February 4, 2026*
*Document Status: Draft / Proposal*
