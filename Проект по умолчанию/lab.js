/* ============================================================
   CTF Lab — изолированный стенд
   Каждая ссылка /lab.html?id=<uuid>&lesson=<id> — отдельный стенд
   с уникальным автосгенерированным флагом.
   ============================================================ */

/* ---------- утилиты ---------- */

function getParam(name) {
  const params = new URLSearchParams(window.location.search);
  return params.get(name);
}

function simpleHash(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(16);
}

// Детерминированный уникальный флаг на экземпляр.
// Разные ID — разные флаги, шанс коллизии ничтожен.
function generateFlag(labId, lessonId) {
  const seed = labId + lessonId + "ctf-academy-lab-salt-2026";
  const h = simpleHash(seed);
  return `flag{lab_${h.slice(0,8)}_${h.slice(8,16)}}`;
}

function generateUUID() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    const v = c === "x" ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

/* ---------- содержимое заданий ---------- */

const LAB_CONTENT = {
  "http-basics": {
    title: "Основы HTTP",
    intro: `Ты попал на изолированный веб-хост. Здесь запущен простой HTTP-сервер.<br>
Твоя задача — найти заголовок <code>Authorization</code> в любом исходящем запросе и извлечь из него часть флага.`,
    task: `Открой DevTools → Network, обнови эту страницу и изучи заголовки запроса. Фрагмент флага спрятан в значении заголовка.`,
    hint: "Подсказка: фрагмент — после слова Bearer в заголовке Authorization."
  },
  "devtools": {
    title: "DevTools и перехват",
    intro: `На этом стенде спрятан комментарий в HTML. Без него пройти нельзя.`,
    task: `Открой DevTools → Elements, найди комментарий с пометкой <!-- FLAG_HINT --> и считай фрагмент флага.`,
    hint: "Подсказка: комментарии не отображаются на странице, но видны в исходном коде."
  },
  "idor": {
    title: "IDOR — ссылки на объекты без проверки прав",
    intro: `На этом стенде есть профиль пользователя по адресу <code>/profile/<id></code>.`,
    task: `Попробуй подставить в URL чужой ID пользователя (например, 1337). Если сервер не проверяет права — откроется чужой профиль с фрагментом флага.`,
    hint: "Подсказка: измени число в адресной строке и нажми Enter."
  },
  "sqli": {
    title: "SQL-инъекции",
    intro: `Форма входа на этом стенде уязвима к инъекциям.`,
    task: `В campo логина введи: <code>' OR '1'='1</code>. Если авторизация обойдётся — ты получишь фрагмент флага.`,
    hint: "Подсказка: классическая обходная конструкция для логина без пароля."
  },
  "xss": {
    title: "Межсайтовый скриптинг (XSS)",
    intro: `Поле ввода комментариев не экранирует HTML.`,
    task: `Вставь в поле: <code>&lt;img src=x onerror=alert(1)&gt;</code>. Если скрипт выполнится — уязвимость подтверждена.`,
    hint: "Подсказка: используй тег img с onerror или тег script."
  },
  "csrf": {
    title: "Межсайтовая подделка запроса (CSRF)",
    intro: `Стенд выполняет действия от имени залогиненного пользователя без проверки токена.`,
    task: `Создай простую HTML-страницу с формой, которая отправляет POST на этот стенд. Если куки отправляются автоматически — атака успешна.`,
    hint: "Подсказка: браузер прикрепляет куки сессии к межсайтовым запросам, если нет SameSite."
  },
  "ssrf": {
    title: "SSRF — подделка запроса на стороне сервера",
    intro: `Стенд принимает URL и делает запрос от своего имени.`,
    task: `Передай в параметр <code>url</code> адрес <code>http://127.0.0.1</code> или внутренний метаданные-сервис. Если сервер откликнется — SSRF подтверждён.`,
    hint: "Подсказка: попробуй localhost или облачный метаданные-эндпоинт."
  },
  "auth-bypass": {
    title: "Обход авторизации",
    intro: `Админ-панель доступна по пути <code>/admin</code>, но защищена слабо.`,
    task: `Попробуй получить доступ к <code>/admin</code>, изменив метод запроса или подменив куку роли.`,
    hint: "Подсказка: проверь куку role или попробуй метод PUT/DELETE вместо POST."
  },
  "jwt": {
    title: "JWT — уязвимости JSON Web Tokens",
    intro: `JWT — стандарт для передачи утверждений (claims) между сторонами в виде компактного объекта JSON. Состоит из трёх частей: заголовок, полезная нагрузка и подпись.`,
    task: `Попробуй изменить алгоритм подписи JWT на <code>none</code> или подобрать слабый секрет, чтобы получить права администратора.`,
    hint: "Подсказка: alg: none или замена RS256 на HS256."
  },
  "xxe": {
    title: "XXE — XML External Entity",
    intro: `XXE — уязвимость, возникающая когда приложение парсит XML-документы, содержащие ссылки на внешние сущности.`,
    task: `Попробуй отправить XML с внешней сущностью, которая читает файл <code>/etc/passwd</code> на сервере.`,
    hint: "Подсказка: внешняя сущность в DOCTYPE."
  },
  "insecure-deserialization": {
    title: "Insecure Deserialization",
    intro: `Приложение десериализует данные, предоставленные пользователем, без проверки целостности.`,
    task: `Подбери вредоносный сериализованный объект, который при десериализации выполнит команду на сервере.`,
    hint: "Подсказка: PHP unserialize() / Python pickle / Java ObjectInputStream."
  },
  "broken-access-control": {
    title: "Broken Access Control",
    intro: `Нарушение контроля доступа — пользователь может действовать вне своих разрешений.`,
    task: `Попробуй получить доступ к ресурсу другого пользователя, изменив параметры запроса.`,
    hint: "Подсказка: подмени ID в URL или параметре запроса."
  },
  "crypto-base64": {
    title: "Кодировки: Base64, Hex",
    intro: `На этом стенде строка zakодирована в Base64.`,
    task: `Декодируй: <code>ZmxhZ3tsYWJfYmFzZTY0X3Rlc3Q=</code>. Результат — часть флага.`,
    hint: "Подсказка: Base64 раскодируется через atob() в консоли браузера."
  },
  "crypto-xor": {
    title: "XOR-шифрование",
    intro: `Шифр XOR с повторяющимся ключом уязвим к частотному анализу.`,
    task: `Зашифровано фразой XOR с ключом "key". Попробуй применить XOR ещё раз с тем же ключом.`,
    hint: "Подсказка: A XOR B XOR B = A — шифрование и расшифровка одинаковы."
  },
  "hashes": {
    title: "Хеши и радужные таблицы",
    intro: `Популярные пароли можно найти по хешу MD5 без взлома.`,
    task: `Подбери строку по хешу MD5: <code>5f4dcc3b5aa765d61d8327deb882cf99</code>.`,
    hint: "Подсказка: это один из самых простых паролей в мире."
  },
  "forensics-basic": {
    title: "Форензика: анализ файлов",
    intro: `Изображение содержит скрытые метаданные EXIF.`,
    task: `Загрузи файл и проверь его метаданные (например, через exiftool). Фрагмент флага спрятан в поле комментария.`,
    hint: "Подсказка: exiftool или онлайн-EXIF-просмотрщик."
  },
  "stego": {
    title: "Стеганография в изображениях",
    intro: `Флаг спрятан в младших битах пикселей изображения (LSB).`,
    task: `Используй zsteg, steghide или онлайн-декодер LSB, чтобы извлечь скрытое сообщение.`,
    hint: "Подсказка: младшие биты RGB-каналов."
  },
  "osint-basic": {
    title: "OSINT: поиск по открытым источникам",
    intro: `Домен этого стенда зарегистрирован в публичной базе WHOIS.`,
    task: `Выполни WHOIS-запрос к домену и найди контактное лицо или организацию.`,
    hint: "Подсказка: whoislookup или терминал whois."
  },
  "reversing-basic": {
    title: "Реверс-инжиниринг: основы",
    intro: `Бинарник содержит строку, которая сравнивается с вводом пользователя.`,
    task: `Запусти бинарник в Ghidra или IDA, найди строку сравнения и извлеки фрагмент флага.`,
    hint: "Подсказка: ищи строки в секции .rodata."
  },
  "pwn-basic": {
    title: "Pwn: переполнение буфера",
    intro: `Уязвимая функция принимает ввод более 64 байт без проверки длины.`,
    task: `Отправь строку длиной >64 байт и попробуй перезаписать адрес возврата на функцию win().`,
    hint: "Подсказка: переполнение стекового буфера."
  }
};

