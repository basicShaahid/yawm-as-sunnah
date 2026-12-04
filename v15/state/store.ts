import {create} from "zustand";import type {Location} from "../domain/locations";import type {Mark} from "../domain/journey";
type Preview={date:string;min:number};
type Store={location:Location|null;preview:Preview|null;marks:Record<string,Mark>;setLocation:(p:Location)=>void;setPreview:(p:Preview)=>void;returnLive:()=>void;mark:(key:string,mark:Mark)=>void};
export const useWorshipStore=create<Store>(set=>({location:null,preview:null,marks:{},setLocation:location=>set({location,preview:null,marks:{}}),setPreview:preview=>set(s=>({preview,marks:s.preview? s.marks:{}})),returnLive:()=>set({preview:null,marks:{}}),mark:(key,mark)=>set(s=>s.preview?{marks:{...s.marks,[key]:mark}}:s)}));
