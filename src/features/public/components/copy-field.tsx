"use client";
// Campo com um texto copiável (a URL do conector MCP na página inicial): o texto fica visível e
// selecionável (agentes e leitores de tela leem direto) e o botão "Copiar" põe na área de transferência.
import { useState } from "react";
import { copy } from "@/lib/copy";
import styles from "./public.module.css";

export function CopyField({ label, text }: { label: string; text: string }) {
  const [done, setDone] = useState(false);
  return (
    <div className={styles.copyField}>
      <code className={styles.code} aria-label={label}>
        {text}
      </code>
      <button
        type="button"
        className={styles.copyButton}
        onClick={async () => setDone((await navigator.clipboard?.writeText(text).then(() => true, () => false)) ?? false)}
      >
        {copy.integrations.copy}
      </button>
      {done ? (
        <span className={styles.notice} role="status">
          {copy.integrations.copied}
        </span>
      ) : null}
    </div>
  );
}
