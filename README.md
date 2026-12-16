# 月隐 · 狼人杀

[进入联网版](https://moonwolf-jz-1612.ritazhengj.chatgpt.site/)

6–15 人线下聚会游戏，每人用手机扫码入座。房主选择板子，系统发牌、主持夜晚、计票、判胜。支持修改昵称、语音播报和原浏览器断线重连。

- 经典局按人数配牌，9–13 人可选猎人或守卫。
- 12 人进阶局包括狼王守卫、狼美人骑士、白狼王守卫。
- 基础局支持 6–12 人。

## 构建和测试

使用 Node.js 24，在仓库根目录依次运行以下命令，无需安装 npm 依赖。

```sh
node build.cjs
node verify.mjs
node skills-test.mjs
node test.cjs
```

## 运行方式

- 根目录的 index.html 是 GitHub Pages 跳转入口，指向已部署的联网版。Pages 仅提供静态文件。
- online.html 为手机界面模板，judge.mjs 负责服务器端房间和角色逻辑。构建产物 dist/server/index.js 为 Worker ES 模块。自行部署时需创建 D1 数据库，执行 drizzle/0000_rooms.sql，再将数据库以 DB 名称绑定到 Worker。房间状态保存在数据库中，最后变更 24 小时后过期。
- dist/index.html 是独立的单机传递版，也提供构建所需的基础样式和场景。可直接用浏览器打开。
- qrcode.js 使用 Kazuhiko Arase 的 QR Code Generator（MIT），保留原作者声明。
