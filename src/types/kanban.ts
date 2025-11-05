export type Priority = "low" | "medium" | "high";

export interface KanbanCard {
    id: string;
    title: string;
    description?: string;
    assignee: string;
    priority: Priority;
}

export interface KanbanColumn {
    id: string;
    title: string;
    cards: KanbanCard[];
}

export interface KanbanBoard {
    columns: KanbanColumn[];
}

export interface ReorderMeta {
    sourceIndex: number;
    destinationIndex: number;
}

export interface ExternalMoveRequest {
    itemId: string;
    direction: "previous" | "next";
}
