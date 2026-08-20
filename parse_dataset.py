import csv
import json
import os
import re

def parse_workbook(csv_path):
    herbs = {}
    drugs = {}
    compounds = {}
    enzymes = {}
    transporters = {}
    targets = {}
    references = {}
    interactions = []

    nodes = []
    edges = []
    node_set = set()

    def add_node(node_id, label, name, properties=None):
        if node_id not in node_set:
            node_set.add(node_id)
            node_data = {
                "id": node_id,
                "label": label,
                "name": name,
                "type": label
            }
            if properties:
                node_data.update(properties)
            nodes.append(node_data)

    def add_edge(source, target, relationship, label=None, properties=None):
        edge_data = {
            "id": f"{source}->{relationship}->{target}",
            "source": source,
            "target": target,
            "relationship": relationship,
            "label": label or relationship
        }
        if properties:
            edge_data.update(properties)
        edges.append(edge_data)

    with open(csv_path, mode='r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for idx, row in enumerate(reader):
            sl_no = row.get("Sl.No", "").strip() or str(idx + 1)
            herb_name = row.get("Common Name", "").strip()
            botanical = row.get("Botanical Name", "").strip()

            if not herb_name:
                continue

            herb_id = f"HERB_{re.sub(r'[^a-zA-Z0-9]', '_', herb_name.upper())}"
            add_node(herb_id, "Herb", herb_name, {
                "botanicalName": botanical,
                "geographicalDistribution": row.get("Geographical Distribution", "").strip(),
                "plantParts": row.get("Beneficial / Medicinal Plant Parts Used", "").strip(),
                "traditionalUses": row.get("Traditional Medicinal Uses", "").strip(),
                "traditionalSystems": row.get("Traditional Systems", "").strip(),
            })

            if herb_name not in herbs:
                herbs[herb_name] = {
                    "id": herb_id,
                    "name": herb_name,
                    "botanicalName": botanical,
                    "distribution": row.get("Geographical Distribution", "").strip(),
                    "partsUsed": row.get("Beneficial / Medicinal Plant Parts Used", "").strip(),
                    "uses": row.get("Traditional Medicinal Uses", "").strip(),
                    "systems": row.get("Traditional Systems", "").strip(),
                    "compounds": [],
                    "interactingDrugs": [],
                    "cypEffects": row.get("Effect on Enzymes/Transporters", "").strip(),
                    "pgpEffects": row.get("Transporters Involved", "").strip(),
                    "contraindications": row.get("Contraindicated Drug Classes", "").strip(),
                    "toxicity": row.get("Toxicity Concerns", "").strip(),
                    "evidenceLevel": row.get("Clinical Relevance", "").strip(),
                    "pmid": row.get("PMID 1", "").strip(),
                    "doi": row.get("DOI URL", "").strip() or row.get("DOI URL 1", "").strip()
                }

            # Compounds
            compounds_str = row.get("Active Constituent(s) Implicated in Interaction", "").strip()
            comp_class = row.get("Phytochemical Class", "").strip()
            compound_list = [c.strip() for c in compounds_str.split(",") if c.strip() and c.strip().lower() != "nan"]
            for comp in compound_list:
                comp_id = f"COMP_{re.sub(r'[^a-zA-Z0-9]', '_', comp.upper())}"
                add_node(comp_id, "Compound", comp, {"phytochemicalClass": comp_class})
                add_edge(herb_id, comp_id, "CONTAINS", "Contains")
                if comp not in herbs[herb_name]["compounds"]:
                    herbs[herb_name]["compounds"].append(comp)
                if comp not in compounds:
                    compounds[comp] = {"id": comp_id, "name": comp, "class": comp_class, "herbs": [herb_name]}
                elif herb_name not in compounds[comp]["herbs"]:
                    compounds[comp]["herbs"].append(herb_name)

            # Interacting Drugs
            drugs_str = row.get("Interacting Drug(s) / Drug Class", "").strip()
            drug_category = row.get("Therapeutic Category of Drug", "").strip()
            drug_list = [d.strip() for d in drugs_str.split(",") if d.strip() and d.strip().lower() != "nan"]
            for drug in drug_list:
                drug_id = f"DRUG_{re.sub(r'[^a-zA-Z0-9]', '_', drug.upper())}"
                add_node(drug_id, "Drug", drug, {"category": drug_category})
                add_edge(herb_id, drug_id, "INTERACTS_WITH", "Interacts With", {
                    "severity": row.get("Severity of Interaction", "").strip(),
                    "mechanism": row.get("Mechanism of Interaction", "").strip()
                })
                if drug not in herbs[herb_name]["interactingDrugs"]:
                    herbs[herb_name]["interactingDrugs"].append(drug)
                if drug not in drugs:
                    drugs[drug] = {
                        "id": drug_id,
                        "name": drug,
                        "category": drug_category,
                        "metabolism": row.get("Enzymes Involved", "").strip(),
                        "knownInteractions": [herb_name],
                        "severity": row.get("Severity of Interaction", "").strip(),
                        "recommendation": row.get("Clinical Relevance", "").strip(),
                        "monitoring": row.get("Risk Factors", "").strip()
                    }
                elif herb_name not in drugs[drug]["knownInteractions"]:
                    drugs[drug]["knownInteractions"].append(herb_name)

            # Enzymes
            enzymes_str = row.get("Enzymes Involved", "").strip()
            enzyme_list = [e.strip() for e in enzymes_str.split(",") if e.strip() and e.strip().lower() != "nan"]
            effect_enz = row.get("Effect on Enzymes/Transporters", "").strip()
            for enz in enzyme_list:
                enz_id = f"CYP_{re.sub(r'[^a-zA-Z0-9]', '_', enz.upper())}"
                add_node(enz_id, "CYPEnzyme", enz, {"effect": effect_enz})
                add_edge(herb_id, enz_id, "MODULATES_ENZYME", effect_enz or "Modulates")
                for drug in drug_list:
                    drug_id = f"DRUG_{re.sub(r'[^a-zA-Z0-9]', '_', drug.upper())}"
                    add_edge(enz_id, drug_id, "METABOLIZES", "Metabolizes")
                if enz not in enzymes:
                    enzymes[enz] = {
                        "id": enz_id,
                        "name": enz,
                        "effect": effect_enz,
                        "affectedHerbs": [herb_name],
                        "affectedDrugs": drug_list,
                        "strength": row.get("Effect on PK Parameters", "").strip()
                    }
                else:
                    if herb_name not in enzymes[enz]["affectedHerbs"]:
                        enzymes[enz]["affectedHerbs"].append(herb_name)
                    for d in drug_list:
                        if d not in enzymes[enz]["affectedDrugs"]:
                            enzymes[enz]["affectedDrugs"].append(d)

            # Transporters
            trans_str = row.get("Transporters Involved", "").strip()
            trans_list = [t.strip() for t in trans_str.split(",") if t.strip() and t.strip().lower() != "nan"]
            for trans in trans_list:
                trans_id = f"TRANS_{re.sub(r'[^a-zA-Z0-9]', '_', trans.upper())}"
                add_node(trans_id, "Transporter", trans)
                add_edge(herb_id, trans_id, "MODULATES_TRANSPORTER", "Modulates")
                if trans not in transporters:
                    transporters[trans] = {"id": trans_id, "name": trans, "herbs": [herb_name]}
                elif herb_name not in transporters[trans]["herbs"]:
                    transporters[trans]["herbs"].append(herb_name)

            # Targets
            target_str = row.get("Pharmacodynamic Target", "").strip()
            target_list = [t.strip() for t in target_str.split(",") if t.strip() and t.strip().lower() != "nan"]
            for tgt in target_list:
                tgt_id = f"TGT_{re.sub(r'[^a-zA-Z0-9]', '_', tgt.upper())}"
                add_node(tgt_id, "Target", tgt)
                add_edge(herb_id, tgt_id, "TARGETS", "Targets")
                if tgt not in targets:
                    targets[tgt] = {
                        "id": tgt_id,
                        "name": tgt,
                        "gene": f"Gene_{tgt.replace(' ', '_')}",
                        "pathway": row.get("Mechanism of Interaction", "").strip(),
                        "associatedHerbs": [herb_name],
                        "associatedDrugs": drug_list,
                        "associatedCompounds": compound_list
                    }
                else:
                    if herb_name not in targets[tgt]["associatedHerbs"]:
                        targets[tgt]["associatedHerbs"].append(herb_name)
                    for d in drug_list:
                        if d not in targets[tgt]["associatedDrugs"]:
                            targets[tgt]["associatedDrugs"].append(d)

            # References
            pmid = row.get("PMID 1", "").strip()
            doi = row.get("DOI URL", "").strip() or row.get("DOI URL 1", "").strip()
            ref_title = row.get("Reference Title", "").strip()
            journal = row.get("Journal / Source", "").strip()
            year = row.get("Reference Year", "").strip()
            if pmid or doi or ref_title:
                ref_key = pmid or doi or ref_title
                ref_id = f"REF_{re.sub(r'[^a-zA-Z0-9]', '_', ref_key.upper())[:30]}"
                add_node(ref_id, "Reference", ref_title or f"PMID: {pmid}", {
                    "pmid": pmid,
                    "doi": doi,
                    "journal": journal,
                    "year": year
                })
                add_edge(herb_id, ref_id, "CITED_IN", "Cited In")
                references[ref_key] = {
                    "id": ref_id,
                    "pmid": pmid,
                    "doi": doi,
                    "title": ref_title,
                    "journal": journal,
                    "year": year,
                    "evidenceLevel": row.get("Verification Status", "").strip() or "Verified",
                    "studyType": "In Vivo / Clinical" if "human" in ref_title.lower() or "clinical" in ref_title.lower() else "Preclinical / In Vitro",
                    "herb": herb_name,
                    "drug": ", ".join(drug_list)
                }

            # Detailed Interaction Record
            interactions.append({
                "id": f"INT_{sl_no}",
                "slNo": sl_no,
                "herb": herb_name,
                "botanicalName": botanical,
                "compounds": compound_list,
                "drugs": drug_list,
                "drugCategory": drug_category,
                "type": row.get("Type of Interaction", "").strip(),
                "direction": row.get("Direction of Interaction", "").strip(),
                "clinicalEffect": row.get("Interaction Outcome / Clinical Effect", "").strip(),
                "severity": row.get("Severity of Interaction", "").strip(),
                "clinicalRelevance": row.get("Clinical Relevance", "").strip(),
                "mechanism": row.get("Mechanism of Interaction", "").strip(),
                "enzymes": enzyme_list,
                "transporters": trans_list,
                "targets": target_list,
                "pkEffect": row.get("Effect on PK Parameters", "").strip(),
                "biomarkerEffect": row.get("Effect on Biomarkers", "").strip(),
                "adverseEvents": row.get("Adverse Events Reported", "").strip(),
                "seriousAdverseEvents": row.get("Serious Adverse Events", "").strip(),
                "riskFactors": row.get("Risk Factors", "").strip(),
                "contraindications": row.get("Contraindicated Drug Classes", "").strip(),
                "specialPopulations": row.get("Special Population Risk", "").strip(),
                "toxicity": row.get("Toxicity Concerns", "").strip(),
                "year": year,
                "title": ref_title,
                "journal": journal,
                "pmid": pmid,
                "doi": doi,
                "reviewer": row.get("Reviewer Name", "").strip(),
                "notes": row.get("Notes / Comments", "").strip(),
                "verificationStatus": row.get("Verification Status", "").strip()
            })

    output_data = {
        "summary": {
            "totalHerbs": len(herbs),
            "totalDrugs": len(drugs),
            "totalCompounds": len(compounds),
            "totalInteractions": len(interactions),
            "totalTargets": len(targets),
            "totalReferences": len(references),
            "cypEnzymesCovered": len(enzymes),
            "pgpInteractions": len(transporters)
        },
        "herbs": list(herbs.values()),
        "drugs": list(drugs.values()),
        "compounds": list(compounds.values()),
        "enzymes": list(enzymes.values()),
        "transporters": list(transporters.values()),
        "targets": list(targets.values()),
        "references": list(references.values()),
        "interactions": interactions,
        "graph": {
            "nodes": nodes,
            "edges": edges
        }
    }
    return output_data

if __name__ == "__main__":
    csv_path = "Workbook1.csv"
    data = parse_workbook(csv_path)
    os.makedirs("src/data", exist_ok=True)
    os.makedirs("backend/data", exist_ok=True)
    with open("src/data/kg_data.json", "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)
    with open("backend/data/kg_data.json", "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)
    print(f"✅ Successfully parsed {len(data['interactions'])} interactions!")
    print(f"📊 Summary: {data['summary']}")
