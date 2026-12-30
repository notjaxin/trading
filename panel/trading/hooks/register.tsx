import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Account, Milestone, Rule } from '../types'

const PANE = 'trading'
const TITLE = 'Trading'

// The Google Sheet's ID comes from the plugin's sheetId setting.
let SHEET_ID = ''
const SHEETS = 'Google_Sheets'
const ACCOUNTS = 'Trading Accounts'
const RULES = 'Trading Rules'
const MILESTONES = 'Trading Milestones'

const GREEN = '#6fcf97'
const RED = '#ff7b72'
const AMBER = '#e9c46a'
const BLUE = '#7fa7f5'
const TINTS = ['#5ec4b6', '#a99bf2', '#f2a65a', '#e58fc4', '#9ccc7a']

const accounts = atom({ plugin: 'trading', key: 'accounts' } as const, [] as Account[], { shape: 'accounts-1' })
const rules = atom({ plugin: 'trading', key: 'rules' } as const, [] as Rule[], { shape: 'rules-1' })
const milestones = atom({ plugin: 'trading', key: 'milestones' } as const, [] as Milestone[], { shape: 'milestones-1' })
const error = atom({ plugin: 'trading', key: 'error' } as const, '')

type Dollar = EngineInterface

const textOf = (r: { content?: { type: string; text?: string }[] }) =>
  (r.content ?? []).map(c => (c.type === 'text' ? c.text ?? '' : '')).join('')
