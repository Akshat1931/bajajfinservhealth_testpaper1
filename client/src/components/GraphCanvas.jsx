import { useEffect, useRef, useMemo } from 'react';

export default function GraphCanvas({ root, treeObj, hasCycle }) {
  const svgRef = useRef(null);

  const { nodes, edges, width, height } = useMemo(() => {
    if (hasCycle) return { nodes: [], edges: [], width: 300, height: 60 };

    const LEVEL_H = 80;
    const NODE_R = 20;
    const H_PAD = 60;

    const levels = new Map();
    const subtreeWidths = new Map();
    const adj = new Map();

    const queue = [{ node: root, level: 0, subtree: treeObj[root] || {} }];
    const visited = new Set();
    const levelGroups = [];

    while (queue.length > 0) {
      const { node, level, subtree } = queue.shift();
      if (visited.has(node)) continue;
      visited.add(node);
      levels.set(node, level);

      if (!levelGroups[level]) levelGroups[level] = [];
      levelGroups[level].push(node);

      const kids = Object.keys(subtree);
      adj.set(node, kids);
      
      for (const child of kids) {
        queue.push({ node: child, level: level + 1, subtree: subtree[child] || {} });
      }
    }

    const postOrder = [];
    const pStack = [root];
    const pVisited = new Set();
    while (pStack.length > 0) {
      const n = pStack[pStack.length - 1];
      const kids = adj.get(n) || [];
      const unvisitedKid = kids.find((k) => !pVisited.has(k));
      if (unvisitedKid) {
        pStack.push(unvisitedKid);
      } else {
        pStack.pop();
        if (!pVisited.has(n)) {
          pVisited.add(n);
          postOrder.push(n);
        }
      }
    }

    for (const n of postOrder) {
      const kids = adj.get(n) || [];
      if (kids.length === 0) {
        subtreeWidths.set(n, NODE_R * 2 + H_PAD);
      } else {
        const total = kids.reduce((s, k) => s + subtreeWidths.get(k), 0);
        subtreeWidths.set(n, total);
      }
    }

    const posX = new Map();
    function assignX(n, startX) {
      const kids = adj.get(n) || [];
      if (kids.length === 0) {
        posX.set(n, startX + subtreeWidths.get(n) / 2);
        return;
      }
      let cursor = startX;
      for (const kid of kids) {
        assignX(kid, cursor);
        cursor += subtreeWidths.get(kid);
      }
      const firstX = posX.get(kids[0]);
      const lastX = posX.get(kids[kids.length - 1]);
      posX.set(n, (firstX + lastX) / 2);
    }
    assignX(root, 0);

    const totalW = subtreeWidths.get(root);
    const totalH = (levelGroups.length) * LEVEL_H + NODE_R * 2 + 20;

    const nodeList = [];
    for (const [n, level] of levels) {
      nodeList.push({
        id: n,
        x: posX.get(n) + NODE_R,
        y: level * LEVEL_H + NODE_R + 20,
        isRoot: n === root,
      });
    }

    const edgeList = [];
    for (const [parent, kids] of adj) {
      const pNode = nodeList.find((n) => n.id === parent);
      if (!pNode) continue;
      for (const kid of kids) {
        const cNode = nodeList.find((n) => n.id === kid);
        if (!cNode) continue;
        edgeList.push({ from: pNode, to: cNode });
      }
    }

    return {
      nodes: nodeList,
      edges: edgeList,
      width: Math.max(totalW + NODE_R * 2, 200),
      height: Math.max(totalH, 80),
    };
  }, [root, treeObj, hasCycle]);

  if (hasCycle) {
    return (
      <div className="graph-cycle-placeholder">
        <span className="cycle-icon">∞</span>
        <p>Cyclic dependency — no acyclic tree structure exists</p>
      </div>
    );
  }

  return (
    <div className="graph-canvas-wrapper">
      <svg
        ref={svgRef}
        className="graph-svg"
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        height={Math.min(height, 320)}
        aria-label={`Tree rooted at ${root}`}
      >
        <defs>
          <marker
            id={`arrow-${root}`}
            markerWidth="8"
            markerHeight="8"
            refX="6"
            refY="3"
            orient="auto"
          >
            <path d="M0,0 L0,6 L8,3 z" fill="rgba(108,99,255,0.6)" />
          </marker>
          <filter id="glow-filter">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {}
        {edges.map((e, i) => {
          const midY = (e.from.y + e.to.y) / 2;
          const d = `M ${e.from.x} ${e.from.y + 20}
                     C ${e.from.x} ${midY},
                       ${e.to.x} ${midY},
                       ${e.to.x} ${e.to.y - 20}`;
          return (
            <path
              key={i}
              d={d}
              stroke="rgba(108,99,255,0.4)"
              strokeWidth="1.5"
              fill="none"
              strokeDasharray={e.from.isRoot ? 'none' : '4 2'}
              markerEnd={`url(#arrow-${root})`}
            />
          );
        })}

        {}
        {nodes.map((n) => (
          <g key={n.id} className="graph-node-g">
            <circle
              cx={n.x}
              cy={n.y}
              r={n.isRoot ? 22 : 18}
              fill={
                n.isRoot
                  ? 'rgba(0,245,212,0.15)'
                  : 'rgba(108,99,255,0.12)'
              }
              stroke={n.isRoot ? '#00f5d4' : 'rgba(108,99,255,0.6)'}
              strokeWidth={n.isRoot ? 2 : 1.5}
              filter="url(#glow-filter)"
            />
            <text
              x={n.x}
              y={n.y + 5}
              textAnchor="middle"
              fontSize={n.isRoot ? 14 : 12}
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
              fill={n.isRoot ? '#00f5d4' : '#b8b0ff'}
            >
              {n.id}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
