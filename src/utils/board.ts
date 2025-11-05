import type { KanbanBoard, KanbanCard, KanbanColumn } from "../types/kanban";

export const reorderArray = <T>(items: readonly T[], startIndex: number, endIndex: number): T[] => {
    const next = [...items];
    const [removed] = next.splice(startIndex, 1);
    next.splice(endIndex, 0, removed);
    return next;
};

export const moveCardToColumn = (
    board: KanbanBoard,
    cardId: string,
    sourceColumnId: string,
    targetColumnId: string,
    targetIndex: number
): KanbanBoard => {
    const columns = board.columns.map((column) => ({ ...column, cards: [...column.cards] }));

    const sourceColumn = columns.find((column) => column.id === sourceColumnId);
    const targetColumn = columns.find((column) => column.id === targetColumnId);

    if (!sourceColumn || !targetColumn) {
        return board;
    }

    const cardIndex = sourceColumn.cards.findIndex((card) => card.id === cardId);

    if (cardIndex < 0) {
        return board;
    }

    const [card] = sourceColumn.cards.splice(cardIndex, 1);
    targetColumn.cards.splice(targetIndex, 0, card);

    return { columns };
};

export const updateColumnCards = (
    board: KanbanBoard,
    columnId: string,
    updater: (cards: KanbanCard[]) => KanbanCard[]
): KanbanBoard => {
    const columns = board.columns.map((column) => {
        if (column.id !== columnId) {
            return column;
        }

        return {
            ...column,
            cards: updater(column.cards),
        };
    });

    return { columns };
};

export const replaceColumn = (
    board: KanbanBoard,
    columnId: string,
    updater: (column: KanbanColumn) => KanbanColumn
): KanbanBoard => {
    const columns = board.columns.map((column) => {
        if (column.id !== columnId) {
            return column;
        }

        return updater(column);
    });

    return { columns };
};

export const removeColumn = (board: KanbanBoard, columnId: string): KanbanBoard => {
    return {
        columns: board.columns.filter((column) => column.id !== columnId),
    };
};

export const insertColumn = (board: KanbanBoard, column: KanbanColumn): KanbanBoard => {
    return {
        columns: [...board.columns, { ...column, cards: [...column.cards] }],
    };
};

export const findCardLocation = (
    board: KanbanBoard,
    cardId: string
): { columnId: string; index: number } | null => {
    for (const column of board.columns) {
        const idx = column.cards.findIndex((card) => card.id === cardId);
        if (idx >= 0) {
            return { columnId: column.id, index: idx };
        }
    }

    return null;
};
