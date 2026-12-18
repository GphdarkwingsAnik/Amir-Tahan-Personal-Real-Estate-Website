import { useEffect } from "react";
import { siteConfig } from "@/config/site";

/**
 * متای مستقل برای هر صفحهٔ بخش سازندگان.
 * چون پروژه یک MPA است و هر مسیر یک HTML مشترک دارد، عنوان و توضیح
 * در لحظهٔ رندر صفحه تنظیم می‌شود.
 */
export function usePageMeta(options: {
  title: string;
  description: string;
  /** نام مسیر برای canonical؛ مثلاً "/developers/" */
  path: string;
  noIndex?: boolean;
}): void {
  const { title, description, path, noIndex = false } = options;

  useEffect(() => {
    const previousTitle = document.title;
    const previousDescription = document.querySelector('meta[name="description"]');
    const previousRobots = document.querySelector('meta[name="robots"]');
    const previousCanonical = document.querySelector('link[rel="canonical"]');
    const previousOgTitle = document.querySelector('meta[property="og:title"]');
    const previousOgDescription = document.querySelector('meta[property="og:description"]');
    const previousOgUrl = document.querySelector('meta[property="og:url"]');

    const url = `${siteConfig.brand.url}${path}`;
    document.title = title;

    const setMeta = (
      selector: string,
      attr: "name" | "property",
      key: string,
      content: string,
    ) => {
      let node = document.head.querySelector<HTMLMetaElement>(selector);
      if (!node) {
        node = document.createElement("meta");
        node.setAttribute(attr, key);
        document.head.appendChild(node);
      }
      node.setAttribute("content", content);
      return node;
    };

    const descriptionNode = setMeta('meta[name="description"]', "name", "description", description);
    const robotsNode = setMeta(
      'meta[name="robots"]',
      "name",
      "robots",
      noIndex ? "noindex, follow" : "index, follow, max-image-preview:large",
    );
    const ogTitleNode = setMeta('meta[property="og:title"]', "property", "og:title", title);
    const ogDescriptionNode = setMeta(
      'meta[property="og:description"]',
      "property",
      "og:description",
      description,
    );
    const ogUrlNode = setMeta('meta[property="og:url"]', "property", "og:url", url);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = url;

    return () => {
      document.title = previousTitle;
      const restore = (
        node: Element | null,
        previous: Element | null,
        fallback: string,
      ) => {
        if (previous) {
          node?.replaceWith(previous);
        } else if (node) {
          node.setAttribute("content", fallback);
        }
      };
      restore(descriptionNode, previousDescription, "");
      restore(robotsNode, previousRobots, "index, follow");
      restore(ogTitleNode, previousOgTitle, previousTitle);
      restore(ogDescriptionNode, previousOgDescription, "");
      restore(ogUrlNode, previousOgUrl, siteConfig.brand.url);
      if (previousCanonical) canonical?.replaceWith(previousCanonical);
      else if (canonical) canonical.href = siteConfig.brand.url;
    };
  }, [title, description, path, noIndex]);
}
