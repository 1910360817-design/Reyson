# 循物 · 智能垃圾分类与资源化利用推荐系统

面向杭州校园的生活垃圾分类网页。输入物品名称或状态，查看投放类别、投放前操作、判断依据和典型资源化或处置路径。查询在浏览器本地执行，无需注册、API 密钥、后台服务或运行时安装。仓库内的网页和本地版使用同一份源码。

## 浏览器使用

1. 打开发布后的 GitHub Pages 站点，在“分类查询”输入物品名称，或使用示例按钮。
2. 试查“干净纸箱”和“沾油的纸盒”，比较两个结果。查“电池”后选择外壳标明的类型。输入“矿泉氺瓶”可看到一个需要确认的相似名称。
3. 点击“物品图鉴”筛选四类垃圾。点开任一条目可查看去向。“分类依据”给出地方目录、处理依据和适用范围。
4. 可用顿号分隔多件物品，例如“A4纸、垃圾袋、香蕉皮”。未知物品可改写或咨询收集点。实验室废物、医疗废物、异常破损及漏液情形由专门流程接收。

## 文件说明

根目录的 HTML、CSS 和 JavaScript 是线上运行的完整源码。下载 [source-v8.zip](./source-v8.zip) 可获得按目录整理的同版源码、迭代版本和测试集。两种布局只有首页资源路径不同。以下本地运行与实验步骤使用解压后的目录。

## 本地运行

解压整个源码包，用 Chrome、Edge 或 Firefox 打开根目录 `index.html` 即可。本项目采用普通脚本和相对资源路径。也可以在项目根目录执行 `python -m http.server 8000`，打开 `http://localhost:8000/`。课上演示使用网页地址即可。

## 制作说明

- **知识库** `assets/data.js` 收录 135 个物品条目，覆盖四类生活垃圾和 11 种典型处理路径。
- **文本检索** `assets/retrieval.js` 对输入执行 NFKC 归一化，提取一元、二元字符片段。文档频率按物品统计，同一别名中使用对数词频。比较查询与每个叫法的向量余弦，各物品取最高值。候选分数至少 0.29，最多三项。阈值是开发时的经验参数。
- **规则与推荐** `assets/engine.js` 先检查特殊场景和异常状态，再处理多物品、纸盒油污、电池类型等条件。无把握时请用户确认、重写或转交现场管理。分类结果按物品的 route 字段关联末端建议。
- **界面** `index.html` 与 `assets/app.js` 负责查询、候选确认和图鉴导航。`assets/style.css` 提供桌面及窄屏布局。首页使用内嵌 SVG 展示四类物品，点击“更多物品”进入图鉴。
- **资源化推荐** 结合 `assets/material.js` 的材料判断、`assets/focus.js` 的查询分析和 `assets/process.js` 的工艺说明，展示材料去向及利用条件。
- **运行时** 使用浏览器内检索与规则判断。生成式 AI 用于开发项目、整理报告与回归分析，网站查询不调用云端大模型。

## 复现实验

使用 Node.js 18 或以上版本，无需 npm install。以下命令在项目根目录执行。

```sh
node tests/evaluate.cjs --baseline
node tests/evaluate.cjs --retrieval
node tests/evaluate.cjs
node tests/evaluate.cjs --extra
```

添加 `--save` 会写出逐条结果 JSON。四组既有输出位于 `tests/`。初稿和中间版分别从 `iterations/baseline.cjs`、`iterations/retrieval.cjs` 进入。第一版仅比对标准名称，中间版开启别名和模糊检索，终版再处理具体条件。44 条开发用例的通过数依次为 17、32、44。额外 12 条表达通过 11 条，“宝特瓶”返回推断结果，未按预期给出候选。测试案例均为本项目编写，不是从校园真实流量抽样。模糊检索以目标在最多三项候选中为通过，条件追问以候选集合相符为通过。

可选界面回归脚本为 `tests/browser_smoke.py`，需要 Python、Playwright 和 Chromium。安装好环境后可执行 `python tests/browser_smoke.py`。如使用现有浏览器，可传入 `--chromium` 与可执行文件路径。添加 `--url 网址` 可测试指定站点。`--screens 路径` 用于保存截屏。脚本还提供 390 px 和 320 px 的溢出断言，供运行者复测。

## 数据依据与边界

- [浙江省生活垃圾分类指导目录](https://zjjcmspublic.oss-cn-hangzhou-zwynet-d01-a.internet.cloud.zj.gov.cn/jcms_files/jcms1/web3672/site/attach/0/cecf619035414127944ba5405d711695.pdf)，用于四分类及常见物品示例。
- [杭州市生活垃圾管理条例](https://hznews.hangzhou.com.cn/chengshi/content/2019-08/16/content_7247143_0.htm)，第二十六、四十四条，用于分类与末端处置原则。
- [杭州市生活垃圾分类宣传资料](https://zjjcmspublic.oss-cn-hangzhou-zwynet-d01-a.internet.cloud.zj.gov.cn/jcms_files/jcms1/web149/site/attach/0/d84f5537301b4acdbf8b2abd208716df.pdf)，用于对照本地名称与投放例子。

知识库为课程演示选编，实际投放以最新地方规则和投放点标识为准。页面描述的是可能的处理工艺，没有追踪校内真实清运流向。源代码包不含学号、报告封面或私人对话。
