import sys
p=sys.argv[1]; s=open(p,encoding='utf-8').read()
assert 'id="fd_emo5"' not in s
def rep(a,b,n=1):
    global s; assert s.count(a)==n,(a[:60],s.count(a)); s=s.replace(a,b)
rep('<label class="form-label">Time in</label><input class="form-input" id="fd_time" type="text" placeholder="7:33 PM">',
    '<label class="form-label">Time in (ET)</label><input class="form-input" id="fd_time" type="text" placeholder="9:42 AM">')
rep('<label class="form-label">Contract</label>','<label class="form-label">Instrument</label>')
rep('<label class="form-label">Side</label><select class="form-select" id="fd_side"','<label class="form-label">Long / Short</label><select class="form-select" id="fd_side"')
rep('<label class="form-label">Rules Followed?</label><select class="form-select" id="fd_rules">','<label class="form-label">Followed plan?</label><select class="form-select" id="fd_rules">')
rep('<div class="form-group"><label class="form-label">Followed plan?</label><select class="form-select" id="fd_rules"><option>Yes ✅</option><option>No ❌</option></select></div>\n    </div>',
    '<div class="form-group"><label class="form-label">Followed plan?</label><select class="form-select" id="fd_rules"><option>Yes ✅</option><option>No ❌</option></select></div>\n'
    '      <div class="form-group"><label class="form-label">Emotion 1–5 (1 calm · 5 tilted)</label><select class="form-select" id="fd_emo5"><option value="">—</option><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option></select></div>\n'
    '      <div class="form-group"><label class="form-label">Screenshot link</label><input class="form-input" id="fd_shot" type="url" placeholder="https://www.tradingview.com/x/…"></div>\n'
    '    </div>\n'
    '    <div class="fd-note" style="margin:4px 0 10px">Log it <b>before</b> you click: instrument, setup, side, entry, stop, target and size. Save it as open, then add the exit after.</div>')
rep('<div class="form-group"><label class="form-label">What went wrong</label><textarea class="form-textarea" id="fd_wrong" style="min-height:90px" placeholder="• "></textarea></div>',
    '<div class="form-group"><label class="form-label">What went wrong</label><textarea class="form-textarea" id="fd_wrong" style="min-height:90px" placeholder="• "></textarea></div>\n'
    '      <div class="form-group"><label class="form-label">Lesson (one line)</label><textarea class="form-textarea" id="fd_lesson" style="min-height:90px" placeholder="The one thing I\'ll do differently"></textarea></div>')
rep('<th>P&amp;L</th><th>Result</th><th>Rules</th><th>Setup</th><th>Rating</th><th>Emotion</th></tr></thead>\n      <tbody id="fdTableBody">',
    '<th>P&amp;L</th><th>Plan R</th><th>R</th><th>Result</th><th>Plan</th><th>Setup</th><th>Rating</th><th>Emotion</th><th>📷</th></tr></thead>\n      <tbody id="fdTableBody">')
# open form defaults / load
rep("set('fd_date',t.date||fdLucidDay()); set('fd_time',t.time); set('fd_contract',t.contract||'NQ');",
    "set('fd_date',t.date||fdLucidDay()); set('fd_time',t.time); set('fd_contract',t.contract||'MNQ');")
rep("set('fd_thesis',t.thesis||'• '); set('fd_right',t.right||'• '); set('fd_wrong',t.wrong||'• ');",
    "set('fd_thesis',t.thesis||'• '); set('fd_right',t.right||'• '); set('fd_wrong',t.wrong||'• ');\n  set('fd_emo5',t.emo5); set('fd_shot',t.shot); set('fd_lesson',t.lesson);")
# save
rep("  if(entry==null){document.getElementById('fdSizeOut').innerHTML='❌ Add at least an entry price to save.';return;}",
    "  if(entry==null||n('fd_stop')==null){document.getElementById('fdSizeOut').innerHTML='❌ Add the entry and the stop before saving. No stop, no trade.';return;}")
rep("thesis:g('fd_thesis').trim()==='•'?'':g('fd_thesis'),",
    "emo5:g('fd_emo5'),shot:g('fd_shot').trim(),lesson:g('fd_lesson').trim(),\n    plannedR:(n('fd_target')!=null&&n('fd_stop')!=null&&entry!==n('fd_stop'))?Math.round(Math.abs(n('fd_target')-entry)/Math.abs(entry-n('fd_stop'))*100)/100:null,\n    resultR:(exit!=null&&n('fd_stop')!=null&&entry!==n('fd_stop'))?Math.round((exit-entry)*(side==='Short'?-1:1)/Math.abs(entry-n('fd_stop'))*100)/100:null,\n    thesis:g('fd_thesis').trim()==='•'?'':g('fd_thesis'),")
# table
rep('<tr><td colspan="14"><div class="empty-state"><div class="icon">🏦</div>','<tr><td colspan="17"><div class="empty-state"><div class="icon">🏦</div>')
rep("""    <td><span class="badge ${t.result==='Win'?'win':t.result==='Loss'?'loss':'open'}">${fdEsc(t.result)}</span></td>""",
"""    <td style="font-family:'JetBrains Mono',monospace;color:var(--muted)">${t.plannedR!=null?(+t.plannedR).toFixed(1)+'R':'—'}</td>
    <td class="${t.resultR>0?'pnl-pos':t.resultR<0?'pnl-neg':''}" style="font-family:'JetBrains Mono',monospace">${t.resultR!=null?(t.resultR>0?'+':'')+(+t.resultR).toFixed(2)+'R':'—'}</td>
    <td><span class="badge ${t.result==='Win'?'win':t.result==='Loss'?'loss':'open'}">${fdEsc(t.result)}</span></td>""")
rep("""    <td style="color:var(--muted);font-size:11px">${fdEsc(t.emotion)}</td></tr>`;}).join('');""",
"""    <td style="color:var(--muted);font-size:11px">${fdEsc(t.emotion)}${t.emo5?' · '+fdEsc(t.emo5)+'/5':''}</td>
    <td>${t.shot?'<a href="'+fdEsc(t.shot)+'" target="_blank" rel="noopener" onclick="event.stopPropagation()" style="color:var(--gold)">📷</a>':''}</td></tr>`;}).join('');""")
open(p,'w',encoding='utf-8').write(s); print('ok')
