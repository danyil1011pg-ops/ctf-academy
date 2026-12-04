/* ============================================================
   CTF Academy — app.js (modern version)
   ============================================================ */

const STORAGE_KEY = "ctf-academy-v3";

const DIFF_LABELS = {
  easy: "Лёгкий",
  medium: "Средний",
  hard: "Сложный"
};

const DIFF_CLASSES = {
  easy: "diff-easy",
  medium: "diff-medium",
  hard: "diff-hard"
};

/* ------------------------------------------------------------
   УРОКИ (реальное обучение + интерактив)
   ------------------------------------------------------------ */

const LESSONS = [
  {
    id: "http-basics",
    icon: "🌐",
    title: "Основы HTTP",
    tag: "web",
    diff: "easy",
    xp: 50,
    theory: `
      <h4>Что такое HTTP</h4>
      <p>HTTP (HyperText Transfer Protocol) — основа общения в браузере и веб-приложениях.</p>
      <p><strong>Методы:</strong> GET, POST, PUT, DELETE, PATCH, OPTIONS.</p>
      <p><strong>Структура запроса:</strong> метод + путь + заголовки + тело.</p>
      <p><strong>Заголовки:</strong> <code>Host</code>, <code>User-Agent</code>, <code>Cookie</code>, <code>Authorization</code>.</p>
      <ul>
        <li>Коды состояния: 200 OK, 302 Redirect, 403 Forbidden, 404 Not Found, 500 Internal Error.</li>
        <li>Куки хранят сессию на стороне клиента.</li>
      </ul>
      <h4>Задание</h4>
      <p>Открой DevTools (F12 → вкладка Network), обнови страницу и найди любой запрос. Посмотри на заголовки <code>Cookie</code> и <code>Authorization</code> — они часто содержат сессию или токен.</p>
    `,
    flag: "flag{http_basics_200_ok}"
  },
  {
    id: "devtools",
    icon: "🛠️",
    title: "DevTools и перехват",
    tag: "web",
    diff: "easy",
    xp: 60,
    theory: `
      <h4>Browser DevTools</h4>
      <p>Browser DevTools — первое оружие исследователя.</p>
      <ul>
        <li><strong>Elements</strong> — структура HTML, скрытые поля, комментарии.</li>
        <li><strong>Console</strong> — JS-ошибки, данные, которые скрипт пишет в лог.</li>
        <li><strong>Network</strong> — все запросы и ответы, можно перехватить и изменить.</li>
        <li><strong>Application</strong> — куки, localStorage, sessionStorage.</li>
      </ul>
      <h4>Задание</h4>
      <p>На этой странице в исходном коде спрятан комментарий с флагом. Открой DevTools → Elements и найди его.</p>
    `,
    flag: "flag{devtools_hidden_comment}"
  },
  {
    id: "idor",
    icon: "🆔",
    title: "IDOR — ссылки на объекты без проверки прав",
    tag: "web",
    diff: "medium",
    xp: 90,
    theory: `
      <h4>IDOR (Insecure Direct Object Reference)</h4>
      <p><strong>IDOR</strong> — уязвимость, когда приложение позволяет получить доступ к объекту, просто подставив его идентификатор (ID пользователя, номер заказа, ID файла) в URL или параметр.</p>
      <p><strong>Пример:</strong> <code>GET /api/user/102/profile</code> — вместо своего профиля ты видишь чужой, потому что сервер не проверил, владеешь ли ты объектом 102.</p>
      <ul>
        <li>Уязвимость не в криптографии, а в логике доступа.</li>
        <li>Часто встречается в API, личных кабинетах, панели заказов.</li>
        <li>Защита: проверка владения объектом на стороне сервера для каждого запроса.</li>
      </ul>
      <h4>Задание</h4>
      <p>Попробуй угадать чужой профиль. В поле введи ID объекта, который тебе не принадлежит. Если сервер не проверяет права — флаг твой.</p>
    `,
    flag: "flag{idor_access_granted}"
  },
  {
    id: "sqli",
    icon: "💉",
    title: "SQL-инъекции",
    tag: "web",
    diff: "medium",
    xp: 95,
    theory: `
      <h4>SQL-инъекция</h4>
      <p><strong>SQL-инъекция</strong> — вставка вредоносного SQL-кода в запрос к базе данных через пользовательский ввод.</p>
      <p><strong>Пример:</strong> логин <code>' OR '1'='1</code> может обойти авторизацию, потому что условие всегда истинно.</p>
      <ul>
        <li>Классика: обход логина, выгрузка данных, удаление таблиц.</li>
        <li>Защита: параметризованные запросы (prepared statements), nooit доверять пользовательскому вводу.</li>
      </ul>
      <h4>Задание</h4>
      <p>В форме входа используется уязвимый запрос. Попробуй войти под любым пользователем, не зная пароля.</p>
    `,
    flag: "flag{sqli_bypass_login}"
  },
  {
    id: "xss",
    icon: "⚡",
    title: "Межсайтовый скриптинг (XSS)",
    tag: "web",
    diff: "medium",
    xp: 100,
    theory: `
      <h4>XSS (Cross-Site Scripting)</h4>
      <p><strong>XSS</strong> — вставка вредоносного JavaScript на страницу, которую видят другие пользователи.</p>
      <ul>
        <li><strong>Reflected XSS</strong> — скрипт попадает на страницу через параметр URL.</li>
        <li><strong>Stored XSS</strong> — скрипт сохраняется в БД и показывается всем посетителям.</li>
        <li><strong>DOM XSS</strong> — скрипт выполняется на стороне клиента в результате манипуляций с DOM.</li>
      </ul>
      <p>Последствия: кража куки, перенаправление, выполнение действий от имени жертвы.</p>
      <p>Защита: экранирование вывода, Content Security Policy (CSP).</p>
      <h4>Задание</h4>
      <p>Найди точку ввода, которая не фильтрует HTML. Вставь тег <code>&lt;script&gt;</code> или <code>&lt;img src=x onerror=alert(1)&gt;</code> и посмотри, выполнится ли код.</p>
    `,
    flag: "flag{xss_payload_executed}"
  },
  {
    id: "csrf",
    icon: "🔁",
    title: "Межсайтовая подделка запроса (CSRF)",
    tag: "web",
    diff: "hard",
    xp: 110,
    theory: `
      <h4>CSRF</h4>
      <p><strong>CSRF</strong> — атака, при которой victime обманом заставляют выполнить нежелательное действие на сайте, где она авторизована.</p>
      <p><strong>Пример:</strong> страница атакующего отправляет POST-запрос <code>/transfer?to=hacker&amount=1000</code> от имени залогиненного пользователя.</p>
      <ul>
        <li>Браузер автоматически отправляет куки сессии.</li>
        <li>Сервер думает, что запрос легитимен.</li>
      </ul>
      <p>Защита: CSRF-токены, проверка заголовка <code>Origin</code>/<code>Referer</code>, SameSite куки.</p>
      <h4>Задание</h4>
      <p>Создай вредоносную HTML-страницу, которая отправляет запрос от имени жертвы. Если куки отправляются автоматически — атака успешна.</p>
    `,
    flag: "flag{csrf_token_missing}"
  },
  {
    id: "ssrf",
    icon: "🌍",
    title: "SSRF — подделка запроса на стороне сервера",
    tag: "web",
    diff: "hard",
    xp: 115,
    theory: `
      <h4>SSRF (Server-Side Request Forgery)</h4>
      <p><strong>SSRF</strong> — сервер сам делает запрос по URL, который контролирует атакующий.</p>
      <p><strong>Опасность:</strong> доступ к внутренним сервисам, метаданные облака (<code>169.254.169.254</code>), сканирование локальной сети.</p>
      <p>Защита: белый список разрешенных доменов, отказ от пересылки произвольных URL.</p>
      <h4>Задание</h4>
      <p>Попробуй заставить сервер запросить внутренний ресурс (например, <code>http://localhost</code> или metadata-сервис облака).</p>
    `,
    flag: "flag{ssrf_internal_reached}"
  },
  {
    id: "auth-bypass",
    icon: "🚪",
    title: "Обход авторизации",
    tag: "web",
    diff: "hard",
    xp: 120,
    theory: `
      <h4>Обход авторизации</h4>
      <p>Обход авторизации — получение доступа к защищённым ресурсам без правильных учётных данных.</p>
      <ul>
        <li>Прямой URL-доступ к админ-панели (<code>/admin</code>).</li>
        <li>Изменение роли в куки (<code>role=admin</code>).</li>
        <li>Обход через HTTP-методы (например, <code>PUT</code> вместо <code>POST</code>).</li>
      </ul>
      <p>Защита: проверка прав на каждом эндпоинте, не доверять клиентским данным.</p>
      <h4>Задание</h4>
      <p>Попробуй получить доступ к странице <code>/admin</code>, изменив куки или метод запроса.</p>
    `,
    flag: "flag{auth_bypassed_admin_panel}"
  },
  {
    id: "jwt",
    icon: "🎫",
    title: "JWT — уязвимости JSON Web Tokens",
    tag: "web",
    diff: "medium",
    xp: 100,
    theory: `
      <h4>JWT (JSON Web Token)</h4>
      <p>JWT — стандарт для передачи утверждений (claims) между сторонами в виде компактного объекта JSON. Состоит из трёх частей: заголовок, полезная нагрузка и подпись.</p>
      <ul>
        <li><strong>alg: none</strong> — сервер принимает токен без подписи.</li>
        <li><strong>RSA → HMAC</strong> — смена алгоритма с RS256 на HS256 с использованием открытого ключа как секрета.</li>
        <li>Слабый секрет — можно подобрать методом перебора.</li>
      </ul>
      <p>Защита: строгая проверка алгоритма, надёжный секрет, короткий срок жизни токена.</p>
      <h4>Задание</h4>
      <p>Попробуй изменить алгоритм подписи JWT на <code>none</code> или подобрать слабый секрет, чтобы получить права администратора.</p>
    `,
    flag: "flag{jwt_algorithm_none}"
  },
  {
    id: "xxe",
    icon: "📄",
    title: "XXE — XML External Entity",
    tag: "web",
    diff: "hard",
    xp: 130,
    theory: `
      <h4>XXE (XML External Entity)</h4>
      <p>XXE — уязвимость, возникающая когда приложение парсит XML-документы, содержащие ссылки на внешние сущности.</p>
      <ul>
        <li>Чтение локальных файлов (<code>/etc/passwd</code>).</li>
        <li>SSRF через XML.</li>
        <li>Отказ в обслуживании (DoS) через рекурсивные сущности (миллион смеха).</li>
      </ul>
      <p>Защита: отключение внешних сущностей в парсере XML, использование JSON вместо XML.</p>
      <h4>Задание</h4>
      <p>Попробуй отправить XML с внешней сущностью, которая читает файл <code>/etc/passwd</code> на сервере.</p>
    `,
    flag: "flag{xxe_file_read}"
  },
  {
    id: "insecure-deserialization",
    icon: "📦",
    title: "Insecure Deserialization",
    tag: "web",
    diff: "hard",
    xp: 140,
    theory: `
      <h4>Небезопасная десериализация</h4>
      <p>Приложение десериализует данные, предоставленные пользователем, без проверки целостности. Это может привести к удалённому выполнению кода (RCE).</p>
      <ul>
        <li>PHP unserialize(), Python pickle, Java ObjectInputStream.</li>
        <li>Гаджет-цепочки (gadget chains) для выполнения команд.</li>
        <li>Подпись данных (HMAC) предотвращает подмену.</li>
      </ul>
      <p>Защита: не десериализовать данные от недоверенных источников, использовать форматы с проверкой целостности (JSON с подписью).</p>
      <h4>Задание</h4>
      <p>Подбери вредоносный сериализованный объект, который при десериализации выполнит команду на сервере.</p>
    `,
    flag: "flag{deserialization_rce}"
  },
  {
    id: "crypto-base64",
    icon: "🔐",
    title: "Кодировки: Base64, Hex",
    tag: "crypto",
    diff: "easy",
    xp: 60,
    theory: `
      <h4>Кодирование ≠ шифрование</h4>
      <p>Base64 и Hex просто представляют байты в другом виде, они обратимы без ключа.</p>
      <p><strong>Base64:</strong> используется для передачи бинарных данных по текстовым каналам (email, токены JWT).</p>
      <p><strong>Hex:</strong> каждое байта записывается двумя шестнадцатеричными символами.</p>
      <p>Примеры в CTF: скрытые строки в HTML, параметры в URL, части флагов.</p>
      <h4>Задание</h4>
      <p>Расшифруй строку Base64: <code>ZmxhZ3t0ZXN0X2Jhc2U2NH0=</code>. Что внутри?</p>
    `,
    flag: "flag{test_base64}"
  },
  {
    id: "crypto-xor",
    icon: "⚖️",
    title: "XOR-шифрование",
    tag: "crypto",
    diff: "medium",
    xp: 80,
    theory: `
      <h4>XOR-шифрование</h4>
      <p>XOR (исключающее ИЛИ) — базовая криптографическая операция. Если ключ повторяется, шифр ломается через частотный анализ или известный открытый текст.</p>
      <p><strong>Свойства:</strong> <code>A XOR B XOR B = A</code> — шифрование и расшифровка одинаковы.</p>
      <p>Часто используется в простых CTF-задачах и вредоносном ПО.</p>
      <h4>Задание</h4>
      <p>Зашифровано фразой XOR с ключом <code>key</code>. Попробуй подобрать ключ или использовать известный открытый текст.</p>
    `,
    flag: "flag{xor_is_fun}"
  },
  {
    id: "hashes",
    icon: "🔑",
    title: "Хеши и радужные таблицы",
    tag: "crypto",
    diff: "medium",
    xp: 85,
    theory: `
      <h4>Хеш-функции</h4>
      <p>Хеш-функция (MD5, SHA1, SHA256) превращает данные в фиксированную длину. Она односторонняя, но популярные пароли можно найти по радужным таблицам.</p>
      <p>Пример: MD5 от <code>password</code> — <code>5f4dcc3b5aa765d61d8327deb882cf99</code>.</p>
      <p>В CTF часто нужно узнать исходную строку по хешу.</p>
      <h4>Задание</h4>
      <p>Попробуй подобрать строку по хешу MD5: <code>5f4dcc3b5aa765d61d8327deb882cf99</code>.</p>
    `,
    flag: "flag{password_is_weak}"
  },
  {
    id: "forensics-basic",
    icon: "🔎",
    title: "Форензика: анализ файлов",
    tag: "forensics",
    diff: "easy",
    xp: 70,
    theory: `
      <h4>Форензика</h4>
      <p>Форензика — восстановление и анализ цифровых следов.</p>
      <ul>
        <li>Сигнатуры файлов (magic bytes) определяют тип независимо от расширения.</li>
        <li>Метаданные (EXIF) в фото могут раскрыть GPS, камеру, дату.</li>
        <li>Стеганография — скрытие данных внутри изображений или аудио.</li>
      </ul>
      <p>Инструменты: <code>file</code>, <code>exiftool</code>, <code>strings</code>, <code>binwalk</code>.</p>
      <h4>Задание</h4>
      <p>Загрузи подозрительное изображение и проверь его метаданные (EXIF). Часто флаг спрятан в поле комментария или автора.</p>
    `,
    flag: "flag{forensics_exif_found}"
  },
  {
    id: "stego",
    icon: "🖼️",
    title: "Стеганография в изображениях",
    tag: "forensics",
    diff: "medium",
    xp: 95,
    theory: `
      <h4>Стеганография</h4>
      <p>Стеганография скрывает сообщение внутри другого файла, не изменяя его внешний вид заметно.</p>
      <ul>
        <li>LSB (Least Significant Bit) — изменение младших битов пикселей.</li>
        <li>Скрытые данные в конце файла или в метаданных.</li>
      </ul>
      <p>Инструменты: <code>steghide</code>, <code>zsteg</code>, <code>binwalk</code>, онлайн-декодеры.</p>
      <h4>Задание</h4>
      <p>В изображении спрятано сообщение через LSB. Извлеки младшие биты пикселей и найди флаг.</p>
    `,
    flag: "flag{stego_lsb_revealed}"
  },
  {
    id: "osint-basic",
    icon: "🕵️",
    title: "OSINT: поиск по открытым источникам",
    tag: "osint",
    diff: "easy",
    xp: 65,
    theory: `
      <h4>OSINT</h4>
      <p>OSINT (Open Source INTelligence) — сбор информации из общедоступных источников.</p>
      <ul>
        <li>WHOIS и DNS — кто владеет доменом.</li>
        <li>Шодан / Censys — открытые порты и сервисы.</li>
        <li>Соцсети, никнеймы, геолокация по фото.</li>
      </ul>
      <p>Всегда действуй в рамках закона и этики.</p>
      <h4>Задание</h4>
      <p>Найди владельца домена через WHOIS-запрос. Часто в записях регистратора остаются контакты.</p>
    `,
    flag: "flag{osint_whois_found}"
  },
  {
    id: "reversing-basic",
    icon: "⚙️",
    title: "Реверс-инжиниринг: основы",
    tag: "pwn",
    diff: "hard",
    xp: 130,
    theory: `
      <h4>Реверс-инжиниринг</h4>
      <p>Реверс — восстановление логики программы по скомпилированному коду.</p>
      <ul>
        <li>Дизассемблеры: Ghidra, IDA, objdump.</li>
        <li>Отладчики: GDB, x64dbg.</li>
        <li>Цель: найти скрытую строку, флаг или обойти защиту.</li>
      </ul>
      <p>Часто в CTF дают бинарник, в котором флаг зашит или генерируется простым алгоритмом.</p>
      <h4>Задание</h4>
      <p>Запусти бинарник в дизассемблере и найди строку, которая сравнивается с пользовательским вводом.</p>
    `,
    flag: "flag{reverse_engineering_101}"
  },
  {
    id: "pwn-basic",
    icon: "💥",
    title: "Pwn: переполнение буфера",
    tag: "pwn",
    diff: "hard",
    xp: 140,
    theory: `
      <h4>Pwn</h4>
      <p>Pwn — эксплуатация уязвимостей в бинарных программах для получения управления.</p>
      <p><strong>Переполнение буфера:</strong> запись больше данных, чем выделено памяти, приводит к порче стека и перезаписи адреса возврата.</p>
      <p>Защита: canary, NX, ASLR, stack cookies.</p>
      <h4>Задание</h4>
      <p>Отправь на сервер строку длиной более 64 байт и попробуй вызвать функцию <code>win()</code>.</p>
    `,
    flag: "flag{pwn_buffer_overflow}"
  },
  {
    id: "broken-access-control",
    icon: "🔓",
    title: "Broken Access Control",
    tag: "web",
    diff: "medium",
    xp: 95,
    theory: `
      <h4>Broken Access Control</h4>
      <p>Нарушение контроля доступа — одна из самых критических уязвимостей (OWASP Top 10 #1). Пользователь может действовать вне своих разрешений.</p>
      <ul>
        <li>Доступ к чужим записям через изменение ID в URL.</li>
        <li>Повышение привилегий через изменение роли в токене.</li>
        <li>Доступ к админ-функциям без авторизации.</li>
      </ul>
      <p>Защита: проверка прав доступа на сервере для каждого запроса, принцип наименьших привилегий.</p>
      <h4>Задание</h4>
      <p>Попробуй получить доступ к ресурсу другого пользователя, изменив параметры запроса.</p>
    `,
    flag: "flag{broken_access_control}"
  }
];

