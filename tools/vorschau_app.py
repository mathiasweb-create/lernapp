#!/usr/bin/env python3
"""Baut aus dem Repo eine bedienbare Vorschau der ganzen App (mehrere Dateien) zum Veröffentlichen als Artefakt.
Nutzung: python3 -I tools/vorschau_app.py <Ordner>   (Repo bleibt unberührt)"""
import os, shutil, sys
SRC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
for f in ['lexi.js', 'lexi.css', 'design.css', 'legal.js']:
    shutil.copy(os.path.join(SRC, f), OUT)
for d in ['daten', 'fonts', 'vendor']:
    shutil.copytree(os.path.join(SRC, d), os.path.join(OUT, d), dirs_exist_ok=True)
s = open(os.path.join(SRC, 'index.html'), encoding='utf-8').read()

def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:70], s.count(a))
    s = s.replace(a, b)

rep('</title>', ' · Vorschau</title>\n<meta name="claude:search" content="Bedienbare Vorschau der Lern-App LexCoach mit Multiple-Choice-Fragen und Karteikarten zum österreichischen Beamten-Dienstrecht. Startet im Kartenmodus auf der Seite Lernen.">')
# ohne Erststart-Fenster direkt auf „Lernen“ im Kartenmodus beginnen
rep('<script src="vendor/qrcode.js"></script>', '''<script>
try{ localStorage.setItem('rt.tour','true'); localStorage.setItem('rt.a2hs','true'); localStorage.setItem('rt.seen','999');
  if(!localStorage.getItem('rt.sel.BDG')){ localStorage.setItem('rt.sel.BDG','["43","44"]'); localStorage.setItem('rt.mode','"k"'); } }catch(e){}
window.PREVIEW = true; window.confirm = () => true;   // Rückfragen des Browsers sind im Artefakt gesperrt
</script>
<script src="vendor/qrcode.js"></script>''')
rep("  render();\n  try{ if(sessionStorage", "  S.view = 'home'; render();\n  try{ if(sessionStorage")
i = s.index("if('serviceWorker'"); s = s[:i] + "if(!window.PREVIEW && 'serviceWorker'" + s[i + len("if('serviceWorker'"):]
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(s)
print('ok', OUT)
