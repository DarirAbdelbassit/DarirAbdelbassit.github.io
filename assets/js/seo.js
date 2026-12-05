(function () {
  var IMAGE_ALT = "Darir Abdelbassit, Full Stack Web Developer";

  function origin() {
    var domain = window.SITE_CONFIG && window.SITE_CONFIG.domain;
    if (!domain) {
      return location.origin;
    }
    domain = String(domain)
      .trim()
      .replace(/^https?:\/\//i, "")
      .replace(/\/+$/, "");
    return "https://" + domain;
  }

  function abs(path) {
    var value = path || "/";
    if (value.charAt(0) !== "/") {
      value = "/" + value;
    }
    return origin() + value;
  }

  function imagePath() {
    var image = window.SITE_CONFIG && window.SITE_CONFIG.image;
    return image || "/assets/img/me.jpg";
  }

  function ensureMeta(attrName, attrValue, content) {
    var selector = "meta[" + attrName + '="' + attrValue + '"]';
    var el = document.querySelector(selector);
    if (!el) {
      el = document.createElement("meta");
      el.setAttribute(attrName, attrValue);
      document.head.appendChild(el);
    }
    if (content != null) {
      el.setAttribute("content", content);
    }
    return el;
  }

  function ensureLink(rel, hreflang, href) {
    var selector = hreflang
      ? 'link[rel="' + rel + '"][hreflang="' + hreflang + '"]'
      : 'link[rel="' + rel + '"]:not([hreflang])';
    var el = document.querySelector(selector);
    if (!el) {
      el = document.createElement("link");
      el.setAttribute("rel", rel);
      if (hreflang) {
        el.setAttribute("hreflang", hreflang);
      }
      document.head.appendChild(el);
    }
    el.setAttribute("href", href);
    return el;
  }

  function roleFor(lang) {
    var strings = window.I18N_STRINGS || {};
    var pack = strings[lang] || strings.en || {};
    if (pack.about && pack.about.role) {
      return pack.about.role;
    }
    return lang === "fr" ? "Développeur Web Full Stack" : "Full Stack Web Developer";
  }

  function writeJsonLd(lang, meta) {
    var pageUrl = abs("/" + lang + "/");
    var siteUrl = abs("/");
    var personId = origin() + "/#person";
    var websiteId = origin() + "/#website";
    var graph = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Person",
          "@id": personId,
          name: "Darir Abdelbassit",
          alternateName: "Abdelbassit Darir",
          jobTitle: roleFor(lang),
          url: pageUrl,
          image: abs(imagePath()),
          email: "mailto:abdelbassitdarir@gmail.com",
          telephone: "+33-743-676-006",
          address: {
            "@type": "PostalAddress",
            addressLocality: "Argenteuil",
            addressCountry: "FR",
          },
          sameAs: [
            "https://github.com/DarirAbdelbassit",
            "https://www.linkedin.com/in/abdelbassit-darir/",
          ],
          knowsLanguage: ["en", "fr"],
        },
        {
          "@type": "WebSite",
          "@id": websiteId,
          url: siteUrl,
          name: "Darir Abdelbassit",
          description: meta.description,
          inLanguage: ["en", "fr"],
          publisher: { "@id": personId },
        },
        {
          "@type": "ProfilePage",
          "@id": pageUrl + "#profile",
          url: pageUrl,
          name: meta.title,
          description: meta.description,
          inLanguage: lang,
          isPartOf: { "@id": websiteId },
          about: { "@id": personId },
          mainEntity: { "@id": personId },
          primaryImageOfPage: abs(imagePath()),
        },
      ],
    };

    var el = document.getElementById("site-jsonld");
    if (!el) {
      el = document.createElement("script");
      el.id = "site-jsonld";
      el.type = "application/ld+json";
      document.head.appendChild(el);
    }
    el.textContent = JSON.stringify(graph);
  }

  function apply(lang, meta) {
    if (lang !== "fr" && lang !== "en") {
      lang = "en";
    }
    meta = meta || {};
    if (!meta.title) {
      meta.title = document.title;
    }
    if (!meta.description) {
      var description = document.querySelector('meta[name="description"]');
      meta.description = description ? description.getAttribute("content") : "";
    }

    var pageUrl = abs("/" + lang + "/");
    var imageUrl = abs(imagePath());

    ensureLink("canonical", null, pageUrl);
    ensureLink("alternate", "en", abs("/en/"));
    ensureLink("alternate", "fr", abs("/fr/"));
    ensureLink("alternate", "x-default", abs("/"));

    ensureMeta("property", "og:url", pageUrl);
    ensureMeta("property", "og:image", imageUrl);
    ensureMeta("property", "og:image:alt", IMAGE_ALT);
    ensureMeta("property", "og:site_name", "Darir Abdelbassit");
    ensureMeta("property", "og:type", "website");
    ensureMeta("name", "twitter:card", "summary_large_image");
    ensureMeta("name", "twitter:title", meta.title);
    ensureMeta("name", "twitter:description", meta.description);
    ensureMeta("name", "twitter:image", imageUrl);
    ensureMeta("name", "twitter:image:alt", IMAGE_ALT);
    ensureMeta("name", "robots", "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1");

    writeJsonLd(lang, meta);
  }

  window.SiteSeo = {
    origin: origin,
    abs: abs,
    apply: apply,
  };
})();
