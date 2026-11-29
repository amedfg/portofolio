"""Read-only Playwright regression checks. Run with Python Playwright installed.
Usage: python scripts/qa-featured-projects.py URL OUTPUT_DIRECTORY
No credentials, submissions, or project-app interactions are used.
"""
import json
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

url, output = sys.argv[1:3]
out = Path(output)
out.mkdir(parents=True, exist_ok=True)
results = []
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    for name, width, height, reduced, theme in [
        ('desktop', 1440, 1000, False, 'light'),
        ('mobile', 390, 844, False, 'light'),
        ('tablet', 820, 1180, False, 'light'),
        ('short-desktop', 1440, 700, False, 'light'),
        ('reduced', 1440, 1000, True, 'light'),
        ('dark', 1440, 1000, False, 'dark'),
    ]:
        context = browser.new_context(viewport={'width': width, 'height': height},
                                      reduced_motion='reduce' if reduced else 'no-preference',
                                      color_scheme=theme)
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        response = page.goto(url, wait_until='networkidle')
        assert response and response.status == 200
        page.wait_for_timeout(1500)
        section = page.locator('#projects')
        assert section.locator('.project-story').count() == 2
        assert section.locator('.project-grid h3').count() == 7
        assert section.get_by_role('link', name='Open ManhwaKu').get_attribute('href') == 'https://manhwa.dema.web.id'
        assert section.get_by_role('link', name='Open MakanKu').get_attribute('href') == 'https://makan.dema.web.id'
        for article in section.locator('.project-story').all():
            assert article.locator('h4').all_text_contents() == ['The problem', 'Technical decisions', 'The outcome']
            image = article.locator('img')
            image.scroll_into_view_if_needed()
            page.wait_for_function('(image) => image.complete && image.naturalWidth > 0', arg=image.element_handle())
        visual = section.locator('.project-story__visual').first
        expected = 'sticky' if width >= 1024 and height >= 760 and not reduced else 'static'
        assert visual.evaluate('(e) => getComputedStyle(e).position') == expected
        first = section.locator('.project-story').first
        top = first.evaluate('(e) => e.getBoundingClientRect().top + scrollY')
        for index, delta in enumerate([0, 180, 360]):
            page.evaluate('(y) => scrollTo({top:y, behavior:"instant"})', top + delta - 112)
            page.wait_for_timeout(250)
            assert not page.evaluate('document.documentElement.scrollWidth > innerWidth'), name
            page.screenshot(path=str(out / f'{name}-story-{index}.png'))
        if expected == 'sticky':
            page.evaluate('(y) => scrollTo({top:y, behavior:"instant"})', top + 180)
            page.wait_for_timeout(100)
            # Short stories should not gain blank runway just to prolong sticky.
            # Native sticky is bounded by the article's content box.
            bounds = first.bounding_box()
            image_bounds = visual.bounding_box()
            padding = first.evaluate('(e)=>parseFloat(getComputedStyle(e).paddingBottom)')
            expected_y = min(112, bounds['y'] + bounds['height'] - padding - image_bounds['height'])
            assert abs(image_bounds['y'] - expected_y) < 2, (image_bounds, expected_y)
        filters = section.get_by_role('group', name='Filter projects by category')
        for label, cards, stories in [('Full-Stack & AI',4,2), ('Backend & Architecture',1,0),
                                      ('Enterprise & System',2,0), ('All Systems',7,2)]:
            button = filters.get_by_role('button', name=label, exact=True)
            button.focus()
            button.press('Space')
            page.wait_for_timeout(250)
            assert button.get_attribute('aria-pressed') == 'true'
            assert section.locator('.project-grid h3').count() == cards, label
            assert section.locator('.project-story').count() == stories, label
            assert not page.evaluate('document.documentElement.scrollWidth > innerWidth')
        assert not errors, errors
        results.append({'viewport':name, 'status':'passed', 'sticky':expected,
                        'filters':'keyboard tested, all counts correct', 'overflow':False, 'errors':errors})
        context.close()
    browser.close()
(out / 'report.json').write_text(json.dumps({'url':url,'results':results}, indent=2))
print(json.dumps(results, indent=2))
