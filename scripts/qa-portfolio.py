"""Rendered portfolio regressions; contact traffic is always intercepted.
Usage: python scripts/qa-portfolio.py URL OUTPUT [privacy|navigation|motion|form|layout|all]
Requires Python Playwright + Chromium (existing playwright-runner:latest image).
No external project links are opened, no real contact POST is allowed.
"""
import json
import re
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

url, directory = sys.argv[1:3]
group = sys.argv[3] if len(sys.argv) > 3 else 'all'
out = Path(directory)
out.mkdir(parents=True, exist_ok=True)
results = []
blocked_posts = []
runtime_errors = []


def check(name, action):
    try:
        detail = action()
        results.append({'test': name, 'passed': True, 'detail': detail})
    except Exception as exc:
        # Never serialize DOM/payload contents into a report.
        results.append({'test': name, 'passed': False, 'error': type(exc).__name__, 'line': [f.lineno for f in __import__('traceback').extract_tb(exc.__traceback__) if f.filename == __file__][-1], 'detail': str(exc) if isinstance(exc, AssertionError) else 'See failing test line (contents withheld)' })


def context(browser, width=390, theme='light', reduced=False):
    ctx = browser.new_context(viewport={'width': width, 'height': 1000 if width >= 768 else 844},
                              color_scheme=theme, reduced_motion='reduce' if reduced else 'no-preference')
    ctx.add_init_script(f'localStorage.setItem("theme", {json.dumps(theme)})')
    def deny(route):
        if route.request.method == 'POST':
            blocked_posts.append(route.request.url)
            route.abort()
        else:
            route.continue_()
    ctx.route('**/*', deny)
    page = ctx.new_page()
    page.on("pageerror", lambda error: runtime_errors.append(type(error).__name__))
    page.goto(url, wait_until='networkidle')
    page.bring_to_front()
    page.wait_for_timeout(800)
    return ctx, page


