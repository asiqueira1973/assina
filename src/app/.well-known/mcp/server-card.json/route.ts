// GET /.well-known/mcp/server-card.json — o mesmo manifesto do /.well-known/mcp.json, no caminho
// que outra versão da proposta de server card do MCP usa. Sem autenticação.
export { GET, OPTIONS } from "../../mcp.json/route";
