# 知屿课堂

知屿课堂是面向计算机专业学生的免费自学网站。你可以按教材章节学习编程和高数，用每日单词卡和专项练习备考英语四级、六级。

**[打开知屿课堂](https://hypemyself.github.io/zhiyu-classroom/)**

| 学习分区 | 站内内容 |
| --- | --- |
| [编程课程](https://hypemyself.github.io/zhiyu-classroom/#/books) | Python、Java、C 和 C++ 的知识讲解、代码案例和练习。代码可复制到本地开发环境运行。 |
| [高等数学课程](https://hypemyself.github.io/zhiyu-classroom/#/book/tj8) | 同济第八版上下册分章学习，配有公式推导、图解和例题。 |
| [高数题库](https://hypemyself.github.io/zhiyu-classroom/#/practice) | 按教材版本、章节和难度找题。做完后可以展开提示、答案与分步解析。 |
| [四六级训练](https://hypemyself.github.io/zhiyu-classroom/#/exam) | 站内模拟与专项练习、逐句听写，以及历年真题的外部入口。 |
| [背词中心](https://hypemyself.github.io/zhiyu-classroom/#/words) | 按计划分批背词，支持例句、发音和错词复习。 |

## 学习进度

无需注册。学习进度、笔记和错题保存在当前浏览器中。不同网址和浏览器各自保存记录。换设备或从原网址迁移时，可以在[学习中心](https://hypemyself.github.io/zhiyu-classroom/#/history/backup)导出和导入进度。

## 本地预览与维护

仓库的 `docs/` 目录包含可直接部署的静态网站。无需安装前端依赖。电脑装有 Python 时，可在仓库目录运行以下命令预览。

```powershell
python -m http.server 8000 --directory docs
```

在浏览器打开 `http://localhost:8000/`。GitHub Pages 从 `main` 分支的 `/docs` 目录发布。第三方组件和词库的许可说明见 [docs/lib](docs/lib/)。

首页直接显示学科和常用入口。打开详细课程、题库或搜索时，浏览器才会下载完整的课程数据和学习工具。修改首页模板、样式、课程内容或脚本后，在仓库目录运行 `node scripts/build-site.mjs`，再提交生成的 `docs/index.html` 和 `docs/assets/`。

教材用于组织知识点和定位练习。本站提供辅助讲解与训练，教材原书和外部真题请访问相应来源。
