import {test,expect} from "@playwright/test";
test("V16 setup, occasion navigation and simulator",async({page})=>{
 await page.goto("/");
 await expect(page.getByText("Set your prayer location")).toBeVisible();
 await page.getByText("Choose a city instead",{exact:true}).click();
 await page.locator("#v16City").selectOption("Dubai");
 await page.getByRole("button",{name:"Use this city"}).click();
 await expect(page.getByRole("region",{name:"Current worship period"})).toBeVisible();
 await expect(page.locator("body")).toHaveClass(/quiet-motion/);
 await expect(page.locator("html")).toHaveCSS("--arab","42px");
 await expect(page.locator("#timeLab")).toBeHidden();
 await page.getByText("Everyday duas",{exact:true}).click();
 await page.getByRole("button",{name:"Food & drink",exact:true}).click();
 await expect(page.getByRole("heading",{name:"Food & drink",exact:true})).toBeVisible();
 await page.getByRole("button",{name:"Settings",exact:true}).click();
 await page.getByText("About & religious sources",{exact:true}).click();
 await page.getByText("Developer tools",{exact:true}).click();
 await page.getByRole("button",{name:"Open time testing"}).click();
 await expect(page.locator("#timeLab")).toBeVisible();
 await page.locator("#timeLabRange").fill("330");
 await expect(page.locator(".lab-banner")).toBeVisible();
 const before=await page.evaluate(()=>({done:localStorage.getItem("yas-done"),counts:localStorage.getItem("yas-counts"),saved:localStorage.getItem("yas-favorites"),session:sessionStorage.getItem("yas-v13-session")}));
 // The preview has independent progress; confirm a suggested prayer, if present.
 const confirm=page.locator("[data-journey-done]").first();
 if(await confirm.isVisible())await confirm.click();
 expect(await page.evaluate(()=>({done:localStorage.getItem("yas-done"),counts:localStorage.getItem("yas-counts"),saved:localStorage.getItem("yas-favorites"),session:sessionStorage.getItem("yas-v13-session")}))).toEqual(before);
 await page.locator("#timeLabReset").click();
 await expect(page.locator(".lab-banner")).toHaveCount(0);
});
