import express from "express";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json());

type Currency = "USD" | "MXN";
type Unit = "kg" | "carton" | "lb";

type SourceType =
  | "farmer"
  | "packer"
  | "exporter"
  | "trader"
  | "market_report"
  | "invoice";

type AvocadoPriceEntry = {
  id: string;
  originCountry: "Mexico";
  originState: string;
  variety: string;
  grade: string;
  size: string;
  packageType: string;
  packageWeightKg: number;
  marketType: string;
  marketName: string;
  price: number;
  currency: Currency;
  unit: Unit;
  volumePackages: number;
  sourceType: SourceType;
  observedAt: string;
};

const LB_TO_KG = 0.453592;

const entries: AvocadoPriceEntry[] = [
  {
    id: "1",
    originCountry: "Mexico",
    originState: "Michoacán",
    variety: "Hass",
    grade: "Export",
    size: "48s",
    packageType: "2-layer carton",
    packageWeightKg: 11.3,
    marketType: "export",
    marketName: "Export Market U.S. & Intl.",
    price: 38.76,
    currency: "USD",
    unit: "carton",
    volumePackages: 300,
    sourceType: "exporter",
    observedAt: new Date().toISOString(),
  },
  {
    id: "2",
    originCountry: "Mexico",
    originState: "Jalisco",
    variety: "Hass",
    grade: "Export",
    size: "48s",
    packageType: "2-layer carton",
    packageWeightKg: 11.3,
    marketType: "export",
    marketName: "Export Market U.S. & Intl.",
    price: 36.75,
    currency: "USD",
    unit: "carton",
    volumePackages: 200,
    sourceType: "packer",
    observedAt: new Date().toISOString(),
  },
];

function round(value: number, decimals = 2): number {
  return Number(value.toFixed(decimals));
}

function normalizeToPricePerKg(entry: AvocadoPriceEntry): number {
  if (entry.unit === "kg") {
    return entry.price;
  }

  if (entry.unit === "carton") {
    return entry.price / entry.packageWeightKg;
  }

  if (entry.unit === "lb") {
    return entry.price / LB_TO_KG;
  }

  throw new Error("Unsupported unit");
}

function getSourceWeight(sourceType: SourceType): number {
  const weights: Record<SourceType, number> = {
    invoice: 1,
    market_report: 0.95,
    exporter: 0.9,
    packer: 0.85,
    trader: 0.75,
    farmer: 0.7,
  };

  return weights[sourceType] ?? 0.5;
}

function getVolumeWeight(volumePackages: number): number {
  if (volumePackages >= 500) return 1;
  if (volumePackages >= 200) return 0.9;
  if (volumePackages >= 50) return 0.75;
  return 0.6;
}

function calculateIndex() {
  const validEntries = entries.filter(
    (entry) =>
      entry.originCountry === "Mexico" &&
      entry.variety.toLowerCase() === "hass" &&
      entry.price > 0 &&
      entry.packageWeightKg > 0
  );

  if (validEntries.length === 0) {
    return null;
  }

  let weightedTotal = 0;
  let totalWeight = 0;

  for (const entry of validEntries) {
    const pricePerKg = normalizeToPricePerKg(entry);
    const weight =
      getSourceWeight(entry.sourceType) * getVolumeWeight(entry.volumePackages);

    weightedTotal += pricePerKg * weight;
    totalWeight += weight;
  }

  const pricePerKg = weightedTotal / totalWeight;
  const packageWeightKg = validEntries[0].packageWeightKg;

  const cartonPrices = validEntries.map((entry) => {
    return normalizeToPricePerKg(entry) * entry.packageWeightKg;
  });

  const pricePerCarton = pricePerKg * packageWeightKg;
  const lowPricePerCarton = Math.min(...cartonPrices);
  const highPricePerCarton = Math.max(...cartonPrices);

  return {
    indexName: "TerraXpert Mexico Hass Avocado Export Index",
    origin: "Mexico",
    variety: "Hass",
    size: "48s",
    packageType: "2-layer carton",
    currency: "USD",
    pricePerKg: round(pricePerKg),
    pricePerCarton: round(pricePerCarton),
    lowPricePerCarton: round(lowPricePerCarton),
    highPricePerCarton: round(highPricePerCarton),
    observationCount: validEntries.length,
    confidenceScore: 0.86,
    marketStatus: "Rising",
    recommendation:
      "Export-grade Hass avocado prices are strong. Sellers may benefit from current market conditions.",
  };
}

app.get("/", (_req, res) => {
  res.json({
    message: "TerraXpert Prices API is running",
  });
});

app.get("/api/entries", (_req, res) => {
  res.json(entries);
});

app.post("/api/entries", (req, res) => {
  const body = req.body;

  const newEntry: AvocadoPriceEntry = {
    id: crypto.randomUUID(),
    originCountry: "Mexico",
    originState: body.originState,
    variety: body.variety,
    grade: body.grade,
    size: body.size,
    packageType: body.packageType,
    packageWeightKg: Number(body.packageWeightKg),
    marketType: body.marketType,
    marketName: body.marketName,
    price: Number(body.price),
    currency: body.currency,
    unit: body.unit,
    volumePackages: Number(body.volumePackages),
    sourceType: body.sourceType,
    observedAt: new Date().toISOString(),
  };

  entries.push(newEntry);

  res.status(201).json(newEntry);
});

app.get("/api/index/mexico-avocado", (_req, res) => {
  const index = calculateIndex();

  if (!index) {
    return res.status(404).json({
      message: "No price entries available",
    });
  }

  return res.json(index);
});

const PORT = 3001;

app.listen(PORT, () => {
  console.log(`TerraXpert Prices API running on http://localhost:${PORT}`);
});