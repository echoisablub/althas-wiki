---
permalink: "notes/{{ page.fileSlug | slugify }}/"
---
{# The whole page is built in src/helpers/althas.js, the frame around it is althas-head.njk and althas-foot.njk #}
{% set isHome = false %}{% include "althas-head.njk" %}{{ content | hideDataview | taggify | link | resolveMdLinks(page.inputPath) | althasPage(page, collections.note, graph, isHome) | safe }}{% include "althas-foot.njk" %}
