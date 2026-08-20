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

        pmid=str(row["PMID 1"]).strip()

        doi=str(row["DOI URL"]).strip()

        if pmid!="" and pmid.lower()!="nan":

            session.run("""
                MERGE (h:Herb {name:$herb})
                MERGE (p:Reference {pmid:$pmid})
                MERGE (h)-[:SUPPORTED_BY]->(p)
            """,
            herb=herb,
            pmid=pmid)

        if doi!="" and doi.lower()!="nan":

            session.run("""
                MERGE (h:Herb {name:$herb})
                MERGE (d:DOI {url:$doi})
                MERGE (h)-[:HAS_DOI]->(d)
            """,
            herb=herb,
            doi=doi)

print("✅ References Imported")

driver.close()