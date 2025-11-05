import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import type { DragEvent, KeyboardEvent } from "react";
import styled from "styled-components";

interface KeyboardGrabSnapshot<T> {
  id: string;
  originIndex: number;
  snapshot: readonly T[];
}

export interface DraggableListProps<T> {
  id: string;
  label: string;
  items: readonly T[];
  getId: (item: T) => string;
  renderItem: (
    item: T,
    options: { isDragging: boolean; isKeyboardSorting: boolean },
    index: number
  ) => ReactNode;
  onReorder: (
    nextItems: T[],
    meta: {
      sourceIndex: number;
      destinationIndex: number;
      inputType: "pointer" | "keyboard";
    }
  ) => void;
  orientation?: "vertical" | "horizontal";
  className?: string;
  announce?: (message: string) => void;
  onExternalMove?: (payload: {
    itemId: string;
    direction: "previous" | "next";
  }) => void;
  onDropFromOutside?: (payload: {
    itemId: string;
    fromListId: string;
    toIndex: number;
  }) => void;
}

const ListContainer = styled.div<{ $orientation: "vertical" | "horizontal" }>`
  display: flex;
  flex-direction: ${({ $orientation }) =>
    $orientation === "vertical" ? "column" : "row"};
  gap: ${({ $orientation }) =>
    $orientation === "vertical" ? "0.75rem" : "1rem"};
  align-items: ${({ $orientation }) =>
    $orientation === "vertical" ? "stretch" : "flex-start"};
`;

const ItemWrapper = styled.div<{ $isDragging: boolean }>`
  position: relative;
  cursor: grab;
  border-radius: 0.5rem;
  outline: none;
  transition: transform 0.18s ease, box-shadow 0.2s ease, opacity 0.2s ease;
  box-shadow: ${({ $isDragging }) =>
    $isDragging ? "0 0 0 2px var(--accent-color)" : "none"};
  opacity: ${({ $isDragging }) => ($isDragging ? 0.6 : 1)};

  &:focus-visible {
    box-shadow: 0 0 0 2px var(--accent-color);
  }
`;

const DropIndicator = styled.div`
  height: 3px;
  border-radius: 999px;
  background: var(--accent-color, #3b82f6);
  margin: 0.25rem 0;
`;

const moveItem = <T,>(items: readonly T[], from: number, to: number): T[] => {
  const list = [...items];
  const [removed] = list.splice(from, 1);
  list.splice(to, 0, removed);
  return list;
};

const listIdDataKey = "application/x-draggable-list-id";
const itemIdDataKey = "application/x-draggable-item-id";

