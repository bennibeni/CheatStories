# Deploy Guide

1. Crea il repository su GitHub
   Vai su GitHub.
   <https://github.com/bennibeni?tab=repositories>
   Clicca su New repository.
   Come nome inserisci, ad esempio:
   CheatStories
   Scegli Public oppure Private.
   Non spuntare:
   Add a README
   Add .gitignore
   Add license
   Lascia il repository completamente vuoto.

2. Entra nella cartella:
   cd "C:\Users\torre\Desktop\Cheat Stories"
   Se Git non è ancora inizializzato:
   git init
   Aggiungi tutti i file:
   git add .
   Primo commit:
   git commit -m "Initial commit"
   Collega il repository GitHub:
   git remote add origin <https://github.com/bennibeni/CheatStories.git>
   Infine invia tutto:
   git branch -M main
   git push -u origin main

3. Deploy su Vercel
   Vai su <https://vercel.com> e accedi con GitHub.
   Clicca su "New Project" e importa il repository dal tuo account GitHub.
   Segui i passaggi guidati (Vercel rileva Next.js automaticamente).
   Clicca "Deploy".
   Al termine, Vercel ti fornirà un URL pubblico per la tua app (esempio: <https://cheat-stories.vercel.app/>).

4. Add to links-page (I miei progetti)
   Modifica l'array "projects" in "app/page.js".
   Aggiungi nuovo colore in globals.css
   git remote -v

git add app/page.js
git commit -m "CheatStories"
git push -u origin main

oppure

git add .
git commit -m "nuovo colore"
git push

(ogni git push sul branch main farà partire automaticamente un nuovo deploy senza dover caricare nulla manualmente)
