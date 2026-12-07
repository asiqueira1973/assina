// /robots.txt — critério 8.12 e seção 17: libera o site público e bloqueia o que não é para buscador
// (painel, links de assinatura, APIs, OAuth, entrar e sair). As páginas fora do índice também
// levam `noindex` (layout raiz); só /, /verificar, /docs/api, /privacidade e /termos são indexáveis.
// A descoberta por assistentes (/llms.txt, /llms-full.txt, /.well-known/) fica liberada de forma
// explícita. O /mcp também fica liberado (v0.23): a ferramenta de leitura de página de um assistente
// respeita o robots, e o GET de navegador no /mcp explica como conectar; ele sai com X-Robots-Tag
// noindex, como o /verificar/{codigo}.
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  return {
    rules: { userAgent: "*", allow: ["/", "/llms.txt", "/llms-full.txt", "/.well-known/"], disallow: ["/painel", "/assinar/", "/api/", "/oauth/", "/entrar", "/sair"] },
    ...(site ? { sitemap: `${site}/sitemap.xml` } : {}),
  };
}