/* ------------------------------------------------------------
   УРОВНИ 1–60 (генерируются процедурно)
   ------------------------------------------------------------ */

const LEVEL_TYPES = [
  { name: "Веб-задача", icon: "🌐", tag: "web" },
  { name: "Криптография", icon: "🔐", tag: "crypto" },
  { name: "Форензика", icon: "🔎", tag: "forensics" },
  { name: "OSINT", icon: "🕵️", tag: "osint" },
  { name: "Реверс / Pwn", icon: "⚙️", tag: "pwn" }
];

const DIFF_WEIGHTS = { easy: 0.45, medium: 0.35, hard: 0.20 };

function generateLevels() {
  const levels = [];
  const adjectives = [
    "Тайный", "Зеркальный", "Сломанный", "Зашифрованный", "Скрытый",
    "Уязвимый", "Заблокированный", "Потерянный", "Забытый", "Взломанный",
    "Оставленный", "Открытый", "Тёмный", "Светлый", "Пустой",
    "Полный", "Глубокий", "Высокий", "Сильный", "Слабый"
  ];
  const nouns = [
    "архив", "дверь", "код", "ключ", "лог", "пароль", "профиль",
    "сессия", "токен", "файл", "база", "сеть", "сервер", "пакет",
    "шаблон", "запись", "метка", "слепок", "след", "эхо"
  ];

  for (let i = 1; i <= 60; i++) {
    const diffRoll = Math.random();
    let diff;
    if (diffRoll < DIFF_WEIGHTS.easy) diff = "easy";
    else if (diffRoll < DIFF_WEIGHTS.easy + DIFF_WEIGHTS.medium) diff = "medium";
    else diff = "hard";

    const type = LEVEL_TYPES[i % LEVEL_TYPES.length];
    const adj = adjectives[(i * 7) % adjectives.length];
    const noun = nouns[(i * 13) % nouns.length];

    levels.push({
      id: `level-${i}`,
      level: i,
      title: `${adj} ${noun}`,
      icon: type.icon,
      tag: type.tag,
      typeName: type.name,
      diff: diff,
      xp: diff === "easy" ? 100 : diff === "medium" ? 200 : 350,
      flag: `flag{lvl${i}_${adj.toLowerCase()}_${noun}}`,
      hint: `Подсказка: ищи уязвимость в ${type.name.toLowerCase()}. Проверь ввод, заголовки и скрытые параметры.`
    });
  }
  return levels;
}

