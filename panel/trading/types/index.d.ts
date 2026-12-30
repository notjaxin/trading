export type Account = {
  row: number
  name: string
  firm: string
  start: number
  balance: number
  mll: number
  target: number
  best: number
  today: number
  cons: number
  status: string
  note?: string
  day?: string
}
export type Rule = { row: number; text: string; tickedOn?: string }
export type Milestone = { name: string; now: number; target: number; unit: string; note?: string }

declare module 'claude-code' {
  interface PluginState {
    trading: {
      accounts: Shaped<Account[]>
      rules: Shaped<Rule[]>
      milestones: Shaped<Milestone[]>
      error: string
    }
  }
}
