# 牛开心游戏厅

游戏展示主页。通过 GitHub Pages 从 main 分支根目录发布。

更新游戏文件后，先把新增文件加入 Git，再运行 `python3 tools/build-downloads.py`，将更新的游戏、清单和下载包一起发布。
玩家入口的 `.html` 负责跳到下载页，对应的 `.html.source` 是实际游戏页面，打包时会还原到原来的 HTML 路径。