with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True)
    def privacy():
        ctx, page = context(browser)
        forbidden = re.compile(r'duitku|financetrackerku|hub-demaminipc|Dema MiniPC Hub', re.I)
        html = page.request.get(url).text()
        assert not forbidden.search(html), 'private record in HTML/RSC'
        scripts = page.locator('script[src]').evaluate_all('(els)=>els.map(e=>e.src)')
        for script in scripts:
            assert not forbidden.search(page.request.get(script).text()), 'private record in client code'
        for asset in ['duitku.svg', 'financetrackerku.svg', 'hub-demaminipc.svg']:
            assert page.request.get(f'{url.rstrip("/")}/projects/{asset}').status == 404
        root = Path(__file__).resolve().parents[1]
        allowed = {'asset-inventory.svg', 'bodha-ai.svg', 'chatku.svg', 'exec-dashboard.svg',
                   'hero.svg', 'makanku-live.webp', 'makanku.svg', 'manhwaku-live.webp',
                   'manhwaku.svg', 'seatbelt-cnn.svg', 'teletrace.svg', 'web-builder.svg'}
        assert {p.name for p in (root / 'public/projects').iterdir()} == allowed
        assert page.locator('.project-grid h3').count() == 7
        ctx.close()
        return {'html_and_client_payload': 'clean', 'removed_asset_responses': [404, 404, 404]}

    def navigation():
        ctx, page = context(browser)
        for keyboard in [False, True]:
            for destination in ['projects', 'contact']:
                page.goto(url, wait_until='networkidle')
                page.wait_for_timeout(500)
                toggle = page.get_by_role('button', name='Toggle menu')
                if keyboard:
                    toggle.focus()
                    toggle.press('Enter')
                else:
                    toggle.click()
                assert toggle.get_attribute('aria-controls')
                menu = page.locator('#' + toggle.get_attribute('aria-controls'))
                link = menu.get_by_role('link', name=destination.title(), exact=True)
                assert link.get_attribute('href') == '#' + destination
                if keyboard:
                    link.focus()
                    link.press('Enter')
                else:
                    link.click()
                page.wait_for_timeout(1600)
                assert page.url.endswith('#' + destination)
                assert toggle.get_attribute('aria-expanded') == 'false'
                top = page.locator('#' + destination).evaluate('(e)=>e.getBoundingClientRect().top')
                assert 60 <= top <= 130, (destination, top)
                assert page.locator('#' + destination).evaluate('(e)=>e===document.activeElement')
                assert page.locator(f'nav a[href="#{destination}"]').get_attribute('aria-current') == 'location'
        page.reload(wait_until='networkidle')
        page.evaluate('document.documentElement.style.fontSize="200%"')
        page.wait_for_timeout(600)
        toggle.click()
        page.locator('#mobile-navigation').get_by_role('link', name='Projects', exact=True).click()
        page.wait_for_function('Math.abs(document.getElementById("projects").getBoundingClientRect().top - parseFloat(getComputedStyle(document.getElementById("projects")).scrollMarginTop)) < 2', timeout=5000)
        assert page.locator('nav a[href="#projects"]').get_attribute('aria-current') == 'location'
        assert page.locator('#projects').evaluate('(e)=>e.getBoundingClientRect().top') >= 128
        toggle.click()
        page.keyboard.press('Escape')
        assert toggle.get_attribute('aria-expanded') == 'false'
        assert toggle.evaluate('(e)=>e===document.activeElement')
        ctx.close()
        return 'Pointer + Enter: Projects and Contact destinations, focus, current state; Escape returns focus'

    def motion():
        ctx, page = context(browser, reduced=True)
        assert page.evaluate('getComputedStyle(document.documentElement).scrollBehavior') == 'auto'
        assert page.locator('#contact form').evaluate('(e)=>getComputedStyle(e).opacity') == '1'
        assert page.locator('#skills .card-soft').first.evaluate('(e)=>getComputedStyle(e).opacity') == '1'
        page.evaluate('scrollTo({top:300,behavior:"instant"})')
        page.wait_for_timeout(100)
        hero = page.locator('#home > div.container-px')
        assert hero.evaluate('(e)=>getComputedStyle(e).transform') in ['none', 'matrix(1, 0, 0, 1, 0, 0)']
        assert hero.evaluate('(e)=>getComputedStyle(e).opacity') == '1'
        animations = page.evaluate('document.getAnimations().filter(a=>a.playState==="running").map(a=>({duration:a.effect.getTiming().duration,iterations:a.effect.getTiming().iterations}))')
        assert not any(a['iterations'] == float('inf') or a['iterations'] == 'Infinity' for a in animations)
        page.get_by_role('link', name='View Projects', exact=True).click()
        page.wait_for_timeout(50)
        assert abs(page.locator('#projects').evaluate('(e)=>e.getBoundingClientRect().top') - 96) < 3
        ctx.close()
        return 'Immediate content, no parallax/loops, auto anchor scroll'

    def form():
        ctx, page = context(browser, reduced=True)
        calls = []
        modes = iter([(502, {'error':'upstream'}), (200, {'ok':False}), (200, {'ok':True})])
        def mock(route):
            assert route.request.method == 'POST'
            calls.append(json.loads(route.request.post_data))
            code, body = next(modes)
            route.fulfill(status=code, json=body)
        page.route('**/api/contact', mock)
        form = page.locator('#contact form')
        form.scroll_into_view_if_needed()
        submit = form.get_by_role('button', name='Send message', exact=True)
        submit.click()
        assert not calls
        assert 'Up to 3,700 characters.' in form.locator('#message-hint').inner_text()
        for field, limit, autocomplete in [('name',100,'name'),('email',200,'email'),('message',3700,None)]:
            input_ = form.locator('#' + field)
            assert input_.get_attribute('maxlength') == str(limit)
            if autocomplete:
                assert input_.get_attribute('autocomplete') == autocomplete
            input_.fill('x' * (limit + 1))
            assert len(input_.input_value()) == limit
        form.locator('#name').fill('Preview Test')
        form.locator('#email').fill('not-an-email')
        form.locator('#message').fill('Intercepted browser regression. No notification.')
        submit.click()
        assert not calls
        form.locator('#email').fill('preview@example.test')
        for i in range(2):
            submit.click()
            alert = form.get_by_role('alert')
            alert.wait_for()
            assert 'Try again' in alert.inner_text()
            assert alert.get_by_role('link', name='email me directly').get_attribute('href').startswith('mailto:')
            assert form.locator('#name').input_value() == 'Preview Test'
            assert submit.is_enabled()
            if i == 0:
                page.wait_for_timeout(4300)
                assert alert.is_visible()
                page.screenshot(path=str(out / "form-error.png"))
        submit.click()
        status = form.get_by_role('status')
        page.wait_for_function("document.querySelector('#contact [role=\"status\"]')?.textContent.includes('Message sent')")
        assert 'Message sent' in status.inner_text()
        page.wait_for_timeout(4300)
        assert 'Message sent' in status.inner_text()
        assert not form.get_by_role('alert').count()
        assert form.locator('#name').input_value() == ''
        assert len(calls) == 3
        terminal = page.locator('[aria-label="Interactive demo commands"]')
        for name in ['stack','status','capabilities']:
            button = terminal.get_by_role('button', name=name, exact=True)
            button.focus()
            button.press('Space')
            assert button.get_attribute('aria-pressed') == 'true'
        assert 'Interactive demo' in page.locator('#home').inner_text()
        page.screenshot(path=str(out / 'form-success.png'))
        ctx.close()
        return {'intercepted_submissions':len(calls),'real_posts':0,'validation':'required, email, max lengths; failure preserves values; malformed success rejected'}

    def layout():
        matrix = []
        for width in [320,390,768,1440]:
            for theme in ['light','dark']:
                ctx,page = context(browser,width,theme,True)
                for scale in [100,200]:
                    page.evaluate('(s)=>document.documentElement.style.fontSize=s+"%"',scale)
                    for section in ['home','skills','projects','contact']:
                        page.locator('#'+section).scroll_into_view_if_needed()
                        overflow=page.evaluate('document.documentElement.scrollWidth>document.documentElement.clientWidth')
                        assert not overflow, (width,theme,scale,section)
                    matrix.append({'width':width,'theme':theme,'text_percent':scale,'overflow':False})
                page.evaluate('document.documentElement.style.fontSize="100%"')
                # Compute composited background through translucent card ancestors.
                contrast = page.locator('#skills span.text-xs, #contact input, #contact textarea').evaluate_all('''els=>{
                  const rgb=s=>(s.match(/[\\d.]+/g)||[]).map(Number);
                  const lum=c=>c.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
                  return els.map(e=>{let stack=[],n=e;while(n){stack.unshift(rgb(getComputedStyle(n).backgroundColor));n=n.parentElement}let bg=[255,255,255];for(const c of stack){let a=c[3]??1;bg=bg.map((v,i)=>c[i]*a+v*(1-a))}const color=rgb(getComputedStyle(e,e.matches('input,textarea')?'::placeholder':null).color);const l=[lum(color),lum(bg)].sort((a,b)=>b-a);return (l[0]+.05)/(l[1]+.05)});
                }''')
                assert contrast and min(contrast)>=4.5,(width,theme,min(contrast))
                matrix[-1]['minimum_contrast']=round(min(contrast),2)
                for section in ['home','projects','contact']:
                    page.locator('#'+section).evaluate('(e)=>e.scrollIntoView({block:"start",behavior:"instant"})')
                    page.wait_for_timeout(350)
                    page.screenshot(path=str(out/f'{section}-{width}-{theme}.png'))
                ctx.close()
        return matrix

    for name, action in [('privacy',privacy),('navigation',navigation),('motion',motion),('form',form),('layout',layout)]:
        if group in [name,'all']:
            check(name,action)
    browser.close()
(out/'report.json').write_text(json.dumps(results,indent=2))
print(json.dumps(results,indent=2))
assert not blocked_posts, 'Unexpected POST blocked (never sent)'
assert not runtime_errors, 'Browser runtime error(s)'
sys.exit(0 if all(r['passed'] for r in results) else 1)
