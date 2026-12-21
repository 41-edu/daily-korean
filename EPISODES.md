# DIDI 课程首页与发布流程

- 公开首页 `/daily-korean/` 和兼容入口 `/daily-korean/archive/` 共用播客目录。新增播客：在 `episodes/podcasts.json` 注册 id 与 title，为新课在 `episodes/manifest.json` 指定同样的 seriesId（省略时为 didi）。每个播客的期数自动计算，课号仍全站唯一。浏览器仅在本机记住每期时间与句号，不上传；1.4+ 播放助手可在暂停状态定位，旧版仍可点击继续。
- 001 固定链接是 `/daily-korean/practice/`；从 002 起用 `/daily-korean/episodes/NNN/`。两种链接均保留，所有课程都有「返回列表」。
- **唯一课程界面模板**是 `tools/didi-lesson.template.html`，来自 001。每期的人机交互、手机布局、句法/词义展示、B 站播放助手协议全部共用；不要把上一期生成的 HTML 复制成新模板。
- 经用户提交授权公开的字幕并完成对齐后，只加该期 `episodes/NNN/cues.js`（`globalThis.dailyKoreanLesson={"sentences":[...]};`）与 `episodes/manifest.json` 一条元数据。真实原片的 BVID、CID、P、时长、作者来源必须逐一核对。播放器默认用原来的 B 站标准嵌入，由已验证的 v3.1 助手跟踪；不要强制改成手机版 iframe。
- 运行 `node tools/build-didi-archive.mjs` 生成全期列表及详情。检查既有课程的固定链接、详情「返回列表」，新增课程完整双语以及工具栏、首中尾点播和单句循环，再在同一提交里发布数据、清单和生成页。
- 每句验收细则见 `LESSON_QUALITY.md`。录制时钟的约值必须诚实标注，不能关闭后半段循环或伪称精确。未收到可公开发布的字幕不发布，也不提交私聊或内部备课文件。
