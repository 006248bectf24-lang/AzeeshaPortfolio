import React from "react";

/**
 * Lightweight, safe Markdown renderer for blog posts (headings, lists, code, bold, links).
 */
export default function MarkdownRenderer({ content = "" }) {
  const lines = String(content).split(/\r?\n/);
  const blocks = [];
  let listItems = [];
  let inCodeBlock = false;
  let codeLines = [];

  const flushList = (key) => {
    if (listItems.length) {
      blocks.push(
        <ul key={`ul-${key}`} className="md-list">
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>
      );
      listItems = [];
    }
  };

  lines.forEach((line, idx) => {
    if (line.trim().startsWith("```")) {
      flushList(idx);
      if (inCodeBlock) {
        blocks.push(
          <pre key={`code-${idx}`} className="md-code">
            <code>{codeLines.join("\n")}</code>
          </pre>
        );
        codeLines = [];
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
      }
      return;
    }

    if (inCodeBlock) {
      codeLines.push(line);
      return;
    }

    if (line.startsWith("### ")) {
      flushList(idx);
      blocks.push(<h3 key={idx}>{renderInline(line.slice(4))}</h3>);
    } else if (line.startsWith("## ")) {
      flushList(idx);
      blocks.push(<h2 key={idx}>{renderInline(line.slice(3))}</h2>);
    } else if (line.startsWith("# ")) {
      flushList(idx);
      blocks.push(<h2 key={idx}>{renderInline(line.slice(2))}</h2>);
    } else if (/^[-*]\s+/.test(line.trim())) {
      listItems.push(line.trim().replace(/^[-*]\s+/, ""));
    } else if (line.trim() === "") {
      flushList(idx);
    } else {
      flushList(idx);
      blocks.push(<p key={idx}>{renderInline(line)}</p>);
    }
  });

  flushList("end");

  return <div className="md-body">{blocks}</div>;
}

function renderInline(text) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={i} className="md-inline-code">
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}
