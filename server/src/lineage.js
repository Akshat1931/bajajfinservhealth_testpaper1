function establishLineage(links) {
  const branches = new Map();
  const singleOrigin = new Map();
  const vocabulary = new Set();

  for (const { sourceNd, targetNd } of links) {
    vocabulary.add(sourceNd);
    vocabulary.add(targetNd);

    if (singleOrigin.has(targetNd)) continue;

    singleOrigin.set(targetNd, sourceNd);

    if (!branches.has(sourceNd)) branches.set(sourceNd, []);
    branches.get(sourceNd).push(targetNd);
  }

  return { branches, singleOrigin, vocabulary };
}

module.exports = { establishLineage };
