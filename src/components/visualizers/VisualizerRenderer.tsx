import React from 'react';
import type { VisualizerId } from '../../types';
import { ArrayMemoryViz } from './ArrayMemoryViz';
import { BitsAndTypesViz } from './BitsAndTypesViz';
import { BuildPipelineViz } from './BuildPipelineViz';
import { CallStackViz } from './CallStackViz';
import { MemoryPointerViz } from './MemoryPointerViz';
import { StructAndListViz } from './StructAndListViz';

export const VisualizerRenderer: React.FC<{ id: VisualizerId }> = ({ id }) => {
  switch (id) {
    case 'build-pipeline':
      return <BuildPipelineViz />;
    case 'bits-types':
      return <BitsAndTypesViz />;
    case 'memory-pointers':
      return <MemoryPointerViz />;
    case 'array-memory':
      return <ArrayMemoryViz />;
    case 'struct-list':
      return <StructAndListViz />;
    case 'call-stack':
    case 'decomposition':
      return <CallStackViz />;
    default:
      return null;
  }
};
