# Sip Atlas — English translation brief

Translate cocktail content from Turkish to English for the English edition of Sip Atlas (a luxury, cinematic cocktail atlas).

Tone: elegant, editorial English (think a luxury travel/spirits magazine). Concise. Keep every fact, date, name and every hedge exactly as in the Turkish ("efsaneye göre" → "legend has it", "anlatılır" → "it is said", "iddiaya göre" → "according to one claim"). Do not add new facts. Use standard English cocktail terminology (shake, stir, strain, double strain, dry shake, float, muddle, top up, rim, garnish, bar spoon, jigger, coupe, rocks glass, highball, Nick & Nora, etc.). City/country names in English (Floransa → Florence, Küba → Cuba, Porto Riko → Puerto Rico, İngiltere → England/UK as appropriate, ABD → USA).

Output: ONE valid JSON array. One object per cocktail, same order as the source, with exactly these fields:

{
  "slug": "same as source",
  "city": "English", "country": "English",
  "tagline": "...", "world": "three parts separated by ' · '", "intro": "...",
  "method": "short English method label, e.g. Shaken, Stirred, Built, Muddled & built, Blended, Shaken & topped, Hard shake, Dry shake",
  "glassName": "English glass name",
  "garnishText": "...", "tip": "...",
  "story": [ { "year": "same year string but in English form, e.g. 1920s for 1920'ler, 1800s for 1800'ler", "title": "...", "text": "..." } ],   // same length and order as source story
  "ingredients": [ { "id": "same id", "name": "English name", "unit": "English unit only if the source has a unit (e.g. leaves, cube, slices, rim)" } ],   // same order
  "steps": [ "English text for each step in the same order; use \"\" if the source step has no text" ]
}

Validate the file with: python3 -c "import json;d=json.load(open('<your output path>'));print(len(d))"
