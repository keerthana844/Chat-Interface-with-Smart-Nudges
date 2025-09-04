import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";
import { v4 as uuidv4 } from "uuid";

dotenv.config();

const app = express();
app.use(cors());
app.use(bodyParser.json());

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;
if (!supabaseUrl || !supabaseKey) {
  console.error("Missing SUPABASE_URL or SUPABASE_ANON_KEY env vars");
}
const supabase = createClient(supabaseUrl, supabaseKey);

// Health check
app.get("/health", (_req, res) => {
  res.json({ ok: true, ts: new Date().toISOString() });
});

// Start a chat session
app.post("/session/start", async (req, res) => {
  try {
    const { user_profile, pathway } = req.body || {};
    const sessionId = uuidv4();
    const { error } = await supabase.from("chat_sessions").insert([
      { id: sessionId, user_profile: user_profile || null, pathway: pathway || null },
    ]);
    if (error) throw error;
    res.json({ session_id: sessionId });
  } catch (err) {
    console.error("/session/start error", err);
    res.status(500).json({ error: "Failed to start session" });
  }
});

// Helper: fetch all FAQs and do simple keyword matching
async function matchFaqByMessage(message) {
  const { data: faqs, error } = await supabase.from("faq_entries").select("*");
  if (error) {
    console.error("Supabase faq_entries select error", error);
    return null;
  }
  const normalized = (message || "").toLowerCase();
  let best = null;
  for (const faq of faqs || []) {
    const keywords = Array.isArray(faq.keywords) ? faq.keywords : [];
    const score = keywords.reduce((acc, k) => (normalized.includes(String(k).toLowerCase()) ? acc + 1 : acc), 0);
    if (score > 0 && (!best || score > best.score)) {
      best = { score, faq };
    }
  }
  return best?.faq || null;
}

function nudgesForContext(category, interactionCount) {
  const universal = [
    "Book a free 15-minute consultation",
    "Get personalized testing recommendations",
    "Learn about our comprehensive approach",
  ];
  const byCategory = {
    "Testing & Hormones": [
      "See which tests are right for you",
      "Book a consultation to discuss your results",
      "Learn about our comprehensive testing packages",
      "Ask another question about hormones",
    ],
    "Age & Fertility": [
      "Learn about age-appropriate testing",
      "Book a consultation to discuss your timeline",
      "Explore fertility optimization strategies",
      "Ask more questions about age and fertility",
    ],
    "Health Conditions": [
      "See condition-specific testing recommendations",
      "Book consultation with a fertility expert",
      "Learn about fertility optimization",
      "Ask more questions about this condition",
    ],
    "Lifestyle & Nutrition": [
      "See lifestyle strategies to optimize fertility",
      "Book a consultation for a personalized plan",
      "Learn supplements that can help",
    ],
    "Timeline & Planning": [
      "Learn about planning for your timeline",
      "Book a planning consultation",
      "Take the Fertility Readiness Quiz",
    ],
    "Conception & Ovulation": [
      "Learn timing and ovulation strategies",
      "Book a pre-conception consultation",
      "Ask another question about conception",
    ],
  };
  const base = (category && byCategory[category]) ? byCategory[category] : universal;
  if (interactionCount >= 3) {
    // Add universal conversion nudges
    return Array.from(new Set([ ...base, ...universal ]));
  }
  return base;
}

// Chat message
app.post("/chat/message", async (req, res) => {
  try {
    const { session_id, message } = req.body || {};
    const sessionId = session_id || uuidv4();

    let matched = await matchFaqByMessage(message);
    let reply = matched?.answer || "That's a great question. We'll get an expert to answer personally if it's not in our FAQ yet.";

    // Count prior interactions for universal nudges
    const { count, error: countError } = await supabase
      .from("user_interactions")
      .select("id", { count: "exact", head: true })
      .eq("session_id", sessionId);
    if (countError) {
      console.error("count interactions error", countError);
    }

    const nudges = nudgesForContext(matched?.category, (count || 0));

    // Persist interaction
    await supabase.from("user_interactions").insert([
      {
        session_id: sessionId,
        question: message,
        answer: reply,
        nudge_response: null,
      },
    ]);

    res.json({ session_id: sessionId, reply, nudges, matched_faq: matched ? { id: matched.id, question: matched.question, category: matched.category } : null });
  } catch (err) {
    console.error("/chat/message error", err);
    res.status(500).json({ error: "Failed to process message" });
  }
});

// Conversion logging
app.post("/conversion", async (req, res) => {
  try {
    const { session_id, action } = req.body || {};
    if (!session_id || !action) {
      return res.status(400).json({ error: "session_id and action are required" });
    }
    const { error } = await supabase.from("conversion_events").insert([
      { session_id: session_id, action },
    ]);
    if (error) throw error;
    res.json({ ok: true });
  } catch (err) {
    console.error("/conversion error", err);
    res.status(500).json({ error: "Failed to log conversion" });
  }
});

const port = process.env.PORT || 5000;
app.listen(port, () => {
  console.log(`Huha Chat API listening on :${port}`);
});

