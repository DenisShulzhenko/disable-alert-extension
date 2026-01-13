// Срабатывает на каждой навигации в основном фрейме
chrome.webNavigation.onCommitted.addListener(details => {
  if (details.frameId !== 0) return; // основной фрейм

  chrome.scripting.executeScript({
    target: { tabId: details.tabId },
    world: "MAIN",       // ключ: код выполняется в контексте страницы
    injectImmediately: true,
    func: () => {
      // Жёсткий Proxy для alert
      const nativeAlert = window.alert;

      window.alert = new Proxy(nativeAlert, {
        apply(target, thisArg, args) {
          console.warn('[Disable window.alert] перехвачено', args);
		  // отложенное создание toast после появления body
      const showToast = (message, timeout = 5000) => {
        if (!document.body) {
          // повторяем через 50 мс пока body нет
          setTimeout(() => showToast(message, timeout), 50);
          return;
        }

        // контейнер
        let container = document.querySelector('.disable-alert-toast-container');
        if (!container) {
          container = document.createElement('div');
          container.className = 'disable-alert-toast-container';
          document.body.appendChild(container);
        }

        // стиль один раз
        if (!document.getElementById('disable-alert-toast-style')) {
          const style = document.createElement('style');
          style.id = 'disable-alert-toast-style';
          style.textContent = `
            .disable-alert-toast-container {
              position: fixed;
              bottom: 20px;
              right: 20px;
              display: flex;
              flex-direction: column;
              gap: 10px;
              z-index: 999999;
              font-family: sans-serif;
            }
            .disable-alert-toast {
              background: #333;
              color: #fff;
              padding: 10px 25px 10px 15px;
              border-radius: 6px;
              box-shadow: 0 2px 8px rgba(0,0,0,0.3);
              min-width: 200px;
              max-width: 300px;
              position: relative;
              animation: fadeIn 0.3s;
            }
            .disable-alert-toast-close {
              position: absolute;
              top: 4px;
              right: 8px;
			  font-size: 16px;
              cursor: pointer;
              font-weight: bold;
            }
            @keyframes fadeIn { from {opacity:0; transform: translateY(10px);} to {opacity:1; transform: translateY(0);} }
            @keyframes fadeOut { from {opacity:1; transform: translateY(0);} to {opacity:0; transform: translateY(10px);} }
          `;
          document.head.appendChild(style);
        }
		
		// --- подмена только ID урока в скобках ---
        const regex = /Обнаружено пересечение с существующим уроком \((\d+)\)/;
		// message — исходный текст alert
		message = message.replace(regex, (match, lessonId) => {
		const url = `https://istok.school/school/detail.php?lid=${lessonId}`;
		// заменяем только номер на ссылку, остальной текст остаётся
		return `Обнаружено пересечение с существующим уроком (<a href="${url}" target="_blank" style="color:#4fc3f7;text-decoration:underline;">${lessonId}</a>)`;
		});

        // создаём toast
        const toast = document.createElement('div');
        toast.className = 'disable-alert-toast';
        toast.innerHTML = `
          <span class="disable-alert-toast-message">${message}</span>
          <span class="disable-alert-toast-close">&times;</span>
        `;
        container.appendChild(toast);

        // закрытие на крестик
        toast.querySelector('.disable-alert-toast-close').onclick = () => {
          toast.style.animation = 'fadeOut 0.3s forwards';
          setTimeout(() => toast.remove(), 300);
        };

        // автоматическое закрытие
        setTimeout(() => {
          if (toast.parentElement) {
            toast.style.animation = 'fadeOut 0.3s forwards';
            setTimeout(() => toast.remove(), 300);
          }
        }, timeout);
      };

      showToast(args.join(' '));
          return; // alert не выполняется
        }
      });

      // Блокировка подмены
      Object.defineProperty(window, 'alert', {
        value: window.alert,
        writable: false,
        configurable: false
      });

      console.info('[Disable window.alert] жёсткий Proxy включён');
    }
  });
});