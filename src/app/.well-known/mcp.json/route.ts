// GET /.well-known/mcp.json — manifesto do servidor MCP (server card): URL do conector, transporte
// Streamable HTTP, OAuth (com os metadados RFC 9728 e 8414) e as 7 ferramentas. Sem autenticação.
import { serverCard } from "@/server/agents/discovery";
import { corsHeaders, oauthJson } from "@/server/oauth/server";

export function GET() {
  return oauthJson(serverCard());
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: corsHeaders() });
}
