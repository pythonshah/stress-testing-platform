import { useState, useEffect } from "react";
import Plot from "react-plotly.js";

const API =
  "https://9364bb3e-37ff-488e-92e2-9920173de3f5-00-7nt8cti2ylyy.worf.replit.dev";
const PRESETS = ["2008_gfc", "covid_19", "rate_hike_300bp", "risk_off"];
const DOMAINS = [
  "All",
  "Market Risk",
  "Credit Risk",
  "Treasury",
  "Sustainability",
  "Capital Planning",
];
const ENTITIES = ["All", "LE-A", "LE-B", "LE-C"];

const DOMAIN_COLORS: Record<string, string> = {
  "Market Risk": "#4299e1",
  "Credit Risk": "#fc8181",
  Treasury: "#f6ad55",
  Sustainability: "#68d391",
  "Capital Planning": "#b794f4",
};

const DEFAULT: any = {
  equity_shock: -0.2,
  interest_rate_shock: 0.01,
  fx_shock: -0.1,
  credit_spread_shock: 0.008,
  property_shock: -0.15,
  collateral_haircut: 0.1,
  scenario_name: "Custom",
};

export default function App() {
  const [shocks, setShocks] = useState(DEFAULT);
  const [results, setResults] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [activePreset, setActivePreset] = useState("Custom");
  const [riskMode, setRiskMode] = useState<"on" | "off">("on");
  const [domainFilter, setDomainFilter] = useState("All");
  const [entityFilter, setEntityFilter] = useState("All");

  const runStress = async (s = shocks) => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/run-stress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(s),
      });
      setResults(await res.json());
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const loadPreset = async (name: string) => {
    setActivePreset(name);
    const res = await fetch(`${API}/presets/${name}`);
    const p = await res.json();
    const ns = { ...p, scenario_name: name };
    setShocks(ns);
    runStress(ns);
  };

  const toggleRisk = (mode: "on" | "off") => {
    setRiskMode(mode);
    if (mode === "off") {
      const s = {
        equity_shock: -0.35,
        interest_rate_shock: -0.008,
        fx_shock: -0.08,
        credit_spread_shock: 0.02,
        property_shock: -0.18,
        collateral_haircut: 0.2,
        scenario_name: "Risk-Off",
      };
      setShocks(s);
      setActivePreset("Custom");
      runStress(s);
    } else {
      const s = {
        equity_shock: 0.05,
        interest_rate_shock: 0.005,
        fx_shock: 0.03,
        credit_spread_shock: -0.002,
        property_shock: 0.02,
        collateral_haircut: 0.03,
        scenario_name: "Risk-On",
      };
      setShocks(s);
      setActivePreset("Custom");
      runStress(s);
    }
  };

  useEffect(() => {
    runStress();
  }, []);

  const update = (key: string, val: number) => {
    const u = { ...shocks, [key]: val, scenario_name: "Custom" };
    setShocks(u);
    setActivePreset("Custom");
    runStress(u);
  };

  const fmt = (n: number) => `$${Math.round(n).toLocaleString()}M`;
  const pct = (n: number, dec = 1) => `${(n * 100).toFixed(dec)}%`;

  const filteredPositions =
    results?.positions?.filter((p: any) => {
      const domainOk = domainFilter === "All" || p.domain === domainFilter;
      const entityOk =
        entityFilter === "All" || p.legal_entity === entityFilter;
      return domainOk && entityOk;
    }) || [];

  const sliders = [
    {
      label: "Equity shock",
      key: "equity_shock",
      min: -60,
      max: 20,
      scale: 100,
      suffix: "%",
    },
    {
      label: "Rate shock",
      key: "interest_rate_shock",
      min: -200,
      max: 400,
      scale: 10000,
      suffix: "bp",
    },
    {
      label: "FX shock",
      key: "fx_shock",
      min: -30,
      max: 30,
      scale: 100,
      suffix: "%",
    },
    {
      label: "Credit spread",
      key: "credit_spread_shock",
      min: -100,
      max: 500,
      scale: 10000,
      suffix: "bp",
    },
    {
      label: "Property shock",
      key: "property_shock",
      min: -40,
      max: 20,
      scale: 100,
      suffix: "%",
    },
    {
      label: "Collateral haircut",
      key: "collateral_haircut",
      min: 0,
      max: 50,
      scale: 100,
      suffix: "%",
    },
  ];

  const s = {
    page: {
      fontFamily: "'Inter',system-ui,sans-serif",
      background: "#0f172a",
      minHeight: "100vh",
      color: "#e2e8f0",
    },
    card: {
      background: "#1e293b",
      borderRadius: 12,
      border: "1px solid #334155",
      padding: 16,
    },
    label: {
      fontSize: 11,
      color: "#94a3b8",
      textTransform: "uppercase" as const,
      letterSpacing: 1,
      marginBottom: 4,
    },
    badge: (color: string) => ({
      background: color + "22",
      color,
      padding: "2px 8px",
      borderRadius: 10,
      fontSize: 11,
      fontWeight: 600,
    }),
  };

  return (
    <div style={s.page}>
      {/* Header */}
      <div
        style={{
          background: "linear-gradient(135deg,#1e3a5f,#0f172a)",
          padding: "16px 24px",
          borderBottom: "1px solid #334155",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          <div style={{ fontSize: 18, fontWeight: 700, color: "white" }}>
            Financial Stress Testing Platform
          </div>
          <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>
            Real-time portfolio risk analysis — v1.0.0
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: "#4ade80",
            }}
          />
          <span style={{ fontSize: 12, color: "#4ade80" }}>API Live</span>
        </div>
      </div>

      <div style={{ padding: 20, maxWidth: 1200, margin: "0 auto" }}>
        {/* Risk-On / Risk-Off Toggle */}
        <div
          style={{
            ...s.card,
            marginBottom: 16,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap" as const,
            gap: 12,
          }}
        >
          <div>
            <div style={s.label}>Market mode</div>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                onClick={() => toggleRisk("on")}
                style={{
                  padding: "8px 20px",
                  borderRadius: 8,
                  border: "none",
                  cursor: "pointer",
                  fontWeight: 600,
                  fontSize: 13,
                  background: riskMode === "on" ? "#4ade80" : "#1e293b",
                  color: riskMode === "on" ? "#0f172a" : "#64748b",
                  border: `1px solid ${
                    riskMode === "on" ? "#4ade80" : "#334155"
                  }`,
                }}
              >
                Risk-On
              </button>
              <button
                onClick={() => toggleRisk("off")}
                style={{
                  padding: "8px 20px",
                  borderRadius: 8,
                  border: "none",
                  cursor: "pointer",
                  fontWeight: 600,
                  fontSize: 13,
                  background: riskMode === "off" ? "#f87171" : "#1e293b",
                  color: riskMode === "off" ? "#0f172a" : "#64748b",
                  border: `1px solid ${
                    riskMode === "off" ? "#f87171" : "#334155"
                  }`,
                }}
              >
                Risk-Off
              </button>
            </div>
          </div>

          {/* Scenario Presets */}
          <div>
            <div style={s.label}>Scenario presets</div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" as const }}>
              {["Custom", ...PRESETS].map((p) => (
                <button
                  key={p}
                  onClick={() => (p === "Custom" ? runStress() : loadPreset(p))}
                  style={{
                    padding: "6px 14px",
                    borderRadius: 8,
                    border: `1px solid ${
                      activePreset === p ? "#818cf8" : "#334155"
                    }`,
                    cursor: "pointer",
                    fontSize: 12,
                    fontWeight: 500,
                    background: activePreset === p ? "#818cf833" : "#1e293b",
                    color: activePreset === p ? "#818cf8" : "#94a3b8",
                  }}
                >
                  {p
                    .replace(/_/g, " ")
                    .replace(/\b\w/g, (l) => l.toUpperCase())}
                </button>
              ))}
              {loading && (
                <span
                  style={{
                    fontSize: 12,
                    color: "#f59e0b",
                    alignSelf: "center",
                  }}
                >
                  Calculating...
                </span>
              )}
            </div>
          </div>

          {/* Filters */}
          <div style={{ display: "flex", gap: 12 }}>
            <div>
              <div style={s.label}>Domain filter</div>
              <select
                value={domainFilter}
                onChange={(e) => setDomainFilter(e.target.value)}
                style={{
                  background: "#0f172a",
                  color: "#e2e8f0",
                  border: "1px solid #334155",
                  borderRadius: 8,
                  padding: "6px 10px",
                  fontSize: 12,
                }}
              >
                {DOMAINS.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <div style={s.label}>Legal entity</div>
              <select
                value={entityFilter}
                onChange={(e) => setEntityFilter(e.target.value)}
                style={{
                  background: "#0f172a",
                  color: "#e2e8f0",
                  border: "1px solid #334155",
                  borderRadius: 8,
                  padding: "6px 10px",
                  fontSize: 12,
                }}
              >
                {ENTITIES.map((e) => (
                  <option key={e}>{e}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div
          style={{ display: "grid", gridTemplateColumns: "260px 1fr", gap: 16 }}
        >
          {/* Scenario Builder */}
          <div style={{ ...s.card, height: "fit-content" }}>
            <div
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: "#e2e8f0",
                marginBottom: 16,
              }}
            >
              Scenario builder
            </div>
            {sliders.map(({ label, key, min, max, scale, suffix }) => {
              const raw = Math.round((shocks as any)[key] * scale);
              const color =
                raw < 0 ? "#f87171" : raw > 50 ? "#fbbf24" : "#4ade80";
              return (
                <div key={key} style={{ marginBottom: 14 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 12,
                      marginBottom: 4,
                    }}
                  >
                    <span style={{ color: "#94a3b8" }}>{label}</span>
                    <span style={{ fontWeight: 700, color }}>
                      {raw > 0 ? "+" : ""}
                      {raw}
                      {suffix}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={min}
                    max={max}
                    step="1"
                    value={raw}
                    onChange={(e) =>
                      update(key, parseInt(e.target.value) / scale)
                    }
                    style={{
                      width: "100%",
                      accentColor: "#818cf8",
                      cursor: "pointer",
                    }}
                  />
                </div>
              );
            })}
          </div>

          {/* Right Panel */}
          <div>
            {results && (
              <>
                {/* KPI Cards */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr 1fr 1fr",
                    gap: 12,
                    marginBottom: 16,
                  }}
                >
                  {[
                    {
                      label: "Total exposure",
                      value: fmt(results.summary.total_exposure),
                      color: "#818cf8",
                    },
                    {
                      label: "Total stressed EL",
                      value: fmt(results.summary.total_stressed_el),
                      color: "#f87171",
                    },
                    {
                      label: "Loss / exposure",
                      value: pct(results.summary.loss_ratio),
                      color:
                        results.summary.loss_ratio > 0.06
                          ? "#f87171"
                          : "#fbbf24",
                    },
                    {
                      label: "EL vs base",
                      value: `+${results.summary.el_increase_pct.toFixed(0)}%`,
                      color: "#fb923c",
                    },
                  ].map((c) => (
                    <div
                      key={c.label}
                      style={{ ...s.card, borderTop: `3px solid ${c.color}` }}
                    >
                      <div style={s.label}>{c.label}</div>
                      <div
                        style={{
                          fontSize: 22,
                          fontWeight: 700,
                          color: c.color,
                        }}
                      >
                        {c.value}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Charts Row */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 16,
                    marginBottom: 16,
                  }}
                >
                  {/* Bar Chart */}
                  <div style={s.card}>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: "#e2e8f0",
                        marginBottom: 8,
                      }}
                    >
                      EL by risk domain
                    </div>
                    <Plot
                      data={[
                        {
                          type: "bar",
                          x: results.by_domain.map((d: any) =>
                            d.domain.replace(" ", "\n")
                          ),
                          y: results.by_domain.map((d: any) => d.domain_el),
                          marker: {
                            color: results.by_domain.map(
                              (d: any) => DOMAIN_COLORS[d.domain] || "#888"
                            ),
                          },
                          text: results.by_domain.map(
                            (d: any) => `$${Math.round(d.domain_el)}M`
                          ),
                          textposition: "outside",
                          textfont: { color: "#e2e8f0", size: 11 },
                        },
                      ]}
                      layout={{
                        height: 200,
                        margin: { t: 10, b: 60, l: 40, r: 10 },
                        paper_bgcolor: "transparent",
                        plot_bgcolor: "transparent",
                        yaxis: {
                          gridcolor: "#334155",
                          color: "#64748b",
                          tickfont: { color: "#64748b" },
                        },
                        xaxis: {
                          color: "#64748b",
                          tickfont: { color: "#64748b", size: 10 },
                        },
                      }}
                      config={{ displayModeBar: false }}
                      style={{ width: "100%" }}
                    />
                  </div>

                  {/* Pie Chart */}
                  <div style={s.card}>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: "#e2e8f0",
                        marginBottom: 8,
                      }}
                    >
                      Loss distribution
                    </div>
                    <Plot
                      data={[
                        {
                          type: "pie",
                          labels: results.by_domain.map((d: any) => d.domain),
                          values: results.by_domain.map(
                            (d: any) => d.domain_el
                          ),
                          marker: {
                            colors: results.by_domain.map(
                              (d: any) => DOMAIN_COLORS[d.domain] || "#888"
                            ),
                          },
                          hole: 0.4,
                          textfont: { color: "white", size: 11 },
                          hovertemplate:
                            "%{label}<br>$%{value:.1f}M<extra></extra>",
                        },
                      ]}
                      layout={{
                        height: 200,
                        margin: { t: 10, b: 10, l: 10, r: 10 },
                        paper_bgcolor: "transparent",
                        showlegend: false,
                      }}
                      config={{ displayModeBar: false }}
                      style={{ width: "100%" }}
                    />
                  </div>
                </div>

                {/* Position Table */}
                <div style={s.card}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 12,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: "#e2e8f0",
                      }}
                    >
                      Position breakdown
                    </div>
                    <div style={{ fontSize: 12, color: "#64748b" }}>
                      {filteredPositions.length} positions
                    </div>
                  </div>
                  <div style={{ overflowX: "auto" as const }}>
                    <table
                      style={{
                        width: "100%",
                        borderCollapse: "collapse" as const,
                        fontSize: 12,
                      }}
                    >
                      <thead>
                        <tr style={{ borderBottom: "1px solid #334155" }}>
                          {[
                            "Position",
                            "Domain",
                            "Entity",
                            "Exposure",
                            "Base EL",
                            "Stressed EL",
                            "Change",
                            "Risk bar",
                          ].map((h) => (
                            <th
                              key={h}
                              style={{
                                padding: "8px 10px",
                                textAlign: "left" as const,
                                color: "#64748b",
                                fontWeight: 500,
                              }}
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {filteredPositions.map((p: any, i: number) => {
                          const maxEl = Math.max(
                            ...filteredPositions.map((x: any) => x.stressed_el)
                          );
                          const barW = Math.round(
                            (p.stressed_el / maxEl) * 100
                          );
                          const dc = DOMAIN_COLORS[p.domain] || "#888";
                          return (
                            <tr
                              key={p.id}
                              style={{
                                borderBottom: "1px solid #1e293b",
                                background:
                                  i % 2 === 0 ? "transparent" : "#0f172a44",
                              }}
                            >
                              <td
                                style={{
                                  padding: "10px",
                                  fontWeight: 500,
                                  color: "#e2e8f0",
                                }}
                              >
                                {p.name}
                              </td>
                              <td style={{ padding: "10px" }}>
                                <span style={s.badge(dc)}>{p.domain}</span>
                              </td>
                              <td style={{ padding: "10px", color: "#64748b" }}>
                                {p.legal_entity}
                              </td>
                              <td style={{ padding: "10px", color: "#94a3b8" }}>
                                {fmt(p.exposure)}
                              </td>
                              <td style={{ padding: "10px", color: "#64748b" }}>
                                {fmt(p.base_el)}
                              </td>
                              <td
                                style={{
                                  padding: "10px",
                                  fontWeight: 700,
                                  color: "#f87171",
                                }}
                              >
                                {fmt(p.stressed_el)}
                              </td>
                              <td
                                style={{
                                  padding: "10px",
                                  color: "#fbbf24",
                                  fontWeight: 600,
                                }}
                              >
                                +{p.el_increase_pct.toFixed(0)}%
                              </td>
                              <td style={{ padding: "10px", minWidth: 80 }}>
                                <div
                                  style={{
                                    background: "#334155",
                                    borderRadius: 4,
                                    height: 6,
                                  }}
                                >
                                  <div
                                    style={{
                                      width: `${barW}%`,
                                      height: 6,
                                      borderRadius: 4,
                                      background: dc,
                                      transition: "width 0.3s",
                                    }}
                                  />
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
