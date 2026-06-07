import { useEffect, useState } from "react";
import "./App.css";

type AvocadoIndex = {
  indexName: string;
  origin: string;
  variety: string;
  size: string;
  packageType: string;
  currency: "USD" | "MXN";
  pricePerKg: number;
  pricePerCarton: number;
  lowPricePerCarton: number;
  highPricePerCarton: number;
  observationCount: number;
  confidenceScore: number;
  marketStatus: "Falling" | "Stable" | "Rising";
  recommendation: string;
};

type EntryForm = {
  originState: string;
  variety: string;
  grade: string;
  size: string;
  packageType: string;
  packageWeightKg: string;
  marketType: string;
  marketName: string;
  price: string;
  currency: "USD" | "MXN";
  unit: "kg" | "carton" | "lb";
  volumePackages: string;
  sourceType: string;
};

const initialForm: EntryForm = {
  originState: "Michoacán",
  variety: "Hass",
  grade: "Export",
  size: "48s",
  packageType: "2-layer carton",
  packageWeightKg: "11.3",
  marketType: "export",
  marketName: "Export Market U.S. & Intl.",
  price: "38.76",
  currency: "USD",
  unit: "carton",
  volumePackages: "300",
  sourceType: "exporter",
};

const API_URL = "http://localhost:3001";

function App() {
  const [index, setIndex] = useState<AvocadoIndex | null>(null);
  const [form, setForm] = useState<EntryForm>(initialForm);
  const [loading, setLoading] = useState(false);

  async function loadIndex() {
    const response = await fetch(`${API_URL}/api/index/mexico-avocado`);
    const data = await response.json();
    setIndex(data);
  }

  async function submitEntry(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);

    await fetch(`${API_URL}/api/entries`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(form),
    });

    await loadIndex();

    setLoading(false);
  }

  useEffect(() => {
    loadIndex();
  }, []);

  const currencySymbol = index?.currency === "MXN" ? "MXN " : "$";

  return (
    <main className="page">
      <aside className="sidebar">
        <div className="logo">
          <div className="logoMark">T</div>
          <div>
            <strong>TerraXpert</strong>
            <span>Prices</span>
          </div>
        </div>

        <nav>
          <a className="active">Dashboard</a>
          <a>Price Indexes</a>
          <a>Raw Price Entries</a>
          <a>Markets</a>
          <a>Reports</a>
        </nav>
      </aside>

      <section className="content">
        <header className="topbar">
          <div>
            <h1>Mexico Hass Avocado Export Index</h1>
            <p>Live MVP price index for export-grade Mexican Hass avocados.</p>
          </div>
          <button onClick={loadIndex}>Refresh</button>
        </header>

        {index && (
          <section className="indexCard">
            <div>
              <span className="badge">Current Index Price</span>
              <h2>
                {currencySymbol}
                {index.pricePerCarton.toFixed(2)}
                <small> / {index.packageType}</small>
              </h2>
              <p className="kgPrice">
                {currencySymbol}
                {index.pricePerKg.toFixed(2)} / kg
              </p>
            </div>

            <div className="cardGrid">
              <div>
                <span>Market Range</span>
                <strong>
                  {currencySymbol}
                  {index.lowPricePerCarton.toFixed(2)} – {currencySymbol}
                  {index.highPricePerCarton.toFixed(2)}
                </strong>
              </div>

              <div>
                <span>Status</span>
                <strong>{index.marketStatus}</strong>
              </div>

              <div>
                <span>Confidence</span>
                <strong>{Math.round(index.confidenceScore * 100)}%</strong>
              </div>

              <div>
                <span>Observations</span>
                <strong>{index.observationCount}</strong>
              </div>
            </div>

            <p className="recommendation">{index.recommendation}</p>
          </section>
        )}

        <section className="formSection">
          <div>
            <h2>New Price Observation</h2>
            <p>Add a new avocado market price entry.</p>
          </div>

          <form onSubmit={submitEntry} className="formGrid">
            <label>
              Origin State
              <select
                value={form.originState}
                onChange={(e) =>
                  setForm({ ...form, originState: e.target.value })
                }
              >
                <option>Michoacán</option>
                <option>Jalisco</option>
                <option>Other</option>
              </select>
            </label>

            <label>
              Variety
              <select
                value={form.variety}
                onChange={(e) => setForm({ ...form, variety: e.target.value })}
              >
                <option>Hass</option>
                <option>Fuerte</option>
              </select>
            </label>

            <label>
              Grade
              <select
                value={form.grade}
                onChange={(e) => setForm({ ...form, grade: e.target.value })}
              >
                <option>Export</option>
                <option>Grade 1</option>
                <option>Grade 2</option>
              </select>
            </label>

            <label>
              Size
              <select
                value={form.size}
                onChange={(e) => setForm({ ...form, size: e.target.value })}
              >
                <option>36s</option>
                <option>40s</option>
                <option>48s</option>
                <option>60s</option>
                <option>70s</option>
              </select>
            </label>

            <label>
              Package Type
              <input
                value={form.packageType}
                onChange={(e) =>
                  setForm({ ...form, packageType: e.target.value })
                }
              />
            </label>

            <label>
              Package Weight Kg
              <input
                value={form.packageWeightKg}
                onChange={(e) =>
                  setForm({ ...form, packageWeightKg: e.target.value })
                }
              />
            </label>

            <label>
              Market Type
              <select
                value={form.marketType}
                onChange={(e) =>
                  setForm({ ...form, marketType: e.target.value })
                }
              >
                <option value="farmgate">Farmgate</option>
                <option value="packing_house">Packing House</option>
                <option value="wholesale">Wholesale</option>
                <option value="export">Export</option>
              </select>
            </label>

            <label>
              Market Name
              <input
                value={form.marketName}
                onChange={(e) =>
                  setForm({ ...form, marketName: e.target.value })
                }
              />
            </label>

            <label>
              Price
              <input
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
            </label>

            <label>
              Currency
              <select
                value={form.currency}
                onChange={(e) =>
                  setForm({
                    ...form,
                    currency: e.target.value as "USD" | "MXN",
                  })
                }
              >
                <option>USD</option>
                <option>MXN</option>
              </select>
            </label>

            <label>
              Unit
              <select
                value={form.unit}
                onChange={(e) =>
                  setForm({
                    ...form,
                    unit: e.target.value as "kg" | "carton" | "lb",
                  })
                }
              >
                <option value="carton">Carton</option>
                <option value="kg">Kg</option>
                <option value="lb">Lb</option>
              </select>
            </label>

            <label>
              Volume Packages
              <input
                value={form.volumePackages}
                onChange={(e) =>
                  setForm({ ...form, volumePackages: e.target.value })
                }
              />
            </label>

            <label>
              Source Type
              <select
                value={form.sourceType}
                onChange={(e) =>
                  setForm({ ...form, sourceType: e.target.value })
                }
              >
                <option value="exporter">Exporter</option>
                <option value="packer">Packer</option>
                <option value="trader">Trader</option>
                <option value="market_report">Market Report</option>
                <option value="invoice">Invoice</option>
              </select>
            </label>

            <button className="submitButton" type="submit" disabled={loading}>
              {loading ? "Saving..." : "Save Observation"}
            </button>
          </form>
        </section>
      </section>
    </main>
  );
}

export default App;