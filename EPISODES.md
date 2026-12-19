# DIDI 课程档案与发布

- 公开首页：`/daily-korean/`，显示最新已发布的整期精听。
- 课程档案：`/daily-korean/archive/`。旧的每日韩语课保留在 `/daily-korean/daily-lessons.html`。
- 001 的固定链接是 `/daily-korean/practice/`；从 002 起，各期为 `/daily-korean/episodes/NNN/`。不要覆盖以前课程。
- 新一期：只在收到用户可用于公开发布的字幕之后制作最终双语页。保存该期独立的 `index.html`；保留作者与 B 站来源、真实时间点及展开解析。先加该期的 `episodes/manifest.json` 条目，再运行 `node tools/build-didi-archive.mjs` 生成首页与档案。请在同一次 Git 提交加入独立课、清单与两个生成页面。一个来源无法准确匹配的片段不要当作已核实字幕。
- 新一期跳转须使用其准确的 BVID、CID 和分 P，并保留单句／顺序模式中已经核准的行为。不要把待听校估计当成精确循环。任何私有库存、账号数据、私聊、原始制作文件都不要加入公开仓库。
