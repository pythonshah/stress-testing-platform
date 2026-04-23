from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import pandas as pd
import numpy as np

app = FastAPI(title="Stress Testing API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class ScenarioShocks(BaseModel):
    equity_shock: float = -0.20
    interest_rate_shock: float = 0.01
    fx_shock: float = -0.10
    credit_spread_shock: float = 0.008
    property_shock: float = -0.15
    collateral_haircut: float = 0.10
    scenario_name: Optional[str] = "Custom"

PRESETS = {
    "2008_gfc": {"equity_shock":-0.45,"interest_rate_shock":-0.01,"fx_shock":-0.15,"credit_spread_shock":0.035,"property_shock":-0.30,"collateral_haircut":0.25},
    "covid_19": {"equity_shock":-0.35,"interest_rate_shock":-0.005,"fx_shock":-0.08,"credit_spread_shock":0.02,"property_shock":-0.10,"collateral_haircut":0.15},
    "rate_hike_300bp": {"equity_shock":-0.10,"interest_rate_shock":0.03,"fx_shock":0.05,"credit_spread_shock":0.008,"property_shock":-0.08,"collateral_haircut":0.08},
    "risk_off": {"equity_shock":-0.25,"interest_rate_shock":-0.008,"fx_shock":-0.05,"credit_spread_shock":0.015,"property_shock":-0.12,"collateral_haircut":0.20}
}

def get_portfolio():
    return pd.DataFrame({
        "id":["P1","P2","P3","P4","P5","P6","P7"],
        "name":["EU Equity portfolio","EUR Corp bonds","Lombard loan book",
                "Residential mortgages","FX derivatives","Infrastructure fund","Tier-1 capital"],
        "domain":["Market Risk","Market Risk","Credit Risk","Credit Risk",
                  "Treasury","Sustainability","Capital Planning"],
        "legal_entity":["LE-A","LE-A","LE-B","LE-B","LE-A","LE-C","LE-A"],
        "exposure":[120,80,95,200,40,60,150],
        "pd":[0.02,0.03,0.04,0.015,0.05,0.025,0.01],
        "lgd":[0.45,0.40,0.35,0.30,0.50,0.40,0.35],
        "sensitivity":["equity","ir,cs","equity,hc","prop","fx","equity","ir"]
    })

def calculate_stress(df, shocks):
    eq=shocks["equity_shock"]; ir=shocks["interest_rate_shock"]
    fx=shocks["fx_shock"]; cs=shocks["credit_spread_shock"]
    prop=shocks["property_shock"]; hc=shocks["collateral_haircut"]
    results = []
    for _, row in df.iterrows():
        pd_m=1.0; lgd_a=0.0; ead_a=1.0
        s=str(row["sensitivity"]).lower()
        if "equity" in s: pd_m*=(1+abs(eq)*1.5); ead_a*=(1+eq*0.3)
        if "ir" in s: pd_m*=(1+ir*8)
        if "cs" in s: pd_m*=(1+cs*6)
        if "fx" in s: ead_a*=(1+fx); pd_m*=(1+abs(fx)*0.5)
        if "prop" in s: ead_a*=(1+prop*0.4); lgd_a+=abs(prop)*0.5
        if "hc" in s: lgd_a+=hc*0.6
        spd=min(row["pd"]*max(pd_m,1.0),0.99)
        slgd=min(row["lgd"]+lgd_a,0.99)
        sead=row["exposure"]*max(ead_a,0.1)
        base_el=row["pd"]*row["lgd"]*row["exposure"]
        stressed_el=spd*slgd*sead
        results.append({
            "id":row["id"],"name":row["name"],"domain":row["domain"],
            "legal_entity":row["legal_entity"],"exposure":round(float(row["exposure"]),2),
            "base_el":round(float(base_el),2),"stressed_el":round(float(stressed_el),2),
            "el_increase_pct":round(float((stressed_el-base_el)/base_el*100),1) if base_el>0 else 0
        })
    return results

@app.get("/")
def root():
    return {"status":"Stress Testing API is running"}

@app.get("/portfolio")
def portfolio():
    return get_portfolio().to_dict(orient="records")

@app.get("/presets")
def presets():
    return list(PRESETS.keys())

@app.get("/presets/{name}")
def get_preset(name: str):
    return PRESETS.get(name, {"error": "not found"})

@app.post("/run-stress")
def run_stress(shocks: ScenarioShocks):
    df = get_portfolio()
    shock_dict = shocks.model_dump()
    positions = calculate_stress(df, shock_dict)
    pos_df = pd.DataFrame(positions)
    total_exposure = float(df["exposure"].sum())
    total_base = float(pos_df["base_el"].sum())
    total_stressed = float(pos_df["stressed_el"].sum())
    by_domain = (pos_df.groupby("domain")["stressed_el"]
                 .sum().reset_index()
                 .rename(columns={"stressed_el":"domain_el"})
                 .to_dict(orient="records"))
    return {
        "summary": {
            "total_exposure": total_exposure,
            "total_base_el": round(total_base,2),
            "total_stressed_el": round(total_stressed,2),
            "loss_ratio": round(total_stressed/total_exposure,4),
            "el_increase_pct": round((total_stressed-total_base)/total_base*100,1)
        },
        "positions": positions,
        "by_domain": by_domain
    }

@app.post("/run-stress/{preset_name}")
def run_stress_preset(preset_name: str):
    if preset_name not in PRESETS:
        return {"error": "Preset not found"}
    shocks = ScenarioShocks(**PRESETS[preset_name])
    return run_stress(shocks)

@app.get("/portfolio/{position_id}")
def get_position(position_id: str):
    df = get_portfolio()
    row = df[df["id"]==position_id]
    if row.empty:
        return {"error": "Position not found"}
    results = {}
    for name, preset in PRESETS.items():
        shocks = ScenarioShocks(**preset)
        stressed = calculate_stress(df, shocks.model_dump())
        for p in stressed:
            if p["id"]==position_id:
                results[name] = p
    return {"position_id": position_id, "scenarios": results}

@app.get("/compare")
def compare_presets():
    df = get_portfolio()
    comparison = []
    for name, preset in PRESETS.items():
        shocks = ScenarioShocks(**preset)
        positions = calculate_stress(df, shocks.model_dump())
        pos_df = pd.DataFrame(positions)
        total_stressed = float(pos_df["stressed_el"].sum())
        by_domain = (pos_df.groupby("domain")["stressed_el"]
                     .sum().reset_index()
                     .rename(columns={"stressed_el":"domain_el"})
                     .to_dict(orient="records"))
        comparison.append({
            "scenario": name,
            "shocks": preset,
            "total_stressed_el": round(total_stressed,2),
            "by_domain": by_domain
        })
    comparison.sort(key=lambda x: x["total_stressed_el"], reverse=True)
    return comparison
