#!/bin/bash
# mographify — unified visual generator
# TEXT mode:    ./run.sh --style plan --pillar build --script "your script"
# TEXT mode:    ./run.sh --style plan --pillar auto --file script.txt
# DIAGRAM mode: open Claude and run /mographify with your content brief
# Output PNGs:  ./output/
#
# Pillar options: build | mindset | process | content | strategy | auto
# Style options:  plan | auto | kinetic | lower_third | stat | pov | title_card

DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$DIR" && python3 noske_text_gen.py "$@"
