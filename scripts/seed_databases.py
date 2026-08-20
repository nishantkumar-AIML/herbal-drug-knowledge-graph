import json
import os
from neo4j import GraphDatabase
import pymongo

def seed_mongodb(data):
    mongo_uri = os.getenv("MONGODB_URI", "mongodb+srv://nishant7042kumar_db_user:8XoZQgl1MATnQea8@cluster0.pinz1hp.mongodb.net")
    try:
        client = pymongo.MongoClient(mongo_uri, serverSelectionTimeoutMS=5000)
        db = client["herb_drug_kg"]
        
        db.herbs.delete_many({})
        db.drugs.delete_many({})
        db.compounds.delete_many({})
        db.interactions.delete_many({})
        db.cyp_enzymes.delete_many({})
        db.targets.delete_many({})
        db.references.delete_many({})

        if data.get("herbs"): db.herbs.insert_many(data["herbs"])
        if data.get("drugs"): db.drugs.insert_many(data["drugs"])
        if data.get("compounds"): db.compounds.insert_many(data["compounds"])
        if data.get("interactions"): db.interactions.insert_many(data["interactions"])
        if data.get("enzymes"): db.cyp_enzymes.insert_many(data["enzymes"])
        if data.get("targets"): db.targets.insert_many(data["targets"])
        if data.get("references"): db.references.insert_many(data["references"])

        print("✅ MongoDB Atlas seeded successfully!")
    except Exception as e:
        print(f"⚠️ MongoDB seeding warning/error: {e}")

def seed_neo4j(data):
    neo4j_uri = os.getenv("NEO4J_URI", "neo4j+s://1e732701.databases.neo4j.io")
    username = os.getenv("NEO4J_USERNAME", "1e732701")
    password = os.getenv("NEO4J_PASSWORD", "OQxroPsZC4LnSCVd_i9dmPl6vNuSFHSvhePzztI2zNA")

    try:
        driver = GraphDatabase.driver(neo4j_uri, auth=(username, password))
        with driver.session() as session:
            session.run("MATCH (n) DETACH DELETE n")

            for node in data["graph"]["nodes"]:
                query = f"CREATE (n:{node['type']} $props)"
                props = {k: v for k, v in node.items() if k not in ["id", "type"]}
                props["id"] = node["id"]
                props["name"] = node.get("name", "")
                session.run(query, props=props)

            for edge in data["graph"]["edges"]:
                query = f"""
                MATCH (a {{id: $source}}), (b {{id: $target}})
                CREATE (a)-[r:{edge['relationship']} $props]->(b)
                """
                props = {k: v for k, v in edge.items() if k not in ["id", "source", "target", "relationship"]}
                session.run(query, source=edge["source"], target=edge["target"], props=props)

        driver.close()
        print("✅ Neo4j AuraDB seeded successfully!")
    except Exception as e:
        print(f"⚠️ Neo4j seeding warning/error: {e}")

if __name__ == "__main__":
    with open("backend/data/kg_data.json", "r", encoding="utf-8") as f:
        data = json.load(f)
    print("Seeding databases with parsed knowledge graph dataset...")
    seed_mongodb(data)
    seed_neo4j(data)
