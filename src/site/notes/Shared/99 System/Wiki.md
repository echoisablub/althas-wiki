---
{"dg-publish":true,"permalink":"/shared/99-system/wiki/","tags":["wiki","gardenEntry"],"dg-note-properties":{"type":"wiki-home","banner":"[[Shared/99 System/Assets/Banners/Althas Banner.jpg]]","tags":["wiki","gardenEntry"]}}
---

![Althas Banner.jpg\|banner](/img/user/Shared/99%20System/Assets/Banners/Althas%20Banner.jpg)
# Die Gruppe – Five Banners Burning

> Shared campaign wiki for our Daggerheart group. Five years into an armistice, the five nations of Althas maneuver for advantage – and we're caught in the middle.

![Althas Map (Wiki).jpg](/img/user/Shared/99%20System/Assets/Althas%20Map%20(Wiki).jpg)
*Updates itself from the [[Shared/03 World/Althas Map\|party map]] – permanent markings and character positions.*

## The party
**[[Shared/02 Party/The Party\|The Party]]** – who we are and what we're doing · current job: **[[Shared/04 Quests & Plans/Quests/Investigation of Kidnapping\|Investigation of Kidnapping]]** · all faces: **[[Shared/03 World/People\|People]]**

## The five nations
*Frame: [[Shared/03 World/Five Banners Burning\|Five Banners Burning]]*

```base
filters:
  and:
    - type == "nation"
    - '!file.path.contains("99 System")'
views:
  - type: cards
    name: The five nations
    image: note.banner
    cardSize: 170
    order:
      - file.name
      - government
```

## People we've met
```base
filters:
  and:
    - type == "npc"
    - '!file.path.contains("99 System")'
views:
  - type: list
    name: People
    order:
      - file.name
```
→ with faces: **[[Shared/03 World/People\|People]]**

## Places
```base
filters:
  and:
    - type == "location"
    - '!file.path.contains("99 System")'
views:
  - type: list
    name: Places
    sort:
      - property: file.name
        direction: ASC
    order:
      - file.name
```

## Chronicle
The whole story in order: **[[Shared/03 World/Chronicle\|Chronicle]]**

## Events
```base
filters:
  and:
    - type == "event"
    - '!file.path.contains("99 System")'
views:
  - type: list
    name: Events
    sort:
      - property: fc-date
        direction: ASC
    order:
      - file.name
```

## Lore
```base
filters:
  and:
    - type == "lore"
    - '!file.path.contains("99 System")'
views:
  - type: list
    name: Lore
    order:
      - file.name
```

---
> [!danger]- Secrets – don't look
> For the DM and your own character only: [[Shared/99 System/Secrets/Secrets – don't look\|Secrets – don't look]]

*Updated from our Obsidian vault.* · Banners: 19th-century paintings, public domain – [[Shared/99 System/Assets/Banners/Banner credits\|Banner credits]]
