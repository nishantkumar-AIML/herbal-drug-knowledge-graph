import json
import os
from typing import Optional, List, Dict, Any
from fastapi import FastAPI, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pymongo

from backend.ai_engine import (
    explain_interaction_ai,
    recommend_safer_alternatives,
    predict_unknown_interaction,
    compare_compounds,
    herb_similarity_network,
    calculate_personalized_cdss_risk,
    get_research_analytics
)

app = FastAPI(
    title="Herbal-Drug Interaction & Knowledge Graph API",
    description="Production REST API connected to MongoDB Atlas & AI Intelligence Engine.",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MONGO_URI = os.getenv(
    "MONGODB_URI",
    "mongodb://localhost:27017/herb_drug_kg"
)
DATA_PATH = os.path.join(os.path.dirname(__file__), "data", "kg_data.json")

def get_mongo_db():
    try:
        client = pymongo.MongoClient(MONGO_URI, serverSelectionTimeoutMS=3000)
        client.admin.command('ping')
        return client["herb_drug_kg"]
    except Exception as e:
        print(f"MongoDB connection fallback to JSON file: {e}")
        return None

def load_file_data():
    if os.path.exists(DATA_PATH):
        with open(DATA_PATH, "r", encoding="utf-8") as f:
            return json.load(f)
    return {}

kg_file_data = load_file_data()

class ExplainRequest(BaseModel):
    query: Optional[str] = ""
    herb: Optional[str] = ""
    drug: Optional[str] = ""

class PredictRequest(BaseModel):
    herb: str
    drug: str

class CompareCompoundsRequest(BaseModel):
    compound1: str
    compound2: str

class CDSSProfileRequest(BaseModel):
    age: int = 45
    gender: str = "Male"
    liverDisease: bool = False
    kidneyDisease: bool = False
    pregnancy: bool = False
    herbs: List[str] = ["Neem"]
    drugs: List[str] = ["Warfarin"]

@app.get("/")
def read_root():
    db = get_mongo_db()
    mongo_status = "Connected (MongoDB Atlas Live)" if db is not None else "Fallback JSON Mode"
    return {
        "status": "online",
        "database": mongo_status,
        "ai_engine": "Active (Natural Language Q&A, GNN Predictor, Similarity, Personalized CDSS)",
        "version": "2.0.0"
    }

@app.get("/api/summary")
def get_summary():
    db = get_mongo_db()
    if db is not None:
        return {
            "totalHerbs": db.herbs.count_documents({}),
            "totalDrugs": db.drugs.count_documents({}),
            "totalCompounds": db.compounds.count_documents({}),
            "totalInteractions": db.interactions.count_documents({}),
            "totalTargets": db.targets.count_documents({}),
            "totalReferences": db.references.count_documents({}),
            "cypEnzymesCovered": db.cyp_enzymes.count_documents({}),
            "pgpInteractions": 14
        }
    return kg_file_data.get("summary", {})

@app.get("/api/herbs")
def get_herbs(q: Optional[str] = None):
    db = get_mongo_db()
    if db is not None:
        query = {}
        if q:
            query = {"$or": [
                {"name": {"$regex": q, "$options": "i"}},
                {"botanicalName": {"$regex": q, "$options": "i"}}
            ]}
        return list(db.herbs.find(query, {"_id": 0}))

    herbs = kg_file_data.get("herbs", [])
    if q:
        q_lower = q.lower()
        herbs = [h for h in herbs if q_lower in h.get("name", "").lower() or q_lower in h.get("botanicalName", "").lower()]
    return herbs

@app.get("/api/drugs")
def get_drugs(q: Optional[str] = None):
    db = get_mongo_db()
    if db is not None:
        query = {}
        if q:
            query = {"$or": [
                {"name": {"$regex": q, "$options": "i"}},
                {"category": {"$regex": q, "$options": "i"}}
            ]}
        return list(db.drugs.find(query, {"_id": 0}))

    drugs = kg_file_data.get("drugs", [])
    if q:
        q_lower = q.lower()
        drugs = [d for d in drugs if q_lower in d.get("name", "").lower() or q_lower in d.get("category", "").lower()]
    return drugs

@app.get("/api/graph")
def get_graph(node_type: Optional[str] = None):
    return kg_file_data.get("graph", {"nodes": [], "edges": []})

# --- AI & Advanced Intelligence Endpoints ---

@app.post("/api/ai/explain")
def api_explain_ai(req: ExplainRequest):
    return explain_interaction_ai(query_text=req.query or "", herb_name=req.herb or "", drug_name=req.drug or "")

@app.get("/api/ai/alternatives")
def api_safer_alternatives(herb: str = Query(...), drug: str = Query(...)):
    return recommend_safer_alternatives(herb, drug)

@app.post("/api/ai/predict")
def api_predict_interaction(req: PredictRequest):
    return predict_unknown_interaction(req.herb, req.drug)

@app.post("/api/ai/compare-compounds")
def api_compare_compounds(req: CompareCompoundsRequest):
    return compare_compounds(req.compound1, req.compound2)

@app.get("/api/ai/herb-similarity")
def api_herb_similarity(herb: str = Query(...)):
    return herb_similarity_network(herb)

@app.post("/api/cdss/evaluate")
def api_evaluate_cdss(req: CDSSProfileRequest):
    return calculate_personalized_cdss_risk(req.model_dump())

@app.get("/api/analytics/research")
def api_research_analytics():
    return get_research_analytics()