const LEVELS = generateLevels();

/* ------------------------------------------------------------
   Состояние и прогресс
   ------------------------------------------------------------ */

function newState() {
  return {
    version: 3,
    lessons: {},
    levels: {},
    flags: [],
    xp: 0,
    labs: []
  };
}

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        if (!parsed.version) return newState();
        if (!parsed.labs) parsed.labs = [];
        return parsed;
      }
    }
  } catch (e) { /* ignore */ }
  return newState();
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function generateUUID() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    const v = c === "x" ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

function launchLab(kind, refId) {
  const labId = generateUUID();
  const labUrl = `${window.location.origin}/lab.html?id=${labId}&lesson=${encodeURIComponent(refId)}`;
  const entry = {
    id: labId,
    kind,
    refId,
    url: labUrl,
    createdAt: Date.now()
  };
  state.labs.push(entry);
  saveState();
  renderAll();
  window.open(labUrl, "_blank");
}

function exportProgress() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `ctf-academy-progress-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function importProgress(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (!data || typeof data !== "object") throw new Error("Неверный формат");
        state = { ...newState(), ...data, version: 3, labs: data.labs || [] };
        saveState();
        renderAll();
        resolve();
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error("Ошибка чтения файла"));
    reader.readAsText(file);
  });
}

function resetProgress() {
  if (confirm("Сбросить весь прогресс? Это нельзя отменить.")) {
    state = newState();
    saveState();
    renderAll();
  }
}

function totalXP() {
  let xp = state.xp || 0;
  Object.values(state.lessons).forEach(l => {
    if (l.done) {
      const key = Object.keys(state.lessons).find(k => state.lessons[k] === l);
      const lesson = LESSONS.find(le => le.id === key);
      if (lesson) xp += lesson.xp;
    }
  });
  Object.values(state.levels).forEach(l => {
    if (l.done) {
      const key = Object.keys(state.levels).find(k => state.levels[k] === l);
      const lev = LEVELS.find(lv => lv.id === key);
      if (lev) xp += lev.xp;
    }
  });
  return xp;
}

function levelFromXP(xp) {
  return Math.floor(xp / 500) + 1;
}

function doneLessons() {
  return Object.values(state.lessons).filter(l => l.done).length;
}

function doneLevels() {
  return Object.values(state.levels).filter(l => l.done).length;
}

function uniqueFlags() {
  return new Set(state.flags).size;
}

/* ------------------------------------------------------------
   Рендер
   ------------------------------------------------------------ */

function renderHeader() {
  const xp = totalXP();
  const lvl = levelFromXP(xp);
  document.getElementById("navScore").textContent = xp;
  document.getElementById("navFlags").textContent = uniqueFlags();
  document.getElementById("statLessons").textContent = `${doneLessons()}`;
  document.getElementById("statFlags").textContent = uniqueFlags();
  document.getElementById("pXP").textContent = xp;
  document.getElementById("pLevel").textContent = `Ур. ${lvl}`;
  document.getElementById("pLessons").textContent = doneLessons();
  document.getElementById("pLevels").textContent = doneLevels();
  document.getElementById("pFlags").textContent = uniqueFlags();
}

function renderGettingStarted() {
  const grid = document.getElementById("gettingStartedGrid");
  const gs = LESSONS.filter(l => l.diff === "easy").slice(0, 4);
  grid.innerHTML = gs.map(lesson => `
    <article class="card">
      <div class="card-icon">${lesson.icon}</div>
      <h3>${lesson.title}</h3>
      <p>${lesson.theory.replace(/<[^>]*>/g, " ").slice(0, 140)}...</p>
      <div class="card-meta">
        <span class="card-tag tag-${lesson.tag}">${DIFF_LABELS[lesson.diff]}</span>
        <div class="card-actions">
          <button class="btn secondary" onclick="openLesson('${lesson.id}')">Открыть</button>
          <button class="btn primary" onclick="launchLab('lesson', '${lesson.id}')">Лаба</button>
        </div>
      </div>
    </article>
  `).join("");
}

function renderLessons() {
  const grid = document.getElementById("lessonGrid");
  const activeFilter = document.querySelector(".filter-chip.active")?.dataset.filter || "all";
  
  let list = LESSONS;
  if (activeFilter !== "all") {
    list = list.filter(l => l.tag === activeFilter);
  }

  grid.innerHTML = list.map(lesson => {
    const done = !!state.lessons[lesson.id]?.done;
    const cls = done ? "card done" : "card";
    return `
      <article class="${cls}">
        <div class="card-icon">${lesson.icon}</div>
        <h3>${lesson.title}</h3>
        <p>${lesson.theory.replace(/<[^>]*>/g, " ").slice(0, 160)}...</p>
        <div class="card-meta">
          <span class="card-tag tag-${lesson.tag}">${DIFF_LABELS[lesson.diff]}</span>
          <div class="card-actions">
            <button class="btn secondary" onclick="openLesson('${lesson.id}')">${done ? "Теория" : "Открыть"}</button>
            <button class="btn primary" onclick="launchLab('lesson', '${lesson.id}')">Запустить лабу</button>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

