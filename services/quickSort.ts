import { ArrayItem, SortStep, ElementState, RecursionNode } from '../types';

// Helper to create a deep copy of the array and tree for history steps
const snapshot = (
  array: ArrayItem[],
  pivotIndex: number | null,
  leftPointer: number | null,
  rightPointer: number | null,
  description: string,
  activeRange: [number, number] | null,
  sortedIndices: number[],
  depth: number,
  recursionTree: RecursionNode | null
): SortStep => {
  return {
    array: JSON.parse(JSON.stringify(array)),
    pivotIndex,
    leftPointer,
    rightPointer,
    description,
    activeRange,
    sortedIndices: [...sortedIndices],
    depth,
    recursionTree: recursionTree ? JSON.parse(JSON.stringify(recursionTree)) : null
  };
};

export const generateFirstElementSteps = (initialValues: number[]): SortStep[] => {
  const steps: SortStep[] = [];
  let array: ArrayItem[] = initialValues.map((v, i) => ({ id: v, value: v, state: 'default' }));
  const sortedIndices: number[] = [];
  
  // Initialize Tree Root
  const rootNode: RecursionNode = {
    id: `0-${array.length - 1}`,
    range: [0, array.length - 1],
    status: 'pending'
  };

  const quickSort = (start: number, end: number, depth: number, node: RecursionNode) => {
    // Mark current node as active
    node.status = 'active';

    if (start >= end) {
      if (start === end) sortedIndices.push(start);
      // If leaf, mark completed immediately after processing
      steps.push(snapshot(array, null, null, null, `Range [${start}, ${end}] (Leaf) is sorted`, [start, end], sortedIndices, depth, rootNode));
      node.status = 'completed';
      return;
    }

    // Pivot Selection
    const pivotIdx = start;
    const pivotValue = array[pivotIdx].value;
    array[pivotIdx].state = 'pivot';
    
    steps.push(snapshot(array, pivotIdx, start + 1, end, `Selected pivot: ${pivotValue} (First Element)`, [start, end], sortedIndices, depth, rootNode));

    // Partition
    let i = start + 1;
    let j = end;

    steps.push(snapshot(array, pivotIdx, i, j, "Initialize pointers", [start, end], sortedIndices, depth, rootNode));

    while (i <= j) {
      array[i].state = 'comparing';
      if (j >= i) array[j].state = 'comparing';
      
      steps.push(snapshot(array, pivotIdx, i, j, `Comparing ${array[i].value} and ${array[j].value}`, [start, end], sortedIndices, depth, rootNode));

      if (array[i].state === 'comparing') array[i].state = 'default';
      if (j >= 0 && array[j].state === 'comparing') array[j].state = 'default';
      array[pivotIdx].state = 'pivot';

      while (i <= j && array[i].value <= pivotValue) {
        array[i].state = 'smaller';
        steps.push(snapshot(array, pivotIdx, i, j, `${array[i].value} <= ${pivotValue}, move Left`, [start, end], sortedIndices, depth, rootNode));
        i++;
        if (i <= end) {
           array[i].state = 'comparing';
           steps.push(snapshot(array, pivotIdx, i, j, `Checking next`, [start, end], sortedIndices, depth, rootNode));
           if (array[i].state === 'comparing') array[i].state = 'default';
           array[pivotIdx].state = 'pivot';
        }
      }

      while (i <= j && array[j].value > pivotValue) {
        array[j].state = 'larger';
        steps.push(snapshot(array, pivotIdx, i, j, `${array[j].value} > ${pivotValue}, move Right`, [start, end], sortedIndices, depth, rootNode));
        j--;
        if (j >= start) {
            array[j].state = 'comparing';
            steps.push(snapshot(array, pivotIdx, i, j, `Checking next`, [start, end], sortedIndices, depth, rootNode));
            if (array[j].state === 'comparing') array[j].state = 'default';
            array[pivotIdx].state = 'pivot';
        }
      }

      if (i < j) {
        steps.push(snapshot(array, pivotIdx, i, j, `Swap ${array[i].value} and ${array[j].value}`, [start, end], sortedIndices, depth, rootNode));
        const temp = array[i];
        array[i] = array[j];
        array[j] = temp;
        array[i].state = 'smaller';
        array[j].state = 'larger';
        steps.push(snapshot(array, pivotIdx, i, j, `Swapped!`, [start, end], sortedIndices, depth, rootNode));
      }
    }

    steps.push(snapshot(array, pivotIdx, j, null, `Swap Pivot with ${array[j].value}`, [start, end], sortedIndices, depth, rootNode));
    
    const temp = array[start];
    array[start] = array[j];
    array[j] = temp;
    array[j].state = 'sorted';
    sortedIndices.push(j);

    for(let k = start; k <= end; k++) {
        if (!sortedIndices.includes(k)) array[k].state = 'default';
    }

    steps.push(snapshot(array, null, null, null, `Pivot sorted at index ${j}`, [start, end], sortedIndices, depth, rootNode));

    // Create Children Nodes
    const leftStart = start;
    const leftEnd = j - 1;
    const rightStart = j + 1;
    const rightEnd = end;

    if (leftStart <= leftEnd) {
        node.left = { id: `${leftStart}-${leftEnd}`, range: [leftStart, leftEnd], status: 'pending' };
    }
    if (rightStart <= rightEnd) {
        node.right = { id: `${rightStart}-${rightEnd}`, range: [rightStart, rightEnd], status: 'pending' };
    }
    
    // Update tree with new children
    steps.push(snapshot(array, null, null, null, `Prepare for recursive calls`, [start, end], sortedIndices, depth, rootNode));

    if (node.left) quickSort(leftStart, leftEnd, depth + 1, node.left);
    if (node.right) quickSort(rightStart, rightEnd, depth + 1, node.right);

    node.status = 'completed';
    // Clean up visualization
    steps.push(snapshot(array, null, null, null, `Range [${start}, ${end}] completed`, null, sortedIndices, depth, rootNode));
  };

  quickSort(0, array.length - 1, 0, rootNode);
  
  const finalArray = array.map(item => ({ ...item, state: 'sorted' as ElementState }));
  steps.push(snapshot(finalArray, null, null, null, "Sort Complete!", null, initialValues.map((_, i) => i), 0, rootNode));
  
  return steps;
};

