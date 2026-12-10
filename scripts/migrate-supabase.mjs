import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const productionRef = 'iecjokrpjplmrjnvneuh';
const retiredRefs = new Set(['vylctyndebjcdkeszmam', 'tnohciidouwethntwmee']);

function hostedTarget(environment) {
  const expectedRef = environment === 'production' ? productionRef : process.env.SUPABASE_STAGING_PROJECT_REF;
  if (!expectedRef || !/^[a-z0-9]{20}$/.test(expectedRef)) {
    throw new Error('Set SUPABASE_STAGING_PROJECT_REF to the active staging project ref.');
  }
  if (environment === 'staging' && (expectedRef === productionRef || retiredRefs.has(expectedRef))) {
    throw new Error('Staging requires its own active Supabase project.');
  }

  let database;
  try {
    database = new URL(process.env.SUPABASE_DB_URL);
  } catch {
    throw new Error('Set SUPABASE_DB_URL to the project’s direct or session pooler database URL.');
  }

  const isDirect = database.hostname === `db.${expectedRef}.supabase.co` && database.username === 'postgres';
  const isSessionPooler = /^[a-z0-9-]+\.pooler\.supabase\.com$/.test(database.hostname)
    && database.username === `postgres.${expectedRef}`;
  const isSupportedUrl = ['postgres:', 'postgresql:'].includes(database.protocol)
    && database.port === '5432' && database.pathname === '/postgres' && !database.hash
    && [...database.searchParams.keys()].every(key => key === 'sslmode');

  if (!isSupportedUrl || (!isDirect && !isSessionPooler)) {
    throw new Error(`Database URL does not match the ${environment} project (${expectedRef}). Use a direct or session pooler URL on port 5432.`);
  }
  database.searchParams.set('sslmode', 'require');
  return { label: expectedRef, args: [`--remote=${database.href}`, '--skip-vault'] };
}

try {
  const [environment, mode, ...extra] = process.argv.slice(2);
  if (!['development', 'staging', 'production'].includes(environment)
      || (mode !== undefined && mode !== '--apply') || extra.length > 0) {
    throw new Error('Usage: npm run db:migrate -- <development|staging|production> [--apply]');
  }
  const target = environment === 'development'
    ? { label: 'local Supabase stack', args: [] }
    : hostedTarget(environment);
  const apply = mode === '--apply';
  console.log(`Supabase ${environment} target: ${target.label} (${apply ? 'apply' : 'dry run'})`);

  const version = spawnSync('supabase', ['--version'], { encoding: 'utf8' });
  const major = Number(version.stdout?.trim().match(/^v?(\d+)\./)?.[1]);
  if (version.status !== 0 || !(major >= 3)) {
    throw new Error('Install Supabase CLI v3 or later and add it to your PATH.');
  }
  const args = ['db', 'push', ...target.args];
  if (!apply) args.push('--dry-run');
  const result = spawnSync('supabase', args, {
    cwd: fileURLToPath(new URL('..', import.meta.url)),
    stdio: 'inherit',
  });
  if (result.error) throw new Error('Could not start the Supabase CLI.');
  process.exitCode = result.status ?? 1;
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