function renderLevels() {
  const grid = document.getElementById("levelGrid");
  const diff = document.getElementById("diffFilter").value;
  const mode = document.getElementById("modeFilter").value;

  let list = [...LEVELS];
  if (diff !== "all") list = list.filter(l => l.diff === diff);
  if (mode === "random") {
    list = list.sort(() => Math.random() - 0.5);
  } else {
    list = list.sort((a, b) => a.level - b.level);
  }

  grid.innerHTML = list.map(level => {
    const done = !!state.levels[level.id]?.done;
    const cls = done ? "level-card done" : "level-card";
    return `
      <article class="${cls}" onclick="openLevel('${level.id}')">
        <div class="level-head">
          <span class="level-num">#${level.level}</span>
          <span class="level-diff ${DIFF_CLASSES[level.diff]}">${DIFF_LABELS[level.diff]}</span>
        </div>
        <div class="level-icon">${level.icon}</div>
        <h4>${level.title}</h4>
        <p>${level.typeName}</p>
      </article>
      <div style="margin-top: 1rem; display: flex; gap: 0.5rem; justify-content: center;">
        <button class="btn primary" style="flex: 1;" onclick="event.stopPropagation(); launchLab('level', '${level.id}')">Запустить лабу</button>
      </div>
    `;
  }).join("");
}

