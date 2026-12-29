# Pi 逐浪垂钓 (Pi Fishing) — v0.1.0

这是一个可运行的 3D 钓鱼游戏原型，目标运行环境为现代移动浏览器和 Pi Browser。

## 当前已实现
- Three.js 3D 河湾场景、动态水面、岸边植被、码头与钓鱼角色
- 触屏抛竿/提竿钓鱼循环、随机鱼种和稀有度
- 本地积分、金币、等级、鱼篓和演示商店
- Pi SDK 加载与 Sandbox 初始化
- Node/Express 后端身份验证、支付批准/完成接口脚手架

## 尚未实现 / 重要限制
- 游戏数据目前保存在当前页面内存，刷新会重置；上线前需接入数据库和玩家账户。
- 排行榜目前是静态演示数据。
- Pi 登录按钮需要部署后的同源后端 `/api/auth/verify` 才能完成服务器验证。
- Pi 购买按钮目前安全锁定，不会发起真实支付。上线前必须把前端 `Pi.createPayment` 的两个服务端回调接入 `/api/payments/approve` 和 `/api/payments/complete`，并实现数据库持久化、金额/商品/memo/用户校验、幂等处理、退款/争议处理和日志。
- 后端示例中的 Set 仅用于演示，不能用于真实资金业务。
- Three.js 与字体通过 CDN 加载，运行需要网络连接。

## 本地运行

需要 Node.js 18+。

```bash
npm install
cp .env.example .env
# 编辑 .env，开发阶段填入 Pi Testnet Server API Key；没有密钥时游戏本身仍可玩
npm start
```

浏览器打开 http://localhost:3000

## Pi Browser / Sandbox 部署流程
1. 在手机 Pi Browser 打开 Developer Portal：`pi://develop.pinet.com`。
2. 注册一个 **Pi Testnet** 应用（不要一开始就选 Mainnet；网络注册后不能随意切换）。
3. 记录应用的 Sandbox / 开发 URL 配置要求，并生成 Server API Key。密钥只放服务器环境变量，不放前端文件。
4. 将本项目部署到支持 Node.js 的 HTTPS 主机，设置环境变量 `PI_API_KEY` 和 `NODE_ENV=development`，启动 `npm start`。
5. 在 Pi Developer Portal 将测试应用 URL 指向部署地址，按官方流程配置 Sandbox URL / 域名所有权。
6. 在 Pi Browser 或 Pi Sandbox 测试登录、取消登录、断网、重复支付回调和支付失败场景。
7. 在完成数据库、商品核验、支付幂等和安全审计前，不启用真实 Pi 付款。
8. 准备正式上线时，单独注册 Mainnet 应用、配置生产域名与服务器密钥，将 `Pi.init({version:'2.0', sandbox:true})` 切换为 `sandbox:false`，按 Pi 官方审核/访问流程提交。

## 环境变量
参见 `.env.example`。绝不要把 Server API Key、钱包助记词或私钥提交到代码仓库。

## 推荐下一阶段
- 数据库：PostgreSQL / SQLite（开发）保存 users, inventory, payments, leaderboard
- 支付：前端 `Pi.createPayment({amount, memo, metadata}, callbacks)`；回调服务端 approve/complete；服务端完成后才发放商品
- 防作弊：服务端生成奖励、速率限制、异常行为检测；客户端积分不能直接作为可提现资产
- 运营：活动配置、客服/退款流程、隐私政策、用户协议

官方文档：
- https://developers.minepi.com/docs/build-first-app/GettingStarted
- https://developers.minepi.com/docs/build-first-app/RegisterApp
- https://developers.minepi.com/docs/build-first-app/BuildAnApp
- https://developers.minepi.com/docs/accept-payment/Payments
- https://developers.minepi.com/docs/api-reference/Platform
