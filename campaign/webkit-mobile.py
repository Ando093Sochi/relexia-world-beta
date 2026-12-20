"""Local WebKitGTK fallback for Linux. Requires a display (or Xvfb) and libwebkit2gtk-4.1.
Run from the root with a fresh process per width. The server stops before offline reload.
"""
import ctypes as C
import functools
import http.server
import json
import os
import pathlib
import sys
import tempfile
import threading
import time

width = int(sys.argv[1])
assert width in (320, 360, 390)
profile = tempfile.TemporaryDirectory()
os.environ.update(XDG_DATA_HOME=profile.name, XDG_CACHE_HOME=profile.name)
stage = pathlib.Path(os.environ['STORY_SHOTS']) if 'STORY_SHOTS' in os.environ else None
gtk = C.CDLL('libgtk-3.so.0')
web = C.CDLL('libwebkit2gtk-4.1.so.0')
gtk.gtk_init(None, None)
gtk.gtk_window_new.restype = web.webkit_web_view_new.restype = C.c_void_p
web.webkit_web_view_get_title.restype = C.c_char_p
window = C.c_void_p(gtk.gtk_window_new(0))
view = C.c_void_p(web.webkit_web_view_new())
gtk.gtk_window_set_default_size(window, width, 800)
gtk.gtk_container_add(window, view)
gtk.gtk_widget_show_all(window)
handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory='play')
server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}/'
web.webkit_web_view_load_uri(view, url.encode())

def wait(seconds):
    end = time.monotonic() + seconds
    while time.monotonic() < end:
        while time.monotonic() < end and gtk.gtk_events_pending():
            gtk.gtk_main_iteration()
        time.sleep(.005)

def js(expression):
    token = str(time.monotonic_ns()) + '-'
    script = f"""(async()=>{{try{{document.title='{token}'+JSON.stringify(await ({expression}))}}
        catch(e){{document.title='{token}ERROR '+e}}}})()"""
    web.webkit_web_view_evaluate_javascript(view, script.encode(), -1, None, None, None, None, None)
    for _ in range(640):
        wait(.03)
        title = (web.webkit_web_view_get_title(view) or b'').decode()
        if title.startswith(token):
            result = title[len(token):]
            assert not result.startswith('ERROR'), (expression, result)
            return json.loads(result) if result != 'undefined' else None
    raise TimeoutError(expression)

def ready(expression):
    for _ in range(45):
        if js(expression):
            return
        wait(.15)
    raise AssertionError(expression)

def press(expr):
    if os.getenv("STORY_TRACE"):
        print(expr[-76:],flush=True)
    try:
        ready('!!(' + expr + ')')
    except AssertionError:
        print(js("document.querySelector('#isle .scrim').innerText.slice(0,800)"))
        raise
    js("("+expr+").scrollIntoView({block:'center',behavior:'instant'})")
    wait(.1)
    result = js("""(()=>{const b=(%s),r=b.getBoundingClientRect(),root=b.getRootNode();
      if(b.disabled||!r.width||r.left< -1||r.right>innerWidth+1)return 'bounds '+b.textContent;
      const hit=root.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
      if(!hit||!b.contains(hit))return 'covered '+b.textContent+' / '+hit?.outerHTML.slice(0,90);
      b.click();return 'ok'})()""" % expr)
    assert result == 'ok', result
    wait(.12)

panel = "document.querySelector('#isle .scrim')"
state = 'RELEXIA50.snapshot()'
def row(text):
    press(f"Array.from({panel}.querySelectorAll('button')).find(b=>b.textContent.includes({json.dumps(text)}))")

def click(selector):
    press("document.querySelector("+json.dumps(selector)+")")

def answer(choice):
    click('#isle .scrim [data-answer="'+choice+'"]')

def map_button(name):
    press(f"""document.querySelector('#rwResort').shadowRoot.querySelector('[data-a="{name}"]')""")

def day():
    row('Завершить день')
    row('Завершить сутки')
    wait(.6)
    map_button('lifeStory')

def check(name):
    print(width, name, flush=True)
    assert js("innerWidth")==width
    assert js(f"{panel}.firstElementChild.scrollWidth<={panel}.firstElementChild.clientWidth+1"), name
    if stage and (not resume and '--nine' not in sys.argv or name in ('Crisis','Cashflow','Turn','Offer11','Report11','Scale','Site','Ost','Group','Twelve')):
        import subprocess
        wait(.85)
        subprocess.run(['import','-display',os.environ['DISPLAY'],'-window','root','-crop',
                        f'{width}x800+0+0',str(stage / f'{name}-{width}.png')],check=True)

