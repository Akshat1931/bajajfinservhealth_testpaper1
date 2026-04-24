const express = require("express");
const cors = require("cors");
const { performance } = require("perf_hooks");

const { extractValidLinks } = require("./src/ingestion");
const { establishLineage } = require("./src/lineage");
const { groupClusters, detectLoop, pinpointApex, assembleHierarchy, measurePlunge } = require("./src/structure");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const SUBMITTER = {
  user_id: "akshatbaranwal_08042004",
  email_id: "ab6043@srmist.edu.in",
  college_roll_number: "RA2311003010956",
};

class BFHL_Engine {
  constructor(payload) {
    this.raw = payload;
    this.result = {};
  }

  execute() {
    const start = performance.now();
    const { legitimate, badRecords, copies } = extractValidLinks(this.raw);
    const { branches, singleOrigin, vocabulary } = establishLineage(legitimate);
    const distinctSectors = groupClusters(vocabulary, branches, singleOrigin);

    const processedSegments = distinctSectors.map((sector) => {
      const isLoop = detectLoop(sector, branches);
      const apex = pinpointApex(sector, singleOrigin);
      if (isLoop) return { root: apex, tree: {}, has_cycle: true };
      return { root: apex, tree: assembleHierarchy(apex, branches), depth: measurePlunge(apex, branches) };
    });

    const strictTrees = processedSegments.filter((seg) => !seg.has_cycle);
    let dominantApex = "";
    if (strictTrees.length > 0) {
      dominantApex = strictTrees.reduce((alpha, beta) => {
        if (beta.depth > alpha.depth) return beta;
        if (beta.depth === alpha.depth && beta.root < alpha.root) return beta;
        return alpha;
      }).root;
    }

    const end = performance.now();
    
    this.result = {
      ...SUBMITTER,
      hierarchies: processedSegments,
      invalid_entries: badRecords,
      duplicate_edges: copies,
      summary: {
        total_trees: strictTrees.length,
        total_cycles: processedSegments.length - strictTrees.length,
        largest_tree_root: dominantApex,
      },
      _metrics: {
        execution_time_ms: Number((end - start).toFixed(3))
      }
    };
    return this.result;
  }
}

app.get("/", (_req, res) => res.json({ status: "alive" }));

app.post("/bfhl", (req, res) => {
  try {
    if (!req.body || !Array.isArray(req.body.data)) {
      return res.status(400).json({ error: 'Payload requires { "data": [...] } format' });
    }
    const engine = new BFHL_Engine(req.body.data);
    return res.status(200).json(engine.execute());
  } catch (error) {
    return res.status(500).json({ error: "Internal API Failure" });
  }
});

app.listen(PORT, () => {
  console.log(`\n=> BFHL Processor Live on http://localhost:${PORT}/bfhl\n`);
});

module.exports = app;
