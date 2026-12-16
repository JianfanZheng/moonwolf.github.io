# 月隐 · 狼人杀

[从 GitHub Pages 进入游戏](https://jianfanzheng.github.io/moonwolf.github.io/)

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

- GitHub Pages 从 main 分支根目录提供 index.html。手机网页直接请求独立 Cloudflare Worker，接口根地址见 api-origin.txt。
- online.html 为手机界面模板。worker.mjs 负责校验跨域请求，judge.mjs 负责房间、发牌和游戏逻辑。数据库使用 Cloudflare D1，房间在最后一次变更 24 小时后过期。不同后端的房间互不相通。
- dist/index.html 是独立的单机传递版，也提供构建所需的基础样式和场景。可直接用浏览器打开。
- qrcode.js 使用 Kazuhiko Arase 的 QR Code Generator（MIT），保留原作者声明。

## 独立 Cloudflare 部署

1. 使用 Wrangler 登录，创建 D1 数据库 moonwolf-rooms-jfz。复制 wrangler.example.json 为 wrangler.json，填入数据库 UUID。真实配置无需提交。
2. 在新数据库上执行 `wrangler d1 execute moonwolf-rooms-jfz --remote --file drizzle/0000_rooms.sql` 初始化表，然后运行 `wrangler deploy`。已初始化的数据库跳过建表。
3. 确认 Worker 的 /health 返回成功。在 api-origin.txt 中写入 Worker 的 HTTPS 根地址，不带末尾斜杠。运行 `node build.cjs --pages` 生成静态首页，再提交 index.html 与 api-origin.txt。不要把访问令牌写进前端。
4. 如果变更 Pages 域名，请同步修改 worker.mjs 的允许来源与 verify.mjs 的测试来源。
