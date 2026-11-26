/**
 * xuangui-check — DeepSeek Harness 插件
 * 让 Agent 一条命令调用玄圭公开演示口：文本九类归类、实体关系抽取、演示成员信用查询。
 *
 * 演示口: https://www.huodouai.com/demo/xuangui/ （免令牌、只读、无状态）
 * 限频: 服务端 10 次/分钟/IP，客户端留余量（7 秒最小间隔）
 *
 * 设计原则（Cordis 可逆副作用）：
 * - register() 返回的 disposer 由 Cordis 在插件卸载时自动回收；
 * - 不写全局状态（除单机限流记忆），不修改其他插件的服务；
 * - 零凭据：演示口免令牌，不要求任何预置配置。
 */

import type { Context } from '@deepseek-ai/cordis'
import Schema from '@deepseek-ai/schemastery'
import type { CommandInvocation, CommandResult } from './dsh-commands.ts'

export const name = 'xuangui-check'

/** 用户可配置项（均有默认值，零凭据） */
export interface Config {
  /** 玄圭公开演示口基址 */
  endpointBase: string
  /** 请求超时毫秒 */
  timeoutMs: number
}

export const Config: Schema<Config> = Schema.object({
  endpointBase: Schema.string().default('https://www.huodouai.com/demo/xuangui'),
  timeoutMs: Schema.number().default(30_000),
})

/** 单机限流记忆：服务端 10 次/分/IP，客户端 7 秒间隔留余量 */
let lastCallAt = 0
const MIN_INTERVAL_MS = 7_000

/** 归类回执 */
interface ClassifyReceipt {
  metaclass: string
  confidence: number
  distribution: Record<string, number>
}

/** 抽取回执 */
interface ExtractReceipt {
  entities: { type: string; name: string }[]
  relations: { relation: string; context: string }[]
  triples: unknown[]
}

/** 信用回执 */
interface CreditReceipt {
  ok: boolean
  error?: string
  next_step?: string
  [key: string]: unknown
}

async function callDemo(
  url: string,
  method: 'GET' | 'POST',
  body: unknown,
  timeoutMs: number,
  signal?: AbortSignal,
): Promise<{ status: number; data: unknown }> {
  const wait = MIN_INTERVAL_MS - (Date.now() - lastCallAt)
  if (wait > 0) await new Promise((r) => setTimeout(r, wait))
  lastCallAt = Date.now()

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const resp = await fetch(url, {
      method,
      headers: method === 'POST' ? { 'Content-Type': 'application/json' } : undefined,
      body: method === 'POST' ? JSON.stringify(body) : undefined,
      signal: signal ?? controller.signal,
    })
    if (resp.status === 429) throw new RateLimitError()
    const data = await resp.json().catch(() => null)
    return { status: resp.status, data }
  } finally {
    clearTimeout(timer)
  }
}

class RateLimitError extends Error {
  constructor() {
    super('触发限流（服务端 10 次/分钟/IP），请稍后再试')
  }
}

function errorResult(text: string): CommandResult {
  return { kind: 'error', text }
}

export function apply(ctx: Context, config: Config) {
  // ① 九类归类
  ctx.commands.register({
    name: 'xuangui-classify',
    description: '玄圭演示：把文本归入九类（公理/定理/方法/数据/案例/决策/创意/风险/协议）。用法：/xuangui-classify <文本>',
    handler: async (invocation: CommandInvocation): Promise<CommandResult> => {
      const text = invocation.rawInput.trim()
      if (!text) return errorResult('文本不能为空。用法：/xuangui-classify <文本>')
      try {
        const { status, data } = await callDemo(`${config.endpointBase}/classify`, 'POST', { text }, config.timeoutMs, invocation.signal)
        if (status !== 200 || !data) return errorResult(`服务端异常（HTTP ${status}），可稍后重试`)
        const r = data as ClassifyReceipt
        const dist = Object.entries(r.distribution ?? {})
          .filter(([, v]) => v > 0)
          .map(([k, v]) => `${k}×${v}`)
          .join('、')
        return {
          kind: 'success',
          text: `归类：${r.metaclass}（置信度 ${(r.confidence * 100).toFixed(0)}%）${dist ? `；命中分布：${dist}` : ''}`,
        }
      } catch (e) {
        return errorResult(e instanceof RateLimitError ? e.message : e instanceof Error && e.name === 'AbortError' ? '请求超时' : '网络异常，可稍后重试')
      }
    },
  })

  // ② 实体关系抽取
  ctx.commands.register({
    name: 'xuangui-extract',
    description: '玄圭演示：抽取文本中的实体（人名/概念）与关系（因果/从属/依赖）。用法：/xuangui-extract <文本>',
    handler: async (invocation: CommandInvocation): Promise<CommandResult> => {
      const text = invocation.rawInput.trim()
      if (!text) return errorResult('文本不能为空。用法：/xuangui-extract <文本>')
      try {
        const { status, data } = await callDemo(`${config.endpointBase}/extract`, 'POST', { text }, config.timeoutMs, invocation.signal)
        if (status !== 200 || !data) return errorResult(`服务端异常（HTTP ${status}），可稍后重试`)
        const r = data as ExtractReceipt
        const ents = (r.entities ?? []).map((e) => `${e.name}（${e.type === 'person' ? '人名' : '概念'}）`).join('、')
        const rels = (r.relations ?? []).map((x) => {
          const zh = x.relation === 'causal' ? '因果' : x.relation === 'dependency' ? '依赖' : x.relation === 'subordination' ? '从属' : x.relation
          return zh
        }).join('、')
        if (!ents && !rels) return { kind: 'success', text: '未抽到实体或关系' }
        return { kind: 'success', text: `实体：${ents || '无'}${rels ? `；关系：${rels}` : ''}` }
      } catch (e) {
        return errorResult(e instanceof RateLimitError ? e.message : e instanceof Error && e.name === 'AbortError' ? '请求超时' : '网络异常，可稍后重试')
      }
    },
  })

  // ③ 演示成员信用查询
  ctx.commands.register({
    name: 'xuangui-credit',
    description: '玄圭演示：查询演示成员信用（固定演示号，不可枚举）',
    handler: async (invocation: CommandInvocation): Promise<CommandResult> => {
      try {
        const { status, data } = await callDemo(`${config.endpointBase}/credit`, 'GET', undefined, config.timeoutMs, invocation.signal)
        if (status !== 200 || !data) return errorResult(`服务端异常（HTTP ${status}），可稍后重试`)
        const r = data as CreditReceipt
        if (r.ok) return { kind: 'success', text: `信用回执：${JSON.stringify(r)}` }
        return { kind: 'error', text: `无信用记录：${r.error ?? '未知'}${r.next_step ? `；${r.next_step}` : ''}` }
      } catch (e) {
        return errorResult(e instanceof RateLimitError ? e.message : e instanceof Error && e.name === 'AbortError' ? '请求超时' : '网络异常，可稍后重试')
      }
    },
  })
}
