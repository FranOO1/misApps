#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
dest=${1:-$(mktemp -d)}
mkdir -p "$dest"
fetch(){
    local url=$1 file=$2 hash=$3
    if [[ ! -f "$dest/$file" ]]; then
        curl --retry 3 -fLsS "$url" -o "$dest/$file"
    fi
    echo "$hash  $dest/$file" | sha256sum -c -
}
fdc=https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central
fetch "${fdc}_sr_legacy_food_csv_2018-04.zip" sr.zip b80817294b8850530aaedf2e515c02593b1824f763a0ff356e5c2081643e6fd0
fetch "${fdc}_foundation_food_json_2026-10-29.zip" foundation.zip dd414cc9f1a132626bad354ef6655972c78b44aff14f16114dc899708663c579
fetch "${fdc}_survey_food_csv_2024-10-31.zip" survey.zip 5ccc25ec2777a8982fbb61378a42f415316173eb11e48c9a8ba4cb19f5a4f29c
fetch https://assets.publishing.service.gov.uk/media/60538b91e90e07527df82ae4/McCance_Widdowsons_Composition_of_Foods_Integrated_Dataset_2021..xlsx uk.xlsx 436e9445ef2adb2a75f3d7edd51302de3adad25385f9795fc94ba58bd030e97d
for f in sr foundation survey;do unzip -qo "$dest/$f.zip" -d "$dest";done
python catalog.py "$dest"/FoodData_Central_sr_legacy_food_csv_2018-04
python data/library.py "$dest"
