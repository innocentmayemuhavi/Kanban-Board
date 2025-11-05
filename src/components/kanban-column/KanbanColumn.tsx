import { useState, type FormEventHandler, type DragEvent } from "react";
import styled from "styled-components";
import type {
  KanbanCard as KanbanCardModel,
  KanbanColumn as KanbanColumnModel,
} from "../../types/kanban";
import { DraggableList } from "../draggable-list";
import { KanbanCard } from "../kanban-card";
import { AddCardModal } from "../add-task-modal";

const ColumnShell = styled.section`
  min-width: 280px;
  max-width: 320px;
  background: rgba(255, 255, 255, 0.92);
  border-radius: 1rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.25rem;
  box-shadow: 0 20px 40px var(--shadow-light);
`;

const ColumnHeader = styled.header`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
`;

const ColumnTitle = styled.h2`
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-primary);
`;

const TitleForm = styled.form`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
`;

const TitleInput = styled.input`
  flex: 1;
  border-radius: 0.75rem;
  border: 1px solid var(--border);
  padding: 0.4rem 0.75rem;
  font-size: 0.9rem;
  font-family: inherit;
  transition: border-color 0.2s ease;

  &:focus-visible {
    border-color: var(--accent-color);
    outline: none;
    box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.3);
  }
`;

const HeaderActions = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const ActionButton = styled.button`
  padding: 0.5rem 0.85rem;
  border-radius: 0.5rem;
  border: none;
  background: rgba(59, 130, 246, 0.12);
  color: var(--accent-color);
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.4rem;
  transition: background-color 0.2s ease;

  svg {
    width: 16px;
    height: 16px;
    fill: currentColor;
  }

  &:hover {
    background: rgba(59, 130, 246, 0.2);
  }
`;

const IconButton = styled.button`
  padding: 0.5rem;
  border-radius: 0.5rem;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s ease, color 0.2s ease;

  svg {
    width: 16px;
    height: 16px;
    fill: currentColor;
  }

  &:hover {
    background: rgba(0, 0, 0, 0.05);
    color: var(--text-primary);
  }
`;

const DangerIconButton = styled(IconButton)`
  &:hover {
    background: rgba(239, 68, 68, 0.1);
    color: var(--danger);
  }
`;

const CardsStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  min-height: 100px;
  flex: 1;
`;

const EmptyDropZone = styled.div<{ $isDragOver: boolean }>`
  min-height: 100px;
  border: 2px dashed
    ${({ $isDragOver }) =>
      $isDragOver ? "var(--accent-color)" : "var(--border)"};
  border-radius: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  font-size: 0.85rem;
  transition: border-color 0.2s ease, background-color 0.2s ease;
  background: ${({ $isDragOver }) =>
    $isDragOver ? "rgba(59, 130, 246, 0.05)" : "transparent"};
