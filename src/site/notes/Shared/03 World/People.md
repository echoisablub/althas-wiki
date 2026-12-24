---
{"dg-publish":true,"permalink":"/shared/03-world/people/","tags":["people"],"dg-note-properties":{"type":"index","banner":"[[Shared/99 System/Assets/Banners/People Banner.jpg]]","tags":["people"],"cssclasses":["dashboard"]}}
---

![People Banner.jpg\|banner](/img/user/Shared/99%20System/Assets/Banners/People%20Banner.jpg)
# People of Althas

## The party
```base
filters:
  and:
    - type == "pc"
    - '!file.path.contains("99 System")'
views:
  - type: cards
    name: The party
    image: note.portrait
    imageAspectRatio: 1
    cardSize: 200
    order:
      - file.name
      - class
      - ancestry
      - nation
```

## Who we've met
```base
filters:
  and:
    - type == "npc"
    - file.path.contains("03 World")
    - '!file.path.contains("99 System")'
views:
  - type: cards
    name: NPCs
    image: note.portrait
    imageAspectRatio: 1
    cardSize: 200
    order:
      - file.name
      - role
      - faction
      - status
```

> [!tip] Adding a face
> Put a picture into `Shared/99 System/Assets` and set the note's **portrait** property to it, e.g. `[[Ansel.jpg]]`. Embed it in the note too (`![[Ansel.jpg|portrait]]`), so the website publishes the picture.
