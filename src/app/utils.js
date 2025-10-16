// LocalStorage helpers
export const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
export const load = (k, d=null) => JSON.parse(localStorage.getItem(k)) ?? d;
export const del  = (k) => localStorage.removeItem(k);

// DOM helpers
export const $  = (sel, root=document) => root.querySelector(sel);
export const $$ = (sel, root=document) => [...root.querySelectorAll(sel)];

// Router helper
export const go = (hash) => { window.location.hash = hash; };


