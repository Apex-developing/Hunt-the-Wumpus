// Dungeon.js (оновлення) — логіка переміщення Вампуса після 10 кроків

class Room {
    constructor(id) {
      this.id = id;
      this.neighbors = new Set();
      this.hasPit = false;
      this.hasBats = false;
      this.hasArrow = false;
      this.hasWumpus = false;
      this.explored = false;
    }
  }
  
  class Dungeon {
    constructor(size = 100, width = 10) {
      this.size = size;
      this.width = width;
      this.rooms = new Map();
      this.playerPosition = 0;
      this.arrows = 3;
      this.rope = 1;
      this.health = 3;
      this.turns = 0;
      this.wumpusAwake = false;
      this.generateGraph();
      this.placeElements();
    }
  
    generateGraph() {
      for (let i = 0; i < this.size; i++) {
        this.rooms.set(i, new Room(i));
      }
  
      const visited = new Set();
      const stack = [0];
      visited.add(0);
  
      while (stack.length > 0) {
        const current = stack[stack.length - 1];
        const neighbors = this.getUnvisitedNeighbors(current, visited);
        if (neighbors.length === 0) {
          stack.pop();
        } else {
          const next = neighbors[Math.floor(Math.random() * neighbors.length)];
          this.rooms.get(current).neighbors.add(next);
          this.rooms.get(next).neighbors.add(current);
          visited.add(next);
          stack.push(next);
        }
      }
    }
  
    getUnvisitedNeighbors(id, visited) {
      const potential = [];
      const row = Math.floor(id / this.width);
      const col = id % this.width;
      if (col > 0) potential.push(id - 1);
      if (col < this.width - 1) potential.push(id + 1);
      if (row > 0) potential.push(id - this.width);
      if (row < Math.floor(this.size / this.width) - 1) potential.push(id + this.width);
      return potential.filter(n => !visited.has(n));
    }
  
    placeElements() {
      const roomIds = Array.from(this.rooms.keys()).filter(id => id !== 0);
      const shuffle = arr => arr.sort(() => Math.random() - 0.5);
      const shuffled = shuffle(roomIds);
  
      for (let i = 0; i < 10; i++) this.rooms.get(shuffled[i]).hasPit = true;
      for (let i = 10; i < 15; i++) this.rooms.get(shuffled[i]).hasBats = true;
      for (let i = 15; i < 20; i++) this.rooms.get(shuffled[i]).hasArrow = true;
      this.rooms.get(shuffled[20]).hasWumpus = true;
    }
  
    isReachable(fromId) {
      const visited = new Set();
      const queue = [fromId];
  
      while (queue.length > 0) {
        const current = queue.shift();
        visited.add(current);
        const room = this.rooms.get(current);
        for (const neighbor of room.neighbors) {
          if (!visited.has(neighbor)) {
            queue.push(neighbor);
          }
        }
      }
  
      for (const [id, room] of this.rooms) {
        if ((room.hasPit || room.hasBats || room.hasArrow || room.hasWumpus) && !visited.has(id)) {
          return false;
        }
      }
      return true;
    }
  
    movePlayer(toRoomId) {
      const current = this.rooms.get(this.playerPosition);
      if (!current.neighbors.has(toRoomId)) {
        console.log("Неможливо перейти до цієї кімнати.");
        return;
      }
      this.playerPosition = toRoomId;
      this.turns++;
      if (this.turns === 10) {
        this.wumpusAwake = true;
        console.log("⚠ Вампус прокинувся і почав пересуватись!");
      }
      if (this.wumpusAwake && this.turns % 3 === 0) {
        this.moveWumpus();
      }
      this.processRoom();
    }
  
    moveWumpus() {
      const currentId = [...this.rooms.entries()].find(([_, room]) => room.hasWumpus)?.[0];
      if (currentId == null) return;
      const neighbors = Array.from(this.rooms.get(currentId).neighbors);
      if (neighbors.length === 0) return;
      const nextId = neighbors[Math.floor(Math.random() * neighbors.length)];
      this.rooms.get(currentId).hasWumpus = false;
      this.rooms.get(nextId).hasWumpus = true;
      console.log("🐾 Вампус перемістився...");
    }
  
    processRoom() {
      const room = this.rooms.get(this.playerPosition);
      room.explored = true;
      for (const neighbor of room.neighbors) {
        this.rooms.get(neighbor).explored = true;
      }
  
      console.log(`\nТи в кімнаті ${this.playerPosition}`);
  
      if (room.hasPit) {
        if (this.rope > 0) {
          this.rope--;
          console.log("Ти ледь не впав у яму, але використав мотузку!");
        } else {
          this.health--;
          console.log("Ти впав у яму! Здоров’я зменшено.");
        }
      }
      if (room.hasBats) {
        const ids = Array.from(this.rooms.keys());
        const random = ids[Math.floor(Math.random() * ids.length)];
        console.log("Кажани підняли тебе в повітря й перекинули в іншу кімнату!");
        this.movePlayer(random);
      }
      if (room.hasArrow) {
        this.arrows = Math.min(this.arrows + 1, 3);
        room.hasArrow = false;
        console.log("Ти знайшов стрілу!");
      }
      if (room.hasWumpus) {
        this.health = 0;
        console.log("Вампус чекав на тебе... гра закінчена!");
      }
      console.log(`❤️: ${this.health} | 🏹 ${this.arrows} | 🪢 ${this.rope}`);
    }
  
    shootInto(roomId) {
      if (this.arrows <= 0) {
        console.log("У тебе немає стріл!");
        return;
      }
  
      const current = this.rooms.get(this.playerPosition);
      if (!current.neighbors.has(roomId)) {
        console.log("Ця кімната не є суміжною!");
        return;
      }
  
      this.arrows--;
      const targetRoom = this.rooms.get(roomId);
      if (targetRoom.hasWumpus) {
        console.log("🎯 Ти вбив Вампуса! Перемога!");
        targetRoom.hasWumpus = false;
      } else {
        console.log("Промах. Вампус живий...");
      }
    }
  
    printAsciiMap() {
      let output = "";
      for (let i = 0; i < this.size; i++) {
        const room = this.rooms.get(i);
        let symbol = room.explored ? "." : "?";
        if (i === this.playerPosition) symbol = "@";
        output += ` ${symbol} `;
        if ((i + 1) % this.width === 0) output += "\n";
      }
      console.log(output);
    }
  }
  