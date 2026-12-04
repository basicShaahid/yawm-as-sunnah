import {test,expect,type Page} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
async function setup(page:Page){
 await page.goto("/");
 await expect(page.getByText("Set your prayer location")).toBeVisible();
 await page.getByText("Choose a city instead",{exact:true}).click();
 await page.locator("#v16City").selectOption("Dubai");
 await page.getByRole("button",{name:"Use this city"}).click();
 await expect(page.getByRole("region",{name:"Current worship period"})).toBeVisible();
}
test("production response uses unique nonces and blocks inline injection",async({page,request})=>{
 const first=await request.get("/"),second=await request.get("/");
 const one=first.headers()["content-security-policy"],two=second.headers()["content-security-policy"];
 expect(one).toContain("script-src 'self' 'nonce-");
 expect(one.split(";").find(x=>x.startsWith("script-src "))).not.toContain("unsafe-inline");
 expect(one).not.toBe(two);
 expect(first.headers()["x-frame-options"]).toBe("DENY");
 expect(first.headers()["x-content-type-options"]).toBe("nosniff");
 expect(first.headers()["referrer-policy"]).toBe("no-referrer");
 const nonce=one.match(/'nonce-([^']+)'/)?.[1];
 expect(nonce).toBeTruthy();
 expect(await first.text()).toContain('nonce="'+nonce+'"');
 await setup(page);
 await page.evaluate(()=>{const script=document.createElement("script");script.textContent="window.__yasUnsafeInlineExecuted = true";document.head.append(script);});
 expect(await page.evaluate(()=>Reflect.get(window,"__yasUnsafeInlineExecuted"))).toBeUndefined();
});
test("local prayer location and dua library survive offline reload",async({page,context,browserName})=>{
 test.skip(browserName==="webkit","Playwright offline service worker emulation differs from real iOS; test separately on device");
 await setup(page);
 await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
 await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker.controller)),{timeout:30000}).toBe(true);
 await context.setOffline(true);
 await page.reload({waitUntil:"domcontentloaded"});
 await expect(page.getByRole("region",{name:"Current worship period"})).toBeVisible();
 await page.getByRole("button",{name:"Duas",exact:true}).click();
 await expect(page.locator(".catalog-category").first()).toBeVisible();
 await page.locator(".catalog-category").first().click();
 await page.locator(".catalog-entry").first().click();
 await expect(page.locator("#grDuaTitle")).toBeVisible();
 await context.setOffline(false);
});
test("accessibility scan and keyboard navigation",async({page},info)=>{
 await setup(page);
 await page.getByRole("button",{name:"Duas",exact:true}).focus();
 await expect(page.getByRole("button",{name:"Duas",exact:true})).toBeFocused();
 await page.keyboard.press("Enter");
 await expect(page.locator(".catalog-category").first()).toBeVisible();
 const result=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
 await info.attach("axe-results",{body:JSON.stringify(result.violations,null,2),contentType:"application/json"});
 expect(result.violations.filter(v=>v.impact==="critical")).toEqual([]);
});
