(() => {
  const chapterSlugs = new Set([
    "01-introduction",
    "02-foundations",
    "03-practice"
  ]);

  window.bookTutorBridge = {
    version: 1,
    async call(action, args = {}) {
      if (args.confirmed !== true) {
        return { ok: false, reason: "explicit_confirmation_required" };
      }

      if (action === "book.chapter.open") {
        const slug = String(args.chapter_slug || "");
        if (!chapterSlugs.has(slug)) {
          return { ok: false, reason: "unknown_chapter" };
        }
        return navigate(`/chapters/${slug}/`);
      }

      if (action === "book.section.open") {
        const id = String(args.section_id || "");
        if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) {
          return { ok: false, reason: "invalid_section" };
        }
        return navigate(`#${id}`);
      }

      return { ok: false, reason: "unsupported_action" };
    }
  };

  function refreshPageContext() {
    const article = document.querySelector(".md-content__inner") ||
      document.querySelector("main");
    const title = article?.querySelector("h1")?.textContent?.trim() ||
      document.title;
    const headings = Array.from(article?.querySelectorAll("h2, h3") || [])
      .map((heading) => heading.textContent.trim())
      .filter(Boolean)
      .slice(0, 24);
    const excerpt = (article?.textContent || "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 4500);

    const pageContext = [{
      title: "Current lesson",
      body: [
        `Title: ${title}`,
        `Path: ${window.location.pathname}`,
        `Headings: ${headings.join(" | ")}`,
        `Lesson excerpt: ${excerpt}`
      ].join("\n")
    }];

    window.bookTutorPageContext = pageContext;
    window.dispatchEvent(new CustomEvent("book-tutor:page-context", {
      detail: { pageContext }
    }));
  }

  function navigate(destination) {
    const url = new URL(destination, window.location.href);
    if (url.origin !== window.location.origin) {
      return { ok: false, reason: "cross_origin_navigation_rejected" };
    }

    // Material for MkDocs instant navigation keeps the voice session alive.
    if (window.location$?.next) {
      window.history.pushState(null, "", url);
      window.location$.next(url);
    } else {
      window.location.assign(url);
    }
    return { ok: true, destination: url.href };
  }

  if (window.document$?.subscribe) {
    window.document$.subscribe(refreshPageContext);
  } else {
    refreshPageContext();
  }

  // Load your voice widget here. It should listen for
  // "book-tutor:page-context" and dispatch validated calls through
  // window.bookTutorBridge. Do not put a standard API key in this script.
})();
