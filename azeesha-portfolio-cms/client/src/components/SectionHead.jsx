import React from "react";

/**
 * Reusable section heading with eyebrow tag, title, and optional description.
 */
export default function SectionHead({ eyebrow, title, desc }) {
  return (
    <div className="section-head">
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {desc && <p>{desc}</p>}
    </div>
  );
}
