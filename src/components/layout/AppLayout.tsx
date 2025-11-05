import type { ReactNode } from "react";
import styled from "styled-components";

const Shell = styled.div`
  min-height: 100vh;
  background: var(--main-bg);
  padding: 10px 20px;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const Header = styled.header`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  border-bottom: 1px solid var(--border);
`;

const Title = styled.h1`
  font-size: 2rem;
  font-weight: 600;
  color: var(--text-primary);
`;

const Caption = styled.p`
  color: var(--text-secondary);
`;

const Main = styled.main`
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
`;

interface AppLayoutProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  toolbar?: ReactNode;
}

export const AppLayout = ({
  title,
  subtitle,
  children,
  toolbar,
}: AppLayoutProps) => (
  <Shell>
    <Header>
      <Title>{title}</Title>
      {subtitle ? <Caption>{subtitle}</Caption> : null}
      {toolbar}
    </Header>
    <Main>{children}</Main>
  </Shell>
);
