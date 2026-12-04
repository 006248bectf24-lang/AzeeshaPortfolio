import { useEffect } from "react";

/**
 * Updates document title and Open Graph / meta description tags per route for SEO.
 */
export default function SeoHead({
  title = "Azeesha Naveed — Full Stack Developer",
  description = "Azeesha Naveed — Computer Engineering Technology student and Full Stack Web Developer building modern digital experiences."
}) {
  useEffect(() => {
    document.title = title;

    const setMeta = (selector, attrName, attrVal, content) => {
      let tag = document.querySelector(selector);
      if (!tag) {
        tag = document.createElement("meta");
        tag.setAttribute(attrName, attrVal);
        document.head.appendChild(tag);
      }
      tag.setAttribute("content", content);
    };

    setMeta('meta[name="description"]', "name", "description", description);
    setMeta('meta[property="og:title"]', "property", "og:title", title);
    setMeta('meta[property="og:description"]', "property", "og:description", description);
  }, [title, description]);

  return null;
}