function renderLabs() {
  const list = document.getElementById("labsList");
  const empty = document.getElementById("labsEmpty");

  if (state.labs.length === 0) {
    list.innerHTML = "";
    empty.hidden = false;
    return;
  }

  empty.hidden = true;
  const sorted = [...state.labs].sort((a, b) => b.createdAt - a.createdAt);

  list.innerHTML = sorted.map(lab => {
    const kindLabel = lab.kind === "lesson" ? "Урок" : "Уровень";
    return `
      <a class="lab-item" href="${lab.url}" target="_blank" rel="noopener">
        <span class="lab-id">${lab.id.slice(0, 8)}</span>
        <span class="lab-url">${lab.url}</span>
        <button class="lab-open" onclick="event.stopPropagation(); window.open('${lab.url}', '_blank')">Открыть</button>
      </a>
    `;
  }).join("");
}

function renderProgressList() {
  const list = document.getElementById("progressList");
  const items = [];

  LESSONS.forEach(l => {
    const d = state.lessons[l.id];
    if (d) items.push({ name: l.title, type: "Урок", done: d.done, xp: l.xp });
  });
  LEVELS.forEach(l => {
    const d = state.levels[l.id];
    if (d) items.push({ name: `Уровень ${l.level}: ${l.title}`, type: "Уровень", done: d.done, xp: l.xp });
  });

  items.sort((a, b) => b.done - a.done || a.name.localeCompare(b.name));

  if (items.length === 0) {
    list.innerHTML = `<p style="color:var(--muted); font-size:13px; padding:10px 0;">Ещё нет пройденных материалов.</p>`;
    return;
  }

  list.innerHTML = items.map(item => `
    <div class="progress-row">
      <span class="name">${item.type === "Урок" ? "📖" : "🎯"} ${item.name}</span>
      <span class="badge">${item.done ? "Готово" : "В процессе"}</span>
      <span style="font-family:var(--mono); font-size:12px; color:var(--muted);">+${item.xp} XP</span>
    </div>
  `).join("");
}

