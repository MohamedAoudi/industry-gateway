import json, re
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
author = {'idUtilisateur': 1, 'prenomUtilisateur': 'Test', 'nomUtilisateur': 'Admin'}
stamp = '2026-12-22T10:00:00.000000Z'
post = {'id': 1, 'body': 'Team update', 'author': author, 'created_at': stamp, 'updated_at': stamp,
        'has_image': False, 'likes_count': 0, 'comments_count': 1, 'liked': False, 'can_manage': True}
comments = [{'id': 1, 'body': 'Initial comment', 'parent_id': None, 'author': author,
             'created_at': stamp, 'replies_count': 0, 'can_manage': True}]

def handle(route):
    request = route.request
    path = request.url.split('/api/')[-1].split('?')[0]
    method = request.method
    headers = {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*'}
    data = []
    if method == 'OPTIONS':
        route.fulfill(status=204, headers=headers)
        return
    if path == 'admin-community/posts':
        data = {'data': [post], 'current_page': 1, 'last_page': 1}
    elif path.endswith('/like'):
        post['liked'] = method == 'PUT'
        post['likes_count'] = int(post['liked'])
        data = post
    elif path.endswith('/comments'):
        if method == 'POST':
            values = request.post_data_json
            comments.append({'id': len(comments) + 1, 'parent_id': values.get('parent_id'),
                             'body': values['body'], 'author': author, 'created_at': stamp,
                             'replies_count': 0, 'can_manage': True})
            data = comments[-1]
        else:
            from urllib.parse import urlparse, parse_qs
            parent = parse_qs(urlparse(request.url).query).get('parent_id', [None])[0]
            parent = int(parent) if parent else None
            matches = [{**c, 'replies_count': sum(x['parent_id'] == c['id'] for x in comments)} for c in comments if c['parent_id'] == parent]
            data = {'data': matches, 'current_page': 1, 'last_page': 1, 'total': len(matches), 'comments_count': len(comments)}
    elif path == 'admin-community/posts/1' and method == 'PATCH':
        post['body'] = request.post_data_json['body']
        data = post
    route.fulfill(status=200, json=data, headers=headers)

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe', headless=True)
    context = browser.new_context(viewport={'width': 1800, 'height': 1100})
    context.route('**/*', lambda route: route.continue_() if route.request.url.startswith('http://localhost:') else route.abort())
    context.route('http://localhost:8000/api/**', handle)
    page = context.new_page()
    failures = []
    page.on('pageerror', lambda error: failures.append(str(error)))
    page.set_default_timeout(15000)
    page.goto('http://localhost:5173/admin-community', wait_until='domcontentloaded')
    page.wait_for_url('**/login', wait_until='domcontentloaded')
    assert page.get_by_role('link', name='فضاء الإدارة', exact=True).count() == 0
    page.evaluate("localStorage.setItem('auth_token','test-token');localStorage.setItem('role','user');")
    page.goto('http://localhost:5173/admin-community', wait_until='domcontentloaded')
    page.wait_for_url('**/login', wait_until='domcontentloaded')
    assert page.get_by_role('link', name='فضاء الإدارة', exact=True).count() == 0
    page.evaluate("localStorage.setItem('role','superviseur');localStorage.setItem('language','ar');")
    page.goto('http://localhost:5173/admin-community', wait_until='domcontentloaded')
    page.get_by_text('Team update', exact=True).wait_for()
    assert page.get_by_role('link', name='فضاء الإدارة', exact=True).count() > 0
    like = page.get_by_role('button', name='إعجاب', exact=True)
    like.click()
    page.get_by_role('button', name='أعجبني', exact=True).wait_for()
    assert post['liked'] is True
    page.get_by_role('button', name='تعليق', exact=True).click()
    page.get_by_text('Initial comment', exact=True).wait_for()
    page.get_by_role('textbox', name='اكتب تعليقاً…').fill('Second comment')
    page.get_by_role('button', name='إرسال', exact=True).click()
    page.get_by_text('Second comment', exact=True).wait_for()
    page.get_by_role('button', name='رد', exact=True).first.click()
    page.get_by_role('textbox', name='اكتب رداً…').fill('A nested reply')
    reply_form = page.get_by_role('textbox', name='اكتب رداً…').locator('..')
    reply_form.get_by_role('button', name='إرسال', exact=True).click()
    page.get_by_text('A nested reply', exact=True).wait_for()
    page.get_by_role('button', name='تعديل', exact=True).click()
    page.get_by_role('textbox', name='تعديل', exact=True).fill('Updated team post')
    page.get_by_role('button', name='حفظ', exact=True).click()
    page.get_by_text('Updated team post', exact=True).wait_for()
    page.screenshot(path=str(root/'tmp/admin-community-desktop.png'), full_page=True)
    page.set_viewport_size({'width': 390, 'height': 844})
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), 'Mobile horizontal overflow'
    page.screenshot(path=str(root/'tmp/admin-community-mobile.png'), full_page=True)
    assert not failures, failures
    print('UI verified: guest/user denial, admin-only menu, likes, comments, replies, editing, desktop/mobile layout.')
    browser.close()
