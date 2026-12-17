import urllib.request
import json

print("Checking if local linguistic word sources or nltk/dictionary tools are available...")
try:
    import nltk
    print("nltk is available")
except Exception as e:
    print(f"nltk not available: {e}")
