export type ElementState = 'default' | 'pivot' | 'smaller' | 'larger' | 'sorted' | 'comparing';

export interface ArrayItem {
  id: number;
  value: number;
  state: ElementState;
}

export type NodeStatus = 'pending' | 'active' | 'completed';

export interface RecursionNode {
  id: string;
  range: [number, number];
  status: NodeStatus;
  left?: RecursionNode;
  right?: RecursionNode;
}

export interface SortStep {
  array: ArrayItem[];
  pivotIndex: number | null;
  leftPointer: number | null;
  rightPointer: number | null;
  description: string;
  activeRange: [number, number] | null; // [start, end]
  sortedIndices: number[];
  depth: number;
  recursionTree: RecursionNode | null;
}

export type SortStrategy = 'FIRST_ELEMENT' | 'LAST_ELEMENT';
