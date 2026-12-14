# 梅花易数 · 起卦工具

一个可以直接在浏览器中使用的静态网站。起卦、排盘和提示词生成都在本地完成，无需后端、依赖安装或构建。

> 用生体及比和则吉，体生用及克体则不吉。
>
> ——《梅花易数》

## 使用

1. 选择时间、手动或随机起卦。手动起卦时，选好上卦、下卦和动爻。
2. 可选填「所问之事」，点击「起卦」查看主卦、互卦、变卦和体用生克。通过「起卦过程」「万物类象」「事件辅助」查阅相关资料。
3. 点击「复制提示词」，将生成的文本粘贴到自己的对话工具中。提示词包含排盘数据、问题和所选事件类别，不会自动附加原著段落。

右上角可以切换水墨疏梅、青瓷双栏和月夜观象。风格偏好和卦例簿保存在当前浏览器的本地存储中，最多保留最近 100 条卦例。清除网站数据会移除这些记录。

通过 HTTP 或 HTTPS 打开网站时，起卦后可复制地址栏中的链接分享卦象。链接只包含上卦、下卦和动爻，不包含所问之事或起卦时间。

## 本地预览

直接打开 `index.html` 即可使用。要测试分享链接，可以在项目根目录用 Python 3 启动本地服务。

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

打开 [本地预览](http://127.0.0.1:8000/)，按 `Ctrl+C` 停止服务。

## 文件分工

| 文件 | 负责内容 |
| --- | --- |
| [index.html](index.html) | 页面结构、事件辅助和万物类象资料 |
| [css/style.css](css/style.css) | 三种风格、五行配色及手机布局 |
| [js/calendar.js](js/calendar.js) | 公历、农历、干支年和时辰 |
| [js/meihua.js](js/meihua.js) | 起卦、排盘、体用和五行生克 |
| [js/prompt.js](js/prompt.js) | 卦象摘要和通用解卦提示词 |
| [js/app.js](js/app.js) | 页面交互、卦象绘制、复制、分享和卦例管理 |
| [js/scenes.js](js/scenes.js) | 三种风格的画布背景和装饰 |

## 部署到 GitHub Pages

1. 将根目录的 `index.html` 和完整的 `css/`、`js/` 目录一起提交并推送到 `main` 分支。
2. 首次部署时，打开仓库的 **Settings → Pages**，在 **Build and deployment** 中将 **Source** 设为 **Deploy from a branch**。
3. 选择 `main` 分支和 `/ (root)` 目录，点击 **Save**。部署完成后，从 Pages 设置页打开网站。

所有资源都使用相对路径，可在仓库子路径下访问。发布配置可查阅 [GitHub Pages 官方指南](https://docs.github.com/zh/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。

## 许可

本项目采用 [MIT 许可证](LICENSE)。
