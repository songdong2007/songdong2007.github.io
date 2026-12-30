(() => {
  const endpoint = 'https://script.google.com/macros/s/AKfycbzK8fkp6SyESu3njwd2-wF3oyg_vUj0lEmMCycE1CakWGgY_7kl9WAr3QDuQli8-6m3/exec';
  const form = document.querySelector('form[data-kind]');
  const button = form.querySelector('[type=submit]');
  const status = form.querySelector('.form-status');
  let id, pending = false;

  function encode(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result.split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  form.addEventListener('submit', async event => {
    const invalid = event.defaultPrevented;
    event.preventDefault();
    if (invalid || pending || button.disabled || !form.reportValidity()) return;
    const { attachment, website, ...fields } = Object.fromEntries(new FormData(form));
    if (attachment?.name && !attachment.size) {
      status.textContent = '附件是空檔，請重新選擇。';
      return;
    }
    id ||= crypto.randomUUID();
    pending = true;
    const controls = Array.from(form.elements).filter(control => !control.disabled);
    controls.forEach(control => control.disabled = true);
    status.textContent = '正在傳送，請勿關閉頁面。';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 60000);
    try {
      const file = attachment?.size ? await encode(attachment) : '';
      const response = await fetch(endpoint, {
        method: 'POST', credentials: 'omit', signal: controller.signal,
        body: JSON.stringify({ id, kind: form.dataset.kind, fields, website, file })
      });
      const result = await response.json();
      if (result.status === 'invalid') {
        status.textContent = '請檢查必填資料、附件格式與大小後再送出。';
      } else if (result.status === 'busy') {
        status.textContent = '目前收件繁忙，請稍後再試。';
      } else if (response.ok && result.status === 'saved' && result.id === id) {
        status.textContent = '資料已登記，請保留收件編號 ' + id;
        form.reset();
        id = null;
      } else throw Error();
    } catch {
      status.textContent = '無法確認是否收件。請保留編號 ' + id + '，可在本頁直接重試，或電洽 05-7857898。';
    } finally {
      clearTimeout(timer);
      controls.forEach(control => control.disabled = false);
      pending = false;
    }
  });
  if (!endpoint || location.protocol === 'file:' || !window.crypto?.randomUUID) {
    status.textContent = '本頁目前無法線上送出，請電洽 05-7857898。';
    return;
  }
  form.addEventListener('input', () => { id = null; status.textContent = ''; });
  form.addEventListener('invalid', () => {
    status.textContent = '請檢查必填欄位、資料格式與同意事項。';
  }, true);
  status.textContent = '';
  button.disabled = false;
})();
