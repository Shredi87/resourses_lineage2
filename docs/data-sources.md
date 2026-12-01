# Data sources

## High Five / L2J datapack

Local copy:

```text
.tmp/l2j-server-datapack
```

Original source:

```text
https://github.com/Shagooh/l2j-server-datapack
```

Use this as the main machine-readable source for High Five style item, recipe, part, production count, craft level, and item metadata updates.

Useful files:

```text
.tmp/l2j-server-datapack/src/main/resources/data/recipes.xml
.tmp/l2j-server-datapack/src/main/resources/data/stats/items/*.xml
.tmp/l2j-server-datapack/src/main/resources/data/stats/armorsets/*.xml
```

Rules:

- Do not use Goddess of Destruction data.
- Keep recipe sorting based on recipe item level / craft level, not equipment grade.
- Use L2DB/Linedia only for targeted verification and game icon lookup when the datapack is incomplete or ambiguous.