function renderAll() {
  renderHeader();
  renderGettingStarted();
  renderLessons();
  renderLevels();
  renderLabs();
  renderProgressList();
}

/* ------------------------------------------------------------
   Уроки: модал и флаг
   ------------------------------------------------------------ */

window.openLesson = function(id) {
  const lesson = LESSONS.find(l => l.id === id);
  if (!lesson) return;

  const done = !!state.lessons[id]?.done;

  document.getElementById("lKicker").textContent = `Урок · ${DIFF_LABELS[lesson.diff]}`;
  document.getElementById("lTitle").textContent = lesson.title;

  const body = document.getElementById("lBody");
  body.innerHTML = `
    <div style="margin-bottom: 1.5rem">${lesson.theory}</div>
    ${!done ? `
      <div class="flag-input">
        <input type="text" id="lf-flag" placeholder="Введи флаг (формат: flag{...})" autocomplete="off" spellcheck="false">
        <button class="btn primary" id="lf-check">Проверить флаг</button>
      </div>
      <div class="msg" id="lf-msg"></div>
    ` : `
      <div class="msg ok">Урок пройден. +${lesson.xp} XP</div>
    `}
  `;

  const foot = document.getElementById("lFoot");
  foot.innerHTML = done
    ? `<button class="btn ghost" onclick="closeModal('lessonModal')">Закрыть</button>`
    : `<button class="btn ghost" onclick="closeModal('lessonModal')">Отмена</button>`;

  document.getElementById("lessonModal").hidden = false;
  document.body.style.overflow = "hidden";

  if (!done) {
    const input = document.getElementById("lf-flag");
    const btn = document.getElementById("lf-check");
    const msg = document.getElementById("lf-msg");

    const check = () => {
      const val = input.value.trim();
      if (!val) { msg.textContent = "Введи флаг, например flag{...}"; msg.className = "msg err"; return; }
      if (val === lesson.flag) {
        if (!state.lessons[id]) state.lessons[id] = {};
        state.lessons[id].done = true;
        state.lessons[id].flag = val;
        if (!state.flags.includes(val)) state.flags.push(val);
        saveState();
        msg.textContent = `✅ Верно! +${lesson.xp} XP.`;
        msg.className = "msg ok";
        input.value = "";
        renderAll();
        setTimeout(() => { closeModal("lessonModal"); renderAll(); }, 900);
      } else {
        msg.textContent = "❌ Неверный флаг. Попробуй ещё.";
        msg.className = "msg err";
      }
    };
    btn.onclick = check;
    input.onkeydown = e => { if (e.key === "Enter") check(); };
  }
};

