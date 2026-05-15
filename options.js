const defaultPrompt = "Hãy viết lại đoạn văn bản sau thành 2 phiên bản khác nhau, mượt mà và tự nhiên hơn. CHỈ xuất ra nội dung 2 phiên bản và phân cách chúng bằng đúng 3 dấu gạch ngang '---'. KHÔNG thêm bất kỳ giải thích nào khác:\n\n{text}";
const defaultModel = "rewrite_bot:latest";

document.addEventListener('DOMContentLoaded', () => {
  chrome.storage.sync.get({ promptTemplate: defaultPrompt, modelName: defaultModel }, (items) => {
    document.getElementById('promptTemplate').value = items.promptTemplate;
    document.getElementById('modelName').value = items.modelName;
  });
});

document.getElementById('saveBtn').addEventListener('click', () => {
  const promptTemplate = document.getElementById('promptTemplate').value;
  const modelName = document.getElementById('modelName').value;

  chrome.storage.sync.set({ promptTemplate, modelName }, () => {
    const status = document.getElementById('status');
    status.style.display = 'block';
    setTimeout(() => {
      status.style.display = 'none';
    }, 2000);
  });
});
