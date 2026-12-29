"""Run from the repository root with Python Playwright and Chromium installed."""
import http.server
import os
import threading
from playwright.sync_api import sync_playwright

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

with http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet) as server, sync_playwright() as pw:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
    context=browser.new_context(reduced_motion='reduce',viewport={'width':390,'height':844})
    page=context.new_page()
    page.set_default_timeout(10000)
    errors=[]
    page.on('pageerror',lambda err: errors.append(str(err)))
    page.goto(f'http://127.0.0.1:{server.server_port}/materias/')
    for lang in ['en','es','en']:
        page.select_option('#language',lang)
        en=lang=='en'
        for subject in ['math','words','logic','science']:
            track='#'+subject+'-track'
            check='#'+subject+'-suggest'
            assert page.get_attribute(track,'aria-label').startswith('Difficulty for' if en else 'Dificultad de')
            assert page.get_attribute(check,'aria-label').startswith('Where' if en else '¿Por')
            assert ('Beginner' if en else 'Principiante') in page.inner_text(track+'-label')
        assert ('Addition within 20' if en else 'Sumas hasta 20') in page.inner_text('#math-track')
        assert ('Choose a topic' if en else 'Elige un tema') in page.inner_text('#math-map')
        assert ('Level 1' if en else 'Nivel 1') in page.inner_text('#math-map')
    # Capture generated questions only inside this isolated test page.
    page.evaluate("""()=>{
      const generate=makeQuestion;
      makeQuestion=(...args)=>{
        const item=generate(...args);
        window.keys.push(item.answer);
        return item;
      }
    }""")
    for subject in ['math','words','logic','science']:
        for correct in range(5):
            page.evaluate('window.keys=[]')
            before=page.evaluate('JSON.stringify(localStorage)')
            page.click('#'+subject+'-suggest')
            for i in range(correct):
                key=page.evaluate('window.keys')[i]
                page.locator('#placement .answers').get_by_text(key,exact=True).click()
            if correct<4:
                page.get_by_text('I don’t know',exact=True).click()
            assert page.is_visible('#placement .primary')
            page.keyboard.press('Escape')
            after=page.evaluate('JSON.stringify(localStorage)')
            assert before==after
        for correct,expected in [(4,'6'),(2,'3'),(0,'1')]:
            page.evaluate('window.keys=[]')
            page.click('#'+subject+'-suggest')
            for key in page.evaluate('window.keys')[:correct]:
                page.locator('#placement .answers').get_by_text(key,exact=True).click()
            if correct<4:
                page.get_by_text('I don’t know',exact=True).click()
            page.click('#placement .primary')
            assert page.input_value('#'+subject+'-track')==expected
            # Await the accepted change's Web Lock write before testing cancellation.
            page.wait_for_function('''([subject,id])=>{
              const db=JSON.parse(localStorage.getItem('mente-profiles-v3'));
              const data=db.players.find(p=>p.id===db.active).data;
              return trackFor(data,subject)===Number(id);
            }''',arg=[subject,expected])
    # Finish and leave in the same task, before Web Lock callbacks can run.
    root=f'http://127.0.0.1:{server.server_port}/'
    for i in range(1,11):
        page.goto(root+'materias/')
        page.evaluate("""()=>{
          start('math');
          for(let n=0;n<5;n++){
            [...$('answers').children].find(x=>x.textContent===questions[step].answer).click();
            $('next').click();
          }
          $('done').click();
          $('player-name').click();
        }""")
        page.wait_for_url('**/perfil/index.html')
        assert page.inner_text('#stars')==str(i*5)
        assert page.inner_text('#rounds')==str(i)
    page.goto(root+'cuaderno/')
    other=page.context.new_page()
    other.goto(root+'cuaderno/')
    for tab in (page,other):
        tab.locator('#activities button').first.click()
    page.locator('textarea').first.fill('new note')
    page.wait_for_function("localStorage.getItem('mente-learning-v31')?.includes('new note')")
    other.locator('textarea').first.fill('stale note')
    other.wait_for_selector('.save-warning')
    assert 'new note' in page.evaluate("localStorage.getItem('mente-learning-v31')")
    # A new, isolated browser context contains only synthetic test records.
    isolated=browser.new_context(viewport={'width':390,'height':360},reduced_motion='reduce')
    test=isolated.new_page()
    test.on('pageerror',lambda e:errors.append(str(e)))
    test.set_default_timeout(5000)
    test.goto(root+'materias/')
    for lang in ['en','es']:
        test.select_option('#language',lang)
        for subject in ['math','words','logic','science']:
            test.click('#'+subject+'-suggest')
            test.locator('#placement .answers button').last.click()
            assert test.evaluate("""()=>{
              const box=document.querySelector('#placement').getBoundingClientRect();
              const title=document.querySelector('#placement-title').getBoundingClientRect();
              return title.top>=box.top && title.bottom<=box.bottom;
            }""")
            test.keyboard.press('Escape')
    test.evaluate("localStorage.setItem('mente-profiles-v3','damaged')")
    test.reload()
    test.on('dialog',lambda d:d.accept())
    with test.expect_navigation():
        test.get_by_text('Empezar de nuevo sin copia').click()
    assert test.evaluate("""()=>Object.values(localStorage).includes('damaged') &&
         JSON.parse(localStorage.getItem('mente-profiles-v3')).active.startsWith('fresh-')""")
    test.goto(root+'familias/')
    test.set_viewport_size({'width':390,'height':844})
    test.select_option('#language','en')
    test.click('.about summary')
    test.evaluate("""()=>{
      localStorage.setItem('mente-creative32-test','[]');
      localStorage.setItem('mente-game-center-44','{}');
      localStorage.setItem('mente-unrelated','keep');
      localStorage.setItem('other-site','keep');
    }""")
    before=test.evaluate('JSON.stringify(localStorage)')
    test.click('#erase-local')
    test.fill('#erase-dialog input','BORRAR')
    assert test.is_disabled('#confirm-erase')
    test.keyboard.press('Escape')
    assert before==test.evaluate('JSON.stringify(localStorage)')
    test.click('#erase-local')
    test.fill('#erase-dialog input','DELETE')
    test.click('#confirm-erase')
    test.get_by_text('Local data deleted').wait_for()
    assert test.evaluate('({...localStorage})')=={'other-site':'keep','mente-unrelated':'keep'}
    with test.expect_navigation():
        test.get_by_text('Start fresh',exact=True).click()
    assert test.inner_text('#stars')=='0'
    isolated.close()
    assert not errors,errors
    browser.close()
    server.shutdown()
    print('Language switches, labels, placement, rejection and acceptance passed')