export const DraggableList = <T,>({
  id,
  label,
  items,
  getId,
  renderItem,
  onReorder,
  orientation = "vertical",
  className,
  announce,
  onExternalMove,
  onDropFromOutside,
}: DraggableListProps<T>) => {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [keyboardGrab, setKeyboardGrab] =
    useState<KeyboardGrabSnapshot<T> | null>(null);
  const liveLabel = useMemo(() => `${label} list`, [label]);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const handleDragStart = useCallback(
    (event: DragEvent<HTMLDivElement>, itemId: string) => {
      setDraggingId(itemId);
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData(itemIdDataKey, itemId);
      event.dataTransfer.setData(listIdDataKey, id);
      event.dataTransfer.dropEffect = "move";
      announce?.(
        `Picked up item from ${label}. Use arrow keys or drop target to move.`
      );
    },
    [announce, id, label]
  );

  const handleDragEnter = useCallback((index: number) => {
    setDragOverIndex(index);
  }, []);

  const resetPointerState = useCallback(() => {
    setDraggingId(null);
    setDragOverIndex(null);
  }, []);

  const commitReorder = useCallback(
    (
      sourceIndex: number,
      destinationIndex: number,
      inputType: "pointer" | "keyboard"
    ) => {
      if (sourceIndex === destinationIndex) {
        return;
      }

      const nextItems = moveItem(items, sourceIndex, destinationIndex);
      onReorder(nextItems, { sourceIndex, destinationIndex, inputType });
      announce?.(`Moved item to position ${destinationIndex + 1} in ${label}.`);
    },
    [announce, items, label, onReorder]
  );

  const handleDrop = useCallback(
    (event: DragEvent<HTMLDivElement>, overrideIndex?: number) => {
      event.preventDefault();
      const itemId = event.dataTransfer.getData(itemIdDataKey);
      const fromListId = event.dataTransfer.getData(listIdDataKey);
      const fallbackIndex = items.length === 0 ? 0 : items.length - 1;
      const destinationIndex =
        typeof overrideIndex === "number"
          ? overrideIndex
          : dragOverIndex ?? fallbackIndex;

      if (!itemId) {
        resetPointerState();
        return;
      }

      if (fromListId === id) {
        const sourceIndex = items.findIndex((item) => getId(item) === itemId);

        if (sourceIndex === -1) {
          resetPointerState();
          return;
        }

        commitReorder(sourceIndex, destinationIndex, "pointer");
      } else if (onDropFromOutside) {
        const safeIndex = Math.max(0, Math.min(destinationIndex, items.length));
        onDropFromOutside({ itemId, fromListId, toIndex: safeIndex });
        announce?.(`Placed item into ${label} at position ${safeIndex + 1}.`);
      }

      resetPointerState();
    },
    [
      announce,
      commitReorder,
      dragOverIndex,
      getId,
      id,
      items,
      label,
      onDropFromOutside,
      resetPointerState,
    ]
  );

  const handleDragEnd = useCallback(() => {
    resetPointerState();
  }, [resetPointerState]);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>, itemId: string, index: number) => {
      const isActivationKey = event.key === " " || event.key === "Enter";

      if (isActivationKey) {
        event.preventDefault();

        if (keyboardGrab && keyboardGrab.id === itemId) {
          setKeyboardGrab(null);
          announce?.(`Dropped item in ${label} at position ${index + 1}.`);
        } else {
          setKeyboardGrab({
            id: itemId,
            originIndex: index,
            snapshot: [...items],
          });
          announce?.(
            `Lifted item from ${label}. Use arrow keys to move, Escape to cancel, Enter to drop.`
          );
        }

        return;
      }

      if (!keyboardGrab || keyboardGrab.id !== itemId) {
        return;
      }

      if (event.key === "Escape") {
        event.preventDefault();
        onReorder([...keyboardGrab.snapshot], {
          sourceIndex: keyboardGrab.originIndex,
          destinationIndex: keyboardGrab.originIndex,
          inputType: "keyboard",
        });
        setKeyboardGrab(null);
        announce?.(
          `Canceled move. Item returned to position ${
            keyboardGrab.originIndex + 1
          }.`
        );
        return;
      }

      const isVertical = orientation === "vertical";
      const forwardKey = isVertical ? "ArrowDown" : "ArrowRight";
      const backwardKey = isVertical ? "ArrowUp" : "ArrowLeft";

      if (event.key === forwardKey || event.key === backwardKey) {
        event.preventDefault();
        const delta = event.key === forwardKey ? 1 : -1;
        const destinationIndex = index + delta;

        if (destinationIndex < 0 || destinationIndex >= items.length) {
          return;
        }

        commitReorder(index, destinationIndex, "keyboard");
        return;
      }

      if (
        onExternalMove &&
        (event.key === "ArrowLeft" || event.key === "ArrowRight")
      ) {
        const direction = event.key === "ArrowLeft" ? "previous" : "next";
        event.preventDefault();
        onExternalMove({ itemId, direction });
        announce?.(
          `Requested move to ${
            direction === "previous" ? "previous" : "next"
          } list for item.`
        );
        setKeyboardGrab(null);
      }
    },
    [
      announce,
      commitReorder,
      items,
      keyboardGrab,
      label,
      onExternalMove,
      onReorder,
      orientation,
    ]
  );

  return (
    <ListContainer
      ref={containerRef}
      role="list"
      aria-label={liveLabel}
      data-list-id={id}
      className={className}
      $orientation={orientation}
      onDragOver={(event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
      }}
      onDrop={(event) => handleDrop(event)}
    >
      {items.map((item, index) => {
        const itemId = getId(item);
        const isPointerDragging = draggingId === itemId;
        const isKeyboardSorting = Boolean(keyboardGrab?.id === itemId);
        const showDropIndicator =
          dragOverIndex === index && draggingId && draggingId !== itemId;

        return (
          <ItemWrapper
            key={itemId}
            role="listitem"
            aria-roledescription="Draggable item"
            aria-grabbed={isPointerDragging || isKeyboardSorting}
            aria-dropeffect={draggingId ? "move" : undefined}
            draggable
            tabIndex={0}
            data-index={index}
            data-item-id={itemId}
            $isDragging={isPointerDragging || isKeyboardSorting}
            onKeyDown={(event) => handleKeyDown(event, itemId, index)}
            onDragStart={(event) => handleDragStart(event, itemId)}
            onDragEnter={() => handleDragEnter(index)}
            onDragEnd={handleDragEnd}
            onDrop={(event) => handleDrop(event, index)}
          >
            {showDropIndicator && <DropIndicator aria-hidden />}
            {renderItem(
              item,
              {
                isDragging: isPointerDragging,
                isKeyboardSorting,
              },
              index
            )}
          </ItemWrapper>
        );
      })}
      {draggingId && dragOverIndex === null && <DropIndicator aria-hidden />}
    </ListContainer>
  );
};
