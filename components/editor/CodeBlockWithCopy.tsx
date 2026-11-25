"use client";

import * as React from "react";
import { NodeViewWrapper, NodeViewContent } from "@tiptap/react";
import type { NodeViewProps } from "@tiptap/core";
import { Button } from "@/components/ui/button";
import { Check, Copy } from "lucide-react";

export function CodeBlockWithCopy({ node }: Pick<NodeViewProps, "node">) {
  const [copied, setCopied] = React.useState(false);

  const copyToClipboard = async () => {
    const code = node.textContent;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const filename = node.attrs.filename;
  const language = node.attrs.language;

  return (
    <NodeViewWrapper className="not-prose code-block-wrapper relative my-6 group">
      {!filename && (
        <Button
          onClick={copyToClipboard}
          size="sm"
          type="button"
          variant="ghost"
          className="absolute right-3 top-3 z-10 h-7 rounded-lg px-2.5 font-sans text-xs font-medium text-zinc-300 bg-zinc-800/85 backdrop-blur-sm border border-white/10 hover:bg-zinc-700/90 hover:text-white shadow-sm opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 mr-1.5 text-emerald-400" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 mr-1.5" />
              Copy
            </>
          )}
        </Button>
      )}

      {/* Filename Header */}
      {filename && (
        <div className="bg-[#1c1f26] dark:bg-[#14171d] px-4 py-2 text-xs font-mono text-zinc-300 border border-b-0 border-border/60 rounded-t-xl flex items-center justify-between gap-3">
          <span className="truncate font-medium text-zinc-200">{filename}</span>
          <div className="flex items-center gap-2.5 shrink-0">
            {language && (
              <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                {language}
              </span>
            )}
            <Button
              onClick={copyToClipboard}
              size="sm"
              type="button"
              variant="ghost"
              className="h-7 rounded-lg px-2.5 font-sans text-xs font-medium text-zinc-300 hover:bg-white/10 hover:text-white transition-colors"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 mr-1.5 text-emerald-400" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 mr-1.5" />
                  Copy
                </>
              )}
            </Button>
          </div>
        </div>
      )}

      <pre
        className={`code-block-pre ${
          filename ? "rounded-t-none" : "rounded-xl"
        } rounded-b-xl border border-border/60 shadow-sm bg-[#14161b] dark:bg-[#0d0f13] text-zinc-100 font-mono [tab-size:2] overflow-hidden m-0`}
      >
        <code className="code-block-code block p-5 overflow-x-auto font-mono text-[13.5px] sm:text-sm leading-[1.7] text-zinc-100">
          <NodeViewContent />
        </code>
      </pre>
    </NodeViewWrapper>
  );
}

export function RegularCodeBlockWithCopy({
  node,
}: Pick<NodeViewProps, "node">) {
  const [copied, setCopied] = React.useState(false);

  const copyToClipboard = async () => {
    const code = node.textContent;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  return (
    <NodeViewWrapper className="not-prose code-block-wrapper relative my-6 group">
      <Button
        onClick={copyToClipboard}
        size="sm"
        type="button"
        variant="ghost"
        className="absolute right-3 top-3 z-10 h-7 rounded-lg px-2.5 font-sans text-xs font-medium text-zinc-300 bg-zinc-800/85 backdrop-blur-sm border border-white/10 hover:bg-zinc-700/90 hover:text-white shadow-sm opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 mr-1.5 text-emerald-400" />
            Copied
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5 mr-1.5" />
            Copy
          </>
        )}
      </Button>

      <pre className="code-block-pre rounded-xl border border-border/60 shadow-sm bg-[#14161b] dark:bg-[#0d0f13] text-zinc-100 font-mono [tab-size:2] overflow-hidden m-0">
        <code className="code-block-code block p-5 overflow-x-auto font-mono text-[13.5px] sm:text-sm leading-[1.7] text-zinc-100">
          <NodeViewContent />
        </code>
      </pre>
    </NodeViewWrapper>
  );
}
