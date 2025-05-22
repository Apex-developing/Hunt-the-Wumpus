// map.js

// map.js

// Координати печер. Важливо, щоб вони були такими ж,
// як ті, що використовуються для малювання в script.js,
// якщо ви хочете, щоб "близькість" при генерації відповідала візуалізації.
const caveCoordinates = [
    { id: 1,  x: 150, y: 100 }, { id: 2,  x: 200, y: 70  }, { id: 3,  x: 220, y: 120 }, { id: 4,  x: 180, y: 150 }, { id: 5,  x: 120, y: 130 },
    { id: 6,  x: 150, y: 40  }, { id: 7,  x: 240, y: 50  }, { id: 8,  x: 270, y: 100 }, { id: 9,  x: 250, y: 160 }, { id: 10, x: 200, y: 200 },
    { id: 11, x: 100, y: 180 }, { id: 12, x: 70,  y: 120 }, { id: 13, x: 90,  y: 60  }, { id: 14, x: 100, y: 20  }, { id: 15, x: 250, y: 20  },
    { id: 16, x: 150, y: 10  }, { id: 17, x: 290, y: 70  }, { id: 18, x: 280, y: 180 }, { id: 19, x: 100, y: 220 }, { id: 20, x: 50,  y: 80  }
];

function getCaveCoordsById(caveId) {
    return caveCoordinates.find(c => c.id === caveId);
}

function getDistance(caveId1, caveId2) {
    const coords1 = getCaveCoordsById(caveId1);
    const coords2 = getCaveCoordsById(caveId2);
    if (!coords1 || !coords2) return Infinity; // Якщо координати не знайдені
    return Math.sqrt(Math.pow(coords1.x - coords2.x, 2) + Math.pow(coords1.y - coords2.y, 2));
}

/**
 * Генерує систему печер.
 * @param {number} numCaves - Кількість печер для генерації.
 * @param {number} targetConnectionsPerCave - Бажана (приблизна) кількість з'єднань на печеру.
 * @returns {Array<Array<number>>} Масив з'єднань, де connections[i] містить номери печер, з'єднаних з печерою i+1.
 */
function generateCaveSystem(numCaves = 20, targetConnectionsPerCave = 3) {
    let connections = Array.from({ length: numCaves }, () => []);
    let cavesData = Array.from({ length: numCaves }, (_, i) => ({
        id: i + 1,
        connections: [], // Зберігатимемо тут номери печер, з якими є з'єднання
        visited: false
    }));

    // --- Реалізація Randomized DFS ---
    // 1. Вибрати випадкову стартову печеру
    let currentCaveIndex = Math.floor(Math.random() * numCaves);
    cavesData[currentCaveIndex].visited = true;
    let stack = [cavesData[currentCaveIndex]];
    let visitedCount = 1;

    while (visitedCount < numCaves) { // Продовжуємо, поки не всі відвідані
        if (stack.length === 0 && visitedCount < numCaves) {
            // Якщо стек порожній, а не всі печери відвідані (випадок роз'єднаного графа на проміжному етапі)
            // Треба знайти невідвідану печеру і почати з неї новий DFS (або додати з'єднання до існуючого дерева)
            // Для простоти, поки що будемо вважати, що базовий DFS має з'єднати все,
            // але це місце для потенційного покращення для гарантії зв'язності.
            // Зараз, якщо таке станеться, цикл може завершитися передчасно.
            // Краще забезпечити, щоб початковий DFS завжди проходив по всіх.
            // Один із способів - знайти невідвідану і з'єднати її з випадковою відвіданою.
            const unvisitedCave = cavesData.find(c => !c.visited);
            if (unvisitedCave) {
                unvisitedCave.visited = true; // Позначаємо як відвідану, щоб не зациклитися
                // Спробуємо з'єднати її з випадковою відвіданою печерою, якщо така є
                stack.push(unvisitedCave);
                visitedCount++;
                // Тут можна було б спробувати з'єднати її з якоюсь вже відвіданою частиною графа,
                // але для базового DFS це не обов'язково.
            } else {
                break; // Всі відвідані або щось пішло не так
            }
        }
        
        if (stack.length === 0) break; // Якщо стек все ще порожній, виходимо

        let currentCaveObj = stack[stack.length - 1];

        // Знайти невідвіданих сусідів (всі інші печери, які ще не відвідані)
        let potentialNeighbors = cavesData.filter(cave => !cave.visited);

        // Сортуємо невідвіданих сусідів за відстанню до поточної печери
        potentialNeighbors.sort((a, b) => {
            return getDistance(currentCaveObj.id, a.id) - getDistance(currentCaveObj.id, b.id);
        });

        if (potentialNeighbors.length > 0) {
            // Вибираємо найближчого невідвіданого сусіда
            // Можна додати трохи випадковості, вибираючи з N найближчих
            let neighborToConnect = potentialNeighbors[0];
            // Приклад з випадковістю серед K найближчих:
            // const K = Math.min(3, potentialNeighbors.length);
            // neighborToConnect = potentialNeighbors[Math.floor(Math.random() * K)];
            
            // Додати з'єднання
            currentCaveObj.connections.push(neighborToConnect.id);
            neighborToConnect.connections.push(currentCaveObj.id);

            neighborToConnect.visited = true; // Позначаємо обраного сусіда як відвіданого
            visitedCount++;
            stack.push(neighborToConnect); // Додаємо до стеку саме того сусіда, з яким створили з'єднання
        } else {
            stack.pop(); // Бек трекінг
        }
    }
    
    // --- Додавання додаткових тунелів для циклів ---
    // Ціль: кожна печера має приблизно targetConnectionsPerCave з'єднань
    for (let i = 0; i < numCaves; i++) {
        let sourceCave = cavesData[i];
        // Додаємо тунелі, поки не досягнемо мети і є куди додавати
        // Ітерації для уникнення нескінченного циклу, якщо неможливо досягти мети
        let attempts = 0; 
        while (sourceCave.connections.length < targetConnectionsPerCave && attempts < numCaves * 2) {
            attempts++;
            // Вибрати випадкову іншу печеру, яка також має менше targetConnectionsPerCave з'єднань
            let potentialPartners = cavesData.filter(targetCave =>
                targetCave.id !== sourceCave.id &&
                targetCave.connections.length < targetConnectionsPerCave &&
                !sourceCave.connections.includes(targetCave.id) // Перевірка, що з'єднання ще немає
            );

            if (potentialPartners.length > 0) {
                // Сортуємо потенційних партнерів за відстанню до sourceCave
                potentialPartners.sort((a, b) => {
                    return getDistance(sourceCave.id, a.id) - getDistance(sourceCave.id, b.id);
                });

                // Вибираємо найближчого (або одного з K найближчих)
                let partnerToConnect = potentialPartners[0];
                // const K = Math.min(3, potentialPartners.length);
                // partnerToConnect = potentialPartners[Math.floor(Math.random() * K)];

                // Додати з'єднання
                sourceCave.connections.push(partnerToConnect.id);
                partnerToConnect.connections.push(sourceCave.id);
            } else {
                break; // Немає підходящих партнерів для цієї печери
            }
        }
    }

    // Форматуємо вихідний масив connections
    for (let i = 0; i < numCaves; i++) {
        // Сортуємо для консистентності, хоча це не обов'язково
        connections[i] = [...new Set(cavesData[i].connections)].sort((a, b) => a - b);
    }

    return connections;
}