`;

interface KanbanColumnProps {
  column: KanbanColumnModel;
  announce: (message: string) => void;
  onRename: (title: string) => void;
  onDelete: () => void;
  onReorderCards: (nextCards: KanbanCardModel[]) => void;
  onDropFromOutside: (payload: {
    itemId: string;
    fromColumnId: string;
    toIndex: number;
  }) => void;
  onKeyboardMoveRequest: (payload: {
    itemId: string;
    direction: "previous" | "next";
  }) => void;
  onAddCard?: (card: KanbanCardModel) => void;
}

export const KanbanColumn = ({
  column,
  announce,
  onRename,
  onDelete,
  onReorderCards,
  onDropFromOutside,
  onKeyboardMoveRequest,
  onAddCard,
}: KanbanColumnProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(column.title);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleEditToggle = () => {
    setIsEditing(true);
    setDraftTitle(column.title);
  };

  const handleTitleSubmit: FormEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();
    const trimmed = draftTitle.trim();
    if (!trimmed) {
      return;
    }

    onRename(trimmed);
    announce(`Column renamed to ${trimmed}.`);
    setIsEditing(false);
  };

  const handleDelete = () => {
    const confirmed = window.confirm(
      `Are you sure you want to delete the "${column.title}" column?`
    );

    if (confirmed) {
      onDelete();
      announce(`Deleted ${column.title} column.`);
    }
  };

  const handleQuickAdd = () => {
    if (!onAddCard) {
      return;
    }
    setIsModalOpen(true);
  };

  const handleModalSubmit = (cardData: {
    title: string;
    description?: string;
    assignee: string;
    priority: KanbanCardModel["priority"];
  }) => {
    if (!onAddCard) {
      return;
    }

    onAddCard({
      id: `card-${
        globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)
      }`,
      ...cardData,
    });
    announce(`Added card ${cardData.title} to ${column.title}.`);
  };

  const handleEmptyZoneDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    setIsDragOver(true);
  };

  const handleEmptyZoneDragLeave = () => {
    setIsDragOver(false);
  };

  const handleEmptyZoneDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragOver(false);

    const itemId = event.dataTransfer.getData(
      "application/x-draggable-item-id"
    );
    const fromListId = event.dataTransfer.getData(
      "application/x-draggable-list-id"
    );

    if (itemId && fromListId && fromListId !== column.id) {
      onDropFromOutside({ itemId, fromColumnId: fromListId, toIndex: 0 });
      announce(`Placed item into ${column.title}.`);
    }
  };

  return (
    <ColumnShell aria-label={`${column.title} column`}>
      <ColumnHeader>
        {isEditing ? (
          <TitleForm onSubmit={handleTitleSubmit}>
            <TitleInput
              value={draftTitle}
              onChange={(event) => setDraftTitle(event.target.value)}
              aria-label="Column title"
              autoFocus
            />
            <ActionButton type="submit">Save</ActionButton>
            <ActionButton type="button" onClick={() => setIsEditing(false)}>
              Cancel
            </ActionButton>
          </TitleForm>
        ) : (
          <ColumnTitle>{column.title}</ColumnTitle>
        )}
        <HeaderActions>
          {!isEditing ? (
            <>
              {onAddCard ? (
                <ActionButton
                  type="button"
                  onClick={handleQuickAdd}
                  aria-label="Add card"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 16 16"
                    width="16"
                    height="16"
                  >
                    <path d="M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Zm7.25-3.25v2.5h2.5a.75.75 0 0 1 0 1.5h-2.5v2.5a.75.75 0 0 1-1.5 0v-2.5h-2.5a.75.75 0 0 1 0-1.5h2.5v-2.5a.75.75 0 0 1 1.5 0Z"></path>
                  </svg>
                  Add
                </ActionButton>
              ) : null}
              <IconButton
                type="button"
                onClick={handleEditToggle}
                aria-label="Rename column"
                title="Rename"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 16 16"
                  width="16"
                  height="16"
                >
                  <path d="M11.013 1.427a1.75 1.75 0 0 1 2.474 0l1.086 1.086a1.75 1.75 0 0 1 0 2.474l-8.61 8.61c-.21.21-.47.364-.756.445l-3.251.93a.75.75 0 0 1-.927-.928l.929-3.25c.081-.286.235-.547.445-.758l8.61-8.61Zm.176 4.823L9.75 4.81l-6.286 6.287a.253.253 0 0 0-.064.108l-.558 1.953 1.953-.558a.253.253 0 0 0 .108-.064Zm1.238-3.763a.25.25 0 0 0-.354 0L10.811 3.75l1.439 1.44 1.263-1.263a.25.25 0 0 0 0-.354Z"></path>
                </svg>
              </IconButton>
              <DangerIconButton
                type="button"
                onClick={handleDelete}
                aria-label="Delete column"
                title="Delete"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 16 16"
                  width="16"
                  height="16"
                >
                  <path d="M11 1.75V3h2.25a.75.75 0 0 1 0 1.5H2.75a.75.75 0 0 1 0-1.5H5V1.75C5 .784 5.784 0 6.75 0h2.5C10.216 0 11 .784 11 1.75ZM4.496 6.675l.66 6.6a.25.25 0 0 0 .249.225h5.19a.25.25 0 0 0 .249-.225l.66-6.6a.75.75 0 0 1 1.492.149l-.66 6.6A1.748 1.748 0 0 1 10.595 15h-5.19a1.75 1.75 0 0 1-1.741-1.575l-.66-6.6a.75.75 0 1 1 1.492-.15ZM6.5 1.75V3h3V1.75a.25.25 0 0 0-.25-.25h-2.5a.25.25 0 0 0-.25.25Z"></path>
                </svg>
              </DangerIconButton>
            </>
          ) : null}
        </HeaderActions>
      </ColumnHeader>
      <CardsStack>
        {column.cards.length === 0 ? (
          <EmptyDropZone
            $isDragOver={isDragOver}
            onDragOver={handleEmptyZoneDragOver}
            onDragLeave={handleEmptyZoneDragLeave}
            onDrop={handleEmptyZoneDrop}
          >
            Drop cards here or click Add
          </EmptyDropZone>
        ) : (
          <DraggableList<KanbanCardModel>
            id={column.id}
            label={`${column.title} cards`}
            items={column.cards}
            getId={(item) => item.id}
            renderItem={(item) => (
              <KanbanCard card={item} columnId={column.id} />
            )}
            onReorder={(nextOrder) => {
              onReorderCards(nextOrder);
            }}
            orientation="vertical"
            announce={announce}
            onDropFromOutside={({ itemId, fromListId, toIndex }) =>
              onDropFromOutside({ itemId, fromColumnId: fromListId, toIndex })
            }
            onExternalMove={({ itemId, direction }) =>
              onKeyboardMoveRequest({ itemId, direction })
            }
          />
        )}
      </CardsStack>
      {isModalOpen && (
        <AddCardModal
          columnTitle={column.title}
          onSubmit={handleModalSubmit}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </ColumnShell>
  );
};
