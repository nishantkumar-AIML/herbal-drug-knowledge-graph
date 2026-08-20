import pandas as pd
import re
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
# Create Enzyme Nodes
# ----------------------------
with driver.session() as session:

    for _, row in df.iterrows():

        herb = str(row["Common Name"]).strip()

        enzyme_text = str(row["Enzymes Involved"])

        enzymes = re.split(r"[,;/]", enzyme_text)

        for enzyme in enzymes:

            enzyme = enzyme.strip()

            if enzyme == "" or enzyme.lower() == "nan":
                continue

            session.run(
                """
                MERGE (h:Herb {name:$herb})

                MERGE (e:Enzyme {name:$enzyme})

                MERGE (h)-[:MODULATES]->(e)
                """,
                herb=herb,
                enzyme=enzyme
            )

print("✅ Enzyme nodes created successfully!")

driver.close()