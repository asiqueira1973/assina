// Descoberta do conector MCP por assistentes de IA: /llms.txt e /llms-full.txt com a URL completa
// do conector logo no topo, manifesto em /.well-known/mcp.json (e server-card.json), a seção da
// página inicial com <link rel="alternate"> e <meta> no <head>, e o robots sem bloquear nada disso.
import { describe, expect, it } from "vitest";
import { copy } from "@/lib/copy";
import { MCP_TOOL_CATALOG } from "@/server/mcp/tools";
import { SITE } from "../../tests/helpers";
import { metadata as homeMeta } from "./(publico)/page";
import { GET as llms } from "./llms.txt/route";
import { GET as llmsFull } from "./llms-full.txt/route";
import { GET as card } from "./.well-known/mcp.json/route";
import { GET as cardAlt } from "./.well-known/mcp/server-card.json/route";
import robots from "./robots";

const MCP = `${SITE}/mcp`;
const FORBIDDEN = /certificado digital|icp-brasil|assinatura qualificada|assinatura digital|firma reconhecida|100% v(a|á)lid|validade garantida/i;

describe("/llms.txt e /llms-full.txt", () => {
  it("texto puro; a URL do conector nas primeiras linhas; transporte, OAuth, ferramentas e passo a passo", async () => {
    const res = llms();
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("text/plain; charset=utf-8");
    const text = await res.text();
    const top = text.split("\n").slice(0, 5).join("\n");
    expect(top).toContain(`O Assina tem um servidor MCP remoto. URL do conector: ${MCP}`);
    expect(top).toContain(`Connector URL: ${MCP}`);
    expect(text).toContain("Streamable HTTP");
    expect(text).toContain("OAuth 2.1");
    expect(text).toContain(`${SITE}/.well-known/oauth-protected-resource`);
    expect(text).toContain(`${SITE}/.well-known/oauth-authorization-server`);
    expect(text).toContain(`${SITE}/.well-known/mcp.json`);
    for (const t of MCP_TOOL_CATALOG) expect(text).toContain(`- ${t.name} — `);
    expect(text).toContain("Adicionar conector personalizado");
    expect(text).toContain(`claude mcp add --transport http assina ${MCP}`);
    expect(text).not.toMatch(FORBIDDEN);
  });

  it("a versão completa traz os parâmetros e a seção da validade", async () => {
    const text = await llmsFull().text();
    expect(text.split("\n")[2]).toContain(MCP);
    expect(text).toContain(`- arquivo_url: ${copy.mcpTools.args.arquivo_url}`);
    expect(text).toContain(copy.home.validity[0]);
  });
});

describe("/.well-known/mcp.json", () => {
  it("manifesto com o endpoint, Streamable HTTP, OAuth e as 7 ferramentas; o server-card.json é o mesmo", async () => {
    const res = card();
    expect(res.status).toBe(200);
    expect(res.headers.get("access-control-allow-origin")).toBe("*");
    const body = await res.json();
    expect(body).toMatchObject({
      title: "Assina",
      serverInfo: { name: "assina" },
      transport: { type: "streamable-http", url: MCP },
      remotes: [{ type: "streamable-http", url: MCP }],
      authentication: { required: true, schemes: ["oauth2"], oauth2: { protectedResourceMetadata: `${SITE}/.well-known/oauth-protected-resource` } },
      llmsTxt: `${SITE}/llms.txt`,
    });
    expect(body.tools.map((t: { name: string }) => t.name)).toEqual(MCP_TOOL_CATALOG.map((t) => t.name));
    expect(await cardAlt().json()).toEqual(body);
  });
});

describe("página inicial e robots", () => {
  it("<head> com alternate para o /llms.txt e o manifesto, e a URL do MCP em <meta>", () => {
    expect(homeMeta.alternates).toEqual({ types: { "text/plain": `${SITE}/llms.txt`, "application/json": `${SITE}/.well-known/mcp.json` } });
    expect(homeMeta.other).toMatchObject({ "mcp-server": MCP });
    expect(String(homeMeta.other?.["mcp-server-description"])).toContain(MCP);
  });

  it("textos da seção sem palavras proibidas", () => {
    for (const t of [copy.agents.homeTitle, copy.agents.homeText, copy.agents.homeMore, copy.agents.summary]) expect(t).not.toMatch(FORBIDDEN);
  });

  it("robots não bloqueia /llms.txt, /.well-known/ nem /mcp", () => {
    const rules = robots().rules as { allow: string[]; disallow: string[] };
    for (const p of ["/llms.txt", "/llms-full.txt", "/.well-known/mcp.json", "/.well-known/oauth-protected-resource", "/mcp"]) {
      expect(rules.disallow.some((d) => p.startsWith(d))).toBe(false);
    }
    expect(rules.allow).toEqual(expect.arrayContaining(["/llms.txt", "/.well-known/"]));
  });
});
