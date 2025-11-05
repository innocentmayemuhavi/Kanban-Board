import { AppLayout } from "../../components/layout";
import { KanbanBoard } from "../../components/kanban-board";

const DashBoardPage = () => {
  return (
    <AppLayout
      title="KanBan Board"
      subtitle="Add tasks,Track progress, re-order priorities."
    >
      <KanbanBoard />
    </AppLayout>
  );
};

export default DashBoardPage;
