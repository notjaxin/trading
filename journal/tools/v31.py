import sys
p=sys.argv[1]; s=open(p,encoding='utf-8').read()
assert 'id="v31"' not in s
def rep(a,b):
    global s; assert s.count(a)==1,(a[:50],s.count(a)); s=s.replace(a,b)
rep('<div class="logo-sub">PLAYBOOK v3.0 / OCT 8 2026</div>','<div class="logo-sub">PLAYBOOK v3.1 / DEC 24 2026</div>')
rep('<div class="section-sub">v3.0 / Oct 8, 2026. Rewritten at the low.','<div class="section-sub">v3.1 / Dec 24, 2026: daily limits added for futures. v3.0 / Oct 8, 2026: rewritten at the low.')
V31='''
  <div class="bible-section" id="v31" style="border:1px solid var(--gold);">
    <div class="bible-title">v3.1: Daily Limits (Dec 24, 2026)</div>
    <div class="big-rule"><div class="bnum">✋</div><div><span style="color:var(--gold)">The setups work. Volume kills the day.</span> Dec 22: about 4 trades, +$1,502.50. Dec 21: 119 contracts, was +$397.50, closed −$1,043.50. Dec 23: 47 contracts, was +$108, closed −$1,203.50.</div></div>
    <div class="bible-rule"><div class="rnum">L1</div><div class="rcontent"><span class="rred">Max 3 trades a day.</span> At 5 MNQ that's 15 contracts. Trade 4 doesn't exist.</div></div>
    <div class="bible-rule"><div class="rnum">L2</div><div class="rcontent"><span class="rred">2 losses = done.</span> Close the platform, wherever the day stands.</div></div>
    <div class="bible-rule"><div class="rnum">L3</div><div class="rcontent"><span class="rred">Hard stop at −$500 for the day.</span> Never get near Lucid's $1,200 daily loss limit.</div></div>
    <div class="bible-rule"><div class="rnum">L4</div><div class="rcontent"><span class="rhl">Give-back stop:</span> once I'm up $300+, I stop the moment I give back half of the day's high.</div></div>
    <div class="bible-rule"><div class="rnum">L5</div><div class="rcontent"><span class="rhl">5 minutes off after any loss.</span> Log the trade before the next one. No rapid re-entries.</div></div>
    <div class="bible-rule"><div class="rnum">L6</div><div class="rcontent"><span class="rgreen">A and B setups only, sized by grade</span> (5 MNQ = $10 a point):<br>A+ $300 risk, 3R target · A $250 risk, 2.5 to 3R · B $150 risk, 2R · C = no trade. If I can't name and grade the setup before entry, there's no trade.</div></div>
    <div class="bible-rule"><div class="rnum">L7</div><div class="rcontent"><span class="rgreen">Scale out:</span> take a third at 1R and move the stop to breakeven. Let the rest run to the target. Trail on 5m closes, not wicks.</div></div>
    <div class="bible-rule"><div class="rnum">L8</div><div class="rcontent"><span class="rgreen">Daily target hit = platform closed.</span> Check the consistency cap in the Funded tab before the first trade.</div></div>
  </div>
'''
k=s.find('<div class="bible-section">', s.find('id="panel-bible"'))
s=s[:k]+V31.strip()+'\n\n  '+s[k:]
# funded section: Lucid Flex
a=s.find('<div class="bible-title">Funded Account: Lucid Daily 50K (NQ)</div>')
a=s.rfind('<div class="bible-section">',0,a)
b=s.find('<div class="bible-section">',a+30)
seg=s[a:b]
end=seg.rfind('</div>')  # closing of section
FLEX='''<div class="bible-section">
    <div class="bible-title">Funded Account: LucidFlex 50K (NQ / MNQ)</div>
    <div class="big-rule"><div class="bnum">✋</div><div><span style="color:var(--green)">Small, clean days pass evals.</span> <span style="color:var(--gold)">Cap hit = platform closed.</span></div></div>
    <div class="bible-rule"><div class="rnum">F1</div><div class="rcontent"><span class="rgreen">Risk $150 to $300 per trade by grade</span> (see L6). 1 NQ = $20 a point, 1 MNQ = $2. Eval max 4 NQ / 40 MNQ.</div></div>
    <div class="bible-rule"><div class="rnum">F2</div><div class="rcontent"><span class="rgreen">Eval: $3,000 target, 50% consistency.</span> The best day can't be more than half of total profit, or the target rises to best day × 2. Aim $600 to $900 a day. Pass in 4 to 5 days.</div></div>
    <div class="bible-rule"><div class="rnum">F3</div><div class="rcontent"><span class="rred">Max loss $2,000, trails at end of day</span>, locks at <span style="color:var(--gold)">$50,100</span> after a close at $52,100 or more (or after the first payout). <span class="rred">Daily loss limit $1,200</span> (soft lockout).</div></div>
    <div class="bible-rule"><div class="rnum">F4</div><div class="rcontent">Lucid day runs <span class="rhl">6 PM to 4:45 PM ET</span>. Evening trades count toward the next day. <span class="rred">Flat by 4:45 PM.</span></div></div>
    <div class="bible-rule"><div class="rnum">F5</div><div class="rcontent">Real-time data only. Trade through Tradovate.</div></div>
    <div class="bible-rule"><div class="rnum">F6</div><div class="rcontent"><span class="rgreen">Funded:</span> no consistency rule. Size scales 2 / 3 / 4 minis at $0 / $1,000 / $2,000 profit. Payout after 5 days of $150+ with net profit positive: max 50% of profit, up to $2,000, $500 minimum, 90/10 split. 5 payouts, then live.</div></div>
    <div class="bible-rule"><div class="rnum">F7</div><div class="rcontent">Each payout: fees first, about 30% set aside for tax, the rest to the highest-interest debt.</div></div>
  </div>
  '''
f8=seg[seg.find('<div class="bible-rule"><div class="rnum">F8</div>'):]
f8=f8[:f8.find('</div></div>')+12]
assert 'Payout order' in f8
FLEX=FLEX.replace('\n  </div>\n  ','\n    '+f8+'\n  </div>\n  ',1)
s=s[:a]+FLEX+s[b:]
open(p,'w',encoding='utf-8').write(s); print('ok')
