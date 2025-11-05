import type { KanbanBoard } from "../types/kanban";

const STORAGE_KEY = "kanban-board-state";

export const loadBoardFromStorage = (): KanbanBoard | null => {
    if (typeof window === "undefined") {
        return null;
    }

    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) {
            return null;
        }

        return JSON.parse(raw) as KanbanBoard;
    } catch (error) {
        console.warn("Unable to parse kanban board from storage", error);
        return null;
    }
};

export const saveBoardToStorage = (board: KanbanBoard): void => {
    if (typeof window === "undefined") {
        return;
    }

    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(board));
    } catch (error) {
        console.warn("Unable to persist kanban board to storage", error);
    }
};

export const clearBoardStorage = (): void => {
    if (typeof window === "undefined") {
        return;
    }

    try {
        window.localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
        console.warn("Unable to clear kanban board storage", error);
    }
};