wait(4)
resume = '--resume639' in sys.argv
if resume:
    journal=json.loads(pathlib.Path('campaign/legacy-639.json').read_text())
    js("localStorage.setItem('rw50-portfolio-v1',"+json.dumps(json.dumps({'version':1,'events':journal['events']}))+")")
    web.webkit_web_view_reload(view)
    wait(7)
    ready("!!window.RELEXIA50 && !!RELEXIA50.snapshot().foundation")
    assert js(state+'.cash')==journal['cash']
    map_button('lifeStory')
else:
    click('#rw330dialog[open] [data-choice=guest]')
    wait(2)
    map_button('lifeStory')
    check('Arrival')
    answer('new')
    row('Сравнить жильё')
    row('Гостевой дом')
    check('Ritsa')
    row('Подтвердить за')
    answer('walk')
    row('Прогулка по набережной')
    row('Пойти пешком')
    row('Подтвердить бесплатно')
    answer('sea')
    answer('city')
    row('На набережной ищут телефон')
    row('Помочь Марине')
    answer('talk')
    day()
    answer('people')
    check('Evening')
    if '--trip' in sys.argv:
        click('#cancel43')
        map_button('phone')
        click('[data-phone="app-messages"]')
        click('[data-phone="choice-friends.sea-yes"]')
        click('[data-phone="choice-friends.road-route"]')
        click('[data-phone="life"]')
        row('Незнакомый маршрут')
        row('Принять приглашение Артёма')
        row('Маршрут · Красная Поляна')
        row('Автобус')
        row('Подтвердить за')
        row('Потерянный маршрут')
        row('Поделиться картой')
        row('Чей это кадр?')
        check('Conflict')
        answer('both')
        day()
        row('Выставка у маяка')
        answer('yes')
        row('Марина ждёт у маяка') if js("document.querySelector('[data-foundation]').dataset.foundation")!='friends.deadline' else None
        answer('move')
        day()
        row('К маяку · Адлер')
        row('Автобус')
        row('Подтвердить за')
        day()
        check('Promise')
        answer('keep')
        assert js(state+".foundation.promises['friends.gallery'].status")=='kept'
        if js("document.querySelector('[data-foundation]').dataset.foundation")!='friends.circle':
            row('Кому оставить вечер?')
        answer('open')
        answer('own')
        day()
        if js("document.querySelector('[data-foundation]').dataset.foundation")!='money.audit':
            row('Финансовая самостоятельность')
        answer('review')
        answer('free')
        expected=js(state+'.cash')
    else:
        row('Сообщения')
        click('[data-phone="choice-friends.sea-no"]')
        click('[data-phone="choice-friends.road-no"]')
        click('[data-phone="life"]')
        day()
        day()
        answer('text')
        answer('solo')
        check('Budget')
        answer('job')
        row('Вакансии и смены')
        row('Вступить в команду бесплатно')
        row('Собеседование с Сергеем')
        check('Interview')
        answer('refused')
        row('Вакансии и смены')
        row('Администратор ·')
        row('Начать смену · Администратор')
        check('Desk')
        before = js(state+'.cash')
        for action in ['В203','Дальше','Проверка документов','Подтверждение условий','Ключ от выбранного номера','Сдать смену','К заработку']:
            row(action)
        assert js(state+'.cash')==before+1800
        check('Salary')
        answer('hold')
        day()
        answer('rest')
        day()
        answer('budget')
        answer('review')
        answer('job')
        expected=before+1800
    check('Finish')
    assert js(panel+".innerText.includes('Заслуженный выходной')")
    if '--six' in sys.argv:
        check('Resort')
        answer('rest')
        answer('rest')
        answer('solo')
        answer('no')
        check('Decision')
        answer('plan')
        day()
        answer('read')
        answer('solo')
        answer('map')
        row('Собираем компанию')
        answer('solo')
        def ride(label):
            row('Поехать · '+label)
            row('Автобус')
            row('Подтвердить за')
        ride('Красная Поляна')
        check('Mountain')
        answer('here')
        answer('solo')
        day()
        ride('Гагра')
        check('Gagra')
        answer('arrive')
        row('Номер и услуги отеля')
        row('Тихий Дон')
        row('Подтвердить за')
        day()
        ride('Адлер')
        check('Return')
        answer('home')
        answer('friends')
        check('Six')
        assert js(panel+".innerText.includes('6 из 15 глав')")
        assert js(panel+".innerText.includes('После путешествия')")
        assert expected-js(state+'.cash') == js(state+'.foundation.trip.total')
        expected=js(state+'.cash')
        assert js(state+'.foundation.trip.total')>0
