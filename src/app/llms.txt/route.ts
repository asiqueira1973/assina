// GET /llms.txt — descoberta por assistentes de IA: diz logo no topo que o Assina tem servidor MCP
// remoto e qual é a URL do conector, com transporte, autenticação, ferramentas e o passo a passo
// para adicionar no Claude, no ChatGPT e em outros. Público, sem autenticação, liberado no robots.
import { llmsText } from "@/server/agents/discovery";
import { corsHeaders } from "@/server/oauth/server";

export function GET() {
  return new Response(llmsText(), { headers: { "content-type": "text/plain; charset=utf-8", ...corsHeaders() } });
}
