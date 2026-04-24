function groupClusters(vocabulary, branches, singleOrigin) {
  const flags = new Set();
  const clusters = [];

  for (const rootCandidate of vocabulary) {
    if (flags.has(rootCandidate)) continue;

    const sector = new Set();
    const traversal = [rootCandidate];

    while (traversal.length > 0) {
      const current = traversal.pop();
      if (sector.has(current)) continue;

      sector.add(current);
      flags.add(current);

      const targets = branches.get(current) || [];
      for (const t of targets) {
        if (!sector.has(t)) traversal.push(t);
      }

      const origin = singleOrigin.get(current);
      if (origin && !sector.has(origin)) traversal.push(origin);
    }

    clusters.push(sector);
  }

  return clusters;
}

function detectLoop(sector, branches) {
  const ingressCount = new Map();
  for (const n of sector) ingressCount.set(n, 0);

  for (const n of sector) {
    const outs = branches.get(n) || [];
    for (const out of outs) {
      if (sector.has(out)) {
        ingressCount.set(out, (ingressCount.get(out) || 0) + 1);
      }
    }
  }

  const freeNodes = [];
  for (const [n, count] of ingressCount) {
    if (count === 0) freeNodes.push(n);
  }

  let resolution = 0;
  while (freeNodes.length > 0) {
    const n = freeNodes.shift();
    resolution++;
    const outs = branches.get(n) || [];
    for (const out of outs) {
      if (!sector.has(out)) continue;
      const updated = ingressCount.get(out) - 1;
      ingressCount.set(out, updated);
      if (updated === 0) freeNodes.push(out);
    }
  }
  return resolution < sector.size;
}

function pinpointApex(sector, singleOrigin) {
  const potentials = [];
  for (const n of sector) {
    const o = singleOrigin.get(n);
    if (!o || !sector.has(o)) potentials.push(n);
  }

  if (potentials.length === 0) {
    const arr = Array.from(sector);
    arr.sort();
    return arr[0];
  }

  potentials.sort();
  return potentials[0];
}

function assembleHierarchy(apex, branches) {
  const sequencing = [];
  const mapping = new Map();
  const q = [apex];
  const logged = new Set([apex]);

  while (q.length > 0) {
    const n = q.shift();
    sequencing.push(n);
    mapping.set(n, {});

    const outs = branches.get(n) || [];
    for (const out of outs) {
      if (!logged.has(out)) {
        logged.add(out);
        q.push(out);
      }
    }
  }

  for (let i = sequencing.length - 1; i >= 0; i--) {
    const curr = sequencing[i];
    const structure = mapping.get(curr);
    const outs = branches.get(curr) || [];
    for (const out of outs) {
      if (mapping.has(out)) {
        structure[out] = mapping.get(out);
      }
    }
  }

  const result = {};
  result[apex] = mapping.get(apex);
  return result;
}

function measurePlunge(apex, branches) {
  const state = new Map();
  const down = [apex];
  const up = [];
  const memory = new Set();

  while (down.length > 0) {
    const n = down.pop();
    if (memory.has(n)) continue;
    memory.add(n);
    up.push(n);

    const outs = branches.get(n) || [];
    for (const out of outs) {
      if (!memory.has(out)) down.push(out);
    }
  }

  while (up.length > 0) {
    const n = up.pop();
    const outs = branches.get(n) || [];
    if (outs.length === 0) {
      state.set(n, 1);
    } else {
      let longest = 0;
      for (const out of outs) {
        const val = state.get(out) || 1;
        if (val > longest) longest = val;
      }
      state.set(n, 1 + longest);
    }
  }

  return state.get(apex) || 1;
}

module.exports = {
  groupClusters,
  detectLoop,
  pinpointApex,
  assembleHierarchy,
  measurePlunge
};
