import { useState } from "react";
import { Check, Copy } from "lucide-react";

function extractText(node) {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractText).join("");
  if (node && typeof node === "object" && node.props?.children) {
    return extractText(node.props.children);
  }
  return "";
}

export default function CodeBlock({ children }) {
  const [copied, setCopied] = useState(false);

  const codeElement = Array.isArray(children) ? children[0] : children;
  const className = codeElement?.props?.className || "";
  const match = /language-([\w+-]+)/.exec(className);
  const language = match ? match[1] : "text";
  const rawCode = extractText(codeElement?.props?.children ?? children).replace(/\n$/, "");

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(rawCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <div className="my-4 overflow-hidden rounded-xl border border-(--border-subtle) bg-(--bg-code)">
      <div className="flex items-center justify-between border-b border-(--border-subtle) bg-(--bg-code-header) px-3.5 py-2 text-xs text-(--text-secondary)">
        <span className="font-mono font-medium lowercase">{language}</span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? "Code copied" : "Copy code"}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-(--text-secondary) transition-colors hover:bg-(--bg-surface-hover) hover:text-(--text-primary)"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-(--success)" />
              <span className="text-(--success)">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <div className="overflow-x-auto p-4">
        <pre className="!m-0 !bg-transparent !p-0 text-[13px] leading-relaxed">
          {children}
        </pre>
      </div>
    </div>
  );
}
