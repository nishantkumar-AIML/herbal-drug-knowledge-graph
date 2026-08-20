import pandas as pd
from neo4j import GraphDatabase

# ----------------------------
# Neo4j Connection
# ----------------------------
import os

URI = os.getenv("NEO4J_URI", "bolt://127.0.0.1:7687")
USERNAME = os.getenv("NEO4J_USERNAME", "neo4j")
PASSWORD = os.getenv("NEO4J_PASSWORD", "password")  

driver = GraphDatabase.driver(
    URI,
    auth=(USERNAME, PASSWORD)
)

# ----------------------------
# Read CSV
# ----------------------------
df = pd.read_csv("Workbook1.csv")

# ----------------------------
# Create Drug Nodes
# ----------------------------
with driver.session() as session:

    for _, row in df.iterrows():

        herb = str(row["Common Name"]).strip()

        drugs = str(row["Interacting Drug(s) / Drug Class"]).split(",")

        for drug in drugs:

            drug = drug.strip()

            if drug == "" or drug.lower() == "nan":
                continue

            session.run(
                """
                MERGE (h:Herb {name:$herb})

                MERGE (d:Drug {name:$drug})

                MERGE (h)-[:INTERACTS_WITH]->(d)
                """,
                herb=herb,
                drug=drug
            )

print("✅ Drug nodes created successfully!")

driver.close()