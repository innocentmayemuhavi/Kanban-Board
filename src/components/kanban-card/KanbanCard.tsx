import { useState } from "react";
import styled from "styled-components";
import type { KanbanCard as KanbanCardModel } from "../../types/kanban";
import { CardDetailModal } from "../card-detail-modal";
import { EditCardModal } from "../edit-card-modal";
import { useKanban } from "../../context";

const CardShell = styled.article`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1rem;
  border-radius: 0.75rem;
  background: var(--white);
  box-shadow: 0 10px 30px var(--shadow-light);
  color: var(--text-primary);
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 12px 35px var(--shadow-medium);
  }

  &:active {
    transform: translateY(0);
  }
`;

const CardHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.5rem;
`;

const CardTitle = styled.h3`
  font-size: 1rem;
  font-weight: 600;
  color: inherit;
`;

const priorityPalette: Record<
  KanbanCardModel["priority"],
  { bg: string; text: string }
> = {
  high: { bg: "#fee2e2", text: "#b91c1c" },
  medium: { bg: "#fef3c7", text: "#b45309" },
  low: { bg: "#dcfce7", text: "#15803d" },
};

const PriorityTag = styled.span<{ $level: KanbanCardModel["priority"] }>`
  display: inline-flex;
  align-items: center;
  border-radius: 999px;
  padding: 0.25rem 0.55rem;
  font-size: 0.75rem;
  font-weight: 600;
  background: ${({ $level }) => priorityPalette[$level].bg};
  color: ${({ $level }) => priorityPalette[$level].text};
  text-transform: capitalize;
`;

const CardDescription = styled.p`
  font-size: 0.9rem;
  color: var(--text-secondary);
`;

const MetaRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.85rem;
  color: var(--text-secondary);
`;

const AssigneeBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-weight: 500;
`;

const Initials = styled.span`
  width: 1.75rem;
  height: 1.75rem;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(124, 58, 237, 0.15);
  color: var(--primary);
  font-weight: 700;
  text-transform: uppercase;
`;

const HiddenLabel = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  border: 0;
`;

const getInitials = (name: string): string => {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase())
    .join("")
    .slice(0, 2);
};

interface KanbanCardProps {
  card: KanbanCardModel;
  columnId: string;
}

const KanbanCard = ({ card, columnId }: KanbanCardProps) => {
  const { updateCard, deleteCard, setAnnouncement } = useKanban();
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const handleClick = (event: React.MouseEvent) => {
    // Prevent opening modal while dragging
    if ((event.target as HTMLElement).draggable) {
      return;
    }
    setIsDetailModalOpen(true);
  };

  const handleEdit = () => {
    setIsDetailModalOpen(false);
    setIsEditModalOpen(true);
  };

  const handleDelete = () => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${card.title}"?`
    );

    if (confirmed) {
      deleteCard(columnId, card.id);
      setIsDetailModalOpen(false);
      setAnnouncement(`Deleted card "${card.title}".`);
    }
  };

  const handleEditSubmit = (updatedCard: {
    title: string;
    description?: string;
    assignee: string;
    priority: KanbanCardModel["priority"];
  }) => {
    updateCard(columnId, card.id, updatedCard);
    setAnnouncement(`Updated card "${updatedCard.title}".`);
  };

  return (
    <>
      <CardShell
        aria-label={`${card.title} card`}
        onClick={handleClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setIsDetailModalOpen(true);
          }
        }}
      >
        <CardHeader>
          <CardTitle>{card.title}</CardTitle>
          <PriorityTag $level={card.priority}>{card.priority}</PriorityTag>
        </CardHeader>
        {card.description ? (
          <CardDescription>{card.description}</CardDescription>
        ) : null}
        <MetaRow>
          <AssigneeBadge>
            <HiddenLabel>Assignee</HiddenLabel>
            <Initials aria-hidden>{getInitials(card.assignee)}</Initials>
            {card.assignee}
          </AssigneeBadge>
        </MetaRow>
      </CardShell>
      {isDetailModalOpen && (
        <CardDetailModal
          card={card}
          onClose={() => setIsDetailModalOpen(false)}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}
      {isEditModalOpen && (
        <EditCardModal
          card={card}
          onSubmit={handleEditSubmit}
          onClose={() => setIsEditModalOpen(false)}
        />
      )}
    </>
  );
};

export default KanbanCard;
