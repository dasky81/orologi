"""Run from repository root with Python Playwright and Chromium installed."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
import json, os
root=Path(__file__).resolve().parents[1]/"network"
server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
base=f"http://127.0.0.1:{server.server_port}"
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH") or None,args=["--no-sandbox"])
 page=browser.new_page(viewport={"width":1440,"height":960},accept_downloads=True)
 errors=[]
 page.on("pageerror",lambda e: errors.append(str(e)))
 # External photographs are not needed to validate functionality.
 page.route("https://images.unsplash.com/**",lambda r:r.abort())
 page.goto(base+"/index.html")
 assert page.locator(".editor-card:visible").count()==4
 page.get_by_role("button",name="Mercato",exact=True).click()
 assert page.locator(".editor-card:visible").count()==1
 page.locator(".editor-card:visible .text-link").click()
 assert "Prezzo richiesto" in page.locator("h1").inner_text()
 page.goto(base+"/index.html");page.screenshot(path="/tmp/orologi-news-test.png",full_page=True)
 # Shop: empty live inventory; offers added by test only.
 page.goto(base+"/shop/index.html")
 assert page.get_by_text("Nessuna offerta verificata al momento").is_visible()
 for seller,price,shipping in [("Test A","1000","20"),("Test B","950","0")]:
  for n,v in {"model":"Test Model","ref":"T123","seller":seller,"price":price,"shipping":shipping}.items():page.locator(f'#offer-form [name="{n}"]').fill(v)
  page.locator('#offer-form button[type=submit]').click()
 assert page.locator("#offer-list .item").count()==2
 assert "70,00" in page.locator("#offer-list .summary").inner_text()
 assert "Test B" in page.locator("#offer-list .item").first.inner_text()
 page.reload();assert page.locator("#offer-list .item").count()==2
 assert page.locator(".catalog-card").count()==2
 page.locator("#offer-search").fill("Test A");assert page.locator(".catalog-card").count()==1
 page.locator("#offer-search").fill("");page.locator("#sort-select").select_option("price-asc")
 assert "Test B" in page.locator(".catalog-card").first.inner_text()
 page.locator(".catalog-card").first.get_by_role("button",name="Vedi dettagli").click()
 assert page.locator("#offer-dialog").is_visible() and "950,00" in page.locator("#detail-total").inner_text()
 page.locator("#close-detail").click();page.locator(".catalog-card").first.locator(".card-fav").click()
 page.locator("#favorites-toggle").click();assert page.locator(".catalog-card").count()==1
 page.reload();assert page.locator("#favorite-count").inner_text()=="1"
 page.locator("#favorites-toggle").click();assert page.locator(".catalog-card").count()==1
 page.locator("#reset-filters").click();assert page.locator(".catalog-card").count()==2
 page.locator("#max-price").fill("960");assert page.locator(".catalog-card").count()==1
 page.locator("#reset-filters").click();page.get_by_role("button",name="Rolex",exact=True).click();assert page.locator(".catalog-card").count()==0
 page.locator("#reset-filters").click()
 page.locator("#discovery-query").fill("Omega")
 assert page.locator("#search-suggestions").is_visible()
 assert page.get_by_role("option",name="Omega Speedmaster Modello").is_visible()
 page.locator("#discovery-query").press("ArrowDown");page.locator("#discovery-query").press("Enter")
 assert page.locator("#offer-search").input_value()=="Omega Speedmaster"
 page.locator("#save-search").click();assert page.locator("#saved-searches").is_visible()
 page.reload();assert page.locator("#saved-searches").is_visible()
 page.locator("#saved-search-list button").first.click();assert page.locator("#offer-search").input_value()=="Omega Speedmaster"
 page.locator("#reset-filters").click()
 for n,v in {"brand":"Test","model":"Draft","ref":"TEST1","price":"120"}.items():page.locator(f'#seller-form [name="{n}"]').fill(v)
 page.locator('#seller-form button[type=submit]').click();assert 'Non è stata pubblicata' in page.locator('#seller-status').inner_text()
 page.reload();assert page.locator('#seller-form [name="model"]').input_value()=="Draft"
 page.once("dialog",lambda d:d.accept());page.locator('#discard-draft').click();assert page.locator('#seller-form [name="model"]').input_value()==""
 page.screenshot(path="/tmp/orologi-shop-test.png",full_page=True)
 # Collection: CRUD, partial estimate, reload, search and export/import.
 page.goto(base+"/app/index.html")
 def add(brand,model,cost,est):
  for n,v in {"brand":brand,"model":model,"cost":cost,"estimate":est}.items():page.locator(f'#watch-form [name="{n}"]').fill(v)
  page.locator('#watch-form button[type=submit]').click()
 add("Test","A","120","150");add("Test","B","80","")
 assert page.locator("#metric-count").inner_text()=="2"
 assert "200,00" in page.locator("#metric-cost").inner_text()
 assert "150,00" in page.locator("#metric-value").inner_text()
 assert "30,00" in page.locator("#metric-change").inner_text()
 assert "1 su 2" in page.locator("#metric-coverage").inner_text()
 page.reload();assert page.locator("#watch-list .item").count()==2
 page.locator("#watch-search").fill("Test A");assert page.locator("#watch-list .item").count()==1
 page.get_by_role("button",name="Modifica").click()
 page.locator('#watch-form [name="estimate"]').fill("170")
 page.locator('#watch-form button[type=submit]').click()
 assert "50,00" in page.locator("#metric-change").inner_text()
 page.locator("#watch-search").fill("")
 page.screenshot(path="/tmp/orologi-app-test.png",full_page=True)
 with TemporaryDirectory() as tmp:
  with page.expect_download() as ev:page.locator("#export-data").click()
  d=ev.value;d.save_as(str(Path(tmp)/"backup.json"))
  data=json.loads((Path(tmp)/"backup.json").read_text());assert len(data["watches"])==2
  with page.expect_download() as ev:page.locator("#export-csv").click()
  ev.value.save_as(str(Path(tmp)/"export.csv"))
  assert "Marca" in (Path(tmp)/"export.csv").read_text()
  page.once("dialog",lambda d:d.accept());page.get_by_role("button",name="Elimina").first.click()
  assert page.locator("#metric-count").inner_text()=="1"
  page.once("dialog",lambda d:d.accept());page.locator("#import-data").set_input_files(str(Path(tmp)/"backup.json"))
  page.wait_for_function("document.querySelector('#metric-count').textContent==='2'")
 # Mobile overflow on each route and essential controls.
 page.set_viewport_size({"width":390,"height":844})
 for path in ["/index.html","/shop/index.html","/app/index.html","/guide/full-set.html","/informazioni.html"]:
  page.goto(base+path)
  assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1"),path
 page.goto(base+"/shop/index.html");page.screenshot(path="/tmp/orologi-shop-mobile.png",full_page=True)
 page.goto(base+"/app/index.html");page.screenshot(path="/tmp/orologi-app-mobile.png",full_page=True)
 assert not errors,errors
 browser.close()
server.shutdown()
print("PASS: guide, filtri, confronto, ordinamento, persistenza, CRUD, metriche parziali, ricerca, export JSON/CSV, import, layout mobile e assenza errori JS.")
