chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'rewrite') {
    handleRewrite(request.text).then(sendResponse);
    return true; // Keep the messaging channel open for async response
  }
});

async function handleRewrite(text) {
  try {
    const defaultPrompt = "Hãy viết lại đoạn văn bản sau thành 2 phiên bản khác nhau, mượt mà và tự nhiên hơn. CHỈ xuất ra nội dung 2 phiên bản và phân cách chúng bằng đúng 3 dấu gạch ngang '---'. KHÔNG thêm bất kỳ giải thích nào khác:\n\n{text}";

    // Get prompt and model from storage
    const items = await chrome.storage.sync.get({
      promptTemplate: defaultPrompt,
      modelName: "rewrite_bot:latest"
    });

    const prompt = items.promptTemplate.replace('{text}', text);

    const response = await fetch('http://127.0.0.1:11434/api/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: items.modelName,
        prompt: prompt,
        stream: false
      })
    });

    if (!response.ok) {
      throw new Error(`Ollama server error: ${response.status}`);
    }

    const data = await response.json();
    return { success: true, result: data.response };
  } catch (error) {
    console.error('Error calling Ollama:', error);
    return { success: false, error: error.message };
  }
}
