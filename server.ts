import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import crypto from "crypto";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "25mb" }));
app.use(express.urlencoded({ limit: "25mb", extended: true }));

// In-memory fallback / cache ledger entries so demo always works reliably
interface LedgerEntry {
  id: string;
  vendor: string;
  amount: number;
  currency: string;
  category: string;
  date: string;
  source_text: string;
  created_at: string;
}

const memoryLedger: LedgerEntry[] = [];

// Initialize Supabase lazily
let supabaseClient: SupabaseClient | null = null;

function getSupabase(): SupabaseClient | null {
  if (supabaseClient) return supabaseClient;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY;
  if (url && key) {
    try {
      supabaseClient = createClient(url, key);
      console.log("Supabase client initialized successfully.");
    } catch (err) {
      console.warn("Failed to initialize Supabase client:", err);
    }
  }
  return supabaseClient;
}

// Initialize Gemini
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

const EXTRACTION_SYSTEM_INSTRUCTION = `You are a specialized financial receipt and invoice data extractor for an accounting ledger.
Extract exactly these 5 fields from the provided receipt or invoice:
1. amount: Extract the final/total amount paid or due as a numeric value (e.g. 248.50, 8.50), NOT subtotal or tax, when total is available.
2. currency: Detect the currency code or symbol (e.g. "EUR", "USD", "GBP", "CAD", "INR", "JPY", "AUD", etc.).
3. vendor: Extract the clean merchant, supplier, or vendor name.
4. category: Infer a reasonable expense category based on context (e.g. "Software", "Cloud Infrastructure", "Food & Beverage", "Office Supplies", "Travel", "Meals & Entertainment", "Professional Services", "Utilities", "Hardware").
5. date: Extract the receipt/invoice or transaction date in strict ISO format "YYYY-MM-DD".

CRITICAL RULES:
- Identify the final/total amount when a total is clearly available.
- Do not use subtotal when a final total is present.
- Identify the vendor/supplier name.
- Identify the receipt/invoice date.
- Infer a reasonable expense category.
- Use YYYY-MM-DD for the date.
- Do not invent or hallucinate missing information.
- Return null when a value cannot be confidently determined.
- Never fabricate missing financial information.`;

const EXTRACTION_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    amount: {
      type: Type.NUMBER,
      description: "Final total amount as a numeric value. Null if not found.",
    },
    currency: {
      type: Type.STRING,
      description: "Currency code (EUR, USD, etc.) or symbol. Null if not found.",
    },
    vendor: {
      type: Type.STRING,
      description: "Merchant or vendor company name. Null if not found.",
    },
    category: {
      type: Type.STRING,
      description: "Reasonable inferred expense category. Null if not found.",
    },
    date: {
      type: Type.STRING,
      description: "Date in ISO format YYYY-MM-DD. Null if not found.",
    },
  },
};

// 1. API: Parse receipt text or image with Gemini
app.post("/api/parse", async (req, res) => {
  try {
    const { text, image, mimeType } = req.body;

    const isImageMode = Boolean(image);

    if (!isImageMode && (!text || typeof text !== "string" || !text.trim())) {
      return res.status(400).json({ error: "Please paste a receipt or invoice before parsing." });
    }

    if (isImageMode && (typeof image !== "string" || !image.trim())) {
      return res.status(400).json({ error: "Please upload a receipt or invoice image first." });
    }

    const ai = getGeminiClient();

    let contentsPayload: any;
    if (isImageMode) {
      let cleanBase64 = image.trim();
      let detectedMime = mimeType || "image/jpeg";
      if (cleanBase64.startsWith("data:")) {
        const parts = cleanBase64.split(";base64,");
        detectedMime = parts[0].replace("data:", "");
        cleanBase64 = parts[1] || "";
      }

      contentsPayload = [
        {
          inlineData: {
            mimeType: detectedMime,
            data: cleanBase64,
          },
        },
        {
          text: "Extract receipt/invoice data from this image. Follow the schema and extraction instructions.",
        },
      ];
    } else {
      contentsPayload = `Extract receipt data from this text:\n\n${text.trim()}`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: contentsPayload,
      config: {
        systemInstruction: EXTRACTION_SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: EXTRACTION_RESPONSE_SCHEMA,
      },
    });

    const outputText = response.text;
    if (!outputText) {
      const fallbackError = isImageMode
        ? "We couldn't read this receipt. Please try another image or check that the receipt is clear."
        : "We couldn't parse this receipt. Please check the input and try again.";
      return res.status(500).json({ error: fallbackError });
    }

    let parsed;
    try {
      parsed = JSON.parse(outputText.trim());
    } catch {
      const fallbackError = isImageMode
        ? "We couldn't read this receipt. Please try another image or check that the receipt is clear."
        : "We couldn't parse this receipt. Please check the input and try again.";
      return res.status(500).json({ error: fallbackError });
    }

    return res.json({
      amount: parsed.amount ?? null,
      currency: parsed.currency ?? "EUR",
      vendor: parsed.vendor ?? null,
      category: parsed.category ?? null,
      date: parsed.date ?? null,
    });
  } catch (error: any) {
    console.error("Gemini parsing error:", error);
    const isImageMode = Boolean(req.body?.image);
    const defaultMsg = isImageMode
      ? "We couldn't read this receipt. Please try another image or check that the receipt is clear."
      : "We couldn't parse this receipt. Please check the input and try again.";
    return res.status(500).json({
      error: error?.message || defaultMsg,
    });
  }
});

