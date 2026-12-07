// GET /llms-full.txt — o /llms.txt com os parâmetros das ferramentas e a seção "A assinatura vale?".
// Público, sem autenticação, liberado no robots.
import { llmsText } from "@/server/agents/discovery";
import { corsHeaders } from "@/server/oauth/server";

export function GET() {
  return new Response(llmsText(true), { headers: { "content-type": "text/plain; charset=utf-8", ...corsHeaders() } });
}
