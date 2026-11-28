# Smoke test of the real page in headless Edge: plays 1.e4 on the board from a fresh load and after
# visiting the Strategies and Checkmates pages, and checks that the "If Black plays" table appears
# each time and that no JavaScript error was thrown. Run before every publish.
# Usage: powershell -File tools\smoke-ui.ps1
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$tmp = Join-Path ([IO.Path]::GetTempPath()) 'chess-smoke'
New-Item -ItemType Directory -Force $tmp | Out-Null
$base = 'file:///' + ($root -replace '\\', '/') + '/'
$script = @'
<script>
window.addEventListener('error', (e) => { (window.__errs = window.__errs || []).push(e.message + ' @' + e.lineno); });
window.addEventListener('load', () => setTimeout(() => {
  const q = (s) => document.querySelector(s), out = [];
  const board = q('#board');
  /* works on a turned-around board too: the top-left square's rank label is 1 when flipped */
  const press = (sq) => { const r = board.getBoundingClientRect(), s = r.width / 8, f = 'abcdefgh'.indexOf(sq[0]), rk = +sq[1] - 1;
    const flipped = q('#squares').firstElementChild.querySelector('.coord.rank').textContent === '1';
    const col = flipped ? 7 - f : f, row = flipped ? rk : 7 - rk;
    const p = { clientX: r.left + (col + .5) * s, clientY: r.top + (row + .5) * s, bubbles: true, button: 0, pointerId: 1 };
    board.dispatchEvent(new PointerEvent('pointerdown', p)); board.dispatchEvent(new PointerEvent('pointerup', p)); };
  const table = () => /If Black plays/.test(q('#next').textContent);
  const flippedNow = () => q('#squares').firstElementChild.querySelector('.coord.rank').textContent === '1';
  const key = (o) => { const ev = new KeyboardEvent('keydown', Object.assign({ bubbles: true, cancelable: true }, o));
    (document.activeElement || document.body).dispatchEvent(ev); return ev; };
  const ctrlF = () => key({ key: 'f', ctrlKey: true });
  const whiteLondon = () => [...document.querySelectorAll('#lib-cols .lib-item')].find((b) => b.querySelector('.lib-name').textContent === 'London System' && !b.dataset.search.includes('vs 1d4'));
  const steps = [
    () => { const fams = q('#fams'), e5 = fams.querySelector('[data-fam="e5"]');
      out.push((!fams.querySelector('[data-fam^="__"]') && e5 && e5.querySelector('.fam-sub-traps') && /Wayward Queen Attack: queen in the corner/.test(e5.textContent) ? 'OK  ' : 'FAIL') + ' left column: traps and stop signs sit inside their reply group, stop signs name the opening');
      out.push((/three dots stand in/.test(q('#notation').textContent) ? 'OK  ' : 'FAIL') + ' notation help is on the page'); },
    () => { press('e2'); press('e4'); },
    () => out.push((table() ? 'OK  ' : 'FAIL') + ' fresh load, 1.e4 shows Black replies'),
    () => q('[data-mode="strategies"]').click(),
    () => out.push((document.querySelectorAll('.mini polygon').length >= 8 ? 'OK  ' : 'FAIL') + ' Strategies boards draw their arrows'),
    () => q('[data-act="strat-mate"]').click(),
    () => out.push((/Scholar/.test(q('#h1').textContent) ? 'OK  ' : 'FAIL') + ' Watch Scholar\'s Mate opens the game'),
    () => q('[data-mode="study"]').click(),
    () => { press('e2'); press('e4'); },
    () => out.push((table() ? 'OK  ' : 'FAIL') + ' after Strategies and Checkmates, 1.e4 shows Black replies'),
    () => q('#side-b').click(),
    () => out.push((/If White plays/.test(q('#next').textContent) && q('#squares').firstElementChild.querySelector('.coord.rank').textContent === '1' ? 'OK  ' : 'FAIL') + ' Black side: board turned around, White\'s options listed'),
    () => { press('e2'); press('e4'); },
    () => out.push((/Your move/.test(q('#next').textContent) && /1\.\.\.e5/.test(q('#next').textContent) ? 'OK  ' : 'FAIL') + ' Black side: after 1.e4 the book answers 1...e5'),
    () => { press('e7'); press('e5'); press('d1'); press('h5'); },
    () => out.push((/2\.\.\.Nc6/.test(q('#next').textContent) ? 'OK  ' : 'FAIL') + ' Black side: 2.Qh5 is answered with 2...Nc6'),
    () => q('#side-w').click(),
    () => q('[data-mode="library"]').click(),
    () => { const before = flippedNow(); const ev = ctrlF();
      out.push((ev.defaultPrevented && document.activeElement === q('#lib-search') && flippedNow() === before ? 'OK  ' : 'FAIL') + ' Openings list: Ctrl+F goes to the search box, board not turned'); },
    () => { q('#lib-search').blur(); q('.lib-item').click(); },
    () => { const ev = ctrlF();
      out.push((ev.defaultPrevented && !q('#library').hidden && document.activeElement === q('#lib-search') ? 'OK  ' : 'FAIL') + ' opened opening: Ctrl+F returns to the list and its search box'); },
    () => { q('#lib-search').blur(); q('[data-mode="study"]').click(); },
    () => { const before = flippedNow(), ev = ctrlF();
      out.push((!ev.defaultPrevented && flippedNow() === before ? 'OK  ' : 'FAIL') + ' Study: Ctrl+F is left to the browser and does not turn the board'); },
    () => { const before = flippedNow(); key({ key: 'f' }); const turned = flippedNow() !== before; key({ key: 'f' });
      out.push((turned && flippedNow() === before ? 'OK  ' : 'FAIL') + ' Study: plain F still turns the board'); },
    () => q('[data-mode="library"]').click(),
    () => { out.push((document.querySelectorAll('#lib-cols .lib-sum').length >= 70 ? 'OK  ' : 'FAIL') + ' Openings list: every item has a one-line note');
      whiteLondon().click(); },
    () => { const t = q('#op-notes').textContent, box = q('#op-notes').getBoundingClientRect(), brd = q('#board').getBoundingClientRect(), pan = q('#panel').getBoundingClientRect();
      out.push((!q('#op-notes').hidden && !/About this opening/.test(q('#panel').textContent) && box.top >= Math.max(brd.bottom, pan.bottom) - 1 && box.left <= brd.left && box.right >= pan.right - 1 ? 'OK  ' : 'FAIL') + ' London: notes span the full width below the board and the panel');
      out.push((['About this opening', 'When not to use this', 'How to punish someone who plays it', 'See also', 'Accelerated London System', 'Jobava London'].every((s) => t.includes(s)) ? 'OK  ' : 'FAIL') + ' London: notes with when-not, punish and see-also sections');
      const stop = [...document.querySelectorAll('#op-notes [data-act="note-line"]')].find((b) => /early \.\.\.Qb6/.test(b.textContent)); stop.click();
      out.push((/Stop sign . early \.\.\.Qb6 hits b2/.test(q('#note').textContent) ? 'OK  ' : 'FAIL') + ' London notes: a stop-sign link opens that line'); },
    () => { q('#lib-back').click(); whiteLondon().click(); },
    () => q('#op-notes .op-go button').click(),
    () => out.push((q('#side-b').getAttribute('aria-pressed') === 'true' && flippedNow() && /Black book|London mirror|Rapport-Jobava|Classical London/.test(q('#op-notes').textContent) ? 'OK  ' : 'FAIL') + ' London: "punish" button opens the Black book\'s London, board turned around'),
    () => q('[data-mode="library"]').click(),
    () => { const items = document.querySelectorAll('#lib-cols [data-place]');
      out.push((items.length >= 20 ? 'OK  ' : 'FAIL') + ' Openings: the named-after-places column is listed');
      [...items].find((b) => b.querySelector('.lib-name').textContent === 'Berlin Defense').click(); },
    () => { const t = q('#op-notes').textContent, a = q('#op-notes a[href*="wikipedia.org/wiki/Berlin_Defence"]');
      out.push((/Named after: Berlin/.test(t) && /Kramnik/.test(t) && a && a.target === '_blank' && /Berlin Defense/.test(q('#h1').textContent) ? 'OK  ' : 'FAIL') + ' Berlin Defense opens with its notes and a Wikipedia link'); },
    () => q('[data-mode="study"]').click(),
    () => out.push((q('#op-notes').hidden || getComputedStyle(q('#op-notes')).display === 'none' ? 'OK  ' : 'FAIL') + ' Study: opening notes box is hidden'),
    () => q('#side-w').click(),
    () => { press('e2'); press('e4'); },
    () => out.push((/If Black plays/.test(q('#next').textContent) ? 'OK  ' : 'FAIL') + ' after a place opening, Study is back on your repertoire'),
    () => q('#side-w').click(),
    () => { const errs = window.__errs || []; out.push((errs.length ? 'FAIL' : 'OK  ') + ' no JavaScript errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
      const pre = document.createElement('pre'); pre.id = 'test-out'; pre.textContent = out.join('\n'); document.body.appendChild(pre); }
  ];
  let k = 0; const run = () => { steps[k++](); if (k < steps.length) setTimeout(run, 700); }; run();
}, 400));
</script>
'@
$harness = Join-Path $tmp 'smoke.html'
[IO.File]::WriteAllText($harness, "<base href=`"$base`">`n" + [IO.File]::ReadAllText((Join-Path $root 'index.html')) + "`n" + $script, [Text.UTF8Encoding]::new($false))
$edge = @("${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
$dom = Join-Path $tmp 'dom.txt'
Start-Process -FilePath $edge -ArgumentList @('--headless=new', '--disable-gpu', '--window-size=1400,1000', '--virtual-time-budget=45000', '--allow-file-access-from-files', '--dump-dom', ('file:///' + ($harness -replace '\\', '/'))) -NoNewWindow -Wait -RedirectStandardOutput $dom -RedirectStandardError (Join-Path $tmp 'err.txt')
$m = [regex]::Match([IO.File]::ReadAllText($dom), '<pre id="test-out"[^>]*>([\s\S]*?)</pre>')
if (-not $m.Success) { 'FAIL page did not finish the test'; 'STATUS: FAILED'; exit 1 }
$text = [System.Net.WebUtility]::HtmlDecode($m.Groups[1].Value)
$text
if ($text -match 'FAIL') { 'STATUS: FAILED'; exit 1 } else { 'STATUS: OK' }