// 2. API: Get ledger entries (newest first)
app.get("/api/ledger", async (req, res) => {
  try {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from("ledger_entries")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data) {
        return res.json({ entries: data, source: "supabase" });
      }
      console.warn("Supabase query error, falling back to local memory store:", error?.message);
    }

    // Fallback to local memory ledger
    const sorted = [...memoryLedger].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    return res.json({ entries: sorted, source: "local" });
  } catch (error: any) {
    console.error("Fetch ledger error:", error);
    return res.status(500).json({ error: "Failed to load ledger entries." });
  }
});

// 3. API: Save approved entry to ledger
app.post("/api/ledger", async (req, res) => {
  try {
    const { vendor, amount, currency, category, date, source_text } = req.body;

    // Server-side validation
    if (!vendor || typeof vendor !== "string" || !vendor.trim()) {
      return res.status(400).json({ error: "Vendor is required." });
    }
    const numAmount = Number(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      return res.status(400).json({ error: "Amount must be a numeric value greater than 0." });
    }
    if (!category || typeof category !== "string" || !category.trim()) {
      return res.status(400).json({ error: "Category is required." });
    }
    if (!date || isNaN(new Date(date).getTime())) {
      return res.status(400).json({ error: "A valid date is required." });
    }

    const newEntry: LedgerEntry = {
      id: crypto.randomUUID(),
      vendor: vendor.trim(),
      amount: Math.round(numAmount * 100) / 100,
      currency: (currency || "EUR").trim(),
      category: category.trim(),
      date: date.trim(),
      source_text: (source_text || "").trim(),
      created_at: new Date().toISOString(),
    };

    let persistedToSupabase = false;
    const supabase = getSupabase();
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from("ledger_entries")
          .insert([newEntry])
          .select();

        if (!error && data && data.length > 0) {
          persistedToSupabase = true;
          // Sync with memory
          memoryLedger.unshift(data[0]);
          return res.json({ entry: data[0], persisted: "supabase" });
        } else {
          console.warn("Supabase insert returned error:", error?.message);
        }
      } catch (err: any) {
        console.warn("Supabase insert exception:", err?.message);
      }
    }

    // Always store in memory store as fallback
    memoryLedger.unshift(newEntry);
    return res.json({ entry: newEntry, persisted: persistedToSupabase ? "supabase" : "local" });
  } catch (error: any) {
    console.error("Save ledger entry error:", error);
    return res.status(500).json({ error: "The entry could not be saved. Please try again." });
  }
});

// 4. API: System Status / Config info for FDE Readout
app.get("/api/status", (req, res) => {
  const hasGemini = Boolean(process.env.GEMINI_API_KEY);
  const hasSupabase = Boolean(process.env.SUPABASE_URL && (process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_KEY));
  return res.json({
    geminiConfigured: hasGemini,
    supabaseConfigured: hasSupabase,
    model: "gemini-3.7-flash",
    timestamp: new Date().toISOString(),
  });
});

// Vite & Static file serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Receipt / Invoice Parser server running on port ${PORT}`);
  });
}

startServer();
