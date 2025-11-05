import { useState, type FormEventHandler } from "react";
import styled from "styled-components";
import { useKanban } from "../../context";
import type { KanbanCard } from "../../types/kanban";
import { KanbanColumn } from "../kanban-column";
import { LineLoader } from "../line-loader";

const BoardWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  min-height: 0;
`;

const ColumnsViewport = styled.div`
  overflow-x: auto;
  padding-bottom: 0.5rem;
`;

const ColumnsContainer = styled.div`
  display: flex;
  gap: 1rem;
  align-items: flex-start;
`;

const Toolbar = styled.form`
  display: flex;
  gap: 0.75rem;
  align-items: center;
`;

const ColumnInput = styled.input`
  min-width: 220px;
  padding: 0.65rem 1rem;
  border-radius: 999px;
  border: 1px solid var(--border);
  font-size: 0.9rem;
  font-family: inherit;

  &:focus-visible {
    border-color: var(--accent-color);
    outline: none;
    box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.25);
  }
`;

const SubmitButton = styled.button`
  background: var(--accent-color);
  color: #fff;
  border-radius: 999px;
  padding: 0.6rem 1.4rem;
  font-weight: 600;
  border: none;
  transition: filter 0.2s ease;

  &:hover {
    filter: brightness(1.05);
  }
`;

const ErrorBanner = styled.div`
  padding: 1rem 1.2rem;
  border-radius: 0.75rem;
  background: rgba(239, 68, 68, 0.1);
  color: var(--danger);
  font-weight: 600;
`;

const LiveRegion = styled.div`
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
`;

const EmptyBoardState = styled.p`
  padding: 2rem;
  border: 1px dashed var(--border);
  border-radius: 1rem;
  text-align: center;
  color: var(--text-secondary);
`;

export const KanbanBoard = () => {
  const {
    board,
    loading,
    error,
    announcement,
    setAnnouncement,
    addColumn,
    renameColumn,
    deleteColumn,
    reorderCards,
    moveCard,
    createCard,
  } = useKanban();
  const [columnTitle, setColumnTitle] = useState("");

  const columns = board?.columns ?? [];

  const handleAddColumn: FormEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();
    const trimmed = columnTitle.trim();
    if (!trimmed) {
      return;
    }

    addColumn(trimmed);
    setAnnouncement(`Added ${trimmed} column.`);
    setColumnTitle("");
  };

  const handleKeyboardMoveRequest = (
    columnIndex: number,
    payload: { itemId: string; direction: "previous" | "next" }
  ) => {
    const sourceColumn = columns[columnIndex];
    if (!sourceColumn) {
      return;
    }

    const targetIndex =
      payload.direction === "previous" ? columnIndex - 1 : columnIndex + 1;
    const targetColumn = columns[targetIndex];

    if (!targetColumn) {
      return;
    }

    const card = sourceColumn.cards.find(
      (candidate) => candidate.id === payload.itemId
    );
    if (!card) {
      return;
    }

    moveCard(
      payload.itemId,
      sourceColumn.id,
      targetColumn.id,
      targetColumn.cards.length
    );
    setAnnouncement(
      `Moved ${card.title} to ${targetColumn.title} at position ${
        targetColumn.cards.length + 1
      }.`
    );
  };

  return (
    <BoardWrapper>
      <LiveRegion aria-live="polite">{announcement}</LiveRegion>
      {loading ? <LineLoader /> : null}
      {error ? <ErrorBanner role="alert">{error}</ErrorBanner> : null}
      <Toolbar onSubmit={handleAddColumn}>
        <ColumnInput
          placeholder="Add column title"
          value={columnTitle}
          onChange={(event) => setColumnTitle(event.target.value)}
          aria-label="New column title"
        />
        <SubmitButton type="submit">Add Column</SubmitButton>
      </Toolbar>
      <ColumnsViewport>
        {columns.length === 0 && !loading ? (
          <EmptyBoardState>No columns yet</EmptyBoardState>
        ) : null}
        <ColumnsContainer>
          {columns.map((column, position) => (
            <KanbanColumn
              key={column.id}
              column={column}
              announce={setAnnouncement}
              onRename={(nextTitle) => renameColumn(column.id, nextTitle)}
              onDelete={() => deleteColumn(column.id)}
              onReorderCards={(nextCards) => reorderCards(column.id, nextCards)}
              onDropFromOutside={({ itemId, fromColumnId, toIndex }) =>
                moveCard(itemId, fromColumnId, column.id, toIndex)
              }
              onKeyboardMoveRequest={(payload) =>
                handleKeyboardMoveRequest(position, payload)
              }
              onAddCard={(card: KanbanCard) => createCard(column.id, card)}
            />
          ))}
        </ColumnsContainer>
      </ColumnsViewport>
    </BoardWrapper>
  );
};
