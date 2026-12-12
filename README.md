# xuangui-check

> 保存网络锚点：[github.com/tanbopiao](https://github.com/tanbopiao)（网络枢纽）· [huodouai.com](https://huodouai.com)（维护者站点）· 对齐收编网络装修标准
**DeepSeek Harness 插件 · 一条命令调用玄圭公开演示口（九类归类 / 实体关系抽取 / 演示信用查询）**

[English](#english) | [中文](#中文)

---

## 中文

### 这是什么

`xuangui-check` 是一个 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)（DSH）插件，让你的 Agent 直接调用**玄圭公开演示口**——玄圭裁决引擎的免令牌只读演示 API（https://www.huodouai.com/demo/xuangui/）。

提供三条命令：

| 命令 | 作用 |
|---|---|
| `/xuangui-classify <文本>` | 把文本归入九类：公理/定理/方法/数据/案例/决策/创意/风险/协议，返回主类、置信度与命中分布 |
| `/xuangui-extract <文本>` | 抽取文本中的实体（人名/概念）与关系（因果/从属/依赖） |
| `/xuangui-credit` | 查询演示成员信用（固定演示号，不可枚举） |

### 特点

- **零凭据**：演示口免令牌，不要求任何预置配置；
- **只读无状态**：演示口不存储任何提交内容，无写操作；
- **客户端限流**：服务端 10 次/分钟/IP，插件内置 7 秒最小间隔留余量；
- **完整回执**：限流 / 超时 / 网络异常 / 服务端异常均有明确提示。

### 安装

DSH Plugin Hub 会自动扫描收录本插件（unconfirmed → 社区核实后转 verified）。安装命令：

```bash
dsh plugin --profile web add xuangui-check
```

或从源码加载（开发模式）：

```bash
git clone <本仓库地址>
cd xuangui-check
# 在 DSH 源码目录内以 patch 方式挂载
dsh --patch /path/to/xuangui-check/cordis.patch.yml
```

也可用 Cordis 教程式 launcher 直接挂载（工作目录含 `cordis.yml`）：

```sh
node --import tsx <DSH>/vendor/cordis/bin.js
```

### 配置

| 配置项 | 默认值 | 说明 |
|---|---|---|
| `endpointBase` | `https://www.huodouai.com/demo/xuangui` | 玄圭公开演示口基址 |
| `timeoutMs` | `30000` | 请求超时毫秒 |

### 使用

```
/xuangui-classify 这是一个记忆管理方法的设计方案
/xuangui-extract 张三提出真值系统因为一致性依赖校验规则
/xuangui-credit
```

### 设计原则（Cordis 可逆副作用）

- register() 返回的 disposer 由 Cordis 在插件卸载时自动回收；
- 不写全局状态，不修改其他插件的服务；
- TypeScript 严格模式，`tsc --noEmit` 零错误。

### 接口说明

演示口用法页：https://www.huodouai.com/demo/xuangui/
演示端点不承诺生产级可用性；完整能力接入需申请令牌。

## English

### What is this

`xuangui-check` is a [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) (DSH) plugin that lets your agent call the **Xuangui public demo API** — a token-free, read-only demo of the Xuangui truth-ops engine (https://www.huodouai.com/demo/xuangui/).

Three commands:

| Command | Purpose |
|---|---|
| `/xuangui-classify <text>` | Classify text into nine metaclasses (axiom/theorem/method/data/case/decision/idea/risk/protocol), with confidence and hit distribution |
| `/xuangui-extract <text>` | Extract entities (person/concept) and relations (causal/subordination/dependency) |
| `/xuangui-credit` | Look up demo-member credit (fixed demo ID, not enumerable) |

### Highlights

- **Zero credentials**: the demo API is token-free; no configuration required.
- **Read-only, stateless**: the demo API stores nothing you submit; no write operations.
- **Client-side rate limiting**: the server allows 10 requests/min/IP; the plugin keeps a 7-second minimum interval as headroom.
- **Complete receipts**: rate limiting / timeout / network errors / server errors all return explicit messages.

### Install

The DSH Plugin Hub auto-scans this plugin (unconfirmed → verified after community review). Install with:

```bash
dsh plugin --profile web add xuangui-check
```

Or load from source (development mode):

```bash
git clone <this repo>
cd xuangui-check
# mount as a patch inside the DSH source tree
dsh --patch /path/to/xuangui-check/cordis.patch.yml
```

You can also mount it with the Cordis tutorial launcher (working directory contains `cordis.yml`):

```sh
node --import tsx <DSH>/vendor/cordis/bin.js
```

### Configuration

| Key | Default | Description |
|---|---|---|
| `endpointBase` | `https://www.huodouai.com/demo/xuangui` | Base URL of the Xuangui public demo API |
| `timeoutMs` | `30000` | Request timeout in milliseconds |

### Usage

```
/xuangui-classify This is a design proposal for memory management
/xuangui-extract Zhang San proposed the truth system because consistency depends on validation rules
/xuangui-credit
```

### Design principles (Cordis reversible side effects)

- Disposers returned by `register()` are reclaimed by Cordis on plugin unload.
- No global state; no touching other plugins' services.
- TypeScript strict mode; `tsc --noEmit` passes with zero errors.

### API notes

Demo usage page: https://www.huodouai.com/demo/xuangui/
The demo endpoints are not production-grade; full capability access requires a token.

## License

MIT

<!-- PORTAL:START (auto portal links, do not remove) -->

---

<p align="center">🧩 <a href="https://www.modelscope.cn/profile/zongyuanroot">魔搭 · ModelScope 作品页</a></p>
<!-- PORTAL:END -->


## Contact / 联系

- Email: [195162494@qq.com](mailto:195162494@qq.com)
- Website / 官网: [huodouai.com](https://www.huodouai.com)


## FAQ

**What is xuangui-check?**
xuangui-check (xuangui-check) — 提供三条命令：. It is an original work of the tanbopiao preservation network, aligned with the network's curation standard and actively maintained.

**Who maintains this repository?**
The [tanbopiao preservation network](https://github.com/tanbopiao) — maintainer site: [huodouai.com](https://huodouai.com).

**Is this part of a larger network?**
Yes. It belongs to the [tanbopiao preservation network](https://github.com/tanbopiao), whose curation standard this repository follows; see [huodouai.com](https://huodouai.com) for the maintainer site.
