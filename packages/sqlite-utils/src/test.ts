import { createClient } from './index';
import './adapters/engine/node/sqljs';

async function main() {
  const client = await createClient('/Users/soedomoto/Downloads/Data_Roster.csdb', { engine: 'sqljs-node' });
  const result = await client.$queryRaw(`SELECT p4022_ros From ext_roster_rec`);
  console.log(result.length);
  console.log([...(new Set(result.map((r: any) => r.p4022_ros)))].length);
}

main().catch(console.error);
