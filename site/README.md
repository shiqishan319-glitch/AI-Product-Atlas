# AI 产品大师课 · 阅读站

使用 Python 3.12，从仓库根目录构建，在本地浏览器打开 http://127.0.0.1:4187/ 预览：

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r site/requirements.txt
python3 scripts/build_pages.py
python3 scripts/check_pages.py
python3 -m http.server 4187 --bind 127.0.0.1 --directory build/pages
```

页面从 `course/`、`topics/README.md`、首页专题分组和《专题查阅与练习》读取内容。配图与 PDF 使用发行版文件。阅读位置和明暗偏好仅存于当前浏览器。

发布目录为 `build/pages/`，使用相对路径，支持 GitHub Pages 项目子目录。向 `main` 推送后，[GitHub Actions](../.github/workflows/pages.yml) 自动构建并校验站点，只发布生成的静态文件。修改 PDF 正文时请按[导出说明](../scripts/README.md)另行生成并同步 PDF。

图谱的节点、阅读入口和关联问题维护在 `site/graph.js`。节点可用 `#home/agent` 等地址直达。主课小节按印刷编号关联；专题章节从正文标题提取。构建时将《专题查阅与练习》、主课面试场景和随堂自测、第九章及专题问答汇入题库；原 27 道题保持在开头以兼容旧链接。专题入口为图谱中的「全部专题」。手稿节点与主课封面共用 `studies.svg`，`?classic` 可对照旧图标。D3 7.9.0 与 Lucide 0.468.0 图标子集随站点分发，许可文件位于同目录。
