import pandas as pd
from neo4j import GraphDatabase
import os

URI = os.getenv("NEO4J_URI", "bolt://127.0.0.1:7687")
USERNAME = os.getenv("NEO4J_USERNAME", "neo4j")
PASSWORD = os.getenv("NEO4J_PASSWORD", "password")

driver=GraphDatabase.driver(URI,auth=(USERNAME,PASSWORD))

df=pd.read_csv("Workbook1.csv")

with driver.session() as session:

    for _,row in df.iterrows():

        herb=str(row["Common Name"]).strip()

        mechanism=str(row["Mechanism of Interaction"]).strip()

        if mechanism=="" or mechanism.lower()=="nan":
            continue

        session.run("""
            MERGE (h:Herb {name:$herb})
            MERGE (m:Mechanism {name:$mechanism})
            MERGE (h)-[:HAS_MECHANISM]->(m)
        """,
        herb=herb,
        mechanism=mechanism)

print("✅ Mechanisms Imported")

driver.close()