// =========================================================
// L&H Cosméticos — cotação de frete no Melhor Envio (PAC e SEDEX)
// Supabase → Edge Functions → nome: frete
//
// Segredos (Edge Functions → Secrets):
//   MELHOR_ENVIO_TOKEN   token gerado no Melhor Envio (permissão "Cálculo de fretes")
//   MELHOR_ENVIO_ENV     "production" (padrão) ou "sandbox" para testes
//   CONTACT_EMAIL        e-mail da loja (o Melhor Envio exige no User-Agent)
//   ALLOWED_ORIGIN       opcional: endereço do site, ex. https://lhcosmeticos.com.br
//
// Chamada: POST { "cep": "01310100", "units": 2 }
// Resposta: { "options": [{ "id": "pac", "name": "PAC", "price": 18.4, "min": 3, "max": 5 }, …] }
// =========================================================

// Remetente e embalagem (1 frasco). Para N frascos: altura e peso × N.
const ORIGIN_CEP = "17511325";
const PACKAGE = { heightCm: 5, widthCm: 10, lengthCm: 20, weightKg: 0.36 };
const MAX_UNITS = 20;
// Medidas mínimas aceitas pelos Correios
const MIN = { heightCm: 2, widthCm: 11, lengthCm: 16 };
// Serviços do Melhor Envio: 1 = Correios PAC, 2 = Correios SEDEX
const SERVICES: Record<number, { id: string; name: string }> = {
  1: { id: "pac", name: "PAC" },
  2: { id: "sedex", name: "SEDEX" },
};

const env = (k: string) => Deno.env.get(k) ?? "";

function cors(origin: string | null) {
  const allowed = env("ALLOWED_ORIGIN");
  return {
    "Access-Control-Allow-Origin": allowed && origin !== allowed ? allowed : origin ?? "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Vary": "Origin",
  };
}

function json(body: unknown, status: number, headers: Record<string, string>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...headers, "Content-Type": "application/json", "Cache-Control": "public, max-age=1800" },
  });
}

Deno.serve(async (req) => {
  const headers = cors(req.headers.get("origin"));
  if (req.method === "OPTIONS") return new Response("ok", { headers });
  if (req.method !== "POST") return json({ error: "Use POST" }, 405, headers);

  let body: { cep?: string; units?: number };
  try { body = (await req.json()) ?? {}; } catch { return json({ error: "JSON inválido" }, 400, headers); }

  const cep = String(body.cep ?? "").replace(/\D/g, "");
  const units = Math.min(MAX_UNITS, Math.max(1, Math.floor(Number(body.units) || 1)));
  if (cep.length !== 8) return json({ error: "CEP inválido" }, 400, headers);

  const token = env("MELHOR_ENVIO_TOKEN");
  if (!token) return json({ error: "Token do Melhor Envio não configurado" }, 500, headers);

  const base = env("MELHOR_ENVIO_ENV") === "sandbox"
    ? "https://sandbox.melhorenvio.com.br"
    : "https://www.melhorenvio.com.br";

  const pkg = {
    height: Math.max(MIN.heightCm, PACKAGE.heightCm * units),
    width: Math.max(MIN.widthCm, PACKAGE.widthCm),
    length: Math.max(MIN.lengthCm, PACKAGE.lengthCm),
    weight: Math.round(PACKAGE.weightKg * units * 1000) / 1000,
  };

  let data: any[];
  try {
    const r = await fetch(`${base}/api/v2/me/shipment/calculate`, {
      method: "POST",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
        "User-Agent": `LH Cosmeticos (${env("CONTACT_EMAIL") || "lhcosmeticosbs@gmail.com"})`,
      },
      body: JSON.stringify({
        from: { postal_code: ORIGIN_CEP },
        to: { postal_code: cep },
        package: pkg,
        options: { receipt: false, own_hand: false },
        services: Object.keys(SERVICES).join(","),
      }),
    });
    if (!r.ok) {
      console.error("Melhor Envio", r.status, await r.text());
      return json({ error: "Falha na cotação" }, 502, headers);
    }
    data = await r.json();
  } catch (e) {
    console.error("Melhor Envio indisponível", e);
    return json({ error: "Melhor Envio indisponível" }, 502, headers);
  }

  const options = (Array.isArray(data) ? data : [])
    .filter((s) => SERVICES[s.id] && !s.error && (s.custom_price ?? s.price))
    .map((s) => {
      const range = s.custom_delivery_range ?? s.delivery_range ?? {};
      const days = Number(s.custom_delivery_time ?? s.delivery_time) || 0;
      return {
        ...SERVICES[s.id],
        price: Number(s.custom_price ?? s.price),
        min: Number(range.min) || days,
        max: Number(range.max) || days,
      };
    })
    .sort((a, b) => a.price - b.price);

  if (!options.length) return json({ error: "Sem opções de envio para este CEP" }, 404, headers);
  return json({ options, package: pkg }, 200, headers);
});
