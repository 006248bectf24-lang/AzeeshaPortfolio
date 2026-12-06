import { useEffect } from "react";

/**
 * Updates document title, canonical URL, Open Graph, and Twitter meta tags per route for SEO.
 */
export default function SeoHead({
  title = "Azeesha Naveed — Full Stack Developer",
  description = "Azeesha Naveed — Computer Engineering Technology student and Full Stack Web Developer building modern digital experiences."
}) {
  useEffect(() => {
    document.title = title;

    const currentUrl = window.location.href;

    const setMeta = (selector, attrName, attrVal, content) => {
      let tag = document.querySelector(selector);
      if (!tag) {
        tag = document.createElement("meta");
        tag.setAttribute(attrName, attrVal);
        document.head.appendChild(tag);
      }
      tag.setAttribute("content", content);
    };

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", currentUrl);

    setMeta('meta[name="description"]', "name", "description", description);
    setMeta('meta[property="og:url"]', "property", "og:url", currentUrl);
    setMeta('meta[property="og:title"]', "property", "og:title", title);
    setMeta('meta[property="og:description"]', "property", "og:description", description);
    setMeta('meta[name="twitter:title"]', "name", "twitter:title", title);
    setMeta('meta[name="twitter:description"]', "name", "twitter:description", description);
  }, [title, description]);

  return null;
}
