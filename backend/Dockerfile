# syntax=docker/dockerfile:1
FROM python:3.11-slim

# Set environment variables to prevent interactive prompts during apt-get install
ENV DEBIAN_FRONTEND=noninteractive
ENV PYTHONUNBUFFERED=1
ENV PORT=8000

WORKDIR /app

# ---------- Install git & git-lfs ----------
RUN apt-get update && \
    apt-get install -y --no-install-recommends \
    git \
    git-lfs \
    procps \
    unzip \
    python3-pip \
    && git lfs install \
    && rm -rf /var/lib/apt/lists/*

# ---------- Python deps ----------
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 下载一次并持久化
RUN python - <<PY
from transformers import AutoModel, AutoTokenizer
m = AutoModel.from_pretrained("bert-base-uncased")
t = AutoTokenizer.from_pretrained("bert-base-uncased")
m.save_pretrained("/app/bert-base-uncased")
t.save_pretrained("/app/bert-base-uncased")
PY

# ---------- Clone NLP model (cached layer) ----------
RUN mkdir -p /app/nlp && \
    git clone --depth 1 https://huggingface.co/spaces/Jet-12138/CommentResponse /app/nlp && \
    cd /app/nlp && git lfs pull && rm -rf .git && \
    echo "NLP model cloned to $(pwd)" && \
    ls -la /app/nlp && \
    # Ensure bert-base-uncased is available, if CommentResponse doesn't bundle it directly
    # This step might be redundant if CommentResponse includes BERT, or if TOKENIZER_DIR points correctly
    if [ ! -d "/app/bert-base-uncased" ]; then \
        echo "bert-base-uncased not found, attempting to download..."; \
        python -c "from transformers import AutoTokenizer; AutoTokenizer.from_pretrained('bert-base-uncased').save_pretrained('/app/bert-base-uncased')"; \
        ls -la /app/bert-base-uncased; \
    else \
        echo "bert-base-uncased already present."; \
    fi

# ---------- App source ----------
COPY startup.sh .
RUN chmod +x startup.sh

# --- Kaggle API Setup & Download ---
# Mount kaggle.json as a build secret so the credential is not copied into an
# image layer. The memory game expects these downloaded images at runtime.
RUN mkdir -p /root/.kaggle /app/meme_images
WORKDIR /app/meme_images
# Download the dataset. Ensure 'williamscott701/memotion-dataset-7k' is correct.
RUN --mount=type=secret,id=kaggle_json,target=/root/.kaggle/kaggle.json,mode=0400,required=true \
    echo "Current directory before Kaggle download: $(pwd)" && \
    kaggle datasets download -d williamscott701/memotion-dataset-7k --unzip -p . && \
    echo "Contents of /app/meme_images after Kaggle download and unzip (initial listing):" && \
    ls -laR . && \
    # Check for the new expected path: memotion_dataset_7k/images
    if [ -d "memotion_dataset_7k/images" ]; then \
        echo "Found images in memotion_dataset_7k/images/. Moving contents..."; \
        mv memotion_dataset_7k/images/* .; \
        echo "Cleaning up memotion_dataset_7k directory structure..."; \
        rm -rf memotion_dataset_7k; \
        echo "Contents of /app/meme_images after moving from memotion_dataset_7k/images:" && \
        ls -laR .; \
    # Fallback for a direct 'images' subdirectory (older structure?)
    elif [ -d "images" ]; then \
        echo "Found images in a direct 'images' subdirectory. Moving contents..."; \
        mv images/* .; \
        rm -rf images; \
        echo "Contents of /app/meme_images after moving from direct 'images' subdir:" && \
        ls -laR .; \
    else \
        echo "Images are expected to be directly in /app/meme_images or no known subdirectory structure was found. No move operation performed."; \
        # This assumes images are already in the root of /app/meme_images if the above conditions are not met.
    fi
WORKDIR /app # Switch back to the main app directory
# --- End Kaggle Download ---

COPY . .
EXPOSE 8000
ENTRYPOINT ["bash", "startup.sh"]