const num = (v: unknown) => Number(String(v ?? '').replace(/[$,\s]/g, '')) || 0
const str = (v: unknown) => String(v ?? '').replace(/^'/, '').trim()
const money = (n: number) => `${n < 0 ? '−' : ''}$${Math.round(Math.abs(n)).toLocaleString('en-CA')}`
const signed = (n: number) => `${n >= 0 ? '+' : '−'}$${Math.round(Math.abs(n)).toLocaleString('en-CA')}`

// The futures session rolls at 6pm New York time (23:00 UTC), so shifting by an
// hour gives the trading date the session belongs to without a time zone.
const tradingDate = (nowMs: number) => new Date(nowMs + 3600000).toISOString().slice(0, 10)

async function getRange($: Dollar, range: string): Promise<string[][] | null> {
  try {
    const r = await $.mcp.call(SHEETS, 'get_values', { spreadsheetId: SHEET_ID, range })
    if (r.isError) return null
    const parsed = JSON.parse(textOf(r as never)) as { values?: string[][] }
    return parsed.values ?? []
  } catch {
    return null
  }
}

async function write($: Dollar, range: string, values: (string | number | boolean)[][]): Promise<boolean> {
  try {
    const r = (await $.tool.call({
      tool: 'mcp__Google_Sheets__update_values',
      spreadsheetId: SHEET_ID,
      range,
      values,
    } as never)) as { deny?: string; isError?: boolean; result?: unknown }
    const msg = r.deny ? r.deny.slice(0, 300) : r.isError ? JSON.stringify(r.result).slice(0, 300) : ''
    await update($, error, () => msg)
    return !msg
  } catch (err) {
    await update($, error, () => String(err).slice(0, 300))
    return false
  }
}

async function refresh($: Dollar) {
  const [a, r, m] = await Promise.all([
    getRange($, `'${ACCOUNTS}'!A2:L40`),
    getRange($, `'${RULES}'!A2:B40`),
    getRange($, `'${MILESTONES}'!A2:E40`),
  ])
  if (a)
    await update($, accounts, () =>
      a
        .map((row, k) => ({ row, k }))
        .filter(({ row }) => row[0])
        .map(({ row, k }) => ({
          row: k + 2,
          name: str(row[0]),
          firm: str(row[1]),
          start: num(row[2]),
          balance: num(row[3]),
          mll: num(row[4]),
          target: num(row[5]),
          best: num(row[6]),
          today: num(row[7]),
          cons: num(row[8]),
          status: str(row[9]) || 'Eval',
          note: str(row[10]) || undefined,
          day: str(row[11]) || undefined,
        })),
    )
  if (r)
    await update($, rules, () =>
      r
        .map((row, k) => ({ row, k }))
        .filter(({ row }) => row[0])
        .map(({ row, k }) => ({ row: k + 2, text: str(row[0]), tickedOn: str(row[1]) || undefined })),
    )
  if (m)
    await update($, milestones, () =>
      m
        .filter(row => row[0])
        .map(row => ({ name: str(row[0]), now: num(row[1]), target: num(row[2]), unit: str(row[3]), note: str(row[4]) || undefined })),
    )
  return a !== null
}

export type Plan = {
  profit: number
  needProfit: number
  target: number
  isRaised: boolean
  left: number
  room: number
  today: number
  dayCap: number
  moreToday: number
  passToday: { lo: number; hi: number } | null
}

// The consistency maths: no winning day may exceed cons% of net profit, so the
// profit needed is the larger of the firm's target and best day / cons%.
export function plan(a: Account, date: string): Plan {
  const pct = a.cons > 0 ? a.cons / 100 : 1
  const today = a.day === date ? a.today : 0
  const profit = a.balance - a.start
  const base = a.target - a.start
  const needProfit = Math.max(base, pct < 1 ? Math.ceil(a.best / pct) : 0)
  const left = Math.max(0, a.start + needProfit - a.balance)
  const dayCap = Math.max(a.best, Math.floor(pct * base))
  const moreToday = Math.max(0, dayCap - today)
  // Largest extra gain today that still passes: either today stays under the
  // best day, or today becomes the best day and stays within cons% of the total.
  const asBest = pct < 1 ? (profit - today / pct) / (1 / pct - 1) : Infinity
  const hi = Math.floor(Math.max(a.best - today, asBest))
  const passToday = left > 0 && left <= hi ? { lo: left, hi } : null
  return {
    profit,
    needProfit,
    target: a.start + needProfit,
    isRaised: needProfit > base,
    left,
    room: a.balance - a.mll,
    today,
    dayCap,
    moreToday,
    passToday,
  }
}

const summary = (list: Account[], rl: Rule[], ms: Milestone[], date: string) =>
  [
    `Trading date ${date}.`,
    'Accounts:',
    ...list.map(a => {
      const p = plan(a, date)
      return `- ${a.name} (${a.firm}, ${a.status}): balance ${money(a.balance)}, MLL ${money(a.mll)} (room ${money(p.room)}), target ${money(p.target)}${p.isRaised ? ' (raised by consistency)' : ''}, ${money(p.left)} left, best day ${money(a.best)}, today ${signed(p.today)}, max more today ${money(p.moreToday)}${p.passToday ? `, passes today with ${signed(p.passToday.lo)} to ${signed(p.passToday.hi)} more` : ''}${a.note ? `. Note: ${a.note}` : ''}`
    }),
    'Rules (ids for tick):',
    ...rl.map(r => `${r.row}. [${r.tickedOn === date ? 'x' : ' '}] ${r.text}`),
    'Milestones:',
    ...ms.map(m => `- ${m.name}: ${m.now}/${m.target} ${m.unit}`),
  ].join('\n')

const FIELDS = ['firm', 'start', 'balance', 'mll', 'target', 'best', 'today', 'cons', 'status', 'note'] as const

function rowOf(a: Account): (string | number)[] {
  return [a.name, a.firm, a.start, a.balance, a.mll, a.target, a.best, a.today, a.cons, a.status, a.note ?? '', a.day ? `'${a.day}` : '']
}

export const register: Register = (on, options) => {
  SHEET_ID = String(options.sheetId ?? '')
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'trading', description: 'Open the trading panel' })
    await $.tool.register({
      name: 'trading',
      description:
        "Read or change Jaxin's Trading panel (prop-firm accounts, daily rules, milestones), stored in the 'Trading' tabs of the Oogi Checklist Google Sheet. action 'read' returns every account with its computed target, room to MLL, max more today and pass window, plus rules and milestones. 'account' with name and any of firm, start, balance, mll, target (firm's base target balance, e.g. 53000), best (largest winning day), today (today's P&L so far), cons (consistency %), status, note: updates that account, or adds it when the name is new. Setting today also stamps today's trading date. 'tick' or 'untick' with rule ids. 'add_rule' with text. 'remove_rule' with ids. 'milestone' with name and now (and optional target, unit, note): updates or adds a milestone.",
      inputSchema: {
        type: 'object',
        properties: {
          action: { type: 'string', enum: ['read', 'account', 'tick', 'untick', 'add_rule', 'remove_rule', 'milestone'] },
          name: { type: 'string' },
          ids: { type: 'array', items: { type: 'string' } },
          text: { type: 'string' },
          firm: { type: 'string' },
          start: { type: 'number' },
          balance: { type: 'number' },
          mll: { type: 'number' },
          target: { type: 'number' },
          best: { type: 'number' },
          today: { type: 'number' },
          cons: { type: 'number' },
          status: { type: 'string' },
          note: { type: 'string' },
          now: { type: 'number' },
          unit: { type: 'string' },
        },
        required: ['action'],
      },
      isDeferred: false,
    })
    await refresh($)
    void $.ui.open({ id: PANE, title: TITLE })
    return next(e)
  })

  on('prompt.submit', async ($, e, next) => {
    await refresh($)
    return next(e)
  })

  on('prompt.compose', async ($, e, next) => {
    const out = await next(e)
    const rule = {
      id: 'trading-sync',
      scope: 'session' as const,
      text:
        "Jaxin has a Trading panel beside the chat, driven by the mcp__trading__trading tool and stored in the 'Trading Accounts', 'Trading Rules' and 'Trading Milestones' tabs of the Oogi Checklist Google Sheet. Keep it in sync: when Jaxin shares account numbers or a screenshot (balance, MLL, target, daily P&L), update that account with action 'account' (best = largest winning day so far, today = today's P&L). When he says he followed or broke a daily rule, tick or untick it. When an account passes, fails or pays out, update its status and the matching milestone, and on a payout also set the 'Trading payout' row of the Goals tab. Use the tool's computed numbers (max more today, pass window, room) when answering how much he can make. Mention in one short line what you changed. This sync is pre-approved.",
    }
    return { ...out, sections: [...out.sections.filter(x => x.id !== 'trading-sync'), rule] }
  })

  on('command.run', { command: 'trading' }, async $ => {
    await $.ui.open({ id: PANE, title: TITLE })
    return { text: 'Trading panel opened.' }
  })

  on('tool.run', { tool: 'mcp__trading__trading' }, async ($, e) => {
    const action = String(e.action ?? 'read')
    const ids = Array.isArray(e.ids) ? e.ids.map(Number) : []
    const date = tradingDate(await $.clock.now())
    await refresh($)

    if (action === 'account' && typeof e.name === 'string' && e.name.trim()) {
      const list = await read($, accounts)
      const name = e.name.trim()
      const found = list.find(a => a.name.toLowerCase() === name.toLowerCase())
      const base: Account = found ?? {
        row: Math.max(1, ...list.map(a => a.row)) + 1,
        name,
        firm: '',
        start: 50000,
        balance: 50000,
        mll: 48000,
        target: 53000,
        best: 0,
        today: 0,
        cons: 40,
        status: 'Eval',
      }
      const next: Account = { ...base }
      for (const f of FIELDS) {
        const v = e[f]
        if (v === undefined || v === null) continue
        if (f === 'firm' || f === 'status' || f === 'note') (next as Record<string, unknown>)[f] = String(v)
        else (next as Record<string, unknown>)[f] = Number(v)
      }
      if (e.today !== undefined) next.day = date
      await write($, `'${ACCOUNTS}'!A${next.row}:L${next.row}`, [rowOf(next)])
    } else if (action === 'tick' || action === 'untick') {
      for (const id of ids) await write($, `'${RULES}'!B${id}`, [[action === 'tick' ? `'${date}` : '']])
    } else if (action === 'add_rule' && typeof e.text === 'string') {
      const list = await read($, rules)
      const row = Math.max(1, ...list.map(r => r.row)) + 1
      await write($, `'${RULES}'!A${row}:B${row}`, [[e.text, '']])
    } else if (action === 'remove_rule') {
      const keep = (await read($, rules)).filter(r => !ids.includes(r.row))
      const rows: string[][] = keep.map(r => [r.text, r.tickedOn ? `'${r.tickedOn}` : ''])
      for (let k = 0; k < ids.length + 2; k++) rows.push(['', ''])
      await write($, `'${RULES}'!A2:B${rows.length + 1}`, rows)
    } else if (action === 'milestone' && typeof e.name === 'string') {
      const list = await read($, milestones)
      const at = list.findIndex(m => m.name.toLowerCase() === String(e.name).toLowerCase())
      const old: Milestone = at >= 0 ? list[at]! : { name: String(e.name), now: 0, target: 1, unit: '' }
      const m: Milestone = {
        ...old,
        now: e.now !== undefined ? Number(e.now) : old.now,
        target: e.target !== undefined ? Number(e.target) : old.target,
        unit: typeof e.unit === 'string' ? e.unit : old.unit,
        note: typeof e.note === 'string' ? e.note : old.note,
      }
      const row = (at >= 0 ? at : list.length) + 2
      await write($, `'${MILESTONES}'!A${row}:E${row}`, [[m.name, m.now, m.target, m.unit, m.note ?? '']])
    }

    if (action !== 'read') await refresh($)
    const err = await read($, error)
    const text = summary(await read($, accounts), await read($, rules), await read($, milestones), date)
    return { result: (err ? `SAVE ERROR: ${err}\n\n` : '') + text }
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Button, Progress } = $.ui.resolve(e)
    const list = await read($, accounts)
    const rl = await read($, rules)
    const ms = await read($, milestones)
    const err = await read($, error)
    const date = tradingDate(await $.clock.now())
    const doneRules = rl.filter(r => r.tickedOn === date).length
    const isInactive = (a: Account) => /clos|fail|breach|cancel|pass|fund/i.test(a.status)
    const active = list.filter(a => !isInactive(a))
    const hidden = list.filter(isInactive)

    const toggleRule = async (r: Rule) => {
      await write($, `'${RULES}'!B${r.row}`, [[r.tickedOn === date ? '' : `'${date}`]])
      await refresh($)
    }

    return (
      <Box flexDirection="column" paddingX={1} paddingY={1} gap={1}>
        <Box flexDirection="row" justifyContent="space-between">
          <Text size="title" weight="bold">Trading</Text>
          <Button key="refresh" label="Refresh" onPress={() => void refresh($)} />
        </Box>
        {err !== '' && <Text color={RED} size="footnote">Couldn't save to the sheet: {err}</Text>}

        {active.map((a, k) => {
          const p = plan(a, date)
          const tint = TINTS[k % TINTS.length] ?? BLUE
          const roomColor = p.room < 500 ? RED : p.room < 1000 ? AMBER : GREEN
          return (
            <Box key={`acct-${k}`} flexDirection="column" borderStyle="round" borderColor={tint} paddingX={1} gap={1}>
              <Box flexDirection="row" justifyContent="space-between" marginTop={1}>
                <Text weight="bold" color={tint}>{'● '}{a.name}</Text>
                <Text weight="bold">{money(p.left)} <Text dimColor size="footnote">left</Text></Text>
              </Box>
              <Progress
                label={`${money(a.balance)} of ${money(p.target)}`}
                value={Math.max(0, p.profit)}
                max={Math.max(1, p.needProfit)}
                valueText={`${Math.round((Math.max(0, p.profit) / Math.max(1, p.needProfit)) * 100)}%`}
                color={tint}
              />
              <Box flexDirection="row" justifyContent="space-between">
                <Text size="footnote"><Text dimColor>Room </Text><Text color={roomColor} weight="semibold">{money(p.room)}</Text></Text>
                <Text size="footnote"><Text dimColor>Today </Text><Text weight="semibold" color={p.today < 0 ? RED : p.today > 0 ? GREEN : undefined}>{signed(p.today)}</Text></Text>
                <Text size="footnote"><Text dimColor>Floor </Text><Text weight="semibold">{money(a.mll)}</Text></Text>
              </Box>
              <Box marginBottom={1}>
              <Text size="footnote" color={p.passToday ? GREEN : undefined} weight="semibold">
                {p.passToday
                  ? `Pass zone today: ${signed(p.passToday.lo)} to ${p.passToday.hi > 1e7 ? 'any' : signed(p.passToday.hi)}, then stop`
                  : `Max today ${money(p.moreToday)} (best day ${money(a.best)} rule)`}
              </Text>
              </Box>
            </Box>
          )
        })}
        {active.length === 0 && <Text dimColor>No active accounts.</Text>}

        <Box flexDirection="column" borderStyle="round" borderColor={AMBER} paddingX={1}>
          <Box flexDirection="row" justifyContent="space-between">
            <Text weight="bold" color={AMBER}>{'● '}Today's rules</Text>
            <Text dimColor size="footnote">{doneRules}/{rl.length}</Text>
          </Box>
          {rl.map(r => {
            const isOn = r.tickedOn === date
            return (
              <Button key={`rule-${r.row}`} plain label={r.text} onPress={() => void toggleRule(r)}>
                <Text color={isOn ? GREEN : undefined} dimColor={!isOn}>{isOn ? '✓  ' : '○  '}</Text>
                <Text dimColor={isOn}>{r.text}</Text>
              </Button>
            )
          })}
          <Box marginBottom={1} />
        </Box>

        {ms.length > 0 && (
          <Box flexDirection="column" borderStyle="round" borderColor="#8a8f98" paddingX={1}>
            <Text weight="bold" size="footnote">{'◎ '}MILESTONES</Text>
            {ms.map((m, k) => (
              <Box key={`ms-${k}`} marginTop={1}>
                <Progress
                  label={m.name}
                  value={Math.min(m.now, Math.max(1, m.target))}
                  max={Math.max(1, m.target)}
                  valueText={`${m.now}/${m.target}${m.unit ? ` ${m.unit}` : ''}`}
                  color={m.now >= m.target && m.target > 0 ? GREEN : TINTS[k % TINTS.length] ?? BLUE}
                />
              </Box>
            ))}
            <Box marginBottom={1} />
          </Box>
        )}

        <Text dimColor size="footnote">
          Trading day {date} · rules reset 6pm ET{hidden.length ? ` · hidden: ${hidden.map(a => a.name).join(', ')}` : ''}
        </Text>
      </Box>
    )
  })
}
