import styled, { keyframes } from "styled-components";

const shimmer = keyframes`
  0% {
    transform: translateX(-100%);
  }
  50% {
    transform: translateX(-10%);
  }
  100% {
    transform: translateX(100%);
  }
`;

const LoaderWrapper = styled.div`
  position: relative;
  width: 100%;
  height: 4px;
  overflow: hidden;
  border-radius: 999px;
  background: rgba(59, 130, 246, 0.15);
`;

const LoaderLine = styled.div`
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    rgba(59, 130, 246, 0) 0%,
    #3b82f6 50%,
    rgba(59, 130, 246, 0) 100%
  );
  animation: ${shimmer} 1.4s ease-in-out infinite;
`;

export const LineLoader = () => (
  <LoaderWrapper role="status" aria-live="polite" aria-label="Loading">
    <LoaderLine />
  </LoaderWrapper>
);
