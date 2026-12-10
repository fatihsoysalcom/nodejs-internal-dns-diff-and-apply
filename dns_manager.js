/**
 * Manage Internal DNS Hostnames from Infrastructure Code: Node.js Apply ve Diff
 * This script demonstrates an Infrastructure as Code (IaC) approach to internal DNS management,
 * featuring a custom Diff calculator and an Apply execution engine in pure Node.js.
 */

// Desired state defined in code (Infrastructure as Code)
const desiredState = [
  { hostname: 'db-master.internal', ip: '10.0.1.50' },
  { hostname: 'redis-cache.internal', ip: '10.0.2.15' },
  { hostname: 'api-gateway.internal', ip: '10.0.3.100' } // New record
];

// Simulated current state fetched from the DNS server/provider
let currentState = [
  { hostname: 'db-master.internal', ip: '10.0.1.50' },   // Unchanged
  { hostname: 'redis-cache.internal', ip: '10.0.2.10' }, // Outdated IP (Needs update)
  { hostname: 'legacy-app.internal', ip: '10.0.4.99' }   // Stale record (Needs deletion)
];

function calculateDiff(current, desired)
{
    const currentMap = new Map(current.map(r => [r.hostname, r.ip]));
    const desiredMap = new Map(desired.map(r => [r.hostname, r.ip]));

    const toCreate = [];
    const toUpdate = [];
    const toDelete = [];

    // Check for creates and updates
    for (const [hostname, ip] of desiredMap.entries()) {
        if (!currentMap.has(hostname)) {
            toCreate.push({ hostname, ip });
        } else if (currentMap.get(hostname) !== ip) {
            toUpdate.push({ hostname, oldIp: currentMap.get(hostname), newIp: ip });
        }
    }

    // Check for deletions
    for (const [hostname, ip] of currentMap.entries()) {
        if (!desiredMap.has(hostname)) {
            toDelete.push({ hostname, ip });
        }
    }

    return { toCreate, toUpdate, toDelete };
}

async function applyChanges(diff)
{
    console.log('--- Applying Infrastructure Changes ---');
    
    // Execute deletions
    for (const record of diff.toDelete) {
        console.log(`[-] DELETE DNS Record: ${record.hostname} (${record.ip})`);
        // Simulated API call to DNS provider
    }

    // Execute updates
    for (const record of diff.toUpdate) {
        console.log(`[~] UPDATE DNS Record: ${record.hostname} from ${record.oldIp} to ${record.newIp}`);
        // Simulated API call to DNS provider
    }

    // Execute creations
    for (const record of diff.toCreate) {
        console.log(`[+] CREATE DNS Record: ${record.hostname} -> ${record.ip}`);
        // Simulated API call to DNS provider
    }

    console.log('--- Apply Complete Successfully ---');
}

// Main execution flow
async function main()
{
    console.log('Calculating Internal DNS Diff...');
    const diff = calculateDiff(currentState, desiredState);

    console.log('\nPlanned Changes:');
    console.log(`- To Create: ${diff.toCreate.length}`);
    console.log(`- To Update: ${diff.toUpdate.length}`);
    console.log(`- To Delete: ${diff.toDelete.length}\n`);

    if (diff.toCreate.length === 0 && diff.toUpdate.length === 0 && diff.toDelete.length === 0) {
        console.log('Infrastructure is already up to date. No changes needed.');
        return;
    }

    // In a real CLI tool, you might prompt the user here for confirmation (e.g., 'node apply --auto-approve')
    await applyChanges(diff);
}

main().catch(console.error);
