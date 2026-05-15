# Vibecode Extension for Chrome
<sub>*for fun*</sub>

## 🌟 Core Features
This extension allows you to effortlessly rewrite text on **Facebook** and **Messenger** using a local AI model powered by [Ollama](https://ollama.com/). 

- **Highlight & Rewrite**: Simply highlight any text on Facebook or Messenger. A floating "Rewrite ✨" button will magically appear.
- **Local AI Powered**: Sends the highlighted text to your local Ollama instance and generates 2 fresh, rewritten variations.
- **Seamless Integration**: A clean, non-intrusive popup overlay lets you pick your preferred version and instantly replaces the original text in your chat/post box.
- **Privacy First**: Because it connects directly to your local `127.0.0.1:11434` Ollama API, your private messages never leave your machine!

## ⚙️ Customization Guide
You can easily tweak the extension to fit your exact needs by clicking on the extension icon in your Chrome toolbar to open the **Settings**.

### 1. Changing the AI Model
By default, the extension points to `rewrite_bot:latest`. 
If you have pulled a different model (like `gemma`, `llama3`), or if you have built a custom bot using an Ollama `Modelfile` (e.g., `ollama create my_custom_bot -f Modelfile`), simply type the exact name into the **Model Name** field in the settings. The extension will route all requests to your specified model.

### 2. Modifying the Prompt Template
You can completely change how the AI behaves by editing the **Prompt Template** field. 
- You can instruct the AI to change the tone to be more professional, funny, or romantic.
- **Important:** Always keep the `{text}` placeholder somewhere in your prompt. This is the exact spot where the extension injects your highlighted text before sending the request to Ollama.
- By default, the extension expects the AI to return options separated by `---`, so keep that instruction in your custom prompt for the UI to split them correctly.

---
> **Note:** Make sure the Ollama app is running in the background before using the extension! If you encounter cross-origin (CORS) connection issues on Windows/Mac, you might need to set the system environment variable `OLLAMA_ORIGINS="*"` and restart Ollama.
