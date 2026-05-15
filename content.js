let rewriteBtn = null;
let suggestionBox = null;
let selectedRange = null;
let currentText = '';
let currentRect = null;

document.addEventListener('mouseup', handleSelection);
document.addEventListener('keyup', handleSelection);

function handleSelection(e) {
  // Ignore clicks inside our own UI
  if (rewriteBtn && rewriteBtn.contains(e.target)) return;
  if (suggestionBox && suggestionBox.contains(e.target)) return;

  setTimeout(() => {
    const selection = window.getSelection();
    const text = selection.toString().trim();

    if (text.length > 0) {
      selectedRange = selection.getRangeAt(0);
      
      currentRect = selectedRange.getBoundingClientRect();
      currentText = text;
      
      showRewriteButton();
    } else {
      hideRewriteButton();
    }
  }, 10);
}

function showRewriteButton() {
  if (!rewriteBtn) {
    rewriteBtn = document.createElement('button');
    rewriteBtn.id = 'ollama-rewrite-btn';
    rewriteBtn.textContent = 'Rewrite ✨';
    document.body.appendChild(rewriteBtn);

    rewriteBtn.addEventListener('click', async (e) => {
      e.stopPropagation();
      e.preventDefault();
      await requestRewrite(currentText, currentRect);
    });
  }

  // Position the button slightly near the cursor
  const btnLeft = Math.min(currentRect.right + 5, window.innerWidth - 100);
  rewriteBtn.style.left = `${btnLeft}px`;
  
  if (window.innerHeight - currentRect.bottom < 40) {
    rewriteBtn.style.top = `${currentRect.top - 40}px`;
  } else {
    rewriteBtn.style.top = `${currentRect.bottom + 5}px`;
  }
  rewriteBtn.style.display = 'block';
  
  // Hide suggestion box if it was open for a previous text
  hideSuggestionBox();
}

function hideRewriteButton() {
  if (rewriteBtn) {
    rewriteBtn.style.display = 'none';
  }
}

async function requestRewrite(text, rect) {
  rewriteBtn.textContent = 'Đang xử lý...';
  rewriteBtn.style.pointerEvents = 'none';

  try {
    const response = await chrome.runtime.sendMessage({ action: 'rewrite', text: text });
    
    hideRewriteButton();
    rewriteBtn.textContent = 'Rewrite ✨';
    rewriteBtn.style.pointerEvents = 'auto';

    if (response && response.success) {
      showSuggestionBox(rect, response.result);
    } else {
      alert('Lỗi khi gọi Ollama: ' + (response?.error || 'Unknown error. Hãy chắc chắn Ollama đang chạy ở localhost:11434.'));
    }
  } catch (error) {
    console.error('Rewrite request failed:', error);
    hideRewriteButton();
    rewriteBtn.textContent = 'Rewrite ✨';
    rewriteBtn.style.pointerEvents = 'auto';
    alert('Không thể kết nối đến Extension Background. Hãy tải lại trang.');
  }
}

function showSuggestionBox(rect, result) {
  if (!suggestionBox) {
    suggestionBox = document.createElement('div');
    suggestionBox.id = 'ollama-suggestion-box';
    document.body.appendChild(suggestionBox);
  }

  // Tách 2 phiên bản dựa theo delimiter '---'
  const versions = result.split('---').map(v => v.trim()).filter(v => v);

  suggestionBox.innerHTML = '<div class="ollama-suggestion-header">Chọn phiên bản thay thế:</div>';
  
  if (versions.length === 0) {
    versions.push(result.trim()); // Fallback nếu AI không trả về dấu '---'
  }

  versions.forEach((version, index) => {
    if(!version) return;
    const btn = document.createElement('div');
    btn.className = 'ollama-suggestion-item';
    btn.textContent = version;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      replaceSelectedText(version);
      hideSuggestionBox();
    });
    suggestionBox.appendChild(btn);
  });

  const closeBtn = document.createElement('button');
  closeBtn.id = 'ollama-close-btn';
  closeBtn.textContent = 'Đóng';
  closeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    hideSuggestionBox();
  });
  suggestionBox.appendChild(closeBtn);

  // Reset style
  suggestionBox.style.top = 'auto';
  suggestionBox.style.bottom = 'auto';
  suggestionBox.style.left = 'auto';

  // Hiển thị box trước để trình duyệt tính toán kích thước (height, width)
  suggestionBox.style.display = 'block';
  
  const boxRect = suggestionBox.getBoundingClientRect();

  // Canh lề ngang: mặc định theo mép trái của vùng chọn, tránh tràn ra cạnh phải
  let leftPos = rect.left;
  if (leftPos + boxRect.width > window.innerWidth) {
    leftPos = window.innerWidth - boxRect.width - 20;
  }
  suggestionBox.style.left = `${Math.max(10, leftPos)}px`;

  // Canh lề dọc: ưu tiên đưa lên trên vùng chọn, nếu không đủ chỗ thì đưa xuống dưới
  if (rect.top > boxRect.height + 20) {
    suggestionBox.style.bottom = `${window.innerHeight - rect.top + 10}px`;
  } else {
    suggestionBox.style.top = `${rect.bottom + 10}px`;
  }
}

function hideSuggestionBox() {
  if (suggestionBox) {
    suggestionBox.style.display = 'none';
  }
}

function replaceSelectedText(newText) {
  if (selectedRange) {
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(selectedRange);
    
    // Thử sử dụng API execCommand (hỗ trợ tốt nhất cho undo/redo và các rich text editor như Facebook)
    if (!document.execCommand('insertText', false, newText)) {
      // Fallback
      selectedRange.deleteContents();
      selectedRange.insertNode(document.createTextNode(newText));
    }
    
    selection.removeAllRanges();
  }
}
