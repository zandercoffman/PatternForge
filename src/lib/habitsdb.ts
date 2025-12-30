// habitsdb.ts
export interface Habit {
    id?: number;                 // unique habit id (optional when creating)
    name: string;               // "Read"
    identity: string;           // "I am a reader"
    minRequirement: string;     // "Read 1 page" / "Put on shoes"
    difficulty: "tiny" | "normal" | "stretch";
    color?: string;             // optional, for UI
  }
  
  export interface HabitLog {
    id?: number;                 // unique log id (optional when creating)
    habitId: number;            // links to Habit
    date: string;               // "2025-12-29" (ISO format)
    points: number;             // 1 for completion, can allow partial points
    completed: boolean;         // derived from points
  }
  
  let db: IDBDatabase | null = null;
  
  // Open DB (singleton)
  export function getDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      if (db) return resolve(db);
  
      const request = indexedDB.open("HabitDB", 1);
  
      request.onupgradeneeded = (event) => {
        const dbInstance = (event.target as IDBOpenDBRequest).result;
  
        if (!dbInstance.objectStoreNames.contains("habits")) {
          dbInstance.createObjectStore("habits", { keyPath: "id", autoIncrement: true });
        }
  
        if (!dbInstance.objectStoreNames.contains("habitLogs")) {
          const logsStore = dbInstance.createObjectStore("habitLogs", { keyPath: "id", autoIncrement: true });
          // optional index for habitId + date queries
          logsStore.createIndex("habitId_date", ["habitId", "date"], { unique: true });
        }
      };
  
      request.onsuccess = (event) => {
        db = (event.target as IDBOpenDBRequest).result;
        resolve(db);
      };
  
      request.onerror = (event) => reject((event.target as IDBOpenDBRequest).error);
    });
  }
  
  // -------------------- Habit CRUD --------------------
  
  export async function addHabit(habit: Habit) {
    const dbInstance = await getDB();
    const tx = dbInstance.transaction("habits", "readwrite");
    const store = tx.objectStore("habits");
    store.add(habit);
    return new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = (e) => reject((e.target as any).error);
    });
  }
  
  export async function getHabits(): Promise<Habit[]> {
    const dbInstance = await getDB();
    const tx = dbInstance.transaction("habits", "readonly");
    const store = tx.objectStore("habits");
    const request = store.getAll();
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result as Habit[]);
      request.onerror = (e) => reject((e.target as any).error);
    });
  }
  
  export async function updateHabit(habit: Habit) {
    if (!habit.id) throw new Error("Habit must have an id to update");
    const dbInstance = await getDB();
    const tx = dbInstance.transaction("habits", "readwrite");
    tx.objectStore("habits").put(habit);
    return new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = (e) => reject((e.target as any).error);
    });
  }
  
  export async function deleteHabit(id: number) {
    const dbInstance = await getDB();
    const tx = dbInstance.transaction("habits", "readwrite");
    tx.objectStore("habits").delete(id);
    return new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = (e) => reject((e.target as any).error);
    });
  }
  
  // -------------------- HabitLog CRUD / Helpers --------------------
  
  export async function logHabit(habitId: number, date: string, points = 1) {
    const dbInstance = await getDB();
    const tx = dbInstance.transaction("habitLogs", "readwrite");
    const store = tx.objectStore("habitLogs");
    const index = store.index("habitId_date");
  
    // Check if already logged
    const existing: HabitLog | undefined = await new Promise((resolve) => {
      const req = index.get([habitId, date]);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(undefined);
    });
  
    if (existing) {
      existing.points += points;
      existing.completed = existing.points > 0;
      store.put(existing);
    } else {
      store.add({ habitId, date, points, completed: points > 0 });
    }
  
    return new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = (e) => reject((e.target as any).error);
    });
  }
  
  export async function getHabitLogs(habitId: number): Promise<HabitLog[]> {
    const dbInstance = await getDB();
    const tx = dbInstance.transaction("habitLogs", "readonly");
    const store = tx.objectStore("habitLogs");
    const index = store.index("habitId_date");
  
    const logs: HabitLog[] = [];
    const request = index.openCursor(IDBKeyRange.bound([habitId, ""], [habitId, "\uffff"]));
  
    return new Promise((resolve, reject) => {
      request.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest).result;
        if (cursor) {
          logs.push(cursor.value);
          cursor.continue();
        } else {
          resolve(logs);
        }
      };
      request.onerror = (e) => reject((e.target as any).error);
    });
  }
  
  // Optional: get streak / points for a habit
  export async function getTotalPoints(habitId: number): Promise<number> {
    const logs = await getHabitLogs(habitId);
    return logs.reduce((sum, log) => sum + log.points, 0);
  }
  