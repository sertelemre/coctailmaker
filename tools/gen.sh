#!/bin/zsh
# usage: gen.sh <name> <aspect> <prompt>
name="$1"; aspect="$2"; prompt="$3"
out="raw/$name.png"
[[ -s "$out" ]] && { echo "skip $name"; exit 0; }
style="Style: photorealistic cinematic editorial photography for a luxury spirits and travel magazine, medium format camera, rich vibrant yet refined color grading, volumetric light, ultra detailed, sharp hero subject. Absolutely no text, no letters, no logos, no watermark, no recognizable faces."
case "$name" in
  scene-*) comp="Composition: the cocktail is the hero, placed on the RIGHT third of the frame in the foreground and in sharp focus; the LEFT 40 percent of the frame is a calmer, softly blurred part of the environment, leaving room for overlaid typography.";;
  hist-*) style="Style: authentic-looking archival image as described, no text, no letters, no logos, no watermark, no recognizable faces."; comp="";;
  intro-glass) style="Photorealistic studio product photography, no text."; comp="";;
  sp-g-*|sp-ice-*) style="Professional photorealistic studio photography for a luxury bar catalogue: a single empty transparent object, isolated and centered on a pure flat black (#000000) seamless background, the entire object fully visible with generous empty margin around it, straight-on front view exactly at eye level, perfectly upright and not tilted, elegant white rim lighting from both sides tracing every edge of the glass, subtle realistic highlights and refractions, crisp detail, no floor, no reflection, no shadow, no other objects, no text, no letters, no logos."; comp="";;
  sp-tex-backbar) style="Photorealistic cinematic night photograph, extremely shallow depth of field so everything is softly blurred, rich warm color grading. Absolutely no text, no letters, no logos, no watermark, no people."; comp="";;
  sp-tex-*) style="Photorealistic high resolution material texture, no text, no objects."; comp="";;
  sp-*) style="Professional photorealistic product photography for a luxury bar catalogue: a single object, isolated and centered on a pure flat white (#FFFFFF) seamless background, the entire object fully visible with generous empty margin around it, straight-on front view at eye level, perfectly upright, soft even studio lighting from the upper left, rich realistic materials and colors, crisp detail, no cast shadow, no reflection, no other objects, no readable text, no letters, no logos."; comp="";;
  *) comp="";;
esac
/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex exec --skip-git-repo-check -s workspace-write -c model_reasoning_effort=\"low\" \
"Use your image generation tool to create exactly ONE image with aspect ratio $aspect (use the largest size available for that aspect). Image prompt: $prompt $comp $style
After it is generated, copy the generated PNG file from ~/.codex/generated_images into ./$out using cp. Do not do anything else. Reply only with the final path." > "raw/$name.log" 2>&1
[[ -s "$out" ]] && echo "ok $name" || echo "FAIL $name"
