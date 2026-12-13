// Inter yazı tipinin yalnızca Türkçe metin için gereken karakterlerini ve sitede kullanılan
// ağırlık aralığını (400–700) içeren tek bir woff2 dosyası indirir: src/app/fonts/inter-tr-400-700.woff2
//
// Neden: Google Fonts'un standart "latin" + "latin-ext" dosyaları toplam ~133 KB; Türkçe için gereken
// birkaç harf (ş, ğ, İ...) yüzünden 85 KB'lık latin-ext tamamen iniyordu. Bu alt küme ~44 KB.
//
// Kullanım: node scripts/fetch-font-subset.mjs
// Yeni bir ağırlık (ör. font-light = 300, font-extrabold = 800) kullanılmaya başlanırsa WEIGHTS'i ve
// src/app/layout.jsx içindeki `weight` değerini güncelleyip bu scripti yeniden çalıştırın.
import { writeFile } from "node:fs/promises";

const WEIGHTS = "400..700";
const OUTPUT = new URL("../src/app/fonts/inter-tr-400-700.woff2", import.meta.url);

// ASCII + Latin-1 (â, î, û, ç, ö, ü dahil) + Türkçe'ye özgü harfler + yaygın tipografik işaretler
let chars = "";
for (let c = 0x20; c <= 0x7e; c++) chars += String.fromCodePoint(c);
for (let c = 0xa0; c <= 0xff; c++) chars += String.fromCodePoint(c);
chars += "ĞğİıŞşÂâÎîÛû‐–—‘’‚“”„•…‹›€₺™←→↑↓−";

const cssUrl = `https://fonts.googleapis.com/css2?family=Inter:wght@${WEIGHTS}&display=swap&text=${encodeURIComponent(chars)}`;
// woff2 almak için modern bir tarayıcı kimliği gerekir
const headers = { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36" };

const css = await (await fetch(cssUrl, { headers })).text();
const fontUrl = css.match(/url\((https:\/\/fonts\.gstatic\.com[^)]+)\)/)?.[1];
if (!fontUrl) throw new Error("Google Fonts yanıtında font adresi bulunamadı:\n" + css);

const font = Buffer.from(await (await fetch(fontUrl)).arrayBuffer());
await writeFile(OUTPUT, font);
console.log(`Kaydedildi: ${OUTPUT.pathname} (${(font.length / 1024).toFixed(1)} KB)`);