/* ------------------------------------------------------------
   Уровни: модал и флаг
   ------------------------------------------------------------ */

window.openLevel = function(id) {
  const level = LEVELS.find(l => l.id === id);
  if (!level) return;

  const done = !!state.levels[id]?.done;

  document.getElementById("lvKicker").textContent = `Уровень ${level.level} · ${DIFF_LABELS[level.diff]}`;
  document.getElementById("lvTitle").textContent = `${level.icon} ${level.title}`;

  const body = document.getElementById("lvBody");
  body.innerHTML = `
    <p style="color: var(--muted); font-size: 0.95rem; margin-bottom: 1rem;">${level.hint}</p>
    ${!done ? `
      <div class="flag-input">
        <input type="text" id="lv-flag" placeholder="Введи флаг (формат: flag{...})" autocomplete="off" spellcheck="false">
        <button class="btn primary" id="lv-check">Проверить флаг</button>
      </div>
      <div class="msg" id="lv-msg"></div>
    ` : `
      <div class="msg ok">Уровень пройден. +${level.xp} XP</div>
    `}
  `;

  const foot = document.getElementById("lvFoot");
  foot.innerHTML = done
    ? `<button class="btn ghost" onclick="closeModal('levelModal')">Закрыть</button>`
    : `<button class="btn ghost" onclick="closeModal('levelModal')">Отмена</button>`;

  document.getElementById("levelModal").hidden = false;
  document.body.style.overflow = "hidden";

  if (!done) {
    const input = document.getElementById("lv-flag");
    const btn = document.getElementById("lv-check");
    const msg = document.getElementById("lv-msg");

    const check = () => {
      const val = input.value.trim();
      if (!val) { msg.textContent = "Введи флаг, например flag{...}"; msg.className = "msg err"; return; }
      if (val === level.flag) {
        if (!state.levels[id]) state.levels[id] = {};
        state.levels[id].done = true;
        state.levels[id].flag = val;
        if (!state.flags.includes(val)) state.flags.push(val);
        saveState();
        msg.textContent = `✅ Верно! +${level.xp} XP.`;
        msg.className = "msg ok";
        input.value = "";
        renderAll();
        setTimeout(() => { closeModal("levelModal"); renderAll(); }, 900);
      } else {
        msg.textContent = "❌ Неверный флаг. Попробуй ещё.";
        msg.className = "msg err";
      }
    };
    btn.onclick = check;
    input.onkeydown = e => { if (e.key === "Enter") check(); }
  }
};

