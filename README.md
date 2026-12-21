# right.codes 余额查询（Deno Deploy）

[![License: MIT-ODS-1.0](https://img.shields.io/badge/License-MIT--ODS--1.0-4D6BFE?style=flat)](./LICENSE)

一个可部署到 `https://dash.deno.com/` 的网页工具：批量查询 `right.codes` API Key 的余额/额度信息，并在服务端加密保存 Key（不提供明文导出接口）。

[![一键部署到 Deno Deploy](https://img.shields.io/badge/Deno%20Deploy-%E4%B8%80%E9%94%AE%E9%83%A8%E7%BD%B2-0b1220?style=for-the-badge&logo=deno&logoColor=white)](https://dash.deno.com/new?url=https://github.com/xb0or/rightcodes-balance)

> 提示：如果你使用了不同的仓库地址，请同步修改上面的链接（用于一键部署）。

## 功能

- 批量查询（临时 Key / 已保存 Key）
- 查询结果支持点击展开查看套餐明细（名称/过期时间/额度/剩余额度；多套餐按行展示）
- Key 服务端加密存储（支持批量添加；列表仅展示末尾 4 位用于区分）
- 默认公开访问查询页（无需登录）

## 快速开始（部署到 Deno Deploy）

> 单文件版本：`main.ts` 已包含页面 + API + 加密存储逻辑，可直接用于 Deno Deploy（无需本地文件 import）。

1. 将本目录推送到 GitHub（或任意可被 Deno Deploy 连接的仓库）
2. 在 `dash.deno.com` 创建项目并连接仓库，入口文件选择 `main.ts`
3. 在项目面板中启用/绑定 Deno KV（用于保存加密后的 Key）
4. 在项目环境变量中设置：
   - `KEY_ENCRYPTION_SECRET`：用于加密保存 Key 的密钥（建议长度 ≥ 16，随机字符串）
5. 部署后打开站点即可使用

## 本地运行

需要安装 Deno：https://deno.com/

```bash
deno run -A --watch main.ts
```

然后访问 `http://localhost:8000/`。

## API（用于前端页面调用）

- `GET /`：查询页
- `GET /api/keys`：获取已保存 Key 列表（仅元信息：名称/末尾 4 位/时间）
- `POST /api/keys`：添加 Key（单个 `key` 或批量 `keys`）
- `DELETE /api/keys/:id`：删除已保存 Key
- `POST /api/query`：批量查询（`mode: saved` 或 `mode: raw`）

## 安全与隐私说明

- 服务端仅保存加密密文；不提供任何导出明文 Key 的接口，查询时在服务端解密后调用 `right.codes`。
- 任何 Web 应用都无法做到“运行时完全不可被提取明文”（服务器端运行必然会在内存中持有明文以发起请求）；本项目的目标是：不在存储层/接口层提供明文导出能力，并对静态存储进行加密保护。

## 常见问题

- 页面提示“缺少环境变量 `KEY_ENCRYPTION_SECRET`”：在 Deno Deploy 项目设置中添加该变量后重试。
- 页面提示“无法打开 Deno KV”：在 Deno Deploy 项目面板中启用/绑定 KV 后重试。
- 查询失败：前端会展示 `right.codes` 返回的状态与 `message`，通常用于判断 Key 是否已过期或无权限。

## 开发命令

```bash
deno test -A
deno fmt
deno lint
```

---

最后校对：2026-01-25

## 许可证

本项目采用 [MIT-ODS-1.0](./LICENSE)（MIT Only DeepSeek License）发布，完整条款见 [LICENSE](./LICENSE)，中文参考译文见 [LICENSE.zh-CN.md](./LICENSE.zh-CN.md)。
