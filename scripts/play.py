# Полное прохождение: перемещаем Санту к целям и нажимаем настоящую клавишу E.
import pathlib, sys
from playwright.sync_api import sync_playwright
url = pathlib.Path('dist-single/index.html').resolve().as_uri() + '?debug'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width':960,'height':600})
    errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto(url); pg.wait_for_timeout(2000)
    pg.evaluate("window.__game.useGame.getState().setSettings({quality:'low'})"); pg.wait_for_timeout(4000)
    pg.get_by_role('button', name='Играть').click(); pg.wait_for_timeout(4000)
    st = lambda k: pg.evaluate(f"window.__game.useGame.getState().{k}")
    def wait(ms=900): pg.wait_for_timeout(ms)
    def key(k, ms=150):
        pg.keyboard.down(k); wait(ms); pg.keyboard.up(k)
    def tp(x,z):
        pg.evaluate(f"(()=>{{const r=window.__game.rt.player;r.x={x};r.z={z};r.speed=0}})()"); wait()
    def talk(x,z):
        tp(x,z+1.5); assert 'Поговорить' in (st('prompt') or ''), st('prompt')
        key('KeyE'); wait()
        while st('screen')=='dialog': key('KeyE'); wait(500)
    def check(label): print(label, 'quest', st('quest'), 'active', st('active'), 'gifts', len(st('gifts')), 'sparks', st('sparks'), flush=True)
    # настоящая ходьба, бег и прыжок
    z0 = pg.evaluate("window.__game.rt.player.z"); key('KeyW', 1500)
    z1 = pg.evaluate("window.__game.rt.player.z"); print('walk dz', round(z1-z0,2))
    key('Space'); print('jump y', round(pg.evaluate("window.__game.rt.player.y"),2))
    wait(3000)
    talk(-4.5,-9.5); check('accept1')
    for g in [(3,-5),(-10,-5),(11,-23),(-31,3),(31,-3),(-19,-20),(19,17),(-13,20)]: tp(*g)
    check('after gifts')
    talk(-15,4.8)
    doors = pg.evaluate("null")
    for x,z in [(-36,-4.7),(-48,4.7),(-12,4.7),(36,4.7),(49,-4.7)]:
        tp(x,z); print(' ', st('prompt')); key('KeyE'); wait()
    check('after deliver')
    talk(20,-25.4)
    for g in [(-42,3.5),(43,-24),(20,-45),(-19,44),(40,31)]: tp(*g)
    check('after bells')
    talk(14,4.8)
    car = pg.evaluate("window.__game.rt.car"); tp(car['x'], car['z']+2.3); print(' ', st('prompt')); key('KeyE'); wait()
    print('driving', st('driving'))
    x0=pg.evaluate("window.__game.rt.car.x"); key('KeyW',2500); print('car moved', round(pg.evaluate("window.__game.rt.car.x")-x0,2))
    for x,z in [(12,0),(24,-15),(12,-30),(-12,-30),(-24,-15),(-40,0),(-12,0),(0,17)]:
        pg.evaluate(f"(()=>{{const c=window.__game.rt.car;c.x={x};c.z={z};c.v=0}})()"); wait()
    check('after drive')
    wait(1000); key('KeyE'); wait(); print('driving', st('driving'))
    talk(5,7)
    for x,z in [(-27.8,4.8),(27.8,-25.6),(-4.6,-26),(4.8,37)]:
        tp(x+0.9,z); key('KeyE'); wait()
    check('after lights')
    talk(-4.5,-9.5); tp(0,-11); print(' ', st('prompt')); key('KeyE'); wait()
    print('finished', st('finished'))
    wait(8000); pg.screenshot(path='finale.png')
    for i in range(90):
        if st('screen')=='end': break
        wait(1000)
    wait(1500); print('screen', st('screen')); pg.screenshot(path='end.png')
    # сохранение после перезагрузки
    pg.get_by_role('button', name='Главное меню').click(); wait(); pg.reload(); wait(5000)
    pg.get_by_role('button', name='Продолжить').click(); wait(3000)
    print('loaded: finished', st('finished'), 'gifts', len(st('gifts')), 'quest', st('quest'))
    key('Escape'); print('pause', st('screen')); key('Escape'); print('resume', st('screen'))
    print('ERRORS', errs[:8])
    b.close()