/* ------------------------------------------------------------
   Модали и глобальные события
   ------------------------------------------------------------ */

function closeModal(modalId) {
  document.getElementById(modalId).hidden = true;
  document.body.style.overflow = "";
}

// Защита от открытия через file:// без сервера
(function fileGuard() {
  if (window.location.protocol === "file:") {
    const warning = document.createElement("div");
    warning.style.cssText = `
      position: fixed; inset: 0; z-index: 9999; background: var(--red);
      color: #fff; display: flex; flex-direction: column; align-items: center;
      justify-content: center; gap: 1rem; padding: 2rem; text-align: center;
      font-family: var(--sans);
    `;
    warning.innerHTML = `
      <div style="font-size: 2rem;">⚠️</div>
      <h2 style="margin: 0">Сайт нужно открывать через HTTP-сервер</h2>
      <p style="margin: 0; opacity: 0.9">Не открывай index.html двойным кликом через Проводник.</p>
      <p style="margin: 0.5rem 0 0; font-size: 0.9rem; opacity: 0.8">Запусти: <code style="background: rgba(0,0,0,0.3); padding: 0.2rem 0.4rem;">python -m http.server 8777</code> и открой <code>http://127.0.0.1:8777/</code></p>
    `;
    document.body.appendChild(warning);
    return;
  }
})();

document.addEventListener("DOMContentLoaded", () => {
  // Мобильное меню
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.querySelector(".nav-links");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      navLinks.style.display = navLinks.style.display === "flex" ? "none" : "flex";
      navLinks.style.flexDirection = "column";
      navLinks.style.position = "absolute";
      navLinks.style.top = "100%";
      navLinks.style.left = "0";
      navLinks.style.right = "0";
      navLinks.style.background = "rgba(5, 7, 10, 0.95)";
      navLinks.style.padding = "1rem";
      navLinks.style.borderTop = "1px solid var(--border)";
    });
  }

  // Закрытие модал по клику на фон
  document.querySelectorAll(".modal-backdrop").forEach(back => {
    back.addEventListener("click", e => {
      if (e.target.id === back.id) {
        closeModal(back.id);
      }
    });
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      closeModal("lessonModal");
      closeModal("levelModal");
    }
  });

  // Фильтры уроков
  document.querySelectorAll(".filter-chip").forEach(chip => {
    chip.addEventListener("click", () => {
      document.querySelectorAll(".filter-chip").forEach(c => c.classList.remove("active"));
      chip.classList.add("active");
      renderLessons();
    });
  });

  // Фильтры уровней
  document.getElementById("diffFilter").addEventListener("change", renderLevels);
  document.getElementById("modeFilter").addEventListener("change", renderLevels);

  // Прогресс
  document.getElementById("btnExport").addEventListener("click", exportProgress);
  document.getElementById("btnImport").addEventListener("click", () => {
    document.getElementById("importFile").click();
  });
  document.getElementById("importFile").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      await importProgress(file);
      e.target.value = "";
    } catch (err) {
      alert(err.message);
    }
  });
  document.getElementById("btnReset").addEventListener("click", resetProgress);

  renderAll();
});
