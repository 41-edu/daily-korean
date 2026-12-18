# 每日韩语 · 오늘의 한국어

无需登录播放器的韩语精听。站点是纯静态文件，不依赖旧站点、服务器或密钥。

## 发布到 GitHub Pages

在此仓库的 Settings → Pages，将 Source 设为 **Deploy from a branch**，选择默认分支和 **/(root)**。一个课程的增量只需要更新 `lessons.json`；网页不依赖绝对路径，支持 GitHub Pages 的项目子路径。仓库公开前请核对获准公开的内容与授予的媒体许可。

## 每日课程格式

`lessons.json` 为 `{"version":1,"lessons":[...]}`。每课以 `date`（YYYY-MM-DD）为唯一标识，首页默认展示最新日期。字段：

- `date, title, korean, kind, minutes, videoTitle, videoUrl, source, listening, speaking, writing`；可选 `highlights`（韩语表达、中文解释的二元组列表）和 `answers`。
- 完整视频课必填 `timedVideo: {provider, mediaUrl, duration, coverage: "full", license, licenseUrl, segments}`。原片总时长 2–180 秒，必须从开头连续播放至原片结尾，讲解覆盖全部讲话；静音、片头和片尾不需要虚构台词。
- `segments` 按时间排列，每项 `{start, end, ko, zh, notes}`；秒数可带小数，不能重叠或超过总时长。四条 `notes` 依次为词汇原形、语法、语气、发音。不要只填视频中部。
- `mediaUrl` 使用经许可可公开播放的原站 HTTPS MP4/WebM/OGV 直链，或已获转载许可的本仓库 `media/...` 文件。不能填 YouTube 及其媒体域名。必须点击实际播放验证不跳登录；仅有可观看或可嵌入许可，不等于可转载原文件或全文字幕。未经许可不公开发布完整转写。
- 旧课若只有出处可以保留为明确标注的参考记录，不设置 `timedVideo`，不当作本日完整课。

允许访客在本地浏览器保存草稿并复制，不上传、不采集帐号或学习进度。
