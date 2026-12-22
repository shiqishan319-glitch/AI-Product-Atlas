# PDF 构建脚本

从当前目录中的课程 Markdown 生成 PDF。主课会先合并前言与九章，移除网页导航；专题读取 `topics/` 中的正文。导出时把指向本地 Markdown 文档的链接保留为普通文字，避免将本机绝对路径写进 PDF。所有工作文件和导出结果都写入 `build/pdf/<目标>/`。

## 使用

在项目根目录运行：

```bash
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r scripts/requirements.txt
python3 scripts/build_pdf.py
```

WeasyPrint 还需要当前平台的原生排版依赖（如 Pango）。依赖文件给出兼容范围，并未锁定完整环境。

| 文档 | 脚本 | 统一入口的目标名 |
| --- | --- | --- |
| 主课 | `build_pdf.py` | `course` |
| 通用 Agent | `build_agent.py` | `agent` |
| Agent Harness 应知应会 | `build_harness.py` | `harness` |
| 创作工具 | `build_creation.py` | `creation` |
| 科研前沿 | `build_reading.py` | `research` |
| AI 搜索与知识工作 | `build_search.py` | `search` |
| AI 原生交互与人机协作 | `build_interaction.py` | `interaction` |
| 用户模拟 | `build_user_simulation.py` | `user-simulation` |
| 电商 | `build_ecommerce.py` | `ecommerce` |
| AI Coding 笔试心法 | `build_aicoding.py` | `coding` |
| 需求发现与 PMF 验证 | `build_business_topics.py` | `pmf` |
| AI 产品背后的心理学 | `build_psychology.py` | `psychology` |
| 增长、留存与商业化 | `build_business_topics.py` | `growth` |
| 组织落地与商业交付 | `build_business_topics.py` | `enterprise` |
| 错误分析与回归测试 | `build_diagnosis_topic.py` | `diagnosis` |
| 硬件与环境智能 | `build_sector_topics.py` | `ambient` |
| 教育与个性化学习 | `build_sector_topics.py` | `learning` |
| 游戏、互动娱乐与生成式世界 | `build_sector_topics.py` | `playworld` |
| 具身智能与机器人 | `build_sector_topics.py` | `embodied` |
| 陪伴、社交与情感型产品 | `build_field_topics.py` | `companion` |
| 企业级 AI Agent | `build_field_topics.py` | `rollout` |
| AI 浏览器与 Computer Use | `build_browser_data.py` | `browse` |
| 数据工程与模型后训练 | `build_browser_data.py` | `posttrain` |
| 广告、推荐、达人数据平台 | `build_ad.py` | `ad` |

交互专题的 `build_interaction.py` 由来源稿的正式 `build_ix.py` 适配，读取 `topics/AI原生交互与人机协作.md`。构建使用仓库中已有的图片，不重新生成或改写原图。

也可以使用统一入口：

```bash
python3 scripts/export_pdf.py --list
python3 scripts/export_pdf.py course --prepare-only
python3 scripts/export_pdf.py harness --prepare-only
python3 scripts/export_pdf.py search --prepare-only
python3 scripts/export_pdf.py interaction --prepare-only
python3 scripts/export_pdf.py all
```

`--prepare-only` 只准备输入，不加载 PDF 依赖、不渲染文件。各 `build_*.py` 也支持此参数。重复准备会更新输入，但不会自动清除上一次生成的 PDF；旧文件不代表已用新正文重建。

`fonts/` 随附排版所需字体和原许可文件，避免依赖本机字体。字体说明见 [README-PDF-FONTS.txt](fonts/README-PDF-FONTS.txt)。

同一脚本对应多篇专题时，可从统一入口单独构建，例如 `python3 scripts/export_pdf.py pmf`。导出后请复查目录、分页、图表与字体。

[返回首页](../README.md)
