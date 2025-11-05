import styled from "styled-components";
import type { KanbanCard } from "../../types/kanban";

const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
`;

const Modal = styled.div`
  background: var(--white);
  border-radius: 1rem;
  padding: 2rem;
  max-width: 600px;
  width: 100%;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  max-height: 90vh;
  overflow-y: auto;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1.5rem;
  gap: 1rem;
`;

const Title = styled.h2`
  font-size: 1.75rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
`;

const CloseButton = styled.button`
  background: transparent;
  border: none;
  font-size: 1.5rem;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 0.25rem;
  width: 2rem;
  height: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 0.5rem;
  transition: background-color 0.2s ease;

  &:hover {
    background: rgba(0, 0, 0, 0.05);
  }
`;

const Section = styled.div`
  margin-bottom: 1.5rem;

  &:last-child {
    margin-bottom: 0;
  }
`;

const Label = styled.h3`
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 0.5rem;
`;

const Content = styled.p`
  font-size: 1rem;
  color: var(--text-primary);
  line-height: 1.6;
  margin: 0;
  white-space: pre-wrap;
`;

const MetaGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1.25rem;
`;

const priorityPalette: Record<
  KanbanCard["priority"],
  { bg: string; text: string }
> = {
  high: { bg: "#fee2e2", text: "#b91c1c" },
  medium: { bg: "#fef3c7", text: "#b45309" },
  low: { bg: "#dcfce7", text: "#15803d" },
};

const PriorityBadge = styled.span<{ $level: KanbanCard["priority"] }>`
  display: inline-flex;
  align-items: center;
  border-radius: 999px;
  padding: 0.375rem 0.75rem;
  font-size: 0.875rem;
  font-weight: 600;
  background: ${({ $level }) => priorityPalette[$level].bg};
  color: ${({ $level }) => priorityPalette[$level].text};
  text-transform: capitalize;
  width: fit-content;
`;

const AssigneeDisplay = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

const Avatar = styled.div`
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 999px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(124, 58, 237, 0.15);
  color: var(--primary);
  font-weight: 700;
  font-size: 0.875rem;
  text-transform: uppercase;
`;

const AssigneeName = styled.span`
  font-size: 1rem;
  color: var(--text-primary);
  font-weight: 500;
`;

const Actions = styled.div`
  display: flex;
  gap: 0.75rem;
  justify-content: flex-end;
  padding-top: 1rem;
  border-top: 1px solid var(--border);
  margin-top: 1.5rem;
`;

const Button = styled.button`
  padding: 0.65rem 1.25rem;
  border-radius: 0.5rem;
  border: none;
  font-size: 0.9rem;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: filter 0.2s ease;

  svg {
    width: 16px;
    height: 16px;
    fill: currentColor;
  }
`;

const EditButton = styled(Button)`
  background: rgba(59, 130, 246, 0.12);
  color: var(--accent-color);

  &:hover {
    background: rgba(59, 130, 246, 0.2);
  }
`;

const DeleteButton = styled(Button)`
  background: rgba(239, 68, 68, 0.1);
  color: var(--danger);

  &:hover {
    background: rgba(239, 68, 68, 0.2);
  }
`;

const getInitials = (name: string): string => {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase())
    .join("")
    .slice(0, 2);
};

interface CardDetailModalProps {
  card: KanbanCard;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export const CardDetailModal = ({
  card,
  onClose,
  onEdit,
  onDelete,
}: CardDetailModalProps) => {
  const handleBackdropClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  return (
    <Backdrop onClick={handleBackdropClick}>
      <Modal role="dialog" aria-labelledby="card-title" aria-modal="true">
        <Header>
          <Title id="card-title">{card.title}</Title>
          <CloseButton onClick={onClose} aria-label="Close">
            ×
          </CloseButton>
        </Header>

        {card.description && (
          <Section>
            <Label>Description</Label>
            <Content>{card.description}</Content>
          </Section>
        )}

        <Section>
          <Label>Details</Label>
          <MetaGrid>
            <div>
              <Label style={{ marginBottom: "0.5rem" }}>Priority</Label>
              <PriorityBadge $level={card.priority}>
                {card.priority}
              </PriorityBadge>
            </div>
            <div>
              <Label style={{ marginBottom: "0.5rem" }}>Assignee</Label>
              <AssigneeDisplay>
                <Avatar>{getInitials(card.assignee)}</Avatar>
                <AssigneeName>{card.assignee}</AssigneeName>
              </AssigneeDisplay>
            </div>
          </MetaGrid>
        </Section>

        <Actions>
          <EditButton onClick={onEdit} aria-label="Edit card">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 16 16"
              width="16"
              height="16"
            >
              <path d="M11.013 1.427a1.75 1.75 0 0 1 2.474 0l1.086 1.086a1.75 1.75 0 0 1 0 2.474l-8.61 8.61c-.21.21-.47.364-.756.445l-3.251.93a.75.75 0 0 1-.927-.928l.929-3.25c.081-.286.235-.547.445-.758l8.61-8.61Zm.176 4.823L9.75 4.81l-6.286 6.287a.253.253 0 0 0-.064.108l-.558 1.953 1.953-.558a.253.253 0 0 0 .108-.064Zm1.238-3.763a.25.25 0 0 0-.354 0L10.811 3.75l1.439 1.44 1.263-1.263a.25.25 0 0 0 0-.354Z"></path>
            </svg>
            Edit
          </EditButton>
          <DeleteButton onClick={onDelete} aria-label="Delete card">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 16 16"
              width="16"
              height="16"
            >
              <path d="M11 1.75V3h2.25a.75.75 0 0 1 0 1.5H2.75a.75.75 0 0 1 0-1.5H5V1.75C5 .784 5.784 0 6.75 0h2.5C10.216 0 11 .784 11 1.75ZM4.496 6.675l.66 6.6a.25.25 0 0 0 .249.225h5.19a.25.25 0 0 0 .249-.225l.66-6.6a.75.75 0 0 1 1.492.149l-.66 6.6A1.748 1.748 0 0 1 10.595 15h-5.19a1.75 1.75 0 0 1-1.741-1.575l-.66-6.6a.75.75 0 1 1 1.492-.15ZM6.5 1.75V3h3V1.75a.25.25 0 0 0-.25-.25h-2.5a.25.25 0 0 0-.25.25Z"></path>
            </svg>
            Delete
          </DeleteButton>
        </Actions>
      </Modal>
    </Backdrop>
  );
};
