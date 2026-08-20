# Herbal-Drug Interaction Knowledge Graph & Clinical Decision Support System (CDSS)

An interactive, AI-powered Knowledge Graph and Clinical Decision Support System designed to analyze, predict, and visualize herbal-drug interactions, phytoconstituent mechanisms, metabolic enzyme pathways (CYP/P-gp), and clinical risk profiles.

---

## 🌟 Key Features

- **Interactive Knowledge Graph**: Visualize relationships between Herbs, Active Compounds, Synthetic Drugs, Metabolic Enzymes (CYP3A4, CYP2C9, etc.), Transporters (P-gp), and Biological Targets.
- **AI Intelligence Engine**: AI-driven Q&A explainer, GNN interaction predictor, compound similarity analysis, and alternative herb recommendations.
- **Personalized Clinical Decision Support System (CDSS)**: Evaluate patient-specific risk profiles based on age, organ function (liver/kidney disease), pregnancy, and current medication regimens.
- **Data Pipeline Scripts**: Python scripts to populate Neo4j and MongoDB Atlas from dataset tables.
- **Offline Fallback Support**: Automatically runs in fallback JSON mode if MongoDB Atlas is unavailable.

---

## 🏗️ Tech Stack

- **Backend**: Python 3.10+, FastAPI, PyMongo, Pydantic, Neo4j Driver, Pandas
- **Frontend**: React 19, Vite, TypeScript, Tailwind CSS, Vis-network, Recharts, Three.js, Lucide Icons

---

## 🚀 How to Run on Your Local System

### Prerequisites

Make sure you have the following installed:
- [Node.js](https://nodejs.org/) (v18 or higher)
- [Python](https://www.python.org/) (v3.10 or higher)
- [Git](https://git-scm.com/)

---

### Step 1: Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd <REPOSITORY_NAME>
```

---

### Step 2: Set Up & Run the Backend

1. **Create and activate a Python virtual environment:**

   - **macOS / Linux:**
     ```bash
     python3 -m venv venv
     source venv/bin/activate
     ```

   - **Windows:**
     ```bash
     python -m venv venv
     venv\Scripts\activate
     ```

2. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **(Optional) Configure Environment Variables:**
   Copy `.env.example` to `.env` and fill in your database credentials if using MongoDB Atlas or Neo4j:
   ```bash
   cp .env.example .env
   ```
   *(Note: If omitted, the backend will seamlessly run using local JSON dataset fallback).*

4. **Start the FastAPI Backend server:**
   ```bash
   uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
   ```
   The backend API will be available at: `http://localhost:8000`  
   Interactive API docs (Swagger): `http://localhost:8000/docs`

---

### Step 3: Set Up & Run the Frontend

1. **Open a new terminal window** and navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```

2. **Install Node.js packages:**
   ```bash
   npm install
   ```

3. **Start the Vite development server:**
   ```bash
   npm run dev
   ```

4. **Access the Web Application:**
   Open your browser and navigate to:
   ```
   http://localhost:5173
   ```

---

## 📂 Project Structure

```
.
├── backend/
│   ├── main.py              # FastAPI server entry point & REST endpoints
│   ├── ai_engine.py         # AI analysis, GNN predictor, & CDSS logic
│   └── data/
│       └── kg_data.json     # Knowledge Graph local fallback dataset
├── frontend/
│   ├── src/                 # React components, Knowledge Graph UI, CDSS views
│   ├── package.json         # Frontend package dependencies & scripts
│   └── index.html           # Main HTML entry point
├── scripts/                 # Auxiliary processing scripts
├── 01_create_herbs.py       # Neo4j graph generation script (Herbs)
├── 02_create_compounds.py   # Neo4j graph generation script (Compounds)
├── 03_create_drugs.py       # Neo4j graph generation script (Drugs)
├── 04_create_enzymes.py     # Neo4j graph generation script (CYP Enzymes)
├── 05_create_transporters.py# Neo4j graph generation script (Transporters)
├── 06_create_mechanisms.py  # Neo4j graph generation script (Mechanisms)
├── 07_create_references.py  # Neo4j graph generation script (References)
├── import_kg.py             # Neo4j import script
├── requirements.txt         # Python dependencies
├── .env.example             # Sample environment variables
└── README.md                # Project documentation
```

---

## 📄 API Documentation Summary

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/` | `GET` | System health & database connection status |
| `/api/summary` | `GET` | Graph summary metrics |
| `/api/herbs` | `GET` | List/search herbs |
| `/api/drugs` | `GET` | List/search drugs |
| `/api/graph` | `GET` | Knowledge Graph nodes and edges JSON |
| `/api/ai/explain` | `POST` | AI-driven interaction explanation & mechanistic summary |
| `/api/ai/predict` | `POST` | GNN/Predictive interaction analysis |
| `/api/ai/alternatives` | `GET` | Safer herbal alternatives recommendation |
| `/api/cdss/evaluate` | `POST` | Patient-specific CDSS risk evaluation |
| `/api/analytics/research` | `GET` | Research analytics & pathway statistics |
