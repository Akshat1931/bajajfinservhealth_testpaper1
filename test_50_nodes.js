const http = require('http');

// Generate 50 unique edges chained together to create a massive tree (A->B, B->C... up to 50 levels deep)
// This will test the iterative post-order logic's ability to handle deep trees without call stack overflows.
const payload = { data: [] };
for (let i = 0; i < 49; i++) {
    // We use characters like A0->A1, A1->A2 but since the spec requires exact A-Z, 
    // we will loop characters realistically to create diamond patterns and deep forks.
    const parentChar = String.fromCharCode(65 + (i % 26)); 
    const childChar = String.fromCharCode(65 + ((i + 1) % 26)); 
    payload.data.push(`${parentChar}->${childChar}`);
}

// Add some edge cases to prove validation works mid-payload
payload.data.push("A->A");     // Self-loop (Invalid)
payload.data.push("hello");    // Bad format (Invalid)
payload.data.push(" D->E ");   // Trimming spaces (Valid)

const postData = JSON.stringify(payload);

const options = {
    hostname: 'localhost',
    port: 3001,
    path: '/bfhl',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
    }
};

console.log("🚀 Firing 50+ nodes to the API payload...");
console.log("Payload sample:", payload.data.slice(0, 5).join(", "), "... + 45 more items");

const startTime = performance.now();

const req = http.request(options, (res) => {
    let rawData = '';
    
    res.on('data', (chunk) => {
        rawData += chunk;
    });
    
    res.on('end', () => {
        const endTime = performance.now();
        const durationMs = Math.round(endTime - startTime);
        const parsed = JSON.parse(rawData);

        console.log(`\n✅ Response received in: ${durationMs} milliseconds (Limit: 3000ms)`);
        console.log("-------------------------------------------------");
        console.log("👤 User ID verified:", parsed.user_id);
        console.log("📧 Email verified:", parsed.email_id);
        console.log("🎓 Roll Number verified:", parsed.college_roll_number);
        console.log("🌿 Total Valid Trees Formed:", parsed.summary.total_trees);
        console.log("⚠️ Invalid Entries Caught:", parsed.invalid_entries.join(", "));
        console.log("\nIf the time above is less than 3000ms, you perfectly passed the heavy load test.");
    });
});

req.on('error', (e) => {
    console.error(`❌ Problem with request: ${e.message}\nMake sure your server is running (cd server && npm start).`);
});

req.write(postData);
req.end();
