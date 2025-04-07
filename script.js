document.addEventListener('DOMContentLoaded', function() {
  // Елементи меню
  const startScreen = document.getElementById('startScreen');
  const instructionsContainer = document.getElementById('instructionsContainer');
  const gameScreen = document.getElementById('gameScreen');
  const startGameBtn = document.getElementById('startGameBtn');
  const showInstructionsBtn = document.getElementById('showInstructionsBtn');
  const backToMenuBtn = document.getElementById('backToMenuBtn');
  const backToStartBtn = document.getElementById('backToStartBtn');
  const tunnelsBtn = document.getElementById('tunnelsBtn');
  
  // Елементи гри
  const gameOutput = document.getElementById('gameOutput');
  const playerInput = document.getElementById('playerInput');
  const submitBtn = document.getElementById('submitBtn');
  
  // Глобальні змінні гри
  let caves = [];
  let connections = [];
  let playerPosition;
  let wumpusPosition;
  let pits = [];
  let bats = [];
  let arrowsLeft;
  let gameOver = false;
  let currentMode = null; // 'move' або 'shoot'
  let gameBlocks = []; // Блоки логу гри
  let currentBlock = []; // Поточний блок дій
  let arcadeBtnsContainer = null; // Контейнер для аркадних кнопок
  let arcadeDirsContainer = null; // Контейнер для кнопок напрямків
  
  // Обробники подій для навігації між екранами
  startGameBtn.addEventListener('click', function() {
      startScreen.style.display = 'none';
      instructionsContainer.style.display = 'none';
      gameScreen.style.display = 'block';
      initGame();
  });
  
  showInstructionsBtn.addEventListener('click', function() {
      startScreen.style.display = 'none';
      instructionsContainer.style.display = 'block';
      gameScreen.style.display = 'none';
  });
  
  backToMenuBtn.addEventListener('click', function() {
      startScreen.style.display = 'block';
      instructionsContainer.style.display = 'none';
      gameScreen.style.display = 'none';
  });
  
  backToStartBtn.addEventListener('click', function() {
      startScreen.style.display = 'block';
      instructionsContainer.style.display = 'none';
      gameScreen.style.display = 'none';
  });
  
  tunnelsBtn.addEventListener('click', function() {
      if (gameOver) {
          addActionToCurrentBlock("Гра закінчена. Почніть нову гру.");
          updateGameDisplay();
          return;
      }
      
      addActionToCurrentBlock("> Д");
      addActionToCurrentBlock(`Доступні тунелі ведуть до печер: ${connections[playerPosition - 1].join(", ")}.`);
      updateGameDisplay();
  });
  
  // Ініціалізація гри
  function initGame() {
      // Створюємо 20 печер
      caves = Array.from({ length: 20 }, (_, i) => i + 1);
      
      // Створюємо з'єднання між печерами (додекаедр)
      connections = [
          [2, 5, 8],    // Печера 1 з'єднана з 2, 5, 8
          [1, 3, 10],   // Печера 2 з'єднана з 1, 3, 10
          [2, 4, 12],   // і т.д.
          [3, 5, 14],
          [1, 4, 6],
          [5, 7, 15],
          [6, 8, 17],
          [1, 7, 9],
          [8, 10, 18],
          [2, 9, 11],
          [10, 12, 19],
          [3, 11, 13],
          [12, 14, 20],
          [4, 13, 15],
          [6, 14, 16],
          [15, 17, 20],
          [7, 16, 18],
          [9, 17, 19],
          [11, 18, 20],
          [13, 16, 19]
      ];
      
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
      
      // Ініціалізація стріл
      arrowsLeft = 5;
      
      // Скидання стану гри
      gameOver = false;
      currentMode = null;
      gameBlocks = [];
      
      // Створюємо початковий блок
      currentBlock = [
          "Вітаємо у грі \"Полювання на Вампуса\"!",
          "Ви знаходитесь у додекаедричній системі печер, де ховається страшний Вампус.",
          "Ваша мета - знайти та вбити Вампуса, уникаючи небезпек."
      ];
      
      // Видаляємо попередні аркадні кнопки, якщо вони є
      clearArcadeButtons();
      
      // Додаємо інформацію про поточний стан
      addStatusToCurrentBlock();
      
      // Додаємо блок до логу
      gameBlocks.push(currentBlock.join("\n"));
      
      // Оновлення інтерфейсу
      updateGameDisplay();
      
      // Додаємо аркадні кнопки дій
      addActionButtons();
  }
  
  // Очищення аркадних кнопок
  function clearArcadeButtons() {
      if (arcadeBtnsContainer) {
          arcadeBtnsContainer.remove();
          arcadeBtnsContainer = null;
      }
      
      if (arcadeDirsContainer) {
          arcadeDirsContainer.remove();
          arcadeDirsContainer = null;
      }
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
          addDirectionButtons();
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
          addDirectionButtons();
          updateGameDisplay();
      });
      
      // Додаємо кнопки до контейнера
      arcadeBtnsContainer.appendChild(moveBtn);
      arcadeBtnsContainer.appendChild(shootBtn);
  }
  
  // Додавання кнопок вибору напрямку
  function addDirectionButtons() {
      // Видаляємо попередні кнопки напрямків, якщо вони є
      if (arcadeDirsContainer) {
          arcadeDirsContainer.remove();
      }
      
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
  function addStatusToCurrentBlock() {
      // Інформація про позицію
      currentBlock.push(`Ви в печері ${playerPosition}.`);
      
      // Відчуття (якщо є)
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
      
      // Інформація про тунелі
      currentBlock.push(`Тунелі ведуть до печер: ${connections[playerPosition - 1].join(", ")}.`);
      
      // Інформація про стріли
      currentBlock.push(`У вас залишилось ${arrowsLeft} стріл.`);
      
      // Вибір дії
      if (gameOver) {
          currentBlock.push("Гра закінчена. Натисніть 'Головне меню' і почніть нову гру.");
      } else if (currentMode === null) {
          currentBlock.push("Виберіть дію:");
      } else if (currentMode === 'move') {
          currentBlock.push("Виберіть печеру, куди бажаєте рухатись:");
      } else if (currentMode === 'shoot') {
          currentBlock.push("Виберіть печеру, куди бажаєте стріляти:");
      }
  }
  
  // Додавання дії до поточного блоку
  function addActionToCurrentBlock(action) {
      currentBlock.push(action);
      
      // Оновлюємо блок у списку блоків
      gameBlocks[gameBlocks.length - 1] = currentBlock.join("\n");
  }
  
  // Створення нового блоку
  function createNewBlock() {
      // Зберігаємо поточний блок
      gameBlocks[gameBlocks.length - 1] = currentBlock.join("\n");
      
      // Створюємо новий блок
      currentBlock = [];
      
      // Додаємо інформацію про стан
      addStatusToCurrentBlock();
      
      // Додаємо блок до логу
      gameBlocks.push(currentBlock.join("\n"));
  }
  
  // Функція для отримання випадкового числа
  function getRandomNumber(min, max) {
      return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  
  // Оновлення відображення гри
  function updateGameDisplay() {
      // Очищаємо попередні аркадні кнопки напрямків
      if (arcadeDirsContainer) {
          arcadeDirsContainer.remove();
          arcadeDirsContainer = null;
      }
      
      // Об'єднуємо всі блоки з розділенням порожніми рядками
      const output = gameBlocks.join("\n\n");
      
      // Оновлення тексту в інтерфейсі
      gameOutput.textContent = output;
      
      // Прокрутка до кінця
      gameOutput.scrollTop = gameOutput.scrollHeight;
      
      // Додаємо кнопки дій
      addActionButtons();
      
      // Додаємо кнопки напрямків, якщо потрібно
      if (currentMode === 'move' || currentMode === 'shoot') {
          addDirectionButtons();
      }
      
      // Фокусування на полі введення
      playerInput.focus();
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
      
      // Створюємо новий блок для нового стану
      createNewBlock();
      
      // Перевірка на небезпеки
      const hazardResult = checkHazards();
      
      if (!hazardResult) {
          // Скидаємо режим тільки якщо не було фатальної небезпеки
          currentMode = null;
          
          // Оновлюємо підказку про дію
          updateActionPrompt();
      }
      
      // Оновлюємо інтерфейс
      updateGameDisplay();
  }
  
  // Перевірка на небезпеки в поточній печері
  function checkHazards() {
      // Перевірка на зіткнення з Вампусом
      if (playerPosition === wumpusPosition) {
          addActionToCurrentBlock("О ні! Ви потрапили в печеру Вампуса!");
          addActionToCurrentBlock("Вампус з'їв вас. Гра закінчена.");
          gameOver = true;
          updateActionPrompt();
          return true;
      }
      
      // Перевірка на падіння в прірву
      if (pits.includes(playerPosition)) {
          addActionToCurrentBlock("ААААА! Ви впали в прірву. Гра закінчена.");
          gameOver = true;
          updateActionPrompt();
          return true;
      }
      
      // Перевірка на зустріч з кажанами
      if (bats.includes(playerPosition)) {
          addActionToCurrentBlock("Ой! Вас схопили кажани-велетні!");
          
          // Переміщення гравця у випадкову печеру
          const oldPosition = playerPosition;
          do {
              playerPosition = getRandomNumber(1, 20);
          } while (playerPosition === oldPosition);
          
          addActionToCurrentBlock(`Вони перенесли вас до печери ${playerPosition}.`);
          
          // Створюємо новий блок для нового стану
          createNewBlock();
          
          // Рекурсивна перевірка нової печери
          return checkHazards();
      }
      
      return false;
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
                  addActionToCurrentBlock("О НІ! Розбуджений Вампус прийшов у вашу печеру і з'їв вас! Гра закінчена.");
                  gameOver = true;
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
          createNewBlock();
      } else {
          // Оновлюємо підказку
          updateActionPrompt();
      }
      
      // Скидаємо режим
      currentMode = null;
      
      // Оновлюємо інтерфейс
      updateGameDisplay();
  }
  
  // Обробка введеного тексту
  function handleInput(input) {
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
      if (input === 'Р' || input === 'P' || input === 'R') {
          addActionToCurrentBlock("Ви вибрали рух.");
          currentMode = 'move';
          updateActionPrompt();
          updateGameDisplay();
      } else if (input === 'С' || input === 'C' || input === 'S') {
          if (arrowsLeft <= 0) {
              addActionToCurrentBlock("У вас закінчились стріли!");
          } else {
              addActionToCurrentBlock("Ви вибрали стрільбу.");
              currentMode = 'shoot';
              updateActionPrompt();
          }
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
  
  // Обробник підтвердження вводу
  function processInput() {
      const input = playerInput.value.trim();
      
      if (input === '') {
          return;
      }
      
      // Додаємо ввід до логу
      addActionToCurrentBlock(`> ${input}`);
      
      // Обробляємо ввід
      handleInput(input);
      
      // Очищаємо поле вводу
      playerInput.value = '';
  }
  
  // Обробник підтвердження вибору
  submitBtn.addEventListener('click', function() {
      processInput();
  });
  
  // Обробник клавіші Enter
  playerInput.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
          processInput();
      }
  });
});