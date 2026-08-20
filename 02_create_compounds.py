import pandas as pd
from neo4j import GraphDatabase

import os

URI = os.getenv("NEO4J_URI", "bolt://127.0.0.1:7687")
USERNAME = os.getenv("NEO4J_USERNAME", "neo4j")
PASSWORD = os.getenv("NEO4J_PASSWORD", "password")      

driver = GraphDatabase.driver(
    URI,
    auth=(USERNAME, PASSWORD)
)

df = pd.read_csv("Workbook1.csv")

with driver.session() as session:

    for _, row in df.iterrows():

        herb = str(row["Common Name"]).strip()

        compounds = str(
            row["Active Constituent(s) Implicated in Interaction"]
        ).split(",")

        for compound in compounds:

            compound = compound.strip()

            if compound == "" or compound.lower() == "nan":
                continue

            session.run(
                """
                MERGE (h:Herb {name:$herb})

                MERGE (c:Compound {name:$compound})

                MERGE (h)-[:CONTAINS]->(c)
                """,
                herb=herb,
                compound=compound
            )

print("✅ Compound nodes created!")

driver.close()