import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { KanbanBoard, KanbanCard, KanbanColumn } from "../types/kanban";
import {
  insertColumn,
  moveCardToColumn,
  removeColumn,
  replaceColumn,
  updateColumnCards,
} from "../utils/board";
import { loadBoardFromStorage, saveBoardToStorage } from "../utils/storage";

const DATA_ENDPOINT = "/data/kanban.json";

type KanbanContextValue = {
  board: KanbanBoard | null;
  loading: boolean;
  error?: string;
  announcement: string;
  setAnnouncement: (message: string) => void;
  addColumn: (title: string) => void;
  renameColumn: (columnId: string, title: string) => void;
  deleteColumn: (columnId: string) => void;
  reorderColumns: (nextColumns: KanbanColumn[]) => void;
  reorderCards: (columnId: string, nextCards: KanbanCard[]) => void;
  moveCard: (
    cardId: string,
    sourceColumnId: string,
    targetColumnId: string,
    targetIndex: number
  ) => void;
  createCard: (columnId: string, card: KanbanCard) => void;
  updateCard: (
    columnId: string,
    cardId: string,
    updatedCard: Partial<KanbanCard>
  ) => void;
  deleteCard: (columnId: string, cardId: string) => void;
};

const KanbanContext = createContext<KanbanContextValue | undefined>(undefined);

type AppProviderProps = {
  children: React.ReactNode;
};

const AppProvider = ({ children }: AppProviderProps) => {
  const [board, setBoard] = useState<KanbanBoard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | undefined>(undefined);
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    const stored = loadBoardFromStorage();

    if (stored) {
      setBoard(stored);
      setLoading(false);
      return;
    }

    let cancelled = false;

    const load = async () => {
      try {
        const response = await fetch(DATA_ENDPOINT);
        if (!response.ok) {
          throw new Error(`Failed to fetch seed data: ${response.status}`);
        }

        const payload = (await response.json()) as KanbanBoard;

        if (!cancelled) {
          setBoard(payload);
          setLoading(false);
        }
      } catch (fetchError) {
        if (!cancelled) {
          setError(
            fetchError instanceof Error ? fetchError.message : "Unknown error"
          );
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!board || loading) {
      return;
    }

    saveBoardToStorage(board);
  }, [board, loading]);

  const addColumn = useCallback((title: string) => {
    setBoard((current) => {
      const draft: KanbanBoard = current ?? { columns: [] };

      const column: KanbanColumn = {
        id: `column-${
          globalThis.crypto?.randomUUID?.() ??
          Math.random().toString(36).slice(2)
        }`,
        title,
        cards: [],
      };

      return insertColumn(draft, column);
    });
  }, []);

  const renameColumn = useCallback((columnId: string, title: string) => {
    setBoard((current) => {
      if (!current) {
        return current;
      }

      return replaceColumn(current, columnId, (column) => ({
        ...column,
        title,
      }));
    });
  }, []);

  const deleteColumn = useCallback((columnId: string) => {
    setBoard((current) => {
      if (!current) {
        return current;
      }

      return removeColumn(current, columnId);
    });
  }, []);

  const reorderColumns = useCallback((nextColumns: KanbanColumn[]) => {
    setBoard((current) => {
      if (!current) {
        return current;
      }

      return {
        columns: nextColumns.map((column) => ({
          ...column,
          cards: [...column.cards],
        })),
      };
    });
  }, []);

  const reorderCards = useCallback(
    (columnId: string, nextCards: KanbanCard[]) => {
      setBoard((current) => {
        if (!current) {
          return current;
        }

        return updateColumnCards(current, columnId, () => [...nextCards]);
      });
    },
    []
  );

  const moveCard = useCallback(
    (
      cardId: string,
      sourceColumnId: string,
      targetColumnId: string,
      targetIndex: number
    ) => {
      setBoard((current) => {
        if (!current) {
          return current;
        }

        return moveCardToColumn(
          current,
          cardId,
          sourceColumnId,
          targetColumnId,
          targetIndex
        );
      });
    },
    []
  );

  const createCard = useCallback((columnId: string, card: KanbanCard) => {
    setBoard((current) => {
      const draft: KanbanBoard = current ?? { columns: [] };

      return updateColumnCards(draft, columnId, (cards) => [...cards, card]);
    });
  }, []);

  const updateCard = useCallback(
    (columnId: string, cardId: string, updatedCard: Partial<KanbanCard>) => {
      setBoard((current) => {
        if (!current) {
          return current;
        }

        return updateColumnCards(current, columnId, (cards) =>
          cards.map((card) =>
            card.id === cardId ? { ...card, ...updatedCard } : card
          )
        );
      });
    },
    []
  );

  const deleteCard = useCallback((columnId: string, cardId: string) => {
    setBoard((current) => {
      if (!current) {
        return current;
      }

      return updateColumnCards(current, columnId, (cards) =>
        cards.filter((card) => card.id !== cardId)
      );
    });
  }, []);

  const value = useMemo<KanbanContextValue>(
    () => ({
      board,
      loading,
      error,
      announcement,
      setAnnouncement,
      addColumn,
      renameColumn,
      deleteColumn,
      reorderColumns,
      reorderCards,
      moveCard,
      createCard,
      updateCard,
      deleteCard,
    }),
    [
      announcement,
      board,
      loading,
      error,
      addColumn,
      renameColumn,
      deleteColumn,
      reorderColumns,
      reorderCards,
      moveCard,
      createCard,
      updateCard,
      deleteCard,
    ]
  );

  return (
    <KanbanContext.Provider value={value}>{children}</KanbanContext.Provider>
  );
};

const useKanban = (): KanbanContextValue => {
  const context = useContext(KanbanContext);

  if (!context) {
    throw new Error("useKanban must be used within the AppProvider");
  }

  return context;
};

export { AppProvider, useKanban };
