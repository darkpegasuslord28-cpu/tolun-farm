#!/usr/bin/env bash
# Operatör beyni bağımlılıkları + modeller (/tmp/opm). Önbellek: actions/cache ~/.cache/opm
set -e
M=~/.cache/opm; mkdir -p $M /tmp/opm
pip install -q --extra-index-url https://abetlen.github.io/llama-cpp-python/whl/cpu llama-cpp-python==0.3.2 || pip install -q llama-cpp-python
pip install -q kokoro-onnx soundfile chat-downloader
[ -s $M/qwen3b.gguf ] || curl -sL -o $M/qwen3b.gguf https://huggingface.co/Qwen/Qwen2.5-3B-Instruct-GGUF/resolve/main/qwen2.5-3b-instruct-q4_k_m.gguf
[ -s $M/kokoro-v1.0.onnx ] || curl -sL -o $M/kokoro-v1.0.onnx https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
[ -s $M/voices-v1.0.bin ] || curl -sL -o $M/voices-v1.0.bin https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
cp $M/qwen3b.gguf /tmp/opm/qwen.gguf; cp $M/kokoro-v1.0.onnx $M/voices-v1.0.bin /tmp/opm/; ls -la /tmp/opm
