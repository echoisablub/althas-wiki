---
{"dg-publish":true,"permalink":"/shared/03-world/factions/armada/","tags":["nation","faction"],"dg-note-properties":{"type":"nation","banner":"[[Shared/99 System/Assets/Banners/Armada Banner.jpg]]","government":"Federation of city-states","allied":["[[Shared/03 World/Factions/Jesthaen]]"],"friendly":["[[Shared/03 World/Factions/Polaris]]"],"unfriendly":["[[Shared/03 World/Factions/Voldaen]]"],"enemies":["[[Shared/03 World/Factions/Hilltop]]"],"nemeses":[],"major_objective":null,"minor_objectives":[],"tags":["nation","faction"]}}
---

![Armada Banner.jpg\|banner](/img/user/Shared/99%20System/Assets/Banners/Armada%20Banner.jpg)
# Armada

Pirates-turned-merchants. Trade with everyone, loyal to profit.

## Relationships
- **Allied (+2):** [[Shared/03 World/Factions/Jesthaen\|Jesthaen]]
- **Friendly (+1):** [[Shared/03 World/Factions/Polaris\|Polaris]]
- **Unfriendly (−1):** [[Shared/03 World/Factions/Voldaen\|Voldaen]]
- **Enemies (−2):** [[Shared/03 World/Factions/Hilltop\|Hilltop]]
- **Nemeses (−3):** –

## Objectives (what we've learned)
- 

## Assets & problems
- 

## People
> [!people]- NPCs from Armada (table – works in Obsidian)
> ```base
> filters:
>   and:
>     - '!file.path.contains("99 System/Templates")'
>     - type == "npc"
>     - faction.contains(link("Armada"))
> views:
>   - type: table
>     name: NPCs from Armada
>     order:
>       - file.name
>       - role
>       - attitude
>       - status
> ```