if '--nine' in sys.argv or resume:
    def main_choice(key=None):
        current=js("document.querySelector('[data-foundation]')?.dataset.foundation")
        assert current and current.split('.')[0] in ('love','self','big','dark','again','scale'), current
        if key:
            answer(key)
        else:
            click('#isle .scrim [data-answer]')
    if not resume:
        check('Love')
        main_choice('keep')
        main_choice('friend')
        for i in range(10):
            main_choice()
        check('Budget8')
        for i in range(15):
            main_choice()
        check('Offer')
        for i in range(13):
            if i==6:
                check('Forecast')
            main_choice('no' if i==8 else None)
        row('Работа и смены')
        if js(panel+".innerText.includes('Вступить в команду бесплатно')"):
            row('Вступить в команду бесплатно')
        row('Администратор ·')
        row('Начать смену · Администратор')
        actions=['В206','Дальше','Предложить хранение багажа','Уточнить время готовности','Согласовать альтернативу'] if js(panel+".innerText.includes('В206')") else ['В203','Дальше','Проверка документов','Подтверждение условий','Ключ от выбранного номера']
        for action in actions+['Сдать смену','К заработку']:
            row(action)
        main_choice('check')
        day()
        check('Results')
        for i in range(6):
            main_choice()
    check('Nine')
    assert js(state+".foundation.done['big.end']!=null")
    if '--ten' in sys.argv:
        check('Crisis')
        main_choice()
        check('Cashflow')
        for key in ['week','solo','job',None,None,None,'job']:
            main_choice(key)
        def gig(label):
            row('Поручения')
            row('Ответить наставнику')
            row(label)
            row('Продолжить прогулку')
            map_button('lifeStory')
        def walk():
            row('Прогулка')
            row('Пойти пешком')
            row('Подтвердить бесплатно')
        gig('Проверить готовность')
        day()
        main_choice('check')
        check('Turn')
        main_choice()
        if '--eleven' in sys.argv:
            for key in ['now','career',None,'ritsa']:
                main_choice(key)
            check('Offer11')
            main_choice('practice')
            gig('Предложить свободный')
            walk()
            main_choice('practice')
            main_choice()
            main_choice('compare')
            main_choice()
            check('Report11')
            for i in range(3):
                main_choice()
            if '--twelve' in sys.argv:
                check('Scale')
                for key in ['travel','small','market','adler_2']:
                    main_choice(key)
                check('Site')
                main_choice('guest')
                check('Ost')
                main_choice('visit')
                main_choice('field')
                day()
                walk()
                main_choice('road')
                for key in ['hold','self','wait','risk']:
                    main_choice(key)
                check('Group')
                main_choice('ledger')
                main_choice('work')
                gig('Уточнить условия')
                day()
                main_choice('travel')
                check('Twelve')
                assert js(panel+".innerText.includes('12 из 15 глав')")
                assert js("document.querySelector('[data-foundation]')?.dataset.foundation")=='price.overload'
                assert js(state+".foundation.outlook640.goal")=='travel'


    expected=js(state+'.cash')
ready('!!navigator.serviceWorker.controller')
variant = json.loads(pathlib.Path("play/mobile-release.json").read_text())["variant"]
cache = js(f"(await caches.keys()).find(k=>k.endsWith('-'+{json.dumps(variant)}))")
assert cache
requests = js(f"(await (await caches.open({json.dumps(cache)})).keys()).map(q=>new URL(q.url).pathname)")
assert all('/'+file in requests for file in ('','index.html','mobile-release.json','manifest.webmanifest','icon-192.png','art/coast.webp'))
js(f"sessionStorage.setItem('test637',JSON.stringify({state}.foundation))")
server.shutdown()
server.server_close()
web.webkit_web_view_reload(view)
wait(4)
ready("!!window.RELEXIA50 && !!RELEXIA50.snapshot().foundation")
assert js(f"JSON.stringify({state}.foundation)===sessionStorage.getItem('test637')")
assert js(state+'.cash') == expected
print(width, '63.9 replay' if resume else 'trip' if '--trip' in sys.argv else 'career', 'WebKitGTK · chapters '+('10–' if resume else '1–')+('12' if '--twelve' in sys.argv else '11' if '--eleven' in sys.argv else '10' if '--ten' in sys.argv else '9' if '--nine' in sys.argv else '6' if '--six' in sys.argv else '3')+', phone, saved choices, offline reload OK · cached',len(requests))
