// Relais de l'analyse IA : garde la clé API, vérifie le code d'invitation et les plafonds, transmet à Claude.
// Le suivi reçu n'est ni enregistré ni journalisé. Ne jamais écrire le corps d'une requête ou d'une réponse dans les logs.
import Anthropic from "@anthropic-ai/sdk";
import { createClient } from "@supabase/supabase-js";
import { CONSIGNE } from "./consigne.ts";

const ORIGINE = Deno.env.get("ORIGINE_APP") ?? "https://mentae-renaud-democrate.github.io";
const PLAFOND_MOIS = 100; // toutes invitations confondues
const TAILLE_MAX = 200_000; // caractères, soit plus d'un an de suivi

const base = createClient(
  Deno.env.get("SUPABASE_URL")!,
  JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}").default ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false } },
);

const entetes = {
  "access-control-allow-origin": ORIGINE,
  "access-control-allow-headers": "content-type",
  "access-control-allow-methods": "POST",
  "access-control-max-age": "86400",
  "cache-control": "no-store",
  "vary": "Origin",
};
const refus = (status: number, erreur: string) => Response.json({ erreur }, { status, headers: entetes });

async function hacher(s: string) {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(h)].map((o) => o.toString(16).padStart(2, "0")).join("");
}

// Le secret est saisi à la main dans Supabase : on tolère un espace en trop ou un nom mal orthographié.
function cleApi() {
  const forme = (v?: string) => v && /^sk-ant-(?!admin|oat)/.test(v.trim()) ? v.trim() : undefined;
  return forme(Deno.env.get("ANTHROPIC_API_KEY")) ?? Object.values(Deno.env.toObject()).map(forme).find(Boolean);
}

// Aide au dépannage : noms des secrets et forme générale, jamais une valeur ni un nom qui ressemble à une clé.
function etatSecrets() {
  return Object.entries(Deno.env.toObject()).filter(([n]) => !/^(SUPABASE|SB|DENO)_/.test(n)).map(([n, v]) => {
    const nom = /^[A-Z][A-Z_]{2,40}$/i.test(n.trim()) ? n.trim() : "(nom inattendu)";
    const t = v.trim();
    const forme = !t ? "vide" : t.startsWith("sk-ant-") ? `clé Claude de type ${t.match(/^sk-ant-(admin|oat)/)?.[1]}` : t.includes("sk-ant-") ? "clé entourée de texte" : "autre";
    return `${nom}: ${forme}`;
  }).join(", ") || "aucun secret";
}

function codeErreur(e: unknown) {
  if (e instanceof Anthropic.RateLimitError) return "charge";
  if (e instanceof Anthropic.APIConnectionError) return "charge";
  if (e instanceof Anthropic.InternalServerError) return "charge";
  return "service"; // clé absente ou refusée, crédit épuisé, requête invalide : à régler par l'équipe
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: entetes });
  if (req.method !== "POST") return refus(405, "requete");
  try {
    if (req.headers.get("origin") !== ORIGINE) return refus(403, "requete");
    const corps = await req.json().catch(() => null);
    const code = corps?.code, donnees = corps?.donnees;
    if (corps?.accord !== true || typeof code !== "string" || typeof donnees !== "string" || !donnees.trim()) {
      return refus(400, "requete");
    }
    if (donnees.length > TAILLE_MAX) return refus(413, "long");
    const cle = cleApi();
    if (!cle) {
      console.error("cle absente", etatSecrets());
      return refus(503, "service");
    }

    const hash = await hacher(code);
    const { data: etat, error } = await base.rpc("reserver_analyse", { p_hash: hash, p_plafond_mois: PLAFOND_MOIS });
    if (error) {
      console.error("reserver_analyse", error.code);
      return refus(503, "service");
    }
    if (etat !== "ok") return refus(etat === "code" ? 401 : 429, etat);

    const client = new Anthropic({ apiKey: cle });
    const arret = new AbortController();
    const enc = new TextEncoder();
    const flux = new ReadableStream({
      async start(c) {
        let ouvert = true;
        const dire = (o: unknown) => {
          if (!ouvert) return;
          try {
            c.enqueue(enc.encode(JSON.stringify(o) + "\n"));
          } catch {
            ouvert = false;
          }
        };
        dire({ debut: true });
        const pouls = setInterval(() => dire({ attente: true }), 10_000);
        try {
          const s = client.beta.messages.stream({
            model: "claude-opus-5-6",
            max_tokens: 16000,
            output_config: { effort: "medium" },
            betas: ["server-side-fallback-2026-07-01"],
            fallbacks: "default",
            system: CONSIGNE,
            messages: [{ role: "user", content: donnees }],
          }, { signal: arret.signal });
          s.on("text", (t) => dire({ texte: t }));
          const m = await s.finalMessage();
          dire({ fin: m.stop_reason });
        } catch (e) {
          if (!arret.signal.aborted) {
            // Type et statut seulement : le message d'erreur pourrait citer la requête.
            console.error("claude", e instanceof Anthropic.APIError ? e.status ?? "connexion" : "interne");
            await base.rpc("rendre_analyse", { p_hash: hash });
            dire({ erreur: codeErreur(e) });
          }
        } finally {
          clearInterval(pouls);
          if (ouvert) {
            try {
              c.close();
            } catch { /* déjà fermé par le navigateur */ }
          }
        }
      },
      cancel() {
        arret.abort();
      },
    });
    return new Response(flux, { headers: { ...entetes, "content-type": "application/x-ndjson" } });
  } catch {
    console.error("interne");
    return refus(500, "service");
  }
});
