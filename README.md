# 每日韩语 · 오늘의 한국어

以实际开口为主的日课，兼容旧版全片逐句精听。站点是纯静态文件，不依赖旧站点、服务器或密钥。

## 发布到 GitHub Pages

在此仓库的 Settings → Pages，将 Source 设为 **Deploy from a branch**，选择默认分支和 **/(root)**。一个课程的增量只需要更新 `lessons.json`；网页不依赖绝对路径，支持 GitHub Pages 的项目子路径。仓库公开前请核对获准公开的内容与授予的媒体许可。

## 每日课程格式

`lessons.json` 为 `{"version":1,"lessons":[...]}`。每课以 `date`（YYYY-MM-DD）为唯一标识，首页默认展示最新日期。字段：

- 每日口语课有 `date, title, korean, kind, minutes, source, listening` 与 `oralPractice: {scene, promptKo, promptZh, mission, steps, exampleKo, exampleZh, mediaLabel?, practiceOnly?}`，辅以 `highlights`（韩语、中文二元组）。可附官方免登录的 `videoUrl`、`videoTitle` 和发布日期 `publishedOn`。没有核实的原声时标记 `practiceOnly: true`，不填媒体链接。版权素材只发必要短引及原创练习，不附未授权全文。历史课程可保留 `speaking, writing, answers`。
- 口语课优先自然、能开口用的剧集、综艺、动画、访谈、生活新闻和音频片段，找得到可靠出处方可入课。发布要在已有日期之后新增，不删除旧课；提交后在正式站检查课文、官方来源和历史课程。
- 完整视频课必填 `timedVideo: {provider, mediaUrl, duration, coverage: "full", license, licenseUrl, segments}`。原片总时长 2–180 秒，必须从开头连续播放至原片结尾，讲解覆盖全部讲话；静音、片头和片尾不需要虚构台词。
- 全片课按实际讲话划分自然句，通常至少 15 句，目标约 18–30 句；旧试课原样保留。每项 `{start, end, ko, zh, notes: [], analysis: {groups, grammar, omission?}}`。秒数可带小数，不能重叠或超过总时长。
- `groups` 按原句顺序存 `{role, tone, words:[{form, meaning?, lemma?}]}`，所有 form 用空格拼接后须与 ko 完全相同。一般实义词须释义，常用助词功能写进 `grammar: [{form, explanation}]`，不再有四个重复旧栏目。
- `tone` 取 topic、subject、object、modifier、adverbial、predicate、connector、complement 或 other。
- `mediaUrl` 使用经许可可公开播放的原站 HTTPS MP4/WebM/OGV 直链，、已支持的馆方免登录媒体地址，或获转载许可的本仓库 `media/...` 文件。不能填 YouTube 及其媒体域名。必须点击实际播放验证不跳登录；仅有可观看或可嵌入许可，不等于可转载原文件或全文字幕。未经许可不公开发布完整转写。
- 旧课若只有出处可以保留为明确标注的参考记录，不设置 `timedVideo`，不当作本日完整课。

允许访客在本地浏览器保存草稿并复制，不上传、不采集帐号或学习进度。
