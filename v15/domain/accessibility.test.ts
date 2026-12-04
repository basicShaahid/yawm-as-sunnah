import {describe,it,expect} from "vitest";
import {readingMode,easyCounter} from "./accessibility";
describe("V16 accessibility preferences",()=>{
 it("enlarges Arabic without changing the saved preference",()=>{const p={font:28,easyMode:true,visualEffects:true};expect(readingMode(p)).toEqual({font:42,animate:false});expect(p.font).toBe(28);expect(readingMode({...p,easyMode:false}).font).toBe(28);});
 it("preserves larger text sizes",()=>expect(readingMode({font:48,easyMode:true}).font).toBe(48));
 it("does not invent a count for unnumbered recitations",()=>expect(easyCounter(null,0)).toBe(""));
 it("offers undo and an explicit tap control",()=>{expect(easyCounter(33,5)).toContain('id="grPlus"');expect(easyCounter(33,5)).toContain('id="grMinus"');});
 it("disables the increment button when the count is reached",()=>expect(easyCounter(33,100)).toContain('id="grPlus" disabled'));
 it("clamps invalid counts and rejects invalid targets",()=>{expect(easyCounter(33,-4)).toContain('>0 <small>/ 33');expect(easyCounter(-1,0)).toBe("");});
});
