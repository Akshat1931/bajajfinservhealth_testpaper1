import React from 'react';

function TreeNode({ node, data, isRoot = false, depth = 0 }) {
  const children = Object.keys(data || {});

  return (
    <ul className="tree-node" style={{ '--depth': depth }}>
      <li className="tree-node-item">
        <span className={`tree-node-label ${isRoot ? 'root' : ''}`}>
          {!isRoot && <span className="connector">└─</span>}
          {isRoot ? '🌳' : '◆'} {node}
        </span>
        {children.length > 0 && (
          <ul>
            {children.map((child) => (
              <TreeNode
                key={child}
                node={child}
                data={data[child]}
                isRoot={false}
                depth={depth + 1}
              />
            ))}
          </ul>
        )}
      </li>
    </ul>
  );
}

export default TreeNode;
