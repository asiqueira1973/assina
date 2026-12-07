// Descoberta do conector MCP por assistentes de IA (depois do lançamento). Monta o /llms.txt, o
// /llms-full.txt, o manifesto /.well-known/mcp.json e o texto do GET de navegador no /mcp, todos
// com a URL completa do conector logo no começo. Endereços sempre de NEXT_PUBLIC_SITE_URL (6.4),
// textos do copy.ts e a lista de ferramentas de MCP_TOOL_CATALOG (a mesma do tools/list).
import "server-only";
import { LATEST_PROTOCOL_VERSION } from "@modelcontextprotocol/sdk/types.js";
import { copy, LEGAL_NEGATIVAS } from "@/lib/copy";
import { MCP_SERVER_INFO, MCP_TOOL_CATALOG } from "@/server/mcp/tools";
import { mcpResource, resourceMetadataUrl, siteOrigin } from "@/server/oauth/server";

const A = copy.agents;

// Endereços públicos da descoberta. Devolve: todos absolutos.
export function discoveryUrls() {
  const site = siteOrigin();
  return {
    site,
    mcp: mcpResource(),
    resourceMeta: resourceMetadataUrl(),
    authServerMeta: `${site}/.well-known/oauth-authorization-server`,
    card: `${site}/.well-known/mcp.json`,
    llms: `${site}/llms.txt`,
    llmsFull: `${site}/llms-full.txt`,
    docs: `${site}/docs/api`,
  };
}

// As 7 ferramentas com nome, título e descrição (a mesma que o assistente lê no tools/list).
export function toolList(): { name: string; title: string; description: string }[] {
  return MCP_TOOL_CATALOG.map((t) => ({ name: t.name, title: copy.mcpTools[t.key].title, description: copy.mcpTools[t.key].description }));
}

// Corpo do /llms.txt (formato llmstxt.org). Com full, acrescenta os parâmetros das ferramentas e a
// seção "A assinatura vale?". Devolve: texto em Markdown, terminado em quebra de linha.
export function llmsText(full = false): string {
  const u = discoveryUrls();
  const lines: string[] = [
    ...A.llmsHead(u.mcp),
    "",
    A.connectorTitle,
    "",
    ...A.connector(u),
    "",
    A.toolsTitle,
    "",
    ...toolList().map((t) => `- ${t.name} — ${t.title}: ${t.description}`),
  ];
  if (full) {
    lines.push("", A.argsTitle, "", ...Object.entries(copy.mcpTools.args).map(([k, v]) => `- ${k}: ${v}`));
  }
  lines.push("", A.howTitle, "", ...A.how(u.mcp), "", A.forAgentsTitle, "", ...A.forAgents(u.mcp));
  if (full) {
    lines.push("", A.validityTitle, "", ...copy.home.validity, "", LEGAL_NEGATIVAS.homeNotice);
  }
  lines.push("", A.linksTitle, "", ...A.links(u.site));
  return `${lines.join("\n")}\n`;
}

// Manifesto do servidor MCP (server card) para /.well-known/mcp.json: identidade, transporte,
// autenticação e ferramentas, mais "remotes" no formato do registro oficial de servidores MCP.
export function serverCard() {
  const u = discoveryUrls();
  return {
    name: "br.app.assina/assina",
    title: copy.appName,
    description: A.summary,
    version: MCP_SERVER_INFO.version,
    websiteUrl: u.site,
    documentationUrl: u.llms,
    serverInfo: { name: MCP_SERVER_INFO.name, title: copy.appName, version: MCP_SERVER_INFO.version },
    protocolVersion: LATEST_PROTOCOL_VERSION,
    transport: { type: "streamable-http", url: u.mcp },
    remotes: [{ type: "streamable-http", url: u.mcp }],
    authentication: {
      required: true,
      schemes: ["oauth2"],
      oauth2: { protectedResourceMetadata: u.resourceMeta, authorizationServerMetadata: u.authServerMeta, pkce: "S256", dynamicClientRegistration: true },
      bearerApiKey: { header: "Authorization", prefix: "Bearer", where: `${u.site}/painel/integracoes` },
    },
    capabilities: { tools: { listChanged: false } },
    tools: toolList(),
    llmsTxt: u.llms,
  };
}

// Texto do GET sem Accept: text/event-stream no /mcp (navegador ou ferramenta de leitura de página).
export function endpointText(): string {
  return `${A.endpointText(discoveryUrls()).join("\n")}\n`;
}