export const generateLastElementSteps = (initialValues: number[]): SortStep[] => {
  const steps: SortStep[] = [];
  let array: ArrayItem[] = initialValues.map((v, i) => ({ id: v, value: v, state: 'default' }));
  const sortedIndices: number[] = [];

  const rootNode: RecursionNode = {
    id: `0-${array.length - 1}`,
    range: [0, array.length - 1],
    status: 'pending'
  };

  const quickSort = (start: number, end: number, depth: number, node: RecursionNode) => {
    node.status = 'active';

    if (start >= end) {
        if (start === end) sortedIndices.push(start);
        steps.push(snapshot(array, null, null, null, `Range [${start}, ${end}] (Leaf) is sorted`, [start, end], sortedIndices, depth, rootNode));
        node.status = 'completed';
        return;
    }

    const pivotIdx = end;
    const pivotValue = array[pivotIdx].value;
    array[pivotIdx].state = 'pivot';

    steps.push(snapshot(array, pivotIdx, start, start, `Selected pivot: ${pivotValue} (Last Element)`, [start, end], sortedIndices, depth, rootNode));

    let i = start - 1;

    for (let j = start; j < end; j++) {
        array[j].state = 'comparing';
        steps.push(snapshot(array, pivotIdx, i + 1, j, `Scanning...`, [start, end], sortedIndices, depth, rootNode));

        if (array[j].value < pivotValue) {
            i++;
            steps.push(snapshot(array, pivotIdx, i, j, `Found smaller element`, [start, end], sortedIndices, depth, rootNode));
            
            if (i !== j) {
                steps.push(snapshot(array, pivotIdx, i, j, `Swapping`, [start, end], sortedIndices, depth, rootNode));
                const temp = array[i];
                array[i] = array[j];
                array[j] = temp;
                steps.push(snapshot(array, pivotIdx, i, j, `Swapped!`, [start, end], sortedIndices, depth, rootNode));
            }
            array[i].state = 'smaller';
        } else {
            array[j].state = 'larger';
            steps.push(snapshot(array, pivotIdx, i + 1, j, `Larger element`, [start, end], sortedIndices, depth, rootNode));
        }
    }

    steps.push(snapshot(array, pivotIdx, i + 1, end, `Place pivot`, [start, end], sortedIndices, depth, rootNode));
    
    const finalPivotPos = i + 1;
    const temp = array[finalPivotPos];
    array[finalPivotPos] = array[end];
    array[end] = temp;
    
    array[finalPivotPos].state = 'sorted';
    sortedIndices.push(finalPivotPos);

    for(let k = start; k <= end; k++) {
        if (!sortedIndices.includes(k)) array[k].state = 'default';
    }

    steps.push(snapshot(array, null, null, null, `Pivot sorted at index ${finalPivotPos}`, [start, end], sortedIndices, depth, rootNode));

    // Create Children
    const leftStart = start;
    const leftEnd = finalPivotPos - 1;
    const rightStart = finalPivotPos + 1;
    const rightEnd = end;

    if (leftStart <= leftEnd) {
        node.left = { id: `${leftStart}-${leftEnd}`, range: [leftStart, leftEnd], status: 'pending' };
    }
    if (rightStart <= rightEnd) {
        node.right = { id: `${rightStart}-${rightEnd}`, range: [rightStart, rightEnd], status: 'pending' };
    }
    
    steps.push(snapshot(array, null, null, null, `Recursion split`, [start, end], sortedIndices, depth, rootNode));

    if (node.left) quickSort(leftStart, leftEnd, depth + 1, node.left);
    if (node.right) quickSort(rightStart, rightEnd, depth + 1, node.right);

    node.status = 'completed';
    steps.push(snapshot(array, null, null, null, `Range [${start}, ${end}] completed`, null, sortedIndices, depth, rootNode));
  };

  quickSort(0, array.length - 1, 0, rootNode);

  const finalArray = array.map(item => ({ ...item, state: 'sorted' as ElementState }));
  steps.push(snapshot(finalArray, null, null, null, "Sort Complete!", null, initialValues.map((_, i) => i), 0, rootNode));
  
  return steps;
};
