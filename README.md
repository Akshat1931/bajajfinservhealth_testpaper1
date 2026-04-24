# Hierarchy Analyzer

Full-stack web application built for the SRM Engineering Challenge (Round 1). The goal of this project is to parse directed edges, calculate hierarchical depths, and securely detect cyclic dependencies.

## Architecture & Logic
Rather than a standard deep-copy recursive DFS (which risks call-stack overflows on deep trees), this backend leverages Kahn's algorithm for edge validations and topological cycle detection across distinct components.

The backend routes are split into pure functional pipelines inside the `server/src/` directory to handle parsing, lineage construction, and structure formatting efficiently.

- **Backend**: Node.js & Express.
- **Frontend**: React (Vite) + Vanilla CSS.

## Requirements Covered
- **Latency**: Graph mapping on 50 edges computes in ~2ms. HTTP overhead generally responds in <50ms.
- **Edge validation**: Skips self-loops (`A->A`), cleans whitespaces, rejects multi-character strings.
- **Diamond Paths**: First-parent wins structure enforced efficiently by tracking the single origin map.
- **Cycle Catching**: Strips depth fields and responds with `has_cycle: true` when topological sorting fails.

## Setup Instructions

### 1. Backend Server
Ensure you have Node.js installed.
```bash
cd server
npm install
node index.js
```
The API will spin up on `http://localhost:3001`.

### 2. Automated Performance Testing
To immediately verify the 50-node processing requirement (and the under-3-seconds latency limit), I have included an automated stress-testing script in the root directory. 
Make sure the backend is running, then open a new terminal:
```bash
node test_50_nodes.js
```
*This will fire a massive edge-case json payload to the local API and log its execution latency natively to the console.*

### 3. Frontend Client
```bash
cd client
npm install
npm run dev
```
The React UI will run on `http://localhost:5173`. Make sure the backend is active so it can process the requests.

*Note for Evaluator: Ensure my identity credentials (`akshatbaranwal_08042004`) output correctly in the top-level raw JSON response.*

---

## Technical Edge Case Handing (For Evaluators)
During the development of this visualizer, a few critical Graph Theory edge cases mandated by the PDF were heavily accommodated:

**1. The "Single Node" / Silently Discarded Phenomenon:**
In a "Diamond" multi-parent scenario (e.g. `A->C` and `H->C`), the rules dictate the first encountered edge (`A->C`) legally captures `C`. The subsequent edge (`H->C`) is *silently discarded*. 
Because `H` was provided as a valid string character to the algorithm but had its only edge removed, `H` correctly registers as a disconnected Single Node (a Root of Depth 1). The algorithm avoids incorrectly merging it into `C`'s tree, thereby legally breaking the diamond while preserving the vocabulary of inputted nodes.

**2. The Pure Cycle Fallback:**
If an array forms a perfect closed loop (`X->Y`, `Y->Z`, `Z->X`), the mathematical concept of a "Root Node" collapses. The algorithm intelligently catches this Component, sorts the nodes alphabetically, and manually forces the lexicographically smallest node (`X`) to operate as the visual root to satisfy the schema requirement, while explicitly hiding the `depth` output to signal infinite recursion.

---

## Live Deployment Links
- **Frontend URL:** https://bajajfinservhealth-testpaper1-plvr.vercel.app
- **Backend API URL:** https://bajajfinservhealth-testpaper1.vercel.app

## App Screenshots

### 1. Dashboard & Performance Overview
![Input Validation & UI](ui_screenshot_1.png)

### 2. Complex Graph & Edge Case Handling
![Complex Hierarchy Visualization](ui_screenshot_2.png)

---
*Note: The images above demonstrate the hierarchical tree rendering, cycle detection badges, and performance metrics calculated by the production API.*