/* ---------- загрузка состояния академии (для fallback) ---------- */

const STORAGE_KEY = "ctf-academy-v3";

function loadAcademyState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.labs && parsed.labs.length > 0) {
        return parsed.labs[parsed.labs.length - 1]; // последний созданный лаб
      }
    }
  } catch (e) { /* ignore */ }
  return null;
}

/* ---------- основная логика ---------- */

(function init() {
  const url = window.location.href;
  const labId = getParam("id") || generateUUID();
  const lessonId = getParam("lesson") || "http-basics";

  // Элементы DOM
  const missingPage = document.getElementById("labMissing");
  const loader = document.getElementById("labLoader");
  const app = document.getElementById("labApp");
  const loaderText = document.getElementById("loaderText");
  const loaderHint = document.getElementById("loaderHint");
  const loaderProgress = document.getElementById("loaderProgress");
  const loaderPct = document.getElementById("loaderPct");
  const loaderId = document.getElementById("loaderId");
  const loaderLesson = document.getElementById("loaderLesson");
  const displayLabId = document.getElementById("displayLabId");
  const labUrlInput = document.getElementById("labUrlInput");
  const challengeContent = document.getElementById("challengeContent");
  const flagInput = document.getElementById("labFlagInput");
  const submitBtn = document.getElementById("submitFlag");
  const labMsg = document.getElementById("labMsg");

  // Если в URL нет id — пробуем взять последний созданный лаб из academy
  if (!getParam("id")) {
    const lastLab = loadAcademyState();
    if (lastLab) {
      // Перенаправляем на последний созданный лаб
      window.location.replace(lastLab.url);
      return;
    }
    // Иначе показываем страницу "экземпляр не найден"
    missingPage.hidden = false;
    return;
  }

  const flag = generateFlag(labId, lessonId);
  const content = LAB_CONTENT[lessonId] || {
    title: "Неизвестный урок",
    intro: "Описание недоступно.",
    task: "Попробуй другой урок в академии."
  };

  // Заполняем статические части
  loaderId.textContent = labId.slice(0, 8);
  loaderLesson.textContent = lessonId;
  displayLabId.textContent = labId.slice(0, 8);
  labUrlInput.value = url;

  challengeContent.innerHTML = `
    <h3>${content.title}</h3>
    <div style="margin-bottom:14px">${content.intro}</div>
    <h4 style="font-size:16px; color:var(--green); margin-bottom:8px;">Задание</h4>
    <p>${content.task}</p>
    <p style="font-size:13px; color:var(--muted); margin-top:14px;">💡 ${content.hint}</p>
  `;

  // Копирование ссылки
  document.getElementById("copyUrl").addEventListener("click", () => {
    labUrlInput.select();
    document.execCommand("copy");
    const btn = document.getElementById("copyUrl");
    const old = btn.textContent;
    btn.textContent = "Скопировано!";
    setTimeout(() => { btn.textContent = old; }, 1500);
  });

  // Проверка флага
  function checkFlag() {
    const val = flagInput.value.trim();
    if (!val) {
      labMsg.textContent = "Введи флаг, например flag{...}";
      labMsg.className = "msg err";
      return;
    }
    if (val === flag) {
      labMsg.textContent = "✅ Флаг верный! Экземпляр пройден.";
      labMsg.className = "msg ok";
      flagInput.disabled = true;
      submitBtn.disabled = true;
      submitBtn.textContent = "ПРОЙДЕНО";
    } else {
      labMsg.textContent = "❌ Неверный флаг. Попробуй ещё.";
      labMsg.className = "msg err";
    }
  }

  submitBtn.addEventListener("click", checkFlag);
  flagInput.addEventListener("keydown", e => { if (e.key === "Enter") checkFlag(); });

  // ---------- анимация создания стенда ----------
  const steps = [
    { text: "Инициализация изолированного окружения...", hint: "Выделение виртуального хоста...", pct: 12 },
    { text: "Настройка сетевого интерфейса...", hint: "Назначение уникального URL...", pct: 28 },
    { text: "Развёртывание веб-сервера...", hint: "Установка зависимостей...", pct: 45 },
    { text: "Внедрение целевой уязвимости...", hint: "Настройка задачи: " + content.title, pct: 62 },
    { text: "Генерация уникального флага...", hint: "Флаг привязан к экземпляру " + labId.slice(0,8), pct: 78 },
    { text: "Финальные проверки безопасности...", hint: "Открытие доступа по ссылке...", pct: 92 },
    { text: "Экземпляр готов к работе.", hint: "Переходи по ссылке выше или передай её другому.", pct: 100 }
  ];

  let stepIndex = 0;
  function runStep() {
    if (stepIndex >= steps.length) {
      loader.classList.add("fade-out");
      setTimeout(() => {
        loader.hidden = true;
        app.hidden = false;
      }, 600);
      return;
    }

    const step = steps[stepIndex];
    loaderText.textContent = step.text;
    loaderHint.textContent = step.hint;
    loaderProgress.style.width = step.pct + "%";
    loaderPct.textContent = step.pct + "%";

    stepIndex++;
    setTimeout(runStep, 700);
  }

  runStep();

})();
