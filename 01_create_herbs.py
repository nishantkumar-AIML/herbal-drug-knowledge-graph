import pandas as pd
from neo4j import GraphDatabase

import os

# ----------------------------
# Neo4j Connection
# ----------------------------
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
# Create Herb Nodes
# ----------------------------
with driver.session() as session:

    for _, row in df.iterrows():

        herb = str(row["Common Name"]).strip()
        botanical = str(row["Botanical Name"]).strip()

        session.run(
            """
            MERGE (h:Herb {name:$name})
            SET h.botanical_name = $botanical
            """,
            name=herb,
            botanical=botanical
        )

print("✅ All Herb nodes created successfully!")

driver.close()