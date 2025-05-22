document.addEventListener('DOMContentLoaded', function() {
    // Елементи меню
    const mainTitle = document.querySelector('h1'); // Головний заголовок сторінки
    const startScreen = document.getElementById('startScreen');
    const instructionsContainer = document.getElementById('instructionsContainer');
    const gameScreen = document.getElementById('gameScreen');
    const startGameBtn = document.getElementById('startGameBtn');
    const showInstructionsBtn = document.getElementById('showInstructionsBtn');
    const backToMenuBtn = document.getElementById('backToMenuBtn');
    const backToStartBtn = document.getElementById('backToStartBtn');
    const newGameBtnGameScreen = document.getElementById('newGameBtnGameScreen'); // Нова кнопка
    // const tunnelsBtn = document.getElementById('tunnelsBtn'); // Кнопку видалено з HTML
    
    // Елементи гри
    const gameOutput = document.getElementById('gameOutput');
    const playerInput = document.getElementById('playerInput');
    const submitBtn = document.getElementById('submitBtn');
    const svgMapElement = document.getElementById('wumpusMap');
    const arrowCounterTextElement = document.getElementById('arrowCounterText');
    
    // Глобальні змінні гри
    let caves = [];
    let connections = [];
    let playerPosition;
    let wumpusPosition;
    let pits = [];
    let bats = [];
    let arrowsLeft;
    let gameOver = false;
    let currentMode = null; // 'move', 'shoot', or null
    let exploredCaves = new Set();
    
    let gameBlocks = []; // Блоки логу гри
    let currentBlock = []; // Поточний блок дій
    let arcadeBtnsContainer = null; // Контейнер для аркадних кнопок
    let arcadeDirsContainer = null; // Контейнер для кнопок напрямків
    
    const wumpusChaseMessages = [
      "ВАМПУС! Ви спалохали Вампуса і він кинувся на вас з темряви печери. Ваші останки стануть ще однією легендою цих похмурих глибин. Гра закінчена.",
      "Раптом з одного з тунелів доноситься розлючене ричання... Це ВАМПУС! Він увірвався у вашу печеру і не залишив вам жодного шансу. Ваша пригода закінчилася.",
      "Ваш постріл розбудив звіра! ВАМПУС мчить до вас у шаленому гніві і розриває на частини перш ніж ви встигаєте зреагувати. Кінець історії.",
      "Грізне ричання відлунює печерами... ВАМПУС прокинувся! Він знаходить вас за лічені секунди і жорстоко карає за спробу нападу. Гра закінчена.",
      "Ви чуєте стукіт важезних кроків... ВАМПУС йде! Розлючений вашим пострілом, він врешті знайшов вас. Ваша доля вирішена миттєво. Гра закінчена."
    ];

    const wumpusDeathMessages = [
        "З темряви печери на вас вистрибує величезний, смердючий ВАМПУС! Його гострі ікла впиваються у вашу плоть... Яка прикрість, ваша пригода закінчилася трагічно. RIP.",
        "Жахливий рев оглушує вас, і перш ніж ви встигаєте зреагувати, ВАМПУС розриває вас на шматки. Кінець шляху, шукачу пригод.",
        "Ви бачите лише блиск червоних очей у темряві... а потім гострий біль. ВАМПУС знайшов свою вечерю. Гра закінчена.",
        "Сморід стає нестерпним, і раптом з'являється ВАМПУС! Ваша мандрівка цими печерами завершена.",
        "ВАМПУС! Його пазурі не залишають вам шансу. Ваші останки стануть ще однією легендою цих похмурих глибин. Гра закінчена."
      ];
  
    const pitFallMessages = [
      "Під ногами раптом зникає опора... ААААА! Ви летите у бездонну прірву! Тепер ваші кістки будуть лежати тут наступні століття разом з іншими невдахами-пригодниками...",
      "Несподіваний протяг, і земля йде з-під ніг! Ви падаєте в темну, холодну прірву. Ваша історія тут закінчується.",
      "Один необережний крок, і ви відчуваєте лише порожнечу під собою. Прірва поглинає вас. Гра закінчена.",
      "Здавалося, це безпечний шлях, але підлога провалюється! Ви летите вниз, у невідомість прірви. Спочивайте з миром.",
      "Крик відлунює від стін, коли ви падаєте в глибочезну розколину. Прірва забрала ще одну жертву. Гра закінчена."
    ];
  
    function getRandomMessage(messagesArray) {
      if (!messagesArray || messagesArray.length === 0) {
          return "Щось пішло не так..."; // Запасний варіант
      }
      return messagesArray[Math.floor(Math.random() * messagesArray.length)];
    }
  
    // Координати печер для карти (приклад, потребує налаштування для гарного вигляду)
    // Розташовуємо їх у кілька "шарів" для візуалізації додекаедра
    // Ці координати відносні до viewBox SVG
    const caveRadius = 12; // Радіус кола печери
    const playerRadius = 5; // Радіус маркера гравця
  
    const caveCoordinates = [
      // Внутрішнє кільце (5 печер)
      { id: 1,  x: 150, y: 100 }, { id: 2,  x: 200, y: 70  }, { id: 3,  x: 220, y: 120 }, { id: 4,  x: 180, y: 150 }, { id: 5,  x: 120, y: 130 },
      // Середнє кільце (10 печер)
      { id: 6,  x: 150, y: 40  }, { id: 7,  x: 240, y: 50  }, { id: 8,  x: 270, y: 100 }, { id: 9,  x: 250, y: 160 }, { id: 10, x: 200, y: 200 },
      { id: 11, x: 100, y: 180 }, { id: 12, x: 70,  y: 120 }, { id: 13, x: 90,  y: 60  }, { id: 14, x: 100, y: 20  }, { id: 15, x: 250, y: 20  },
      // Зовнішнє кільце (5 печер) - може перекриватися, потребує коригування
      { id: 16, x: 150, y: 10  }, { id: 17, x: 290, y: 70  }, { id: 18, x: 280, y: 180 }, { id: 19, x: 100, y: 220 }, { id: 20, x: 50,  y: 80  }
    ];
    // Важливо: `connections` використовує індексацію з 0 (печера 1 -> connections[0])
    // `caveCoordinates` тут має id для зручності, але при використанні будемо шукати по id.
  
    function getCaveCoords(caveNumber) {
      return caveCoordinates.find(c => c.id === caveNumber);
    }
  
    // Налаштування SVG viewBox для адаптивності
    function setupMapViewBox() {
      if (svgMapElement) {
          // Визначаємо межі на основі координат або задаємо фіксовані
          // Для прикладу, візьмемо трохи ширше за максимальні координати
          const minX = 0, minY = 0, width = 320, height = 240; // Ці значення треба підібрати
          svgMapElement.setAttribute('viewBox', `${minX} ${minY} ${width} ${height}`);
          svgMapElement.setAttribute('preserveAspectRatio', 'xMidYMid meet');
      }
    }
  
    // Обробники подій для навігації між екранами
    startGameBtn.addEventListener('click', function() {
        startScreen.style.display = 'none';
        instructionsContainer.style.display = 'none';
        gameScreen.style.display = 'flex'; // Змінено на flex для мапи
        if (mainTitle) {
            mainTitle.classList.add('hidden-during-game');
        }
        setupMapViewBox(); // Налаштовуємо viewBox при старті гри
        initGame();
    });
    
    showInstructionsBtn.addEventListener('click', function() {
        startScreen.style.display = 'none';
        instructionsContainer.style.display = 'block';
        gameScreen.style.display = 'none';
        if (mainTitle) {
          mainTitle.classList.remove('hidden-during-game'); // Показуємо заголовок
        }
    });
    
    backToMenuBtn.addEventListener('click', function() {
        startScreen.style.display = 'block';
        instructionsContainer.style.display = 'none';
        gameScreen.style.display = 'none';
        if (mainTitle) {
          mainTitle.classList.remove('hidden-during-game');
        }
    });
    
    backToStartBtn.addEventListener('click', function() {
        startScreen.style.display = 'block';
        instructionsContainer.style.display = 'none';
        gameScreen.style.display = 'none';
        if (mainTitle) {
          mainTitle.classList.remove('hidden-during-game');
        }
        // Тут не потрібно скидати гру, оскільки ми просто повертаємось в меню
    });

    // Обробник для кнопки "Нова гра" на ігровому екрані
    newGameBtnGameScreen.addEventListener('click', function() {
        // Просто запускаємо ініціалізацію нової гри
        // Екран гри вже активний, заголовок вже прихований
        // Потрібно переконатися, що initGame коректно скидає всі стани
        initGame();
    });
    
    // Обробник для кнопки "Тунелі" видалено, оскільки кнопка видалена.
    // Функціонал доступний через команду 'Д' в полі вводу.
    
    // Функція для оновлення лічильника стріл
    function updateArrowCounterDisplay() {
        if (arrowCounterTextElement) {
            // Іконку 🏹 ми задали прямо в HTML, тому тут тільки текст
            arrowCounterTextElement.textContent = `Стріли: ${arrowsLeft}/5`;
        }
    }
    
    // Ініціалізація гри
    function initGame() {
        // Ініціалізація стріл на початку, щоб лічильник оновився
        arrowsLeft = 5;
        updateArrowCounterDisplay();
  
        const numberOfCavesToGenerate = 20;
        // Створюємо масив номерів печер. Це може бути корисним, якщо якась логіка
        // (наприклад, випадковий вибір) залежить від цього масиву.
        caves = Array.from({ length: numberOfCavesToGenerate }, (_, i) => i + 1);
        
        // Генеруємо структуру з'єднань печер
        connections = generateCaveSystem(numberOfCavesToGenerate, 3); // 20 печер, прагнути до 3 з'єднань
        
        // Розміщення гравця
        playerPosition = getRandomNumber(1, 20);
        
        // Розміщення Вампуса (не в тій самій печері, що гравець)
        do {
            wumpusPosition = getRandomNumber(1, 20);
        } while (wumpusPosition === playerPosition);
        
        // Розміщення прірв (2 прірви, не там де гравець чи Вампус)
        pits = [];
        while (pits.length < 2) {
            const pit = getRandomNumber(1, 20);
            if (pit !== playerPosition && pit !== wumpusPosition && !pits.includes(pit)) {
                pits.push(pit);
            }
        }
        
        // Розміщення кажанів (2 кажани, не там де гравець, Вампус чи прірви)
        bats = [];
        while (bats.length < 2) {
            const bat = getRandomNumber(1, 20);
            if (bat !== playerPosition && bat !== wumpusPosition && 
                !pits.includes(bat) && !bats.includes(bat)) {
                bats.push(bat);
            }
        }
        
        // Скидання стану гри
        gameOver = false;
        exploredCaves.clear();
        currentMode = null;
        gameBlocks = [];
        
        // Створюємо початковий блок
        currentBlock = [
            "Вітаємо у грі \"Полювання на Вампуса\"!",
            "Ви знаходитесь у додекаедричній системі печер, де ховається страшний Вампус.",
            "Ваша мета - знайти та вбити Вампуса, уникаючи небезпек."
        ];
        
        // Видаляємо попередні аркадні кнопки, якщо вони є
        clearDynamicButtons(); // Перейменовано для ясності
        exploredCaves.add(playerPosition); // Початкова печера розвідана
        
        // Додаємо інформацію про поточний стан
        addStatusToCurrentBlock();
        
        // Додаємо блок до логу
        gameBlocks.push(currentBlock.join("\n"));
        // Оновлення інтерфейсу
        updateGameDisplay();
        drawMap(); // Малюємо карту
    }
    
    // Очищення аркадних кнопок
    function clearDynamicButtons() { // Перейменовано для відповідності викликам та покращено
        if (arcadeBtnsContainer && arcadeBtnsContainer.parentNode) {
            arcadeBtnsContainer.remove();
        }
        arcadeBtnsContainer = null; // Завжди скидаємо змінну
        
        if (arcadeDirsContainer && arcadeDirsContainer.parentNode) {
            arcadeDirsContainer.remove();
        }
        arcadeDirsContainer = null; // Завжди скидаємо змінну
    }
    
    // Додавання аркадних кнопок дій
    function addActionButtons() {
        // Створюємо контейнер для кнопок дій, якщо його ще немає
        if (!arcadeBtnsContainer) {
            arcadeBtnsContainer = document.createElement('div');
            arcadeBtnsContainer.className = 'arcade-btns-container';
            gameOutput.appendChild(arcadeBtnsContainer);
        } else {
            arcadeBtnsContainer.innerHTML = '';
        }
        
        // Додаємо кнопки дій
        const moveBtn = document.createElement('a');
        moveBtn.className = 'arcade-btn arcade-btn-move';
        moveBtn.textContent = 'Рухатись (Р)';
        moveBtn.href = '#';
        moveBtn.addEventListener('click', function(e) {
            e.preventDefault();
            
            if (gameOver) {
                addActionToCurrentBlock("Гра закінчена. Почніть нову гру.");
                updateGameDisplay();
                return;
            }
            
            addActionToCurrentBlock("> Р");
            addActionToCurrentBlock("Ви вибрали рух.");
            currentMode = 'move';
            updateActionPrompt();
            // addDirectionButtons(); // Видалено, updateGameDisplay це зробить
            updateGameDisplay();
        });
        
        const shootBtn = document.createElement('a');
        shootBtn.className = 'arcade-btn arcade-btn-shoot';
        shootBtn.textContent = 'Стріляти (С)';
        shootBtn.href = '#';
        shootBtn.addEventListener('click', function(e) {
            e.preventDefault();
            
            if (gameOver) {
                addActionToCurrentBlock("Гра закінчена. Почніть нову гру.");
                updateGameDisplay();
                return;
            }
            
            if (arrowsLeft <= 0) {
                addActionToCurrentBlock("У вас закінчились стріли!");
                updateGameDisplay();
                return;
            }
            
            addActionToCurrentBlock("> С");
            addActionToCurrentBlock("Ви вибрали стрільбу.");
            currentMode = 'shoot';
            updateActionPrompt();
            // addDirectionButtons(); // Видалено, updateGameDisplay це зробить
            updateGameDisplay();
        });
        
        // Додаємо кнопки до контейнера
        arcadeBtnsContainer.appendChild(moveBtn);
        arcadeBtnsContainer.appendChild(shootBtn);
    }
    
    // Додавання кнопок вибору напрямку
    function addDirectionButtons() {
        // Видаляємо попередні кнопки напрямків, якщо вони є
        if (arcadeDirsContainer && arcadeDirsContainer.parentNode) {
            arcadeDirsContainer.remove();
        }
        arcadeDirsContainer = null; // Скидаємо змінну
        
        // Створюємо контейнер для кнопок напрямків
        arcadeDirsContainer = document.createElement('div');
        arcadeDirsContainer.className = 'arcade-dirs-container';
        
        // Отримуємо доступні напрямки
        const availableDirections = connections[playerPosition - 1];
        
        // Додаємо кнопки для кожного доступного напрямку
        for (const dir of availableDirections) {
            const dirBtn = document.createElement('a');
            dirBtn.className = 'arcade-btn arcade-btn-dir';
            dirBtn.textContent = dir;
            dirBtn.href = '#';
            dirBtn.addEventListener('click', function(e) {
                e.preventDefault();
                
                if (currentMode === 'move') {
                    addActionToCurrentBlock(`> ${dir}`);
                    movePlayer(dir);
                } else if (currentMode === 'shoot') {
                    addActionToCurrentBlock(`> ${dir}`);
                    shootArrow(dir);
                }
            });
            
            arcadeDirsContainer.appendChild(dirBtn);
        }
        
        // Додаємо кнопки напрямків до виводу гри
        gameOutput.appendChild(arcadeDirsContainer);
    }
    
    // Додавання інформації про стан до поточного блоку
    function addStatusToCurrentBlock(hazardOutcome = null) {

        if (gameOver && wumpusPosition === playerPosition && hazardOutcome === null) {
            currentBlock.push(getRandomMessage(wumpusChaseMessages));
            currentBlock.push("Гра закінчена. Натисніть 'Головне меню' і почніть нову гру.");
            return;
        } else if (hazardOutcome === 'wumpus_death') {
            currentBlock.push(getRandomMessage(wumpusDeathMessages));
            currentBlock.push("Гра закінчена. Натисніть 'Головне меню' і почніть нову гру.");
          return; 
        } else if (hazardOutcome === 'wumpus_chase') {
            currentBlock.push(getRandomMessage(wumpusChaseMessages));
            currentBlock.push("Гра закінчена. Натисніть 'Головне меню' і почніть нову гру.");
          return; 
        } else if (hazardOutcome === 'pit_death') {
            currentBlock.push(getRandomMessage(pitFallMessages));
            currentBlock.push("Гра закінчена. Натисніть 'Головне меню' і почніть нову гру.");
            return; 
        }
        // Якщо не було миттєвої смерті від hazardOutcome або погоні Вампуса, показуємо локацію
      currentBlock.push(`Ви в печері ${playerPosition}.`);

  
        // Якщо гравець не помер, показуємо відчуття
        const nearbyWumpus = isSomethingNearby(playerPosition, wumpusPosition);
        const nearbyPits = isSomethingNearby(playerPosition, ...pits);
        const nearbyBats = isSomethingNearby(playerPosition, ...bats);
        
        if (nearbyWumpus) {
            currentBlock.push("Ви відчуваєте огидний сморід Вампуса!");
        }
        
        if (nearbyPits) {
            currentBlock.push("Ви відчуваєте холодний протяг із прірви неподалік!");
        }
        
        if (nearbyBats) {
            currentBlock.push("Ви чуєте писк кажанів-велетнів!");
        }
        
        // Перевіряємо, чи гра закінчена з інших причин
        if (gameOver) { // gameOver може бути true від попереднього ходу або пострілу
            // Переконуємося, що повідомлення "Гра закінчена" не дублюється,
            // якщо воно вже було додано разом з повідомленням про смерть/перемогу.
            if (currentBlock.length === 0 || (!currentBlock[currentBlock.length - 1].includes("Гра закінчена.") && !currentBlock[currentBlock.length - 1].includes("ви перемогли!"))) {
              currentBlock.push("Гра закінчена. Натисніть 'Головне меню' і почніть нову гру.");
            }
       } else {
            // Інформація про тунелі
            currentBlock.push(`Тунелі ведуть до печер: ${connections[playerPosition - 1].join(", ")}.`);
            // Інформація про стріли
            currentBlock.push(`У вас залишилось ${arrowsLeft} стріл.`);
            // Вибір дії (завжди показуємо вибір дії після переносу кажанами)
            currentBlock.push("Виберіть дію:");
        }
    }
    
    // Додавання дії до поточного блоку
    function addActionToCurrentBlock(action) {
        currentBlock.push(action);
        
        // Оновлюємо блок у списку блоків
        if (gameBlocks.length > 0) { // Перевірка, чи є блоки для оновлення
          gameBlocks[gameBlocks.length - 1] = currentBlock.join("\n");
        } else { // Якщо це перший блок (наприклад, в initGame до першого push)
          // Це не повинно траплятися при звичайному потоці після initGame,
          // але для безпеки можна додати блок до gameBlocks тут, якщо currentBlock - це новий блок.
          // Однак, addActionToCurrentBlock зазвичай викликається для *доповнення* поточного логічного блоку.
        }
    }
    
    // Створення нового блоку
    function createNewBlock(hazardOutcome = null) {
        // Зберігаємо поточний блок, якщо він не порожній і gameBlocks вже ініціалізований
        if (currentBlock.length > 0 && gameBlocks.length > 0) {
          gameBlocks[gameBlocks.length - 1] = currentBlock.join("\n");
        } else if (currentBlock.length > 0 && gameBlocks.length === 0 && currentBlock.join("\n").trim() !== "") {
          // Для самого першого блоку в initGame, якщо він ще не був доданий
          gameBlocks.push(currentBlock.join("\n"));
        }
        
        // Створюємо новий порожній поточний блок
        currentBlock = [];
        
        // Додаємо інформацію про стан, враховуючи результат небезпеки
        addStatusToCurrentBlock(hazardOutcome);
        
        // Додаємо новий поточний блок до масиву блоків гри
        // (якщо він не порожній, хоча addStatusToCurrentBlock зазвичай щось додає)
        if (currentBlock.join("\n").trim() !== "") {
          gameBlocks.push(currentBlock.join("\n"));
        }
    }
    
    // Функція для отримання випадкового числа
    function getRandomNumber(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }
    
    // Оновлення відображення гри
    function updateGameDisplay() {
        clearDynamicButtons(); // Очищаємо всі динамічні кнопки перед перемальовуванням
        
        // Об'єднуємо всі блоки з розділенням порожніми рядками
        const output = gameBlocks.join("\n\n");
        
        // Оновлення тексту в інтерфейсі
        gameOutput.textContent = output;
        
        // Додаємо кнопки дій (Рух/Стрільба), якщо гра не закінчена і режим не вибраний
        if (!gameOver && currentMode === null) {
            addActionButtons();
        } else if (!gameOver && (currentMode === 'move' || currentMode === 'shoot')) {
            // Додаємо кнопки напрямків, якщо гра не закінчена і режим вибраний
            addDirectionButtons();
        }
        
        // Прокрутка до кінця ПІСЛЯ додавання всього вмісту (тексту та кнопок)
        gameOutput.scrollTop = gameOutput.scrollHeight;
    }
    
    // Перевірка, чи щось знаходиться поруч
    function isSomethingNearby(position, ...targets) {
        const neighbors = connections[position - 1];
        return targets.some(target => neighbors.includes(target));
    }
    
    // Оновлення підказки про дію в поточному блоці
    function updateActionPrompt() {
        // Видаляємо останній рядок (попередня підказка)
        currentBlock.pop();
        
        // Додаємо нову підказку
        if (gameOver) {
            currentBlock.push("Гра закінчена. Натисніть 'Головне меню' і почніть нову гру.");
        } else if (currentMode === null) {
            currentBlock.push("Виберіть дію:");
        } else if (currentMode === 'move') {
            currentBlock.push("Виберіть печеру, куди бажаєте рухатись:");
        } else if (currentMode === 'shoot') {
            currentBlock.push("Виберіть печеру, куди бажаєте стріляти:");
        }
        
        // Оновлюємо блок у списку блоків
        gameBlocks[gameBlocks.length - 1] = currentBlock.join("\n");
    }
    
    // Рух гравця до вказаної печери
    function movePlayer(cave) {
        const caveNumber = parseInt(cave);
        
        if (isNaN(caveNumber) || caveNumber < 1 || caveNumber > 20) {
            addActionToCurrentBlock("Помилка: Введіть правильний номер печери (1-20).");
            updateGameDisplay();
            return;
        }
        
        if (!connections[playerPosition - 1].includes(caveNumber)) {
            addActionToCurrentBlock(`Неможливо рухатись до печери ${caveNumber}. Вона не з'єднана з вашою поточною печерою.`);
            updateGameDisplay();
            return;
        }
        
        // Додаємо інформацію про рух
        addActionToCurrentBlock(`Ви рухаєтесь до печери ${caveNumber}.`);
        
        // Змінюємо позицію гравця
        playerPosition = caveNumber;
        exploredCaves.add(playerPosition); // Позначаємо нову печеру як розвідану
  
        // Перевірка на небезпеки в новій печері
        let hazardOutcome = checkHazards();
        
        // Якщо зустріли кажанів, обробляємо переніс
        while (hazardOutcome === 'bats_encounter') { // Цикл на випадок кількох послідовних переносів
            hazardOutcome = handleBatsTransport();
            // Після переносу може бути ще одна небезпека або кажани знову
            
        }
  
        // Створюємо новий блок для нового стану, передаючи фінальний результат небезпеки
        createNewBlock(hazardOutcome);
        
        // Завжди скидаємо режим після будь-якої небезпеки або звичайного руху
        currentMode = null;
        
        // Оновлюємо інтерфейс
        updateGameDisplay();
        drawMap(); // Оновлюємо карту
    }

      // Обробка переносу кажанами
      function handleBatsTransport() {
        // Додаємо повідомлення про кажанів до поточного блоку
        // (цей блок був створений перед викликом movePlayer або іншою дією, що призвела до зустрічі з кажанами)
        addActionToCurrentBlock("ШШШШ! З темряви налітає зграя гігантських кажанів!");
        addActionToCurrentBlock("Вони хапають вас своїми кігтистими лапами...");

        const oldPosition = playerPosition;
        do {
            playerPosition = getRandomNumber(1, 20);
        } while (playerPosition === oldPosition);
        
        exploredCaves.add(playerPosition); // Позначаємо нову печеру як розвідану
        addActionToCurrentBlock(`Вони перенесли вас до печери ${playerPosition}.`);
        return checkHazards(); // Повертаємо результат небезпеки в новій локації
    }

    // Перевірка на небезпеки в поточній печері
    function checkHazards() {
        // Перевірка на зіткнення з Вампусом
        if (playerPosition === wumpusPosition) {
            gameOver = true;
            return 'wumpus_death';
        }
        
        // Перевірка на падіння в прірву
        if (pits.includes(playerPosition)) {
            gameOver = true;
            return 'pit_death';
        }
        
        // Перевірка на зустріч з кажанами
        if (bats.includes(playerPosition)) {
            return 'bats_encounter'; // Сигналізуємо, що зустріли кажанів, обробка буде в movePlayer
        }
        
        return null; // Немає небезпеки
    }
    
    // Стрільба стрілою
    function shootArrow(cave) {
        const caveNumber = parseInt(cave);
        
        if (isNaN(caveNumber) || caveNumber < 1 || caveNumber > 20) {
            addActionToCurrentBlock("Помилка: Введіть правильний номер печери (1-20).");
            updateGameDisplay();
            return;
        }
        
        if (!connections[playerPosition - 1].includes(caveNumber)) {
            addActionToCurrentBlock(`Неможливо стріляти в печеру ${caveNumber}. Вона не з'єднана з вашою поточною печерою.`);
            updateGameDisplay();
            return;
        }
        
        // Додаємо інформацію про стрільбу
        addActionToCurrentBlock(`Ви випускаєте стрілу в печеру ${caveNumber}!`);
        
        // Зменшуємо кількість стріл
        arrowsLeft--;
        updateArrowCounterDisplay(); // Оновлюємо лічильник стріл
        
        // Перевіряємо влучення
        if (caveNumber === wumpusPosition) {
            addActionToCurrentBlock("ВИ ВЛУЧИЛИ У ВАМПУСА! Вітаємо, ви перемогли!");
            gameOver = true;
        } else {
            addActionToCurrentBlock("Стріла пролетіла повз Вампуса.");
            
            // 75% шанс, що Вампус прокинеться і переміститься
            if (Math.random() < 0.75) {
                const wumpusNeighbors = connections[wumpusPosition - 1];
                wumpusPosition = wumpusNeighbors[getRandomNumber(0, 2)];
                
                addActionToCurrentBlock("Ваша стріла стурбувала Вампуса, і він переміщується до іншої печери.");
                
                // Перевірка, чи Вампус переміщується до гравця
                if (wumpusPosition === playerPosition) {
                    gameOver = true; // Позначаємо, що гра закінчена.
                    // addStatusToCurrentBlock(null) при наступному оновленні
                    // має коректно обробити цей сценарій.
                }
            }
            
            // Перевірка, чи закінчились стріли
            if (arrowsLeft <= 0 && !gameOver) {
                addActionToCurrentBlock("У вас закінчились стріли! Ви не можете більше полювати на Вампуса. Гра закінчена.");
                gameOver = true;
            }
        }
        
        // Створюємо новий блок для нового стану, якщо гра не закінчилась
        if (!gameOver) {
            currentMode = null; // Скидаємо режим після пострілу
            createNewBlock(); 
        } else {
            // Якщо гра закінчилася (влучення або смерть від погоні Вампуса),
            // переконуємося, що останній блок містить повідомлення про кінець гри.
            currentMode = null; // Скидаємо режим
            // Завжди створюємо новий блок, якщо гра закінчилася,
            // addStatusToCurrentBlock подбає про правильне повідомлення.
            // Це також обробляє випадок, коли закінчилися стріли.
            createNewBlock(); 
        }
        
        // Оновлюємо інтерфейс
        updateGameDisplay();
        drawMap(); // Оновлюємо карту, якщо гравець ще живий
    }
    
    // Обробка введеного тексту
    function handleInput(input) {
        // Ця функція тепер майже не використовується, оскільки ввід тексту прибрано.
        // Залишаємо її на випадок, якщо в майбутньому текстовий ввід повернеться для якихось команд.
        input = input.trim().toUpperCase();
        
        // Якщо гра закінчена, повідомляємо про це
        if (gameOver) {
            addActionToCurrentBlock("Гра закінчена. Натисніть 'Головне меню' і почніть нову гру.");
            updateGameDisplay();
            return;
        }
        
        // Якщо активний режим вибору напрямку
        if (currentMode === 'move') {
            movePlayer(input);
            return;
        } else if (currentMode === 'shoot') {
            shootArrow(input);
            return;
        }
        
        // Обробка команд
        // Ці команди тепер не будуть викликатися через текстовий ввід.
        // Їх функціонал або дублюється кнопками, або доступний з меню.
        if (input === 'Р' || input === 'P' || input === 'R') {
            addActionToCurrentBlock("Ви вибрали рух.");
            currentMode = 'move';
            // updateActionPrompt(); // updateGameDisplay зробить це через addStatusToCurrentBlock в новому блоці або оновленому
            updateGameDisplay();
        } else if (input === 'С' || input === 'C' || input === 'S') {
            if (arrowsLeft <= 0) {
                addActionToCurrentBlock("У вас закінчились стріли!");
            } else {
                addActionToCurrentBlock("Ви вибрали стрільбу.");
                currentMode = 'shoot';
            }
            updateActionPrompt();
            updateGameDisplay();
        } else if (input === 'Д' || input === 'D') {
            addActionToCurrentBlock(`Доступні тунелі ведуть до печер: ${connections[playerPosition - 1].join(", ")}.`);
            updateGameDisplay();
        } else if (input === 'І' || input === 'I') {
            addActionToCurrentBlock("Показано інструкції (дивіться в нижній частині екрана).");
            instructionsContainer.style.display = 'block';
            updateGameDisplay();
        } else if (input === 'Н' || input === 'N') {
            initGame();
            return;
        } else {
            // Перевіряємо, чи ввів користувач число
            const caveNumber = parseInt(input);
            if (!isNaN(caveNumber) && caveNumber >= 1 && caveNumber <= 20) {
                if (currentMode === 'move') {
                    movePlayer(input);
                } else if (currentMode === 'shoot') {
                    shootArrow(input);
                } else {
                    addActionToCurrentBlock("Спочатку виберіть дію: Рухатись (Р) чи Стріляти (С).");
                    updateGameDisplay();
                }
            } else {
                addActionToCurrentBlock("Невідома команда. Спробуйте 'Р' (рухатись), 'С' (стріляти), 'Д' (тунелі) або 'І' (інструкції).");
                updateGameDisplay();
            }
        }
    }
    
    // Обробник підтвердження вводу та клавіші Enter більше не потрібні,
    // оскільки текстове поле вводу та кнопка "OK" приховані.
    
    // function processInput() {
    //     const input = playerInput.value.trim();
        
    //     if (input === '') {
    //         return;
    //     }
        
    //     // Додаємо ввід до логу
    //     addActionToCurrentBlock(`> ${input}`);
        
    //     // Обробляємо ввід
    //     handleInput(input);
        
    //     // Очищаємо поле вводу
    //     playerInput.value = '';
    // }
    
    // if (submitBtn) { // Перевіряємо, чи існує кнопка, перш ніж додавати обробник
    //     submitBtn.addEventListener('click', function() {
    //         processInput();
    //     });
    // }
    
    // if (playerInput) { // Перевіряємо, чи існує поле вводу
    //     playerInput.addEventListener('keypress', function(e) {
    //         if (e.key === 'Enter') {
    //             processInput();
    //         }
    //     });
    // }
  
    function drawMap() {
      if (!svgMapElement) return;
      svgMapElement.innerHTML = ''; // Очищуємо попередню карту
  
      // Малюємо з'єднання (тунелі)
      connections.forEach((connectedCaves, index) => {
          const cave1Num = index + 1;
          const coords1 = getCaveCoords(cave1Num);
          if (!coords1) return;
  
          connectedCaves.forEach(cave2Num => {
              // Малюємо кожне з'єднання тільки один раз (наприклад, коли cave1Num < cave2Num)
              if (cave1Num < cave2Num) {
                  const coords2 = getCaveCoords(cave2Num);
                  if (!coords2) return;
  
                  const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                  line.setAttribute('x1', coords1.x);
                  line.setAttribute('y1', coords1.y);
                  line.setAttribute('x2', coords2.x);
                  line.setAttribute('y2', coords2.y);
                  line.classList.add('connection-line');
  
                  // Лінії між розвіданими печерами білі, лінії до нерозвіданих печер сірі
                  if (exploredCaves.has(cave1Num) && exploredCaves.has(cave2Num)) {
                      line.style.stroke = '#FFF'; // Біла лінія
                  } else if (exploredCaves.has(cave1Num) || exploredCaves.has(cave2Num)) {
                      line.style.stroke = '#AAA'; // Світло-сіра до/від розвіданої
                  } else {
                      line.style.stroke = '#666'; // Темно-сіра між нерозвіданими
                  }
                  svgMapElement.appendChild(line);
              }
          });
      });
  
      // Малюємо печери та гравця
      caveCoordinates.forEach(coords => {
          const cave = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
          cave.setAttribute('cx', coords.x);
          cave.setAttribute('cy', coords.y);
          cave.setAttribute('r', caveRadius);
          cave.classList.add('cave');
  
          if (exploredCaves.has(coords.id)) {
              cave.classList.add('cave-explored');
          } else {
              cave.classList.add('cave-unexplored');
          }
          svgMapElement.appendChild(cave);
  
          // Малюємо гравця
          if (coords.id === playerPosition && exploredCaves.has(coords.id)) {
              const playerMarker = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
              playerMarker.setAttribute('cx', coords.x);
              playerMarker.setAttribute('cy', coords.y);
              playerMarker.setAttribute('r', playerRadius);
              playerMarker.classList.add('player-marker');
              svgMapElement.appendChild(playerMarker);
          }
          // Додаємо номери печер, якщо це не печера гравця (і вона розвідана)
          // або якщо печера не розвідана (тоді номер завжди показуємо, якщо там не гравець)
          else if (coords.id !== playerPosition || !exploredCaves.has(coords.id)) { 
              const caveLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
              caveLabel.setAttribute('x', coords.x);
              caveLabel.setAttribute('y', coords.y);
              caveLabel.setAttribute('dy', caveRadius / 3); // Невеликий зсув вниз для центрування
              caveLabel.setAttribute('text-anchor', 'middle'); // Горизонтальне центрування
              caveLabel.setAttribute('font-size', caveRadius * 0.8); // Розмір шрифту відносно радіуса
              caveLabel.setAttribute('font-family', 'Arial, sans-serif'); // Простий шрифт
              caveLabel.textContent = coords.id;
  
              if (exploredCaves.has(coords.id)) {
                  caveLabel.classList.add('cave-label-explored');
              } else {
                  caveLabel.classList.add('cave-label-unexplored');
              }
              svgMapElement.appendChild(caveLabel);
          }
      });
  }
  });