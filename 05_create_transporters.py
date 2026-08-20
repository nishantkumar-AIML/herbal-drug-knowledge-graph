import pandas as pd
import re
from neo4j import GraphDatabase

import os

URI = os.getenv("NEO4J_URI", "bolt://127.0.0.1:7687")
USERNAME = os.getenv("NEO4J_USERNAME", "neo4j")
PASSWORD = os.getenv("NEO4J_PASSWORD", "password")

driver = GraphDatabase.driver(URI, auth=(USERNAME, PASSWORD))

df = pd.read_csv("Workbook1.csv")

with driver.session() as session:

    for _, row in df.iterrows():

        herb = str(row["Common Name"]).strip()

        transporters = re.split(r"[,;/]", str(row["Transporters Involved"]))

        for transporter in transporters:

            transporter = transporter.strip()

            if transporter == "" or transporter.lower() == "nan":
                continue

            session.run("""
                MERGE (h:Herb {name:$herb})
                MERGE (t:Transporter {name:$transporter})
                MERGE (h)-[:AFFECTS_TRANSPORTER]->(t)
            """,
            herb=herb,
            transporter=transporter)

print("✅ Transporters Imported")

driver.close()