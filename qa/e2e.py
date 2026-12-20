import json, re
from playwright.sync_api import sync_playwright, expect
# Start the app first:  npm run build && npx next start -p 3111
B="http://localhost:3111"; res=[]
def ok(name, cond, extra=""):
    res.append((name,bool(cond))); print(("PASS " if cond else "FAIL ")+name, extra)

STUB = """
window.__rzp = {opened:0, mode: localStorage.getItem('__mode') || 'pay'};
window.Razorpay = function(o){ this.o=o; };
window.Razorpay.prototype.on=function(){};
window.Razorpay.prototype.open=function(){ window.__rzp.opened++; const o=this.o;
  setTimeout(()=>{ if(window.__rzp.mode==='pay') o.handler({razorpay_order_id:o.order_id, razorpay_payment_id:'pay_TEST123456', razorpay_signature:'sig_TEST_1234567'}); else o.modal.ondismiss(); }, 150); };
"""
SESSION={"orderRef":"KS-ABCDEF123456","token":"t"*32,"razorpayOrderId":"order_TEST1","amountPaise":299800,"keyId":"rzp_test_x","mode":"test","prefill":{}}

with sync_playwright() as p:
    b=p.chromium.launch()
    ctx=b.new_context(viewport={"width":1440,"height":900}); pg=ctx.new_page(); errs=[]
    pg.on("console", lambda m: errs.append(m.text[:150]) if m.type=="error" else None); pg.on("pageerror", lambda e: errs.append(str(e)[:150]))
    pg.goto(B+"/",wait_until="networkidle")
    cards=pg.locator("#collection article"); ok("4 product cards on home", cards.count()==4)
    names=[cards.nth(i).locator("h3").inner_text() for i in range(4)]; prices=[cards.nth(i).locator("p.tabular-nums").inner_text() for i in range(4)]
    ok("names/prices exact", names==["Moon Glow Cream","Sunscreen","Triphal Powder Face Wash","Under Eye Roll On"] and prices==["₹1,499","₹1,299","₹1,299","₹1,299"], (names,prices))
    # equal card boxes
    boxes=pg.evaluate("[...document.querySelectorAll('#collection article')].map(a=>{const r=a.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height)]})")
    ok("equal card sizes", len(set(map(tuple,boxes)))==1, boxes)
    top=pg.evaluate("document.querySelector('#collection article').getBoundingClientRect().top")
    ok("collection visible on first screen at 1440x900", top<900, int(top))
    cards.nth(0).get_by_role("button",name="Add to Cart").click(); pg.wait_for_timeout(900)
    dlg=pg.get_by_role("dialog",name="Shopping cart"); ok("drawer opens after add", dlg.is_visible())
    ok("badge = 1", pg.get_by_role("button",name=re.compile("Open cart")).get_attribute("aria-label").startswith("Open cart, 1 item"))
    dlg.get_by_role("button",name="Increase quantity").click(); pg.wait_for_timeout(300)
    ok("qty 2 subtotal ₹2,998", "₹2,998" in dlg.inner_text())
    dlg.get_by_role("button",name="Decrease quantity").click(); pg.wait_for_timeout(300)
    ok("qty back to 1 -> ₹1,499", "₹1,499" in dlg.inner_text())
    pg.keyboard.press("Escape"); pg.wait_for_timeout(700); ok("Escape closes drawer", not dlg.is_visible())
    cards.nth(1).get_by_role("button",name="Add to Cart").click(); pg.wait_for_timeout(700)
    ok("subtotal 1499+1299 = ₹2,798", "₹2,798" in dlg.inner_text())
    pg.keyboard.press("Escape"); pg.wait_for_timeout(600)
    pg.reload(wait_until="networkidle"); pg.wait_for_timeout(500)
    ok("cart persists after refresh (badge 2)", "2 item" in pg.get_by_role("button",name=re.compile("Open cart")).get_attribute("aria-label"))
    pg.goto(B+"/cart",wait_until="networkidle"); pg.wait_for_timeout(400)
    ok("cart page shows both + subtotal", "₹2,798" in pg.inner_text("main") and "Moon Glow Cream" in pg.inner_text("main"))
    pg.get_by_role("button",name="Remove").first.click(); pg.get_by_role("button",name="Remove").first.click(); pg.wait_for_timeout(300)
    ok("empty cart state", "Your cart is empty" in pg.inner_text("main"))
    # product page + Buy Now
    pg.goto(B+"/products/under-eye-roll-on",wait_until="networkidle")
    pg.get_by_role("button",name="Increase quantity").first.click()
    pg.get_by_role("button",name="Buy Now").click(); pg.wait_for_url("**/checkout"); pg.wait_for_timeout(500)
    t=pg.inner_text("main"); ok("Buy Now -> checkout with qty 2 & ₹2,598", "Qty 2" in t and "₹2,598" in t)
    # server-side validation error rendering (real API, empty form)
    pg.get_by_role("button",name=re.compile("^Pay")).click(); pg.wait_for_timeout(900)
    ok("empty checkout shows field errors", pg.locator("[role=alert]").count()>=5, pg.locator("[role=alert]").count())
    # unknown-slug / price tamper never in payload
    # stubbed payment: duplicate-submit + success
    pg.add_init_script(STUB)
    calls={"create":0}
    def create(route):
        calls["create"]+=1; route.fulfill(status=200,content_type="application/json",body=json.dumps(SESSION))
    pg.route("**/api/checkout/create-order",create)
    pg.route("**/api/checkout/verify",lambda r:r.fulfill(status=200,content_type="application/json",body='{"status":"paid"}'))
    pg.route("**/api/orders/status",lambda r:r.fulfill(status=200,content_type="application/json",body=json.dumps({"orderRef":"KS-ABCDEF123456","status":"paid","totalPaise":259800,"mode":"test","items":[{"name":"KaiSHEVA Under Eye Roll On","quantity":2,"linePaise":259800}]})))
    pg.goto(B+"/checkout",wait_until="networkidle")
    vals={"fullName":"Asha Rao","email":"asha@example.com","phone":"9876543210","addressLine1":"12 MG Road","city":"Pune","pincode":"411001"}
    for k,v in vals.items(): pg.fill(f"#{k}",v)
    pg.select_option("#state","Maharashtra")
    btn=pg.get_by_role("button",name=re.compile("^Pay")); btn.dblclick(); pg.wait_for_url("**/order/success**",timeout=8000); pg.wait_for_timeout(700)
    ok("double-click creates exactly 1 order", calls["create"]==1, calls)
    ok("success page shows confirmed + ref + total", all(x in pg.inner_text("main") for x in ["Thank you.","KS-ABCDEF123456","₹2,598","TEST MODE"]))
    ok("cart cleared after paid", "0 item" in pg.get_by_role("button",name=re.compile("Open cart")).get_attribute("aria-label") or pg.get_by_role("button",name=re.compile("Open cart")).get_attribute("aria-label").startswith("Open cart, 0"))
    # cancelled flow
    pg.goto(B+"/shop",wait_until="networkidle"); pg.locator("article").first.get_by_role("button",name="Add to Cart").click(); pg.keyboard.press("Escape")
    pg.evaluate("localStorage.setItem('__mode','cancel')"); pg.goto(B+"/checkout",wait_until="networkidle")
    pg.route("**/api/orders/status",lambda r:r.fulfill(status=200,content_type="application/json",body=json.dumps({"orderRef":"KS-ABCDEF123456","status":"pending","totalPaise":149900,"mode":"test","items":[]})))
    for k,v in vals.items(): pg.fill(f"#{k}",v)
    pg.select_option("#state","Maharashtra"); pg.get_by_role("button",name=re.compile("^Pay")).click(); pg.wait_for_url("**/order/failed**",timeout=8000); pg.wait_for_timeout(600)
    ft=pg.inner_text("main").lower(); ok("cancel -> failed page, never says paid", "no payment was taken" in ft and "thank you" not in ft and "retry payment" in ft, ft[:80])
    # failed page with a PAID order must not pretend failure
    pg.route("**/api/orders/status",lambda r:r.fulfill(status=200,content_type="application/json",body=json.dumps({"orderRef":"KS-ABCDEF123456","status":"paid","totalPaise":149900,"mode":"live","items":[{"name":"x","quantity":1,"linePaise":149900}]})))
    pg.reload(wait_until="networkidle"); pg.wait_for_timeout(500); ok("failed URL on a paid order shows honest paid state", "payment confirmed" in pg.inner_text("main").lower())
    # unpaid status never shown as success on success URL
    pg.route("**/api/orders/status",lambda r:r.fulfill(status=200,content_type="application/json",body=json.dumps({"orderRef":"KS-ABCDEF123456","status":"failed","totalPaise":149900,"mode":"test","items":[]})))
    pg.goto(B+"/order/success?ref=KS-ABCDEF123456&t="+"t"*32,wait_until="networkidle"); pg.wait_for_timeout(500)
    ok("success URL with failed order shows no 'Thank you'", "Thank you" not in pg.inner_text("main"))
    real=[e for e in errs if "status of 400" not in e]; ok("no console errors on whole journey (excl. the deliberate 400)", not real, real[:4])
    ctx.close()
    # mobile: nav, no overflow on every route
    m=b.new_context(viewport={"width":375,"height":812},has_touch=True); mp=m.new_page(); merrs=[]
    mp.on("console", lambda x: merrs.append(x.text[:150]) if x.type=="error" else None)
    mp.goto(B+"/",wait_until="networkidle"); mp.get_by_role("button",name="Open menu").click(); mp.wait_for_timeout(700)
    ok("mobile menu opens with links", mp.get_by_role("link",name="Shop").first.is_visible())
    ok("desktop Shop button hidden on mobile", not mp.locator("header a.btn").is_visible())
    for r in ["/","/shop","/products/moon-glow-cream","/products/sunscreen","/products/triphal-powder-face-wash","/products/under-eye-roll-on","/cart","/checkout","/about","/contact","/privacy-policy","/terms","/shipping-returns","/nope"]:
        for w in (375,390,768,1024,1440):
            mp.set_viewport_size({"width":w,"height":812}); mp.goto(B+r,wait_until="networkidle"); mp.wait_for_timeout(250)
            ov=mp.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth")
            broken=mp.evaluate("[...document.images].filter(i=>i.complete&&i.naturalWidth===0).length")
            if ov or broken: print("  issue",r,w,"overflow",ov,"broken imgs",broken); ok(f"layout {r} @{w}",False)
    ok("all routes: no overflow / broken images at 375/390/768/1024/1440", all(x[1] for x in res if x[0].startswith("layout"))) 
    real=[e for e in merrs if "status of 404" not in e]; ok("no console errors on mobile routes (excl. deliberate /nope 404)", not real, real[:3])
    b.close()
print("\nFAILED:",[n for n,c in res if not c] or "none")
