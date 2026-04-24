const RAW_FORMAT_RX = /^([A-Z])->([A-Z])$/;

function extractValidLinks(payload) {
  const badRecords = [];
  const copies = [];
  const processedKeys = new Map();
  const legitimate = [];

  for (let idx = 0; idx < payload.length; idx++) {
    const rawVal = payload[idx];
    const safeStr = typeof rawVal === "string" ? rawVal : String(rawVal);
    const cleanStr = safeStr.trim();

    const extraction = RAW_FORMAT_RX.exec(cleanStr);
    if (!extraction) {
      badRecords.push(safeStr);
      continue;
    }

    const sourceNd = extraction[1];
    const targetNd = extraction[2];

    if (sourceNd === targetNd) {
      badRecords.push(safeStr);
      continue;
    }

    const uniqueID = `${sourceNd}->${targetNd}`;

    if (processedKeys.has(uniqueID)) {
      if (!copies.includes(uniqueID)) {
        copies.push(uniqueID);
      }
    } else {
      processedKeys.set(uniqueID, true);
      legitimate.push({ sourceNd, targetNd });
    }
  }

  return { legitimate, badRecords, copies };
}

module.exports = { extractValidLinks };
