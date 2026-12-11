#!/usr/bin/env bash
set -euo pipefail

python3 -m venv venv
./venv/bin/pip install -r requirements.txt
./venv/bin/pip install -e .
export HF_HOME=$PWD/models
mkdir -p data
curl -L -o data/counterfact.json https://rome.baulab.info/data/dsets/counterfact.json

cd src
../venv/bin/python prepare_facts.py ../data/counterfact.json ../data/facts.json   # 12,630 facts, 16 relations
for m in qwen05 smol360 qwen15; do ../venv/bin/python extract.py $m ../data/facts.json ../data/keys_$m.npz; done
./run_pairs.sh                 # four donor -> recipient pairs, results in ../results/*.json
../venv/bin/python summarize.py

# extract all language model features and pool them along each block
../venv/bin/python extract_features.py --dataset minhuh/prh --subset wit_1024 --modelset val --modality language --pool avg

# Extract last layer features of all vision models
../venv/bin/python extract_features.py --dataset minhuh/prh --subset wit_1024 --modelset val --modality vision --pool cls

# Measure cross-modal alignment (language avg <-> vision cls)
../venv/bin/python measure_alignment.py --dataset minhuh/prh --subset wit_1024 --modelset val \
        --modality_x language --pool_x avg --modality_y vision --pool_y cls
